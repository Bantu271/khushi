import { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { UserProfile, RatingParams, OperationType } from '../types';
import { RATING_PARAMS } from '../constants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { cn, handleFirestoreError } from '@/lib/utils';
import StarRating from './StarRating';
import { ArrowLeft, Send, AlertCircle } from 'lucide-react';

interface FeedbackFormProps {
  user: UserProfile;
  subject: any;
  onBack: () => void;
}

export default function FeedbackForm({ user, subject, onBack }: FeedbackFormProps) {
  const [ratings, setRatings] = useState<RatingParams>({
    subjectKnowledge: 0,
    teachingMethod: 0,
    technicalSkills: 0,
    interaction: 0,
    doubtSolving: 0,
    classroomBehavior: 0,
  });
  const [caption, setCaption] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRatingChange = (key: keyof RatingParams, value: number) => {
    setRatings(prev => ({ ...prev, [key]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const incomplete = Object.values(ratings).some(v => v === 0);
    if (incomplete) {
      setError('Please rate all parameters before submitting.');
      return;
    }
    if (!caption.trim()) {
      setError('Please add a short caption summary.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'feedback'), {
        studentUid: user.uid,
        semester: subject.semester,
        subjectId: subject.id,
        subjectName: subject.name,
        teacherName: subject.teacher,
        ratings,
        caption,
        comment,
        timestamp: serverTimestamp(),
      });
      onBack();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
      <Button variant="ghost" onClick={onBack} className="mb-6 gap-2 text-zinc-500 hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Button>

      <Card className="border-border shadow-xl overflow-hidden rounded-xl lg:rounded-2xl">
        <div className="bg-primary px-5 py-6 lg:px-8 lg:py-10 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Send className="h-24 w-24 rotate-12" />
          </div>
          <CardTitle className="text-xl lg:text-3xl font-extrabold tracking-tight relative z-10">{subject.name}</CardTitle>
          <CardDescription className="text-primary-foreground/60 text-sm lg:text-lg mt-1 relative z-10 flex items-center gap-2">
            Faculty: <span className="text-white font-bold">{subject.teacher}</span>
          </CardDescription>
        </div>

        <form onSubmit={handleSubmit}>
          <CardContent className="p-5 lg:p-10 space-y-8 lg:space-y-12 bg-white">
            <div className="grid gap-6 lg:gap-10 sm:grid-cols-2">
              {RATING_PARAMS.map((param) => (
                <div key={param.key} className="space-y-4 group">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs lg:text-sm font-bold text-slate-700 uppercase tracking-wide group-hover:text-accent transition-colors">{param.label}</Label>
                  </div>
                  <StarRating 
                    value={ratings[param.key as keyof RatingParams]} 
                    onChange={(v) => handleRatingChange(param.key as keyof RatingParams, v)}
                    size="lg"
                  />
                </div>
              ))}
            </div>

            <Separator className="bg-slate-100" />

            <div className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="caption" className="text-xs lg:text-sm font-bold text-slate-700 uppercase tracking-wide">
                  Summary Caption <span className="text-rose-500">*</span>
                </Label>
                <Input 
                  id="caption"
                  placeholder="Summarize your experience (e.g., Very helpful, great labs)"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="h-12 border-slate-200 focus:border-accent focus:ring-accent/20 rounded-lg text-sm"
                  maxLength={100}
                />
                <p className="text-[10px] text-muted-foreground font-medium italic">Keep it short and meaningful.</p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="comment" className="text-xs lg:text-sm font-bold text-slate-700 uppercase tracking-wide">
                  Optional Feedback Details
                </Label>
                <textarea 
                  id="comment"
                  placeholder="Share specific details about what you liked or what could be improved..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="min-h-[120px] lg:min-h-[160px] w-full rounded-lg border border-slate-200 bg-transparent px-4 py-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20 focus-visible:border-accent transition-all"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-100">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
          </CardContent>

          <CardFooter className="bg-zinc-50 border-t border-zinc-100 p-6 flex justify-end gap-4">
            <Button type="button" variant="ghost" onClick={onBack} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="bg-zinc-900 hover:bg-zinc-800 gap-2 px-8">
              {submitting ? 'Submitting...' : 'Submit Feedback'}
              {!submitting && <Send className="h-4 w-4" />}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

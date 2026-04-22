import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { UserProfile, OperationType } from '../types';
import { SUBJECTS_DATA, SEMESTERS } from '../constants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { cn, handleFirestoreError } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { CheckCircle2, Clock, BookOpen, User as UserIcon, ArrowRight } from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  onSelectSubject: (subject: any) => void;
}

export default function Dashboard({ user, onSelectSubject }: DashboardProps) {
  const [semester, setSemester] = useState(user.semester || 6);
  const [submittedIds, setSubmittedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubmissions = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'feedback'),
          where('studentUid', '==', user.uid),
          where('semester', '==', semester)
        );
        const snapshot = await getDocs(q);
        const ids = snapshot.docs.map(doc => doc.data().subjectId);
        setSubmittedIds(ids);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'feedback');
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [user.uid, semester]);

  const subjects = SUBJECTS_DATA[semester] || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-primary">Semester Overview</h2>
          <p className="text-sm text-muted-foreground">Select a subject to provide your feedback for the current term.</p>
        </div>
        
        <Tabs value={semester.toString()} onValueChange={(v) => setSemester(parseInt(v))} className="w-full sm:w-auto">
          <TabsList className="grid w-full grid-cols-3 bg-slate-100 p-1">
            {SEMESTERS.map(s => (
              <TabsTrigger 
                key={s} 
                value={s.toString()}
                className="data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Sem {s}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {subjects.map((subject) => {
          const isSubmitted = submittedIds.includes(subject.id);
          
          return (
            <Card key={subject.id} className="group relative overflow-hidden border-border bg-white transition-all hover:shadow-md hover:border-accent/20">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 text-slate-400 group-hover:bg-accent/10 group-hover:text-accent transition-colors">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  {isSubmitted ? (
                    <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border-emerald-100 gap-1 text-[10px] uppercase font-bold">
                      <CheckCircle2 className="h-3 w-3" />
                      Submitted
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-slate-400 border-slate-200 gap-1 text-[10px] uppercase font-bold">
                      <Clock className="h-3 w-3" />
                      Pending
                    </Badge>
                  )}
                </div>
                <CardTitle className="mt-4 text-lg font-bold text-primary truncate">{subject.name}</CardTitle>
                <CardDescription className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <UserIcon className="h-3.5 w-3.5" />
                  {subject.teacher}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <Button 
                  disabled={isSubmitted}
                  onClick={() => onSelectSubject({ ...subject, semester })}
                  className={cn(
                    "w-full gap-2 h-10 font-bold transition-all",
                    isSubmitted 
                      ? "bg-slate-50 text-slate-300 border border-slate-100" 
                      : "bg-primary hover:bg-primary/90 text-white shadow-sm"
                  )}
                >
                  {isSubmitted ? 'Feedback Recorded' : 'Give Feedback'}
                  {!isSubmitted && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {subjects.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-20 w-20 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400 mb-4">
            <BookOpen className="h-10 w-10" />
          </div>
          <h3 className="text-lg font-semibold">No subjects found</h3>
          <p className="text-zinc-500">There are no subjects listed for Semester {semester}.</p>
        </div>
      )}
    </div>
  );
}

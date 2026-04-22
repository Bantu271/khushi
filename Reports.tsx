import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { UserProfile, TeacherStats, RatingParams, OperationType } from '../types';
import { SUBJECTS_DATA, SEMESTERS, RATING_PARAMS, getGrade } from '../constants';
import { generateTeacherSummary } from '../lib/gemini';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { handleFirestoreError } from '@/lib/utils';
import StarRating from './StarRating';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend 
} from 'recharts';
import { Sparkles, Trophy, MessageSquare, BrainCircuit, Loader2, BarChart3, AlertCircle } from 'lucide-react';

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

interface ReportsProps {
  user: UserProfile;
}

export default function Reports({ user }: ReportsProps) {
  const [semester, setSemester] = useState(6);
  const [stats, setStats] = useState<TeacherStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherStats | null>(null);
  const [aiSummary, setAiSummary] = useState<any>(null);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [needsKey, setNeedsKey] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setNeedsKey(!hasKey);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setNeedsKey(false);
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'feedback'), where('semester', '==', semester));
        const snapshot = await getDocs(q);
        const feedbackData = snapshot.docs.map(doc => doc.data());

        // Group by teacher and subject
        const grouped: Record<string, any> = {};
        feedbackData.forEach(fb => {
          const key = `${fb.teacherName}-${fb.subjectId}`;
          if (!grouped[key]) {
            grouped[key] = {
              teacherName: fb.teacherName,
              subjectName: fb.subjectName,
              semester: fb.semester,
              totalSubmissions: 0,
              ratingsSum: {
                subjectKnowledge: 0,
                teachingMethod: 0,
                technicalSkills: 0,
                interaction: 0,
                doubtSolving: 0,
                classroomBehavior: 0,
              },
              captions: [],
              comments: []
            };
          }
          
          grouped[key].totalSubmissions += 1;
          Object.keys(fb.ratings).forEach(k => {
            grouped[key].ratingsSum[k] += fb.ratings[k];
          });
          grouped[key].captions.push(fb.caption);
          if (fb.comment) grouped[key].comments.push(fb.comment);
        });

        const processedStats: TeacherStats[] = Object.values(grouped).map(g => {
          const avgRatings: any = {};
          let totalScore = 0;
          Object.keys(g.ratingsSum).forEach(k => {
            avgRatings[k] = g.ratingsSum[k] / g.totalSubmissions;
            totalScore += avgRatings[k];
          });
          const overallScore = totalScore / 6;
          return {
            ...g,
            avgRatings,
            overallScore,
            grade: getGrade(overallScore).grade
          };
        });

        setStats(processedStats.sort((a, b) => b.overallScore - a.overallScore));
        if (processedStats.length > 0) setSelectedTeacher(processedStats[0]);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'feedback');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [semester]);

  const handleGenerateAi = async () => {
    if (!selectedTeacher) return;
    setGeneratingAi(true);
    const summary = await generateTeacherSummary(
      selectedTeacher.teacherName,
      selectedTeacher.subjectName,
      selectedTeacher.avgRatings,
      selectedTeacher.comments.slice(0, 10) // Limit comments for AI
    );
    setAiSummary(summary);
    setGeneratingAi(false);
  };

  useEffect(() => {
    setAiSummary(null);
  }, [selectedTeacher]);

  const radarData = selectedTeacher ? RATING_PARAMS.map(p => ({
    subject: p.label,
    A: selectedTeacher.avgRatings[p.key as keyof RatingParams],
    fullMark: 5
  })) : [];

  const barData = stats.map(s => ({
    name: s.teacherName.split(' ').pop(),
    score: parseFloat(s.overallScore.toFixed(2))
  }));

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Performance Reports</h1>
          <p className="text-zinc-500">Aggregated feedback analytics for Semester {semester}.</p>
        </div>
        
        <Tabs value={semester.toString()} onValueChange={(v) => setSemester(parseInt(v))} className="w-full sm:w-auto">
          <TabsList className="grid w-full grid-cols-3">
            {SEMESTERS.map(s => (
              <TabsTrigger key={s} value={s.toString()}>Sem {s}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {stats.length === 0 ? (
        <Card className="border-dashed border-zinc-200 bg-zinc-50/50">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <MessageSquare className="h-12 w-12 text-zinc-300 mb-4" />
            <h3 className="text-lg font-semibold">No feedback data yet</h3>
            <p className="text-zinc-500">Feedback submissions for this semester will appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Sidebar: Teacher List */}
          <Card className="lg:col-span-1 border-zinc-200">
            <CardHeader>
              <CardTitle className="text-lg">Teacher Leaderboard</CardTitle>
              <CardDescription>Ranked by overall student rating</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-zinc-100">
                {stats.map((s, idx) => (
                  <button
                    key={`${s.teacherName}-${s.subjectName}`}
                    onClick={() => setSelectedTeacher(s)}
                    className={`w-full flex items-center gap-4 p-4 text-left transition-colors hover:bg-zinc-50 ${selectedTeacher?.teacherName === s.teacherName ? 'bg-zinc-50 ring-1 ring-inset ring-zinc-200' : ''}`}
                  >
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold text-xs ${idx === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-zinc-100 text-zinc-500'}`}>
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{s.teacherName}</p>
                      <p className="text-xs text-zinc-500 truncate">{s.subjectName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm">{s.overallScore.toFixed(1)}</p>
                      <Badge variant="outline" className="text-[10px] h-4 px-1">{s.grade}</Badge>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Main Content: Detailed Analytics */}
          <div className="lg:col-span-2 space-y-8">
            {selectedTeacher && (
              <>
                {/* Teacher Header Card */}
                <Card className="border-border bg-white overflow-hidden relative shadow-sm">
                  <div className="absolute top-0 right-0 p-8 opacity-5 text-primary">
                    <Trophy className="h-32 w-32" />
                  </div>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge className="bg-slate-100 text-slate-700 border-slate-200 font-bold uppercase text-[10px]">
                        {selectedTeacher.grade} Grade
                      </Badge>
                      {selectedTeacher.overallScore >= 4.5 && (
                        <Badge className="badge-performer gap-1 font-bold uppercase text-[10px]">
                          <Trophy className="h-3 w-3" />
                          Best Performer
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-3xl font-extrabold mt-4 text-primary">{selectedTeacher.teacherName}</CardTitle>
                    <CardDescription className="text-muted-foreground text-base">
                      {selectedTeacher.subjectName} • {selectedTeacher.totalSubmissions} Student Responses
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mt-4">
                      {RATING_PARAMS.slice(0, 3).map(p => (
                        <div key={p.key}>
                          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mb-1">{p.label}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-xl font-bold text-primary">{selectedTeacher.avgRatings[p.key as keyof RatingParams].toFixed(1)}</span>
                            <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-accent" 
                                style={{ width: `${(selectedTeacher.avgRatings[p.key as keyof RatingParams] / 5) * 100}%` }} 
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Visualizations */}
                <div className="grid gap-8 md:grid-cols-2">
                  <Card className="border-border bg-white shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5" />
                        Performance Radar
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                          <PolarGrid stroke="#e2e8f0" />
                          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: '#64748b', fontWeight: 600 }} />
                          <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fontSize: 9 }} />
                          <Radar
                            name={selectedTeacher.teacherName}
                            dataKey="A"
                            stroke="#3b82f6"
                            fill="#3b82f6"
                            fillOpacity={0.1}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  <Card className="border-border bg-white shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                        <BarChart3 className="h-3.5 w-3.5" />
                        Semester Comparison
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                          <YAxis domain={[0, 5]} tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', fontSize: '12px' }}
                            cursor={{ fill: '#f8fafc' }}
                          />
                          <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>

                {/* AI Insights Section */}
                <Card className="border-border bg-white shadow-sm overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <div className="flex items-center gap-2">
                      <BrainCircuit className="h-5 w-5 text-primary" />
                      <CardTitle className="text-lg font-bold text-primary">AI Performance Insights</CardTitle>
                    </div>
                    {!aiSummary && (
                      <div className="flex items-center gap-2">
                        {needsKey && (
                          <Button 
                            onClick={handleSelectKey}
                            variant="outline"
                            size="sm"
                            className="text-amber-600 border-amber-200 hover:bg-amber-50 gap-2 font-bold"
                          >
                            <AlertCircle className="h-4 w-4" />
                            Link Gemini Key
                          </Button>
                        )}
                        <Button 
                          onClick={handleGenerateAi} 
                          disabled={generatingAi}
                          size="sm"
                          className="bg-accent hover:bg-accent/90 text-white gap-2 font-bold"
                        >
                          {generatingAi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                          Generate Analysis
                        </Button>
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    {aiSummary ? (
                      <div className="space-y-6 animate-in slide-in-from-top-2 duration-500">
                        <div className="ai-summary-box">
                          <p className="text-lg font-bold italic text-primary">"{aiSummary.caption}"</p>
                          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{aiSummary.summary}</p>
                        </div>
                        
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">Key Strengths</h4>
                            <ul className="space-y-1.5">
                              {aiSummary.strengths.map((s: string, i: number) => (
                                <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                                  <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-amber-600">Areas for Growth</h4>
                            <ul className="space-y-1.5">
                              {aiSummary.weaknesses.map((w: string, i: number) => (
                                <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                                  <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                                  {w}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-8 text-center text-muted-foreground text-sm">
                        <p>Click the button to generate an AI-powered summary of student feedback.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Student Comments */}
                <Card className="border-zinc-200">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MessageSquare className="h-5 w-5 text-zinc-400" />
                      Student Voice
                    </CardTitle>
                    <CardDescription>Recent captions and comments from students</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {selectedTeacher.captions.slice(0, 5).map((c, i) => (
                        <div key={i} className="p-4 rounded-lg bg-zinc-50 border border-zinc-100">
                          <p className="font-medium text-zinc-900">"{c}"</p>
                          {selectedTeacher.comments[i] && (
                            <p className="mt-2 text-sm text-zinc-600 italic">
                              {selectedTeacher.comments[i]}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

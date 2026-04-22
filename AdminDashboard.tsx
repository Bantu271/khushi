import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { UserProfile, FeedbackSubmission, OperationType } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { cn, handleFirestoreError } from '@/lib/utils';
import { Search, Download, Users, FileText, Star, TrendingUp, Laptop, Smartphone, Globe, Copy, CheckCircle2 as CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

interface AdminDashboardProps {
  user: UserProfile;
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [feedback, setFeedback] = useState<FeedbackSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);

  const portalUrl = window.location.origin;

  const handleCopy = () => {
    navigator.clipboard.writeText(portalUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  useEffect(() => {
    const fetchAllFeedback = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'feedback'), orderBy('timestamp', 'desc'));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FeedbackSubmission));
        setFeedback(data);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'feedback');
      } finally {
        setLoading(false);
      }
    };

    fetchAllFeedback();
  }, []);

  const filteredFeedback = feedback.filter(f => 
    f.teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.subjectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.caption.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    totalSubmissions: feedback.length,
    avgRating: feedback.reduce((acc, curr) => {
      const sum = Object.values(curr.ratings).reduce((a, b) => a + b, 0);
      return acc + (sum / 6);
    }, 0) / (feedback.length || 1),
    uniqueTeachers: new Set(feedback.map(f => f.teacherName)).size,
    uniqueStudents: new Set(feedback.map(f => f.studentUid)).size,
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-primary">System Administration</h2>
          <p className="text-sm text-muted-foreground">Monitor system-wide feedback and faculty performance metrics.</p>
        </div>
        <Button className="bg-accent hover:bg-accent/90 text-white gap-2 font-bold shadow-sm">
          <Download className="h-4 w-4" />
          Export Data
        </Button>
      </div>

      {/* Deployment & Share Link */}
      <Card className="border-accent/20 bg-accent/[0.03] shadow-lg shadow-accent/5 overflow-hidden">
        <div className="grid md:grid-cols-12 gap-0">
          <div className="md:col-span-8 p-6 lg:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <Globe className="h-6 w-6 text-accent animate-pulse" />
              <div>
                <h3 className="text-xl font-black text-primary uppercase tracking-tight">Live Deployment Portal</h3>
                <p className="text-xs text-muted-foreground font-medium">Your platform is live and accessible on any device globally.</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 bg-white p-2 pl-4 rounded-2xl border border-accent/20">
               <code className="text-xs font-bold text-accent truncate flex-1">{portalUrl}</code>
               <Button 
                size="sm" 
                onClick={handleCopy}
                className={cn(
                  "rounded-xl gap-2 font-bold uppercase text-[10px] h-10 px-6",
                  copied ? "bg-emerald-500 hover:bg-emerald-600" : "bg-primary hover:bg-primary/95"
                )}
               >
                 {copied ? <CheckCircle className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                 {copied ? 'Copied' : 'Copy link'}
               </Button>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
               <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <Smartphone className="h-3.5 w-3.5 text-accent" />
                  Optimized for Mobile
               </div>
               <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <Laptop className="h-3.5 w-3.5 text-accent" />
                  Desktop Performance
               </div>
               <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <Globe className="h-3.5 w-3.5 text-accent" />
                  Global SSL Enabled
               </div>
            </div>
          </div>
          <div className="md:col-span-4 bg-primary p-8 flex flex-col justify-center items-center text-center space-y-4">
             <div className="bg-white/10 p-4 rounded-full">
                <Smartphone className="h-8 w-8 text-accent" />
             </div>
             <div className="space-y-1">
                <p className="text-white font-black uppercase tracking-widest text-[11px]">Direct Access</p>
                <p className="text-primary-foreground/60 text-[10px] leading-relaxed">Simply open this URL in your phone's browser to start collecting real-time ratings.</p>
             </div>
          </div>
        </div>
      </Card>

      {/* Stats Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Feedback', value: stats.totalSubmissions, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Average Rating', value: stats.avgRating.toFixed(2), icon: Star, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Active Teachers', value: stats.uniqueTeachers, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Unique Students', value: stats.uniqueStudents, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat, i) => (
          <Card key={i} className="border-border bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-extrabold mt-1 text-primary">{stat.value}</p>
                </div>
                <div className={cn("p-3 rounded-xl", stat.bg, stat.color)}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Feedback Table */}
      <Card className="border-border bg-white shadow-sm overflow-hidden">
        <CardHeader className="border-b border-border bg-slate-50/50">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg font-bold text-primary">Detailed Submissions</CardTitle>
              <CardDescription className="text-xs">View and manage individual feedback entries</CardDescription>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search teacher or subject..."
                className="pl-9 bg-white border-border"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4">Sem</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4">Teacher</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4">Subject</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4">Caption</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4">Score</TableHead>
                  <TableHead className="text-[10px] font-bold uppercase tracking-widest py-4 text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFeedback.length > 0 ? (
                  filteredFeedback.map((f) => {
                    const avg = Object.values(f.ratings).reduce((a, b) => a + b, 0) / 6;
                    return (
                      <TableRow key={f.id} className="hover:bg-slate-50/50 transition-colors">
                        <TableCell className="font-medium text-xs">Sem {f.semester}</TableCell>
                        <TableCell className="font-bold text-primary">{f.teacherName}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{f.subjectName}</TableCell>
                        <TableCell className="max-w-[200px] truncate text-xs italic text-slate-500">"{f.caption}"</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={cn(
                            "font-bold text-[10px] uppercase",
                            avg >= 4 ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                            avg >= 3 ? "bg-blue-50 text-blue-700 border-blue-100" :
                            "bg-amber-50 text-amber-700 border-amber-100"
                          )}>
                            {avg.toFixed(1)} / 5.0
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                          {f.timestamp ? format(f.timestamp.toDate(), 'MMM d, HH:mm') : 'Just now'}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                      No feedback submissions found matching your search.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

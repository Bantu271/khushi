import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { GraduationCap, ShieldCheck, BarChart3, Users, Zap, CheckCircle2, Star, MessageSquare, Mail, Lock, ArrowLeft, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface LoginProps {
  onLogin: () => void;
  onLoginEmail?: (email: string, pass: string) => void;
  onResetPassword?: (email: string) => void;
  loading?: boolean;
  error?: string | null;
}

export default function Login({ onLogin, onLoginEmail, onResetPassword, loading = false, error = null }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onLoginEmail) onLoginEmail(email, password);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (onResetPassword) {
      onResetPassword(email);
      setResetSent(true);
      setTimeout(() => setResetSent(false), 5000);
    }
  };
  return (
    <div className="min-h-screen bg-[#fcfcfc] text-primary font-sans selection:bg-accent selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 h-16 lg:h-20 flex items-center">
        <div className="container mx-auto px-4 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2 lg:gap-3 group cursor-pointer">
            <div className="bg-primary p-2 rounded-xl text-white rotate-[-3deg] group-hover:rotate-0 transition-transform duration-300">
              <GraduationCap className="h-5 w-5 lg:h-6 lg:w-6" />
            </div>
            <span className="text-xl lg:text-2xl font-black tracking-tighter uppercase">Edu<span className="text-accent">Feedback</span></span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-bold text-slate-500 hover:text-primary transition-colors uppercase tracking-widest">Features</a>
            <a href="#about" className="text-sm font-bold text-slate-500 hover:text-primary transition-colors uppercase tracking-widest">About</a>
            <a href="#impact" className="text-sm font-bold text-slate-500 hover:text-primary transition-colors uppercase tracking-widest">Impact</a>
            <Button 
              onClick={onLogin} 
              variant="outline"
              className="rounded-full px-6 border-2 font-bold hover:bg-primary hover:text-white transition-all"
            >
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-16 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-center">
            <div className="lg:col-span-7 space-y-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 px-4 py-2 rounded-full text-accent text-[10px] lg:text-xs font-black uppercase tracking-widest"
              >
                <Zap className="h-3 w-3 fill-accent" />
                Empowering AIML Education Metrics
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-5xl lg:text-8xl font-black tracking-tighter leading-[0.9] lg:leading-[0.85] text-primary"
              >
                THE FUTURE OF <br />
                <span className="text-accent underline underline-offset-8 decoration-8 decoration-accent/20">LEARNING</span> <br />
                IS ANALYTIC.
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-lg lg:text-2xl text-slate-500 font-medium max-w-2xl leading-relaxed"
              >
                A high-precision student feedback ecosystem designed for B.Tech AIML departments to bridge the gap between pedagogy and technical excellence.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-wrap gap-4"
              >
                <Button 
                  onClick={onLogin}
                  className="h-14 px-10 text-lg font-black bg-primary text-white rounded-2xl shadow-2xl shadow-primary/30 hover:scale-105 transition-transform"
                >
                  Get Started Now
                </Button>
                <div className="flex items-center gap-3 px-6 py-4 border border-slate-200 rounded-2xl bg-white/50 backdrop-blur-sm shadow-sm">
                   <div className="flex -space-x-3">
                     {[1,2,3,4].map(i => (
                       <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-slate-200" />
                     ))}
                   </div>
                   <div className="text-[10px] uppercase font-bold text-slate-400">Join 500+ AIML Students</div>
                </div>
              </motion.div>
            </div>
            
            <div className="lg:col-span-5 relative">
              <motion.div
                initial={{ opacity: 0, rotate: 5, x: 50 }}
                animate={{ opacity: 1, rotate: 0, x: 0 }}
                transition={{ duration: 0.8, type: 'spring' }}
                className="relative z-10"
              >
                <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.12)] rounded-[2.5rem] overflow-hidden bg-white ring-1 ring-slate-100">
                  <div className="bg-primary/5 p-8 lg:p-12 text-center space-y-2 border-b border-slate-50">
                    <CardTitle className="text-2xl font-black text-primary uppercase tracking-tight">Student Portal</CardTitle>
                    <CardDescription className="text-slate-500 font-bold text-sm tracking-wide">
                      B.Tech AIML (CSE) Private Instance
                    </CardDescription>
                  </div>
                  <CardContent className="p-8 lg:p-12 space-y-6">
                    {error && (
                      <div className="bg-rose-50 text-rose-700 p-4 rounded-2xl text-[11px] font-bold border border-rose-100 flex items-start gap-3 animate-bounce shadow-sm">
                        <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                        <p>{error}</p>
                      </div>
                    )}

                    {resetSent && (
                      <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl text-[11px] font-bold border border-emerald-100 flex items-start gap-3 shadow-sm">
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                        <p>Password reset email sent. Please check your inbox.</p>
                      </div>
                    )}

                    <AnimatePresence mode="wait">
                      {!showEmailForm ? (
                        <motion.div
                          key="social"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="space-y-4"
                        >
                          <Button 
                            onClick={onLogin} 
                            disabled={loading}
                            className="w-full h-16 text-base font-black gap-4 bg-primary hover:bg-primary/95 text-white rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-70 group"
                          >
                            {loading ? (
                              <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                            ) : (
                              <div className="bg-white p-1.5 rounded-lg shadow-sm group-hover:rotate-12 transition-transform">
                                <img src="https://www.google.com/favicon.ico" alt="Google" className="h-4 w-4" />
                              </div>
                            )}
                            {loading ? 'Authenticating...' : 'Sign in with College Account'}
                          </Button>

                          <div className="relative py-4">
                            <div className="absolute inset-0 flex items-center"><Separator className="w-full" /></div>
                            <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest bg-white px-4 text-slate-400">or</div>
                          </div>

                          <Button 
                            variant="outline"
                            onClick={() => setShowEmailForm(true)}
                            className="w-full h-14 rounded-2xl border-2 font-bold gap-3 hover:bg-slate-50 transition-all"
                          >
                            <Mail className="h-4 w-4" />
                            Continue with Email
                          </Button>
                        </motion.div>
                      ) : (
                        <motion.form
                          key="email"
                          onSubmit={handleSubmit}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-4"
                        >
                          <div className="space-y-4">
                            <div className="relative">
                              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                              <Input 
                                placeholder="College Email" 
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="h-14 pl-12 rounded-2xl bg-slate-50/50 border-slate-200 focus:ring-accent"
                                required
                              />
                            </div>
                            <div className="relative">
                              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                              <Input 
                                placeholder="Account Password" 
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="h-14 pl-12 rounded-2xl bg-slate-50/50 border-slate-200 focus:ring-accent"
                                required
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between px-1">
                            <button 
                              type="button"
                              onClick={() => setShowEmailForm(false)}
                              className="text-[11px] font-bold text-slate-500 hover:text-primary flex items-center gap-1.5 uppercase tracking-wider"
                            >
                              <ArrowLeft className="h-3 w-3" /> Back
                            </button>
                            <button 
                              type="button"
                              onClick={handleReset}
                              disabled={!email}
                              className="text-[11px] font-bold text-accent hover:underline uppercase tracking-wider disabled:opacity-50"
                            >
                              Forgot Password?
                            </button>
                          </div>

                          <Button 
                            type="submit"
                            disabled={loading}
                            className="w-full h-14 bg-primary text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/10"
                          >
                            {loading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></div> : 'Login Access'}
                          </Button>
                        </motion.form>
                      )}
                    </AnimatePresence>
                    
                    <div className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] py-2">
                       Verified via CSE Admin
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
              
              {/* Decorative elements */}
              <div className="absolute -top-12 -right-12 h-64 w-64 bg-accent/20 rounded-full blur-[100px] -z-10" />
              <div className="absolute -bottom-12 -left-12 h-48 w-48 bg-blue-400/20 rounded-full blur-[80px] -z-10" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] border border-slate-100 rounded-full -z-20 opacity-50" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 lg:py-40 bg-white relative">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6 mb-20 lg:mb-32">
            <h2 className="text-[10px] lg:text-xs font-black uppercase tracking-[0.3em] text-accent">Core Capabilities</h2>
            <h3 className="text-4xl lg:text-6xl font-black tracking-tighter text-primary">REDEFINING DEPARTMENTAL QUALITY.</h3>
            <p className="text-slate-500 font-medium text-lg leading-relaxed">
              We've built tools that help students provide data-driven feedback while giving leadership actionable insights via AI-powered analytics.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            {[
              { 
                icon: BarChart3, 
                title: "AI Analysis", 
                desc: "Every feedback is processed by Gemini AI to generate sentiment maps and improvement roadmaps for faculty members.",
                accent: "bg-blue-500"
              },
              { 
                icon: ShieldCheck, 
                title: "Anonymous & Secure", 
                desc: "Student UIDs are verified but feedback remains anonymous in administrative reports to ensure total honesty.",
                accent: "bg-emerald-500"
              },
              { 
                icon: Zap, 
                title: "Instant Impact", 
                desc: "Real-time dashboards allow HODs to identify bottlenecks instantly and implement pedagogical adjustments.",
                accent: "bg-amber-500"
              }
            ].map((f, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="p-10 lg:p-12 rounded-[2rem] bg-[#fcfcfc] border border-slate-100 hover:shadow-2xl hover:shadow-slate-200 transition-all duration-300 group"
              >
                <div className={`${f.accent} w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-inherit/20 mb-8 rotate-[-5deg] group-hover:rotate-0 transition-transform`}>
                  <f.icon className="h-7 w-7" />
                </div>
                <h4 className="text-xl lg:text-2xl font-black mb-4 uppercase tracking-tight">{f.title}</h4>
                <p className="text-slate-500 font-medium leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 lg:py-40 bg-slate-50 relative overflow-hidden">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1 relative">
               <div className="aspect-square bg-white rounded-[3rem] shadow-2xl overflow-hidden transform lg:rotate-[-6deg] relative z-10 p-8 flex flex-col justify-center">
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white">
                        <MessageSquare className="h-6 w-6" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm font-black uppercase tracking-widest text-primary">Department Pulse</div>
                        <div className="text-xs font-bold text-slate-400">Real-time Faculty Engagement</div>
                      </div>
                    </div>
                    <Separator className="bg-slate-100" />
                    <div className="space-y-4">
                       {[
                         { l: "Faculty Feedback", v: 92, c: "bg-blue-500" },
                         { l: "Lab Experience", v: 88, c: "bg-emerald-500" },
                         { l: "Course Content", v: 95, c: "bg-accent" }
                       ].map((item, i) => (
                         <div key={i} className="space-y-2">
                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                               <span>{item.l}</span>
                               <span>{item.v}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                               <motion.div 
                                 initial={{ width: 0 }}
                                 whileInView={{ width: `${item.v}%` }}
                                 className={`h-full ${item.c}`} 
                               />
                            </div>
                         </div>
                       ))}
                    </div>
                  </div>
               </div>
               <div className="absolute -top-10 -left-10 h-72 w-72 bg-accent/10 rounded-[3rem] blur-3xl" />
               <div className="absolute -bottom-10 -right-10 h-64 w-64 bg-primary/10 rounded-[3rem] blur-3xl" />
            </div>

            <div className="order-1 lg:order-2 space-y-8">
              <h2 className="text-[10px] lg:text-xs font-black uppercase tracking-[0.3em] text-accent">Our Vision</h2>
              <h3 className="text-4xl lg:text-7xl font-black tracking-tighter text-primary leading-none">TRANSPARENCY <br /> DRIVES EXCELLENCE.</h3>
              <p className="text-slate-500 font-medium text-lg lg:text-xl leading-relaxed">
                EduFeedback was founded on a simple principle: high-quality education requires high-fidelity data. We provide the bridge between student experience and institutional improvement.
              </p>
              
              <ul className="space-y-4">
                {[
                  "GDPR Compliant Anonymity",
                  "Department-Specific Metrics",
                  "Direct HOD Resolution Channel",
                  "AI-Driven Pedagogical Reports"
                ].map((text, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-600 font-bold uppercase tracking-widest text-[10px] lg:text-xs">
                    <CheckCircle2 className="h-5 w-5 text-accent" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Stats/Impact */}
      <section id="impact" className="py-24 bg-primary text-white overflow-hidden relative">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-4 gap-12 text-center">
            {[
              { lab: "Departments", val: "04" },
              { lab: "Verified Students", val: "500+" },
              { lab: "Feedback Logged", val: "2.5K" },
              { lab: "Accuracy Rate", val: "99%" },
            ].map((s, i) => (
              <div key={i} className="space-y-2">
                <div className="text-5xl lg:text-7xl font-black tracking-tighter text-accent">{s.val}</div>
                <div className="text-[10px] uppercase font-bold tracking-widest text-primary-foreground/50">{s.lab}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_70%)]" />
      </section>

      {/* Footer */}
      <footer className="py-20 bg-white border-t border-slate-100">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-12">
            <div className="space-y-4 text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start gap-3">
                <div className="bg-primary p-2 rounded-xl text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <span className="text-xl font-black tracking-tighter uppercase">Edu<span className="text-accent">Feedback</span></span>
              </div>
              <p className="text-slate-400 text-sm font-medium">© 2026 Department of CSE (AIML). All rights reserved.</p>
              <div className="flex items-center justify-center lg:justify-start gap-4">
                <button 
                  onClick={handleCopyLink}
                  className={cn(
                    "flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all px-4 py-2 rounded-full shadow-sm",
                    copied ? "bg-emerald-500 text-white" : "bg-accent/10 text-accent hover:text-primary hover:bg-accent/20"
                  )}
                >
                  {copied ? <CheckCircle2 className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? 'Copied URL!' : 'Copy Link for Mobile'}
                </button>
              </div>
            </div>
            
            <div className="flex gap-12 items-center">
               <div className="text-center group cursor-pointer">
                 <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-primary transition-colors">Admin Portal</div>
               </div>
               <div className="text-center group cursor-pointer">
                 <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-primary transition-colors">Documentation</div>
               </div>
               <div className="text-center group cursor-pointer">
                 <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-primary transition-colors">Support</div>
               </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

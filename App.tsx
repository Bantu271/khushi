/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate, NavLink, Link } from 'react-router-dom';
import { auth, db, googleProvider } from './firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { doc, getDoc, setDoc, getDocFromServer } from 'firebase/firestore';
import { UserProfile, OperationType } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import FeedbackForm from './components/FeedbackForm';
import Reports from './components/Reports';
import AdminDashboard from './components/AdminDashboard';
import { Button } from './components/ui/button';
import { cn, handleFirestoreError } from '@/lib/utils';
import { LogOut, User as UserIcon, LayoutDashboard, BarChart3, ShieldCheck, Menu, GraduationCap, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from './components/ui/card';
import { Sheet, SheetContent, SheetTrigger } from './components/ui/sheet';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [connError, setConnError] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedSubject, setSelectedSubject] = useState<any>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Test connection to Firestore
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
          setConnError(true);
        }
      }
    }
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoginError(null);
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            setUser(userDoc.data() as UserProfile);
          } else {
            const newUser: UserProfile = {
              uid: firebaseUser.uid,
              collegeUid: firebaseUser.email?.split('@')[0] || firebaseUser.uid.slice(0, 8),
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
              role: firebaseUser.email === 'banturam271@gmail.com' ? 'admin' : 'student',
              semester: 6,
            };
            await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
            setUser(newUser);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    if (loginLoading) return;
    setLoginLoading(true);
    setLoginError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Login Error:', error);
      if (error.code === 'auth/popup-blocked') {
        setLoginError('Sign-in popup was blocked by your browser. Please allow popups for this site and try again.');
      } else if (error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
        setLoginError('Sign-in was cancelled. Please try again.');
      } else {
        setLoginError('An error occurred during login. Please refresh and try again.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLoginEmail = async (email: string, pass: string) => {
    if (loginLoading) return;
    setLoginLoading(true);
    setLoginError(null);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Email Login Error:', error);
      if (error.code === 'auth/user-not-found') {
        try {
          await createUserWithEmailAndPassword(auth, email, pass);
          navigate('/dashboard');
        } catch (createErr: any) {
          setLoginError('User not found and could not create account.');
        }
      } else if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        setLoginError('Invalid email or password.');
      } else {
        setLoginError('Unable to sign in.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleResetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      console.error('Reset Error:', error);
      setLoginError('Could not send password reset email.');
    }
  };

  const handleLogout = () => {
    signOut(auth);
    navigate('/');
  };

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 mb-10 px-2 lg:px-4">
        <div className="bg-white p-1 rounded-lg">
          <GraduationCap className="h-6 w-6 text-primary" />
        </div>
        <span className="text-xl font-black tracking-tighter uppercase">AIML Portal</span>
      </div>

      <nav className="flex-1">
        <ul className="space-y-1">
          <li>
            <NavLink 
              to="/dashboard"
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) => cn(
                "flex items-center w-full justify-start gap-3 h-11 px-4 rounded-xl transition-all",
                isActive ? "bg-accent text-white shadow-lg shadow-accent/20 hover:bg-accent/90" : "text-primary-foreground/70 hover:bg-white/10 hover:text-white"
              )}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="font-bold uppercase tracking-wider text-[11px]">Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/reports"
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) => cn(
                "flex items-center w-full justify-start gap-3 h-11 px-4 rounded-xl transition-all",
                isActive ? "bg-accent text-white shadow-lg shadow-accent/20 hover:bg-accent/90" : "text-primary-foreground/70 hover:bg-white/10 hover:text-white"
              )}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="font-bold uppercase tracking-wider text-[11px]">Performance</span>
            </NavLink>
          </li>
          {user?.role === 'admin' && (
            <li>
              <NavLink 
                to="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) => cn(
                  "flex items-center w-full justify-start gap-3 h-11 px-4 rounded-xl transition-all",
                  isActive ? "bg-accent text-white shadow-lg shadow-accent/20 hover:bg-accent/90" : "text-primary-foreground/70 hover:bg-white/10 hover:text-white"
                )}
              >
                <ShieldCheck className="h-4 w-4" />
                <span className="font-bold uppercase tracking-wider text-[11px]">Admin Control</span>
              </NavLink>
            </li>
          )}
        </ul>
      </nav>

      <div className="mt-auto px-4 py-6 border-t border-white/10 text-[9px] text-primary-foreground/40 space-y-1 font-black uppercase tracking-[0.2em]">
        <p className="flex justify-between"><span>Node:</span> <span className="text-emerald-400">Secure</span></p>
        <p className="flex justify-between"><span>Ver:</span> <span className="text-primary-foreground/80">2.6.0-PRO</span></p>
      </div>
    </>
  );

  const Layout = ({ children, title }: { children: React.ReactNode, title: string }) => (
    <div className="flex h-screen bg-background text-foreground font-sans overflow-hidden">
      <aside className="hidden lg:flex w-64 bg-primary text-primary-foreground flex-col p-6 shrink-0 border-r border-white/5">
        <SidebarContent />
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 lg:h-20 border-b border-border bg-white flex items-center justify-between px-4 lg:px-8 shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <Button 
                variant="ghost" 
                size="icon" 
                className="lg:hidden h-10 w-10 text-primary"
                onClick={() => setIsMobileMenuOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </Button>
              <SheetContent side="left" className="w-[300px] bg-primary p-0 border-none">
                <div className="flex flex-col h-full p-6 text-primary-foreground">
                  <SidebarContent />
                </div>
              </SheetContent>
            </Sheet>

            <div>
              <h1 className="text-base lg:text-xl font-bold text-primary truncate">
                {title}
              </h1>
              <p className="hidden xs:block text-[10px] lg:text-xs text-muted-foreground font-medium">
                Semester {user?.semester || 6} • AIML Hub
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] lg:text-xs font-bold text-primary leading-none uppercase tracking-tight">UID: {user?.collegeUid}</span>
              <span className="text-[9px] lg:text-[10px] text-muted-foreground uppercase tracking-widest mt-1">{user?.name}</span>
            </div>
            <div className="h-8 w-8 lg:h-9 lg:w-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 overflow-hidden border border-slate-200">
              <UserIcon className="h-4 w-4 lg:h-5 lg:w-5" />
            </div>
            <Button variant="outline" size="icon" onClick={handleLogout} className="rounded-md h-8 w-8 border-slate-200 hover:bg-slate-50 text-slate-500">
              <LogOut className="h-3.5 w-3.5" />
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-[#fafafa]">
          <div className="p-4 lg:p-8">
            <div className="mx-auto max-w-6xl">
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-zinc-900 border-t-transparent mx-auto"></div>
          <p className="text-zinc-600 font-medium tracking-widest uppercase text-xs">Initializing Hub...</p>
          
          {connError && (
            <Card className="max-w-xs mx-auto border-rose-200 bg-rose-50 animate-in fade-in zoom-in duration-300">
              <CardContent className="p-4 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-xs font-bold text-rose-700 uppercase">Configuration Error</p>
                  <p className="text-[10px] text-rose-600 mt-1 leading-relaxed">
                    Could not connect to database. Please check your Firebase settings or internet connection.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route 
          path="/" 
          element={
            !user ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
                <Login 
                  onLogin={handleLogin} 
                  onLoginEmail={handleLoginEmail}
                  onResetPassword={handleResetPassword}
                  loading={loginLoading} 
                  error={loginError} 
                />
              </motion.div>
            ) : (
              <Navigate to="/dashboard" replace />
            )
          } 
        />

        <Route 
          path="/dashboard" 
          element={
            user ? (
              <Layout title="Faculty Analytics">
                <Dashboard 
                  user={user} 
                  onSelectSubject={(subj) => {
                    setSelectedSubject(subj);
                    navigate('/feedback');
                  }} 
                />
              </Layout>
            ) : <Navigate to="/" replace />
          } 
        />

        <Route 
          path="/feedback" 
          element={
            user ? (
              <Layout title="Feedback Entry">
                <FeedbackForm 
                  user={user} 
                  subject={selectedSubject} 
                  onBack={() => navigate('/dashboard')} 
                />
              </Layout>
            ) : <Navigate to="/" replace />
          } 
        />

        <Route 
          path="/reports" 
          element={
            user ? (
              <Layout title="Performance Reports">
                <Reports user={user} />
              </Layout>
            ) : <Navigate to="/" replace />
          } 
        />

        <Route 
          path="/admin" 
          element={
            user?.role === 'admin' ? (
              <Layout title="System Administration">
                <AdminDashboard user={user} />
              </Layout>
            ) : <Navigate to="/dashboard" replace />
          } 
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

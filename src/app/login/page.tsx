"use client"

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { Chrome, Mail, Loader2, AlertCircle, UserPlus, ShieldCheck, Phone } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  createUserWithEmailAndPassword 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  deleteDoc 
} from 'firebase/firestore';
import { useAuth, useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/**
 * Enhanced Login Page featuring Pre-vetted Auto-Enrollment.
 * Allows users in the Admin Directory to sign in without re-registering.
 */
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db || isLoading) return;
    
    setIsLoading(true);
    const sanitizedEmail = email.toLowerCase().trim();

    console.log(`[Samaritan Auth] Initiating access sequence for: ${sanitizedEmail}`);

    try {
      // 1. Attempt standard credential verification
      const userCredential = await signInWithEmailAndPassword(auth, sanitizedEmail, password);
      const user = userCredential.user;
      
      const profileDoc = await getDoc(doc(db, 'users', user.uid));
      const profileData = profileDoc.data();

      toast({
        title: "Access Granted",
        description: `Welcome back, ${profileData?.name || sanitizedEmail}.`,
      });

      if (profileData?.role === 'admin' || sanitizedEmail === 'aleey2501@gmail.com') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
      console.warn(`[Samaritan Auth] Initial verification failed: ${error.code}`);

      // 2. CHECK FOR PRE-VETTED STATUS
      // If the email is in the 'users' list or 'authorized_admins', we allow "Silent Activation"
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        try {
          const usersRef = collection(db, 'users');
          const q = query(usersRef, where('email', '==', sanitizedEmail));
          const querySnapshot = await getDocs(q);
          
          const adminDoc = await getDoc(doc(db, 'authorized_admins', sanitizedEmail));
          
          const isVetted = !querySnapshot.empty || adminDoc.exists() || 
                           sanitizedEmail === 'aleey2501@gmail.com' || 
                           sanitizedEmail === 'karaney734@gmail.com';

          if (isVetted) {
            console.log("[Samaritan Auth] Pre-vetted email detected. Attempting account activation...");
            
            // Activate account via Auto-Enrollment (Create Auth record linked to Firestore vetted data)
            try {
              const newUserCredential = await createUserWithEmailAndPassword(auth, sanitizedEmail, password);
              const newUser = newUserCredential.user;
              
              if (!querySnapshot.empty) {
                // Existing Firestore data found - sync with new UID
                const existingData = querySnapshot.docs[0].data();
                const existingId = querySnapshot.docs[0].id;
                
                await setDoc(doc(db, 'users', newUser.uid), {
                  ...existingData,
                  uid: newUser.uid,
                  updatedAt: new Date().toISOString()
                });
                
                // Cleanup placeholder record if it wasn't UID-keyed
                if (existingId !== newUser.uid) {
                  await deleteDoc(doc(db, 'users', existingId));
                }
              } else {
                // Admin-only entry creation
                await setDoc(doc(db, 'users', newUser.uid), {
                  uid: newUser.uid,
                  email: sanitizedEmail,
                  name: sanitizedEmail.split('@')[0],
                  role: 'admin',
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                });
              }

              toast({
                title: "Vetted Access Activated",
                description: "Your directory listing has been synchronized. Welcome to the network.",
              });
              
              router.push(adminDoc.exists() || sanitizedEmail === 'aleey2501@gmail.com' ? '/admin' : '/dashboard');
              return;
            } catch (signupError: any) {
              if (signupError.code === 'auth/email-already-in-use') {
                // If it exists in Auth but we got here, it was a wrong password
                toast({
                  variant: "destructive",
                  title: "Access Denied",
                  description: "The access key entered is incorrect for this registered account.",
                });
              } else {
                throw signupError;
              }
            }
          } else {
            // Not in directory, standard "no account" error
            toast({
              variant: "destructive",
              title: "Unauthorized Email",
              description: "We couldn't find your email in the vetted registry. Please sign up to join.",
            });
          }
        } catch (vettedError: any) {
          toast({
            variant: "destructive",
            title: "Verification Error",
            description: "Could not reach the Samaritan Registry. Check your connection.",
          });
        }
      } else if (error.code === 'auth/wrong-password') {
        toast({
          variant: "destructive",
          title: "Invalid Key",
          description: "The password provided does not match our records.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth || !db || isLoading) return;
    setIsLoading(true);
    
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const userEmail = user.email?.toLowerCase().trim() || '';

      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      // Check if they are in the admin list but haven't synced yet
      const adminDoc = await getDoc(doc(db, 'authorized_admins', userEmail));
      const isSystemAdmin = userEmail === 'aleey2501@gmail.com' || userEmail === 'karaney734@gmail.com' || adminDoc.exists();

      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          email: userEmail,
          name: user.displayName || 'New Member',
          role: isSystemAdmin ? 'admin' : 'seeker',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      } else if (isSystemAdmin && userDoc.data()?.role !== 'admin') {
        await setDoc(userDocRef, { role: 'admin' }, { merge: true });
      }

      toast({
        title: "Google Authorized",
        description: `Logged in as ${user.displayName || 'Member'}.`,
      });

      if (isSystemAdmin || userDoc.data()?.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        toast({
          variant: "destructive",
          title: "Universal Auth Failed",
          description: "Could not sync with your Google account.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md shadow-2xl border-none overflow-hidden rounded-[2.5rem]">
        <div className="bg-primary h-2 w-full" />
        <CardHeader className="space-y-2 text-center pt-10">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-sm">
              <PhoenixLogo className="h-10 w-10" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold text-foreground tracking-tight">Vetted Access</CardTitle>
          <CardDescription className="text-muted-foreground font-body">
            Verify credentials or activate your vetted directory account.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="font-bold text-[10px] uppercase tracking-[0.2em] px-1 text-muted-foreground">Official Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="representative@institution.org" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 border-muted bg-muted/20 focus-visible:ring-primary rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <Label htmlFor="password" title="password" className="font-bold text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Access Key</Label>
                <Link href="#" className="text-[10px] font-bold text-primary hover:underline uppercase tracking-tighter">Lost Access?</Link>
              </div>
              <Input 
                id="password" 
                type="password" 
                required 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 border-muted bg-muted/20 focus-visible:ring-primary rounded-xl"
              />
            </div>
            <Button type="submit" className="w-full h-14 font-bold bg-primary text-primary-foreground text-lg rounded-xl shadow-lg hover:scale-[1.02] transition-all" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <><Mail className="h-5 w-5 mr-2" /> Sign In by Email</>}
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-muted" />
            </div>
            <div className="relative flex justify-center text-[9px] uppercase">
              <span className="bg-white px-4 text-muted-foreground font-bold tracking-[0.3em]">Universal Sync</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="w-full h-14 gap-3 font-bold border-muted hover:bg-muted/10 rounded-xl" 
            onClick={handleGoogleLogin}
            disabled={isLoading}
          >
            <Chrome className="h-5 w-5 text-primary" /> Continue with Google
          </Button>
        </CardContent>
        <CardFooter className="flex flex-col gap-6 text-center pb-10">
          <div className="text-sm font-medium">
            <span className="text-muted-foreground">No recognized clearance?</span>{' '}
            <Link href="/signup" className="text-primary font-bold hover:underline flex items-center justify-center gap-1 mt-1">
              <UserPlus className="h-3.5 w-3.5" /> Join as Seeker or Partner
            </Link>
          </div>
          
          <Alert variant="default" className="bg-primary/5 border-primary/20 text-left rounded-2xl mx-4 shadow-sm">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <AlertTitle className="text-[10px] font-bold uppercase tracking-wider">Samaritan Protocol</AlertTitle>
            <AlertDescription className="text-[10px] leading-relaxed opacity-80">
              Users pre-registered in the Admin User Directory can activate their accounts here. For assistance, contact Admin at 0783648194 or 0768996758.
            </AlertDescription>
          </Alert>
        </CardFooter>
      </Card>
    </div>
  );
}

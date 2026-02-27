
"use client"

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { Chrome, Mail, Loader2, AlertCircle, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useAuth, useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/**
 * Enhanced Login Page featuring Dual-Method Authentication (Email + Google).
 * Optimized to prevent misleading 'invalid credentials' errors for registered users.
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

    // Verification Log: Tracks the email attempt for debugging registration state
    console.log(`[Samaritan Auth] Initiating login sequence for: ${sanitizedEmail}`);

    try {
      // Primary Auth Execution
      const userCredential = await signInWithEmailAndPassword(auth, sanitizedEmail, password);
      const user = userCredential.user;
      
      console.log(`[Samaritan Auth] Credentials verified for UID: ${user.uid}`);

      // Dynamic Admin Check: Verify email against fixed list OR authorized_admins collection
      const adminDocRef = doc(db, 'authorized_admins', sanitizedEmail);
      const adminDoc = await getDoc(adminDocRef);
      
      const isAuthorizedAdmin = 
        sanitizedEmail === 'aleey2501@gmail.com' || 
        sanitizedEmail === 'karaney734@gmail.com' || 
        adminDoc.exists();
      
      // Fetch user profile to determine correct redirection
      const profileDoc = await getDoc(doc(db, 'users', user.uid));
      const profileData = profileDoc.data();

      // If authorized as admin, ensure role is synchronized
      if (isAuthorizedAdmin) {
        await setDoc(doc(db, 'users', user.uid), { role: 'admin' }, { merge: true });
      }

      toast({
        title: "Access Granted",
        description: `Logged in as ${profileData?.name || sanitizedEmail}.`,
      });

      if (isAuthorizedAdmin || profileData?.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
      console.error(`[Samaritan Auth] Login Failure: ${error.code}`);
      
      let errorMessage = "Access denied. Please check your email and password.";
      
      // Specialized handling for account discovery to prevent user frustration
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') {
        errorMessage = "We couldn't find an account matching these details. If you haven't registered as a Seeker or Partner yet, please sign up first.";
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = "The access key entered is incorrect. Please try again or reset your key.";
      }

      toast({
        variant: "destructive",
        title: "Verification Failed",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth || !db || isLoading) return;
    setIsLoading(true);
    
    const provider = new GoogleAuthProvider();
    console.log("[Samaritan Auth] Initiating Google Universal Login...");

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const userEmail = user.email?.toLowerCase().trim() || '';

      // Check for Admin status
      const adminDoc = await getDoc(doc(db, 'authorized_admins', userEmail));
      const isAuthorizedAdmin = 
        userEmail === 'aleey2501@gmail.com' || 
        userEmail === 'karaney734@gmail.com' || 
        adminDoc.exists();

      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      // Initialize profile if it doesn't exist (ensures registration is final)
      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          email: userEmail,
          name: user.displayName || 'New User',
          role: isAuthorizedAdmin ? 'admin' : 'seeker',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      } else if (isAuthorizedAdmin) {
        await setDoc(userDocRef, { role: 'admin' }, { merge: true });
      }

      toast({
        title: "Google Authorized",
        description: `Welcome back, ${user.displayName || 'Member'}.`,
      });

      if (isAuthorizedAdmin) {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        console.error(`[Samaritan Auth] Google Auth Error: ${error.message}`);
        toast({
          variant: "destructive",
          title: "Universal Auth Failed",
          description: "Could not sync with your Google account. Please try email sign-in.",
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
            Verify credentials to enter the Samaritan Network.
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
              <UserPlus className="h-3.5 w-3.5" /> Register as Seeker or Partner
            </Link>
          </div>
          
          <Alert variant="default" className="bg-primary/5 border-primary/20 text-left rounded-2xl mx-4 shadow-sm">
            <AlertCircle className="h-4 w-4 text-primary" />
            <AlertTitle className="text-[10px] font-bold uppercase tracking-wider">Security Protocol</AlertTitle>
            <AlertDescription className="text-[10px] leading-relaxed opacity-80">
              New institutional profiles must be authorized by a system administrator before full vertical hub synchronization.
            </AlertDescription>
          </Alert>
        </CardFooter>
      </Card>
    </div>
  );
}


"use client"

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { Chrome, Mail, Apple, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useAuth, useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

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

    try {
      const userCredential = await signInWithEmailAndPassword(auth, sanitizedEmail, password);
      const user = userCredential.user;
      
      // Dynamic Admin Check: Verify email against fixed list OR authorized_admins collection
      const adminDocRef = doc(db, 'authorized_admins', sanitizedEmail);
      const adminDoc = await getDoc(adminDocRef);
      
      const isAuthorizedAdmin = 
        sanitizedEmail === 'aleey2501@gmail.com' || 
        sanitizedEmail === 'karaney734@gmail.com' || 
        adminDoc.exists();
      
      // If authorized, ensure their user profile reflects the admin role for the rest of the app
      if (isAuthorizedAdmin) {
        await setDoc(doc(db, 'users', user.uid), { role: 'admin' }, { merge: true });
      }

      toast({
        title: "Successfully logged in",
        description: `Welcome back!`,
      });

      if (isAuthorizedAdmin) {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
      // Improved error feedback for 'invalid-credential' which covers wrong email/password/not found
      let errorMessage = "Access denied. Please check your email and password or create an account if you haven't joined the Samaritan network yet.";
      
      if (error.code === 'auth/invalid-credential') {
        errorMessage = "Invalid credentials. If you are new, please register as a Seeker or Partner first.";
      }

      toast({
        variant: "destructive",
        title: "Authentication Failed",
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
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const userEmail = user.email?.toLowerCase().trim() || '';

      // Check admin status for Google login
      const adminDoc = await getDoc(doc(db, 'authorized_admins', userEmail));
      const isAuthorizedAdmin = 
        userEmail === 'aleey2501@gmail.com' || 
        userEmail === 'karaney734@gmail.com' || 
        adminDoc.exists();

      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists() || isAuthorizedAdmin) {
        await setDoc(userDocRef, {
          uid: user.uid,
          email: userEmail,
          name: user.displayName || 'New User',
          role: isAuthorizedAdmin ? 'admin' : (userDoc.exists() ? userDoc.data().role : 'seeker'),
          createdAt: userDoc.exists() ? userDoc.data().createdAt : new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      }

      toast({
        title: "Signed in with Google",
        description: `Welcome, ${user.displayName || 'User'}!`,
      });

      if (isAuthorizedAdmin) {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        toast({
          title: "Sign-in Cancelled",
          description: "The authentication window was closed. Please try again.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Google Sign-in Failed",
          description: error.message || "Could not complete Google authentication.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md shadow-2xl border-none">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-4">
            <PhoenixLogo className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-3xl font-headline font-bold">Welcome Back</CardTitle>
          <CardDescription className="text-muted-foreground font-body">
            Log in to your account to continue your Samaritan journey.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="m@example.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 border-muted"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="#" className="text-xs text-primary hover:underline">Forgot password?</Link>
              </div>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 border-muted"
              />
            </div>
            <Button type="submit" className="w-full h-12 font-bold bg-primary text-primary-foreground" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Sign In'}
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-muted" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground font-bold">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <Button 
              variant="outline" 
              className="h-12 gap-3 font-bold" 
              onClick={handleGoogleLogin}
              disabled={isLoading}
            >
              <Chrome className="h-5 w-5" /> Sign in with Google
            </Button>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center">
          <p className="text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link href="/signup" className="text-primary font-bold hover:underline">
              Create an account
            </Link>
          </p>
          
          <Alert variant="default" className="bg-primary/5 border-primary/20 mt-4 text-left">
            <AlertCircle className="h-4 w-4 text-primary" />
            <AlertTitle className="text-xs font-bold">New to the platform?</AlertTitle>
            <AlertDescription className="text-[10px]">
              If you haven't registered yet, please create an account first. For institutional representatives, ensure your organization is authorized in our registry.
            </AlertDescription>
          </Alert>

          <div className="bg-accent/5 p-4 rounded-lg text-xs text-muted-foreground text-left w-full mt-4">
            <p className="font-bold mb-1">Testing Credentials:</p>
            <p>Admin 1: aleey2501@gmail.com / 12tommy</p>
            <p>Admin 2: karaney734@gmail.com / 12karaney</p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

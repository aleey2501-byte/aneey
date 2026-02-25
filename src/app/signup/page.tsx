
"use client"

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Chrome } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useAuth, useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';

const CAREER_FIELDS = [
  "Banking & Finance", 
  "Medicine & Healthcare", 
  "Information Technology", 
  "Aviation & Logistics", 
  "Legal Services",
  "Agriculture",
  "Engineering",
  "Education",
  "Media",
  "Hospitality",
  "Security & Defense",
  "Construction & Built Environment",
  "Transport & Logistics",
  "Science & Research",
  "Social Sciences & Humanities",
  "Creative & Emerging Fields"
];

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState('seeker');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [field, setField] = useState('Banking & Finance');

  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;

    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords do not match",
        description: "Please ensure both passwords are identical.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Initialize the user profile in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        name: name,
        phone: phone,
        role: role,
        field: role === 'institution' ? field : null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      toast({
        title: "Account created!",
        description: "Welcome to The Job Samaritan.",
      });

      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "An error occurred during signup.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    if (!auth || !db) return;
    setIsLoading(true);
    
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          name: user.displayName || 'New User',
          role: role, // Use current selected role from tabs
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }

      toast({
        title: "Signed up with Google",
        description: `Welcome, ${user.displayName || 'User'}!`,
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Google Sign-up Failed",
        description: error.message || "Could not complete Google authentication.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-2xl shadow-2xl border-none">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <PhoenixLogo className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-3xl font-headline font-bold">Create Your Account</CardTitle>
          <CardDescription className="text-muted-foreground">Join the Samaritan network as a Seeker, Institution, or University.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="seeker" className="w-full mb-8" onValueChange={setRole}>
            <TabsList className="grid w-full grid-cols-3 h-12">
              <TabsTrigger value="seeker">Job Seeker</TabsTrigger>
              <TabsTrigger value="institution">Institution</TabsTrigger>
              <TabsTrigger value="university">University Hub</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="mb-8">
            <Button 
              variant="outline" 
              className="w-full h-12 gap-3 font-bold" 
              onClick={handleGoogleSignup}
              disabled={isLoading}
            >
              <Chrome className="h-5 w-5" /> Sign up with Google
            </Button>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-muted" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground font-bold">Or register with email</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">{role === 'seeker' ? 'Full Name' : 'Institution Name'}</Label>
                <Input 
                  id="name" 
                  placeholder={role === 'seeker' ? 'John Doe' : 'Acme Corp Ltd.'} 
                  required 
                  className="h-12"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input 
                  id="phone" 
                  type="tel" 
                  placeholder="+254 700 000 000" 
                  required 
                  className="h-12" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="contact@example.com" 
                required 
                className="h-12" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  required 
                  className="h-12" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Confirm Password</Label>
                <Input 
                  id="confirm" 
                  type="password" 
                  required 
                  className="h-12" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            {role === 'institution' && (
              <div className="space-y-2">
                <Label htmlFor="field">Career Field Vertical</Label>
                <select 
                  className="w-full h-12 px-3 border border-input rounded-md bg-background"
                  value={field}
                  onChange={(e) => setField(e.target.value)}
                >
                  {CAREER_FIELDS.map(f => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
                <p className="text-[10px] text-muted-foreground">Choosing a field grants you access to specific Private Hubs.</p>
              </div>
            )}

            <Button type="submit" className="w-full h-14 bg-primary text-primary-foreground font-bold text-lg" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Complete Registration'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center border-t py-6">
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-primary font-bold hover:underline">
              Log in here
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

"use client"

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { Chrome, Mail, Apple, Github, ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Developer account logic as requested
    const devAccounts = [
      { email: 'aleey2501@gmail.com', pass: '12tommy' },
      { email: 'karaney734@gmail.com', pass: '12karaney' }
    ];

    setTimeout(() => {
      const match = devAccounts.find(acc => acc.email === email && acc.pass === password);
      if (match) {
        // Mock session and redirect
        router.push('/pigeon-hole');
      } else {
        // For demo purposes, allow any redirect or just navigate
        router.push('/browse');
      }
      setIsLoading(false);
    }, 1500);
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

          <div className="grid grid-cols-3 gap-4">
            <Button variant="outline" className="h-12">
              <Chrome className="h-5 w-5" />
            </Button>
            <Button variant="outline" className="h-12">
              <Apple className="h-5 w-5" />
            </Button>
            <Button variant="outline" className="h-12">
              <Mail className="h-5 w-5" />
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
          <div className="bg-accent/5 p-4 rounded-lg text-xs text-muted-foreground text-left">
            <p className="font-bold mb-1">Developer Accounts:</p>
            <p>Email: aleey2501@gmail.com / Pass: 12tommy</p>
            <p>Email: karaney734@gmail.com / Pass: 12karaney</p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

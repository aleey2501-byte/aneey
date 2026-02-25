"use client"

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState('seeker');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      // Logic for successful sign up would go here
    }, 1500);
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

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">{role === 'seeker' ? 'Full Name' : 'Institution Name'}</Label>
                <Input id="name" placeholder={role === 'seeker' ? 'John Doe' : 'Acme Corp Ltd.'} required className="h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" placeholder="+254 700 000 000" required className="h-12" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="contact@example.com" required className="h-12" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required className="h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Confirm Password</Label>
                <Input id="confirm" type="password" required className="h-12" />
              </div>
            </div>

            {role === 'institution' && (
              <div className="space-y-2">
                <Label htmlFor="field">Career Field Vertical</Label>
                <select className="w-full h-12 px-3 border border-input rounded-md bg-background">
                  <option>Banking & Finance</option>
                  <option>Medicine & Healthcare</option>
                  <option>Information Technology</option>
                  <option>Aviation & Logistics</option>
                  <option>Legal Services</option>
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

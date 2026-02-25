"use client"

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Lock, Users, MessageSquare, Briefcase, Zap } from 'lucide-react';
import Link from 'next/link';

export default function PrivateHubPage() {
  const hubs = [
    { name: "Banking & Finance Vertical", members: "1.2k", icon: <Briefcase className="h-6 w-6" />, color: "bg-blue-500" },
    { name: "Medical Practitioners Hub", members: "800", icon: <ShieldCheck className="h-6 w-6" />, color: "bg-red-500" },
    { name: "IT & Software Engineering", members: "2.5k", icon: <Zap className="h-6 w-6" />, color: "bg-yellow-500" },
    { name: "Aviation Professionals", members: "450", icon: <Users className="h-6 w-6" />, color: "bg-primary" },
  ];

  return (
    <div className="min-h-screen bg-muted/30 py-16 px-4">
      <div className="container mx-auto">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <div className="h-16 w-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-5xl font-headline font-bold mb-6">Private Career Hubs</h1>
          <p className="text-xl text-muted-foreground font-body">
            Secure, industry-specific spaces for professionals to collaborate, share internal vacancies, and discuss institutional challenges.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-20">
          {hubs.map((hub, i) => (
            <Card key={i} className="group hover:shadow-2xl transition-all border-none shadow-sm overflow-hidden">
              <CardHeader className="flex flex-row items-center gap-4 bg-white">
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center text-white ${hub.color}`}>
                  {hub.icon}
                </div>
                <div>
                  <CardTitle className="text-xl font-headline font-bold">{hub.name}</CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <Users className="h-3 w-3" /> {hub.members} active professionals
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="py-6">
                <p className="text-muted-foreground text-sm mb-6">
                  Access field-specific 'Pass-out' inquiries, secondment opportunities, and private industry discussions.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-muted px-2 py-1 rounded">Vetted Members Only</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-muted px-2 py-1 rounded">Institutional Access</span>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/10">
                <Button className="w-full bg-foreground text-background hover:bg-primary hover:text-primary-foreground font-bold">
                  Request Access
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="bg-foreground text-background p-8 md:p-16 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="grid md:grid-cols-3 gap-12 items-center relative z-10">
            <div className="md:col-span-2">
              <h2 className="text-4xl font-headline font-bold mb-6">Why Join a Private Hub?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h4 className="font-bold text-primary flex items-center gap-2"><MessageSquare className="h-4 w-4" /> Vertical Networking</h4>
                  <p className="text-sm text-muted-foreground">Directly communicate with HR and leadership in your specific industry vertical.</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-primary flex items-center gap-2"><Briefcase className="h-4 w-4" /> Stealth Job Opportunities</h4>
                  <p className="text-sm text-muted-foreground">Access vacancies that are only posted within the institutional network before going public.</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-primary flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Professional Vetting</h4>
                  <p className="text-sm text-muted-foreground">Every member is verified through their institutional or academic background.</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-primary flex items-center gap-2"><Zap className="h-4 w-4" /> Problem Solving</h4>
                  <p className="text-sm text-muted-foreground">Help institutions solve industry-wide problems and showcase your expertise.</p>
                </div>
              </div>
            </div>
            <div className="text-center md:text-right">
              <Link href="/signup">
                <Button size="lg" className="h-16 px-10 text-lg font-bold bg-primary text-primary-foreground hover:scale-105 transition-all shadow-xl rounded-2xl">
                  Get Started Today
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

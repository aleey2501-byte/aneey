
"use client"

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Building2, GraduationCap, Handshake, PlusCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function InstitutionsPage() {
  return (
    <div className="container mx-auto py-16 px-4 min-h-[80vh] flex flex-col justify-center">
      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
          <Building2 className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-5xl md:text-6xl font-headline font-bold mb-6 tracking-tight">Institutional Network</h1>
        <p className="text-xl text-muted-foreground font-body max-w-2xl mx-auto">
          Manage collaborative partnerships, bridge academic gaps, and register your organization to join Kenya's leading institutional ecosystem.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto w-full">
        {/* Institution to Institution */}
        <Link href="/private-hub" className="group">
          <Card className="h-full border-none bg-muted/30 hover:bg-primary transition-all duration-500 rounded-[2.5rem] overflow-hidden group-hover:shadow-2xl group-hover:-translate-y-2">
            <CardContent className="p-10 flex flex-col items-center text-center h-full">
              <div className="mb-8 p-5 bg-background rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-500 text-primary">
                <Handshake className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-headline font-bold mb-4 group-hover:text-primary-foreground">Institution to Institution</h3>
              <p className="text-muted-foreground mb-8 flex-1 leading-relaxed group-hover:text-primary-foreground/80">
                Foster inter-institutional collaboration, staff secondment, and shared industry challenges across verticals.
              </p>
              <Button variant="outline" className="w-full h-12 rounded-xl border-primary text-primary group-hover:bg-white group-hover:text-primary group-hover:border-white font-bold uppercase tracking-widest text-xs">
                Enter Private Hubs <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </Link>

        {/* Institution to University */}
        <Link href="/universities" className="group">
          <Card className="h-full border-none bg-muted/30 hover:bg-accent transition-all duration-500 rounded-[2.5rem] overflow-hidden group-hover:shadow-2xl group-hover:-translate-y-2">
            <CardContent className="p-10 flex flex-col items-center text-center h-full">
              <div className="mb-8 p-5 bg-background rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-500 text-accent">
                <GraduationCap className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-headline font-bold mb-4 group-hover:text-accent-foreground">Institution to University</h3>
              <p className="text-muted-foreground mb-8 flex-1 leading-relaxed group-hover:text-accent-foreground/80">
                Access learner profiles for placements, internships, and direct talent sourcing from higher learning centers.
              </p>
              <Button variant="outline" className="w-full h-12 rounded-xl border-accent text-accent group-hover:bg-white group-hover:text-accent group-hover:border-white font-bold uppercase tracking-widest text-xs">
                Explore Universities <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </Link>

        {/* Register Institution */}
        <Link href="/signup?role=institution" className="group">
          <Card className="h-full border-none bg-muted/30 hover:bg-foreground transition-all duration-500 rounded-[2.5rem] overflow-hidden group-hover:shadow-2xl group-hover:-translate-y-2">
            <CardContent className="p-10 flex flex-col items-center text-center h-full">
              <div className="mb-8 p-5 bg-background rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-500 text-primary">
                <PlusCircle className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-headline font-bold mb-4 group-hover:text-background">Register Institution</h3>
              <p className="text-muted-foreground mb-8 flex-1 leading-relaxed group-hover:text-background/80">
                Join the network to post vacancies, find collaborators, and access specialized career verticals.
              </p>
              <Button variant="outline" className="w-full h-12 rounded-xl border-foreground text-foreground group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary font-bold uppercase tracking-widest text-xs">
                Join the Network <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="mt-20 text-center">
        <p className="text-sm text-muted-foreground font-medium uppercase tracking-[0.2em]">
          Empowering Kenya's Institutional Ecosystem
        </p>
      </div>
    </div>
  );
}

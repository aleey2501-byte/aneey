"use client"

import React from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from '@/components/ui/accordion';
import { ArrowLeft, MapPin, Briefcase, GraduationCap, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CAREER_FIELDS, DISCIPLINE_MAPPING } from '@/services/data-service';
import { AnimatedCounter } from '@/components/animated-counter';

export default function CountyHubPage() {
  const { countyName } = useParams();
  const decodedCounty = decodeURIComponent(countyName as string);

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href="/counties">
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Counties
        </Button>
      </Link>

      <div className="flex flex-col md:flex-row items-center gap-8 mb-16 p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10">
        <div className="h-24 w-24 bg-primary rounded-3xl flex items-center justify-center text-primary-foreground shadow-lg phoenix-glow">
          <MapPin className="h-12 w-12" />
        </div>
        <div>
          <h1 className="text-5xl font-headline font-bold mb-2">{decodedCounty} Career Hub</h1>
          <p className="text-xl text-muted-foreground">Connecting local talent with regional institutional opportunities.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-headline font-bold">Career Verticals & Disciplines</h2>
            <div className="h-1 w-24 bg-primary rounded-full hidden md:block" />
          </div>

          <Accordion type="single" collapsible className="w-full space-y-4">
            {CAREER_FIELDS.map((field) => (
              <AccordionItem key={field} value={field} className="border rounded-2xl px-6 bg-white shadow-sm overflow-hidden">
                <AccordionTrigger className="hover:no-underline py-6 group">
                  <div className="flex items-center gap-4 text-left">
                    <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center text-primary group-data-[state=open]:bg-primary group-data-[state=open]:text-primary-foreground transition-colors">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <span className="text-xl font-bold">{field}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                    {DISCIPLINE_MAPPING[field]?.map((discipline) => (
                      <Link 
                        key={discipline} 
                        href={`/counties/${encodeURIComponent(decodedCounty)}/${encodeURIComponent(discipline)}`}
                      >
                        <div className="group flex items-center justify-between p-4 rounded-xl border border-muted hover:border-primary hover:bg-primary/5 transition-all cursor-pointer">
                          <span className="font-medium text-sm group-hover:text-primary">{discipline}</span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none bg-muted/30 p-8 rounded-[2rem]">
            <CardHeader className="p-0 mb-6">
              <CardTitle className="font-headline text-2xl">Regional Statistics</CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Active Institutions</p>
                <p className="text-3xl font-headline font-bold">
                  <AnimatedCounter value="42" />
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Open Vacancies</p>
                <p className="text-3xl font-headline font-bold text-primary">
                  <AnimatedCounter value="124" />
                </p>
              </div>
              <div className="pt-6 border-t border-muted-foreground/10">
                <Button className="w-full bg-foreground text-background font-bold h-12 rounded-xl">Download County Report</Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-accent/5 p-8 rounded-[2rem] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
            <div className="relative z-10">
              <GraduationCap className="h-10 w-10 text-accent mb-4" />
              <h3 className="font-headline font-bold text-xl mb-2">University Connect</h3>
              <p className="text-sm text-muted-foreground mb-6">Local institutions can view graduate profiles from universities in {decodedCounty}.</p>
              <Link href="/universities">
                <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent hover:text-white font-bold rounded-xl">Explore University Hub</Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

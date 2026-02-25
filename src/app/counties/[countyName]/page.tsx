
"use client"

import React from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Briefcase, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CAREER_FIELDS } from '@/services/data-service';

export default function CountyCareerFieldsPage() {
  const { countyName } = useParams();
  const decodedCounty = decodeURIComponent(countyName as string);

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href="/institutions">
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Counties
        </Button>
      </Link>

      <div className="mb-12">
        <h1 className="text-5xl font-headline font-bold mb-4">Career Hubs in {decodedCounty}</h1>
        <p className="text-xl text-muted-foreground font-body">
          Select a career field to view registered institutions in {decodedCounty}.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CAREER_FIELDS.map((field) => (
          <Link key={field} href={`/counties/${encodeURIComponent(decodedCounty)}/field/${encodeURIComponent(field)}`}>
            <Card className="hover:shadow-xl transition-all border-muted group cursor-pointer overflow-hidden">
              <CardContent className="p-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Briefcase className="h-6 w-6" />
                  </div>
                  <span className="font-bold text-lg">{field}</span>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

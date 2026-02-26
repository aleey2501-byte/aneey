
"use client"

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Briefcase, 
  Stethoscope, 
  Wheat, 
  HardHat, 
  Zap, 
  Scale, 
  GraduationCap, 
  Palette, 
  Truck, 
  ShieldCheck, 
  Globe, 
  ArrowLeft, 
  ChevronRight,
  LayoutGrid
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CAREER_FIELDS } from '@/services/data-service';

export default function InstitutionalSectorsPage() {
  // Mapping icons to fields for a more professional look
  const getFieldIcon = (field: string) => {
    if (field.includes('Banking')) return <Briefcase className="h-6 w-6" />;
    if (field.includes('Health') || field.includes('Medical')) return <Stethoscope className="h-6 w-6" />;
    if (field.includes('Agriculture')) return <Wheat className="h-6 w-6" />;
    if (field.includes('Engineering')) return <HardHat className="h-6 w-6" />;
    if (field.includes('IT') || field.includes('Computer')) return <Zap className="h-6 w-6" />;
    if (field.includes('Law')) return <Scale className="h-6 w-6" />;
    if (field.includes('Education')) return <GraduationCap className="h-6 w-6" />;
    if (field.includes('Arts')) return <Palette className="h-6 w-6" />;
    if (field.includes('Transport')) return <Truck className="h-6 w-6" />;
    if (field.includes('Security')) return <ShieldCheck className="h-6 w-6" />;
    return <Globe className="h-6 w-6" />;
  };

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href="/institutions">
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Network Hub
        </Button>
      </Link>

      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
          <LayoutGrid className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-6">Institutional Sectors</h1>
        <p className="text-xl text-muted-foreground font-body max-w-2xl mx-auto">
          Select a career field to explore vetted institutions, industry leaders, and potential partners in that vertical.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto mb-20">
        {CAREER_FIELDS.map((field, i) => (
          <Link key={i} href={`/institutions/directory/${encodeURIComponent(field)}`}>
            <Card className="group hover:shadow-2xl transition-all duration-500 border-none shadow-sm overflow-hidden flex flex-col hover:-translate-y-2 cursor-pointer bg-white">
              <CardHeader className="flex flex-row items-center gap-4 pb-6">
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500 shadow-inner">
                  {getFieldIcon(field)}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg font-headline font-bold group-hover:text-primary transition-colors">{field}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 font-medium mt-1">
                    Industry Vertical
                  </CardDescription>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-1" />
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}


"use client"

import React from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Building2, MapPin, ArrowRight, ArrowLeft, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { INSTITUTIONS } from '@/services/data-service';
import { Badge } from '@/components/ui/badge';

const PROFESSIONAL_DISCIPLINES = [
  "Accounting", "Finance", "Banking", "Economics", "Actuarial Science", 
  "Business Administration", "Entrepreneurship", "Procurement & Supply Chain Management", 
  "Human Resource Management", "Marketing", "Insurance", "International Business"
];

export default function CountyInstitutionsPage() {
  const { countyName } = useParams();
  const decodedCounty = decodeURIComponent(countyName as string);
  
  const countyInstitutions = INSTITUTIONS.filter(inst => 
    inst.county.toLowerCase() === decodedCounty.toLowerCase()
  );

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href="/counties">
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Counties
        </Button>
      </Link>

      <div className="mb-12">
        <h1 className="text-5xl font-headline font-bold mb-4">Institutions in {decodedCounty}</h1>
        <p className="text-xl text-muted-foreground font-body">
          {countyInstitutions.length} registered institutions found in this county.
        </p>
      </div>

      {/* Targeted Professional Disciplines Card */}
      <Card className="mb-12 bg-primary/5 border-primary/20 overflow-hidden shadow-sm">
        <CardContent className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary/10 rounded-lg">
              <GraduationCap className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-2xl font-headline font-bold">Targeted Professional Disciplines in {decodedCounty}</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {PROFESSIONAL_DISCIPLINES.map((discipline) => (
              <Link 
                key={discipline} 
                href={`/counties/${encodeURIComponent(decodedCounty)}/${encodeURIComponent(discipline)}`}
                className="group"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-white/50 p-2 rounded border border-muted/50 hover:border-primary hover:bg-primary/5 hover:text-primary transition-all">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {discipline}
                  <ArrowRight className="h-3 w-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted-foreground italic font-medium">
            Select a discipline above to see institutions and vacancies specialized in that field within {decodedCounty}.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {countyInstitutions.map((inst) => (
          <Card key={inst.id} className="group hover:shadow-xl transition-all border-muted overflow-hidden">
            <div className="h-32 bg-muted relative overflow-hidden">
               <img 
                src={`https://picsum.photos/seed/${inst.imageSeed}/600/400`} 
                alt={inst.name}
                className="object-cover w-full h-full opacity-60 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 right-4">
                <Badge className="bg-white/80 text-foreground backdrop-blur-sm border-none">{inst.sector}</Badge>
              </div>
            </div>
            <CardHeader className="pt-6">
              <CardTitle className="text-xl font-headline font-bold">{inst.name}</CardTitle>
              <div className="flex items-center text-sm text-muted-foreground gap-1">
                <MapPin className="h-3 w-3" /> {inst.location}, Kenya
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {inst.description}
              </p>
            </CardContent>
            <CardFooter className="pt-0">
              <Link href={`/institutions/${inst.id}/vacancies`} className="w-full">
                <Button variant="outline" className="w-full hover:bg-primary hover:text-primary-foreground gap-2 group">
                  View Vacancies Table <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      {countyInstitutions.length === 0 && (
        <div className="text-center py-24 bg-muted/20 rounded-3xl border border-dashed">
          <Building2 className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-2">No institutions registered yet</h2>
          <p className="text-muted-foreground mb-8">We are working on expanding our institutional network in {decodedCounty}.</p>
          <Link href="/signup?role=institution">
            <Button className="bg-primary">Register Your Institution</Button>
          </Link>
        </div>
      )}
    </div>
  );
}


"use client"

import React from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Building2, MapPin, ArrowRight, ArrowLeft, Briefcase, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { INSTITUTIONS, JOBS as STATIC_JOBS } from '@/services/data-service';
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

export default function CountyDisciplineInstitutionsPage() {
  const { countyName, discipline } = useParams();
  const decodedCounty = decodeURIComponent(countyName as string);
  const decodedDiscipline = decodeURIComponent(discipline as string);
  const db = useFirestore();
  
  // Fetch real-time jobs in this county for this discipline - Aligned with job_vacancies
  const jobsRef = useMemoFirebase(() => (db ? collection(db, 'job_vacancies') : null), [db]);
  const jobsQuery = useMemoFirebase(() => {
    if (!jobsRef || !decodedCounty || !decodedDiscipline) return null;
    return query(jobsRef, where('county', '==', decodedCounty), where('discipline', '==', decodedDiscipline));
  }, [jobsRef, decodedCounty, decodedDiscipline]);
  
  const { data: dbJobs, isLoading: jobsLoading } = useCollection(jobsQuery);

  const matchingInstitutions = React.useMemo(() => {
    return INSTITUTIONS.filter(inst => {
      const isSameCounty = inst.county.toLowerCase() === decodedCounty.toLowerCase();
      // An institution matches if it's in the county and has either static or real-time jobs
      const hasStaticJobs = STATIC_JOBS.some(job => 
        job.company.toLowerCase().includes(inst.name.toLowerCase()) && 
        (job.field.toLowerCase().includes(decodedDiscipline.toLowerCase()) || 
         job.discipline?.toLowerCase() === decodedDiscipline.toLowerCase())
      );
      const hasRealJobs = dbJobs?.some(job => 
        job.company.toLowerCase().includes(inst.name.toLowerCase())
      );
      return isSameCounty && (hasStaticJobs || hasRealJobs || inst.sector.includes(decodedDiscipline));
    });
  }, [dbJobs, decodedCounty, decodedDiscipline]);

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href={`/counties/${encodeURIComponent(decodedCounty)}`}>
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to {decodedCounty} Hub
        </Button>
      </Link>

      <div className="mb-12">
        <h1 className="text-5xl font-headline font-bold mb-4">{decodedDiscipline} in {decodedCounty}</h1>
        <p className="text-xl text-muted-foreground font-body">
          Explore registered institutions and real-time vacancies in {decodedCounty} for {decodedDiscipline}.
        </p>
      </div>

      {jobsLoading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {matchingInstitutions.map((inst) => (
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
                <Button className="w-full bg-primary text-primary-foreground font-bold gap-2 group">
                  View Vacancies <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      {!jobsLoading && matchingInstitutions.length === 0 && (
        <div className="text-center py-24 bg-muted/20 rounded-3xl border border-dashed">
          <Briefcase className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-2">No matching institutions</h2>
          <p className="text-muted-foreground mb-8">There are currently no institutions in {decodedCounty} with registered {decodedDiscipline} listings.</p>
          <Link href="/browse">
            <Button variant="outline">Browse All Global Vacancies</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

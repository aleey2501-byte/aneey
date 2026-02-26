"use client"

import React from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Building2, MapPin, Briefcase, Zap, ArrowLeft, Clock, Map, GraduationCap, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { JOBS as STATIC_JOBS, DISCIPLINE_MAPPING } from '@/services/data-service';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { AnimatedCounter } from '@/components/animated-counter';

export default function FieldJobsPage() {
  const { field } = useParams();
  const decodedField = decodeURIComponent(field as string);
  const db = useFirestore();

  // Fetch Firestore jobs for this field - Aligned with job_vacancies collection
  const jobsRef = useMemoFirebase(() => (db ? collection(db, 'job_vacancies') : null), [db]);
  const jobsQuery = useMemoFirebase(() => {
    if (!jobsRef || !decodedField) return null;
    return query(jobsRef, where('field', '==', decodedField));
  }, [jobsRef, decodedField]);
  
  const { data: dbJobs, isLoading: jobsLoading } = useCollection(jobsQuery);

  const allJobs = React.useMemo(() => {
    const staticFieldJobs = STATIC_JOBS.filter(job => 
      job.field.toLowerCase().includes(decodedField.toLowerCase())
    );
    return [...(dbJobs || []), ...staticFieldJobs];
  }, [dbJobs, decodedField]);

  // Find targeted disciplines for this career field
  const matchedCategory = Object.keys(DISCIPLINE_MAPPING).find(key => 
    key.toLowerCase() === decodedField.toLowerCase() ||
    decodedField.toLowerCase().includes(key.toLowerCase()) ||
    key.toLowerCase().includes(decodedField.toLowerCase())
  );
  
  const targetedDisciplines = matchedCategory ? DISCIPLINE_MAPPING[matchedCategory] : null;

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <Link href="/browse">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to All Jobs
          </Button>
        </Link>
        <Link href="/counties">
          <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold gap-2 rounded-full px-6 shadow-md transition-all">
            <Map className="h-4 w-4" /> View all opportunities by county
          </Button>
        </Link>
      </div>

      <div className="mb-12">
        <h1 className="text-5xl font-headline font-bold mb-4">Recent {decodedField} Opportunities</h1>
        <p className="text-xl text-muted-foreground font-body">
          <AnimatedCounter value={allJobs.length} /> active roles found in the {decodedField} sector.
        </p>
      </div>

      {targetedDisciplines && (
        <Card className="mb-12 bg-primary/5 border-primary/20 overflow-hidden shadow-sm">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary/10 rounded-lg">
                <GraduationCap className="h-6 w-6 text-primary" />
              </div>
              <h2 className="text-2xl font-headline font-bold">Targeted Professional Disciplines</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {targetedDisciplines.map((discipline) => (
                <div key={discipline} className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-white/50 p-2 rounded border border-muted/50">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {discipline}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {jobsLoading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {allJobs.map((job, idx) => (
          <Card key={job.id || idx} className="hover:shadow-xl transition-all border-muted/50 group overflow-hidden">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-1/4 bg-muted/30 p-8 flex flex-col items-center justify-center border-r border-muted/50">
                  <div className="h-20 w-20 bg-white rounded-2xl shadow-md flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Building2 className="h-10 w-10 text-primary" />
                  </div>
                  <p className="font-bold text-center">{job.company}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3" /> {job.location}, {job.county}
                  </p>
                </div>
                <div className="flex-1 p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <h3 className="text-2xl font-headline font-bold group-hover:text-primary transition-colors">{job.title}</h3>
                    <div className="flex gap-2">
                      <Badge variant="secondary">{job.employmentType || job.type}</Badge>
                      <Badge variant="outline" className="flex items-center gap-1"><Clock className="h-3 w-3" /> {job.posted || 'Recently'}</Badge>
                    </div>
                  </div>
                  <p className="text-muted-foreground mb-6 leading-relaxed">{job.description}</p>
                  
                  {job.skills && job.skills.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                        <Zap className="h-3.5 w-3.5 text-accent" /> Essential Skills Needed:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {job.skills.map((skill: string) => (
                          <Badge key={skill} className="bg-primary/5 text-primary border-primary/10">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-8 flex justify-end gap-3">
                    <Link href={job.id && job.id.length > 5 ? `/apply/${job.id}` : '#'}>
                      <Button className="bg-primary text-primary-foreground font-bold px-8">Apply Now</Button>
                    </Link>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {!jobsLoading && allJobs.length === 0 && (
          <div className="text-center py-32 bg-muted/20 rounded-3xl border border-dashed">
            <Briefcase className="h-20 w-20 text-muted-foreground/30 mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-2">No jobs in {decodedField} right now</h2>
            <p className="text-muted-foreground mb-8">Try searching for other career fields or sign up for alerts.</p>
            <Link href="/browse">
              <Button size="lg" className="bg-primary">Browse All Opportunities</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
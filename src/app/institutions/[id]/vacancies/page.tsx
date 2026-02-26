
"use client"

import React from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Building2, MapPin, Briefcase, ArrowLeft, Zap, ExternalLink, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { INSTITUTIONS, JOBS } from '@/services/data-service';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

export default function InstitutionVacanciesTablePage() {
  const { id } = useParams();
  const db = useFirestore();
  
  const institution = INSTITUTIONS.find(inst => inst.id === id);
  
  // Static jobs filter
  const staticVacancies = JOBS.filter(job => 
    job.company.toLowerCase().includes(institution?.name.toLowerCase() || '')
  );

  // Firestore jobs filter (real-time) - Aligned with job_vacancies
  const jobsRef = useMemoFirebase(() => (db ? collection(db, 'job_vacancies') : null), [db]);
  const jobsQuery = useMemoFirebase(() => {
    if (!jobsRef || !institution?.name) return null;
    return query(jobsRef, where('company', '==', institution.name));
  }, [jobsRef, institution?.name]);
  
  const { data: dbVacancies, isLoading: jobsLoading } = useCollection(jobsQuery);

  const allVacancies = React.useMemo(() => {
    return [...staticVacancies, ...(dbVacancies || [])];
  }, [staticVacancies, dbVacancies]);

  if (!institution) {
    return (
      <div className="container mx-auto py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">Institution not found</h1>
        <Button asChild><Link href="/institutions">Back to Network</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-6">
          <div className="h-20 w-20 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-sm border border-primary/20">
            <Building2 className="h-10 w-10" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">{institution.name}</h1>
            <p className="text-muted-foreground flex items-center gap-1">
              <MapPin className="h-4 w-4" /> {institution.location}, {institution.county} County
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link href={`/counties/${encodeURIComponent(institution.county)}`}>
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Back to County Hub
            </Button>
          </Link>
          <Button className="bg-primary text-primary-foreground gap-2">
            <ExternalLink className="h-4 w-4" /> Share Vacancies
          </Button>
        </div>
      </div>

      <Card className="border-none shadow-xl overflow-hidden mb-12">
        <CardHeader className="bg-muted/30 border-b">
          <CardTitle className="font-headline text-2xl">Official Vacancy Table</CardTitle>
          <CardDescription>Comprehensive list of open positions and essential skills at {institution.name}.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/10">
              <TableRow>
                <TableHead className="w-[300px]">Position Title</TableHead>
                <TableHead>Career Field</TableHead>
                <TableHead>Employment Type</TableHead>
                <TableHead>Skills Needed</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allVacancies.length > 0 ? (
                allVacancies.map((job, idx) => (
                  <TableRow key={job.id || idx} className="hover:bg-primary/5 transition-colors">
                    <TableCell className="font-bold text-lg text-primary">{job.title}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-primary/5 text-primary border-none">
                        {job.field}
                      </Badge>
                    </TableCell>
                    <TableCell>{job.employmentType || job.type}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {job.skills?.map((skill: string) => (
                          <Badge key={skill} variant="outline" className="text-[10px] px-2 py-0 border-muted-foreground/30">
                            {skill}
                          </Badge>
                        )) || <span className="text-xs text-muted-foreground italic">Refer to JD</span>}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={job.id && job.id.length > 5 ? `/apply/${job.id}` : '#'}>
                        <Button size="sm" className="bg-accent hover:bg-accent/90">Apply Now</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground italic">
                    {jobsLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" /> Loading vacancies...
                      </div>
                    ) : "No active vacancies found for this institution."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="bg-primary/5 p-8 rounded-3xl border border-primary/10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-white rounded-full flex items-center justify-center shadow-sm">
            <Zap className="h-6 w-6 text-accent" />
          </div>
          <div>
            <h3 className="font-bold text-xl">Quick Apply</h3>
            <p className="text-sm text-muted-foreground">Submit a general application to {institution.name}'s talent pool.</p>
          </div>
        </div>
        <Button className="h-12 px-10 bg-foreground text-background font-bold rounded-full">Submit Resume</Button>
      </div>
    </div>
  );
}

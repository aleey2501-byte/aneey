
"use client"

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin, Search, Filter, Clock, Loader2 } from 'lucide-react';
import { useCollection, useUser, useFirestore } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { JOBS as STATIC_JOBS } from '@/services/data-service';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export default function BrowsePage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Fetch real jobs from Firestore
  const jobsRef = React.useMemo(() => (db ? collection(db, 'jobs') : null), [db]);
  const { data: dbJobs, loading: jobsLoading } = useCollection(jobsRef);

  // Combine static and DB jobs for a "powerful" look
  const allJobs = React.useMemo(() => {
    const combined = [...STATIC_JOBS, ...(dbJobs || [])];
    if (!searchTerm) return combined;
    return combined.filter(j => 
      j.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      j.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      j.field.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [dbJobs, searchTerm]);

  const handleApply = async (job: any) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to apply for this position.",
        variant: "destructive"
      });
      return;
    }

    if (!db) return;

    const appsRef = collection(db, 'applications');
    const applicationData = {
      userId: user.uid,
      jobId: job.id || 'static-' + Math.random(),
      jobTitle: job.title,
      company: job.company,
      status: "In Review",
      appliedAt: new Date().toISOString()
    };

    addDoc(appsRef, applicationData)
      .then(() => {
        toast({
          title: "Application Sent!",
          description: `You have successfully applied for ${job.title} at ${job.company}.`,
        });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: appsRef.path,
          operation: 'create',
          requestResourceData: applicationData,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-8">
        <div className="max-w-2xl">
          <h1 className="text-5xl font-headline font-bold mb-4">Explore Opportunities</h1>
          <p className="text-xl text-muted-foreground font-body">Discover your next career move across Kenya's leading institutional network.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 sticky top-24">
            <h3 className="font-headline font-bold text-lg mb-4 flex items-center gap-2">
              <Filter className="h-4 w-4" /> Filters
            </h3>
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Career Field</label>
                <div className="grid gap-2">
                  {['Banking', 'Medicine', 'IT', 'Law', 'Aviation'].map(f => (
                    <div key={f} className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary transition-colors">
                      <div className="w-4 h-4 rounded border border-muted" /> {f}
                    </div>
                  ))}
                </div>
              </div>
              <Button className="w-full bg-primary text-primary-foreground font-bold">Apply Filters</Button>
            </div>
          </Card>
        </div>

        {/* Job Listings */}
        <div className="lg:col-span-3 space-y-4">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              className="pl-10 h-12" 
              placeholder="Search by job title, company, or keywords..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-4">
            {jobsLoading && (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            
            {allJobs.map((job, idx) => (
              <Card key={job.id || idx} className="hover:shadow-md transition-shadow border-muted/50 group">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="h-14 w-14 bg-muted rounded-xl flex items-center justify-center text-primary-foreground group-hover:bg-primary transition-colors">
                        <Building2 className="h-8 w-8 text-muted-foreground group-hover:text-primary-foreground" />
                      </div>
                      <div>
                        <h3 className="text-xl font-headline font-bold group-hover:text-primary transition-colors">{job.title}</h3>
                        <p className="text-muted-foreground font-bold flex items-center gap-1">
                          {job.company} • <span className="font-normal flex items-center gap-0.5"><MapPin className="h-3 w-3" /> {job.location || 'Remote'}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex gap-2">
                        <Badge variant="secondary">{job.field}</Badge>
                        <Badge variant="outline">{job.type || 'Full-time'}</Badge>
                      </div>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {job.posted || 'Recently'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t flex justify-end gap-3">
                    <Button variant="ghost" className="font-bold text-primary">View More</Button>
                    <Button 
                      className="bg-primary text-primary-foreground font-bold px-6"
                      onClick={() => handleApply(job)}
                    >
                      Apply Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {!jobsLoading && allJobs.length === 0 && (
              <div className="text-center py-24 bg-muted/20 rounded-xl border border-dashed">
                <p className="text-muted-foreground">No jobs found matching your search.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

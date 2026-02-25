
"use client"

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin, Search, Filter, Clock, Loader2, ChevronDown } from 'lucide-react';
import { useCollection, useUser, useFirestore } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { JOBS as STATIC_JOBS } from '@/services/data-service';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const CAREER_FIELDS = [
  "Banking", "Medicine", "IT", "Law", "Aviation", 
  "Agriculture", "Engineering", "Education", "Media", "Hospitality",
  "Security & Defense", "Construction & Built Environment", "Transport & Logistics",
  "Science & Research", "Social Sciences & Humanities", "Creative & Emerging Fields"
];

export default function BrowsePage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Fetch real jobs from Firestore
  const jobsRef = React.useMemo(() => (db ? collection(db, 'jobs') : null), [db]);
  const { data: dbJobs, loading: jobsLoading } = useCollection(jobsRef);

  // Combine static and DB jobs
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
    toast({
      title: "Opening Application",
      description: "Redirecting you to the institutional portal...",
    });
  };

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="flex flex-col md:flex-row items-start justify-between mb-12 gap-8">
        <div className="max-w-2xl">
          <h1 className="text-5xl font-headline font-bold mb-4">Explore Opportunities</h1>
          <p className="text-xl text-muted-foreground font-body">Discover your next career move across Kenya's leading institutional network.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 sticky top-24 border-none shadow-sm bg-muted/30">
            <h3 className="font-headline font-bold text-lg mb-4 flex items-center gap-2">
              <Filter className="h-4 w-4" /> Filter by Field
            </h3>
            <div className="space-y-3">
              {CAREER_FIELDS.slice(0, 8).map(f => (
                <Link key={f} href={`/browse/${f}`} className="block">
                  <div className="flex items-center justify-between p-2 rounded hover:bg-background transition-colors text-sm font-medium">
                    {f}
                    <Badge variant="outline" className="text-[10px]">Active</Badge>
                  </div>
                </Link>
              ))}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="w-full justify-between font-bold text-xs">
                    More Fields <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  {CAREER_FIELDS.slice(8).map(f => (
                    <DropdownMenuItem key={f} asChild>
                      <Link href={`/browse/${f}`} className="w-full cursor-pointer">
                        {f}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            
            <div className="mt-8 pt-6 border-t">
              <p className="text-xs text-muted-foreground mb-4">Can't find what you're looking for?</p>
              <Link href="/counties" className="text-sm font-bold text-primary hover:underline flex items-center gap-1">
                Browse by Geography <MapPin className="h-3 w-3" />
              </Link>
            </div>
          </Card>
        </div>

        {/* Job Listings */}
        <div className="lg:col-span-3 space-y-4">
          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              className="pl-12 h-14 text-lg border-muted/50 bg-white shadow-inner" 
              placeholder="Search by job title, company, or keywords..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-6">
            {jobsLoading && (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            
            {allJobs.map((job, idx) => (
              <Card key={job.id || idx} className="hover:shadow-xl transition-all border-muted/30 group overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex flex-col md:flex-row">
                    <div className="md:w-16 bg-primary/10 flex items-center justify-center p-4 border-r border-muted/20">
                      <Building2 className="h-8 w-8 text-primary group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="flex-1 p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                        <div>
                          <h3 className="text-2xl font-headline font-bold group-hover:text-primary transition-colors">{job.title}</h3>
                          <div className="flex items-center gap-4 mt-1">
                             <p className="text-muted-foreground font-bold text-sm">
                              {job.company}
                            </p>
                            <span className="text-muted-foreground text-xs flex items-center gap-0.5"><MapPin className="h-3 w-3" /> {job.location || 'Remote'}</span>
                          </div>
                        </div>
                        <div className="flex flex-col md:items-end gap-2">
                          <div className="flex gap-2">
                            <Badge variant="secondary" className="bg-primary/5 text-primary border-none">{job.field}</Badge>
                            <Badge variant="outline" className="border-muted">{job.type || 'Full-time'}</Badge>
                          </div>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                            <Clock className="h-3 w-3" /> Posted {job.posted || 'Recently'}
                          </span>
                        </div>
                      </div>
                      
                      {job.skills && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {job.skills.slice(0, 3).map((s: string) => (
                            <Badge key={s} className="bg-accent/5 text-accent border-accent/10 text-[10px] px-2 py-0">
                              {s}
                            </Badge>
                          ))}
                          {job.skills.length > 3 && <span className="text-[10px] text-muted-foreground">+{job.skills.length - 3} more</span>}
                        </div>
                      )}

                      <div className="mt-6 pt-4 border-t flex justify-end gap-3">
                        <Button variant="ghost" className="font-bold text-primary">Details</Button>
                        <Button 
                          className="bg-primary text-primary-foreground font-bold px-8 shadow-sm"
                          onClick={() => handleApply(job)}
                        >
                          Apply Now
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {!jobsLoading && allJobs.length === 0 && (
              <div className="text-center py-24 bg-muted/20 rounded-3xl border border-dashed border-muted">
                <Search className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <p className="text-muted-foreground font-bold">No opportunities found matching your criteria.</p>
                <Button variant="link" onClick={() => setSearchTerm('')} className="mt-2">Clear all searches</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

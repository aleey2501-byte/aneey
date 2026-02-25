"use client"

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Building2, MapPin, Search, Filter, Clock } from 'lucide-react';

export default function BrowsePage() {
  const jobs = [
    { title: "Financial Analyst", company: "Equity Bank", location: "Nairobi", field: "Banking", type: "Full-time", posted: "2h ago" },
    { title: "Registered Nurse", company: "Nairobi Hospital", location: "Nairobi", field: "Medicine", type: "Shift-based", posted: "5h ago" },
    { title: "Senior Developer", company: "Safaricom PLC", location: "Nairobi", field: "IT", type: "Remote", posted: "1d ago" },
    { title: "Logistics Manager", company: "Kenya Airways", location: "Mombasa", field: "Aviation", type: "Full-time", posted: "3h ago" },
    { title: "Audit Associate", company: "KPMG Kenya", location: "Nairobi", field: "Accounting", type: "Hybrid", posted: "1w ago" },
    { title: "Legal Consultant", company: "Bowmans", location: "Nairobi", field: "Law", type: "Contract", posted: "2d ago" },
  ];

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
              <div className="space-y-3">
                <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Location</label>
                <div className="grid gap-2">
                  {['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru'].map(l => (
                    <div key={l} className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary transition-colors">
                      <div className="w-4 h-4 rounded border border-muted" /> {l}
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
            <Input className="pl-10 h-12" placeholder="Search by job title, company, or keywords..." />
          </div>

          <div className="space-y-4">
            {jobs.map((job, i) => (
              <Card key={i} className="hover:shadow-md transition-shadow cursor-pointer border-muted/50 group">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex gap-4">
                      <div className="h-14 w-14 bg-muted rounded-xl flex items-center justify-center text-primary-foreground group-hover:bg-primary transition-colors">
                        <Building2 className="h-8 w-8 text-muted-foreground group-hover:text-primary-foreground" />
                      </div>
                      <div>
                        <h3 className="text-xl font-headline font-bold group-hover:text-primary transition-colors">{job.title}</h3>
                        <p className="text-muted-foreground font-bold flex items-center gap-1">
                          {job.company} • <span className="font-normal flex items-center gap-0.5"><MapPin className="h-3 w-3" /> {job.location}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex gap-2">
                        <Badge variant="secondary">{job.field}</Badge>
                        <Badge variant="outline">{job.type}</Badge>
                      </div>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Posted {job.posted}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t flex justify-end gap-3">
                    <Button variant="ghost" className="font-bold text-primary">View More</Button>
                    <Button className="bg-primary text-primary-foreground font-bold px-6">Apply Now</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

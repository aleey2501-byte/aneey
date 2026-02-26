"use client"

import React from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Building2, MapPin, Briefcase, Zap, ArrowLeft, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { INSTITUTIONS, JOBS } from '@/services/data-service';
import { AnimatedCounter } from '@/components/animated-counter';

export default function InstitutionDetailPage() {
  const { id } = useParams();
  
  const institution = INSTITUTIONS.find(inst => inst.id === id);
  const vacancies = JOBS.filter(job => 
    job.company.toLowerCase().includes(institution?.name.toLowerCase() || '')
  );

  if (!institution) {
    return (
      <div className="container mx-auto py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">Institution not found</h1>
        <Button asChild><Link href="/institutions">Back to Institutions</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href="/counties">
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Network
        </Button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left: Institution Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="overflow-hidden border-none shadow-xl">
            <div className="h-48 bg-muted relative">
              <img 
                src={`https://picsum.photos/seed/${institution.imageSeed}/800/600`} 
                alt={institution.name}
                className="object-cover w-full h-full"
              />
              <div className="absolute -bottom-8 left-6">
                <div className="h-20 w-20 bg-white rounded-2xl shadow-lg flex items-center justify-center p-4 border border-muted">
                  <Building2 className="h-10 w-10 text-primary" />
                </div>
              </div>
            </div>
            <CardHeader className="pt-12">
              <Badge className="w-fit mb-2">{institution.sector}</Badge>
              <CardTitle className="text-3xl font-headline font-bold">{institution.name}</CardTitle>
              <div className="flex items-center text-muted-foreground gap-1 text-sm mt-2">
                <MapPin className="h-4 w-4" /> {institution.location}, {institution.county} County
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">{institution.description}</p>
              <div className="pt-4 border-t space-y-3">
                <Button variant="outline" className="w-full gap-2">
                  <Globe className="h-4 w-4" /> Visit Website
                </Button>
                <Button className="w-full bg-primary text-primary-foreground font-bold">Follow Institution</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Vacancies and Skills */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-headline font-bold flex items-center gap-3">
              <Briefcase className="h-8 w-8 text-primary" /> Active Vacancies
            </h2>
            <Badge variant="secondary" className="px-4 py-1"><AnimatedCounter value={vacancies.length} /> Listings</Badge>
          </div>

          <div className="space-y-6">
            {vacancies.length > 0 ? ( vacancies.map((job) => (
              <Card key={job.id} className="hover:shadow-lg transition-shadow border-muted/50 overflow-hidden">
                <CardHeader className="bg-muted/5 pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-2xl font-headline font-bold text-primary">{job.title}</CardTitle>
                      <CardDescription className="text-lg font-bold mt-1">{job.field} • {job.type}</CardDescription>
                    </div>
                    <Badge variant="outline" className="bg-white">{job.posted}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <p className="text-muted-foreground leading-relaxed">{job.description}</p>
                  
                  <div className="space-y-3">
                    <h4 className="font-bold flex items-center gap-2 text-foreground">
                      <Zap className="h-4 w-4 text-accent" /> Essential Skills Needed:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {job.skills.map((skill) => (
                        <Badge key={skill} className="bg-accent/10 text-accent border-accent/20 hover:bg-accent/20 transition-colors">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <div className="p-6 bg-muted/10 border-t flex justify-end">
                  <Button className="bg-primary text-primary-foreground font-bold px-8">Apply for Position</Button>
                </div>
              </Card>
            ))) : (
              <Card className="p-12 text-center border-dashed">
                <Briefcase className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-1">No active vacancies</h3>
                <p className="text-muted-foreground">This institution doesn't have any open positions at the moment.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
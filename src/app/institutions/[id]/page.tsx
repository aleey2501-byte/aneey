"use client"

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Building2, MapPin, Briefcase, Zap, ArrowLeft, Globe, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { INSTITUTIONS, JOBS } from '@/services/data-service';
import { AnimatedCounter } from '@/components/animated-counter';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function InstitutionDetailPage() {
  const { id } = useParams();
  const { toast } = useToast();
  const [isFollowing, setIsFollowing] = useState(false);
  
  const institution = INSTITUTIONS.find(inst => inst.id === id);
  const vacancies = JOBS.filter(job => 
    job.company.toLowerCase().includes(institution?.name.toLowerCase() || '')
  );

  const handleVisitWebsite = () => {
    if (institution?.websiteUrl) {
      window.open(institution.websiteUrl, '_blank', 'noopener,noreferrer');
    } else {
      toast({
        title: "Registry Gap",
        description: "Official website link not registered for this institution.",
        variant: "destructive"
      });
    }
  };

  const handleFollow = () => {
    const newState = !isFollowing;
    setIsFollowing(newState);
    toast({
      title: newState ? "Following Authorized" : "Relationship Terminated",
      description: newState 
        ? `You are now synchronized with updates from ${institution?.name}.` 
        : `You have unsubscribed from ${institution?.name} updates.`,
    });
  };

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
          <Card className="overflow-hidden border-none shadow-xl rounded-[2.5rem]">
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
              <Badge className="w-fit mb-2 bg-primary/10 text-primary border-none uppercase tracking-widest text-[9px] font-bold px-3 py-1">{institution.sector}</Badge>
              <CardTitle className="text-3xl font-headline font-bold leading-tight">{institution.name}</CardTitle>
              <div className="flex items-center text-muted-foreground gap-1.5 text-sm mt-2 font-medium">
                <MapPin className="h-4 w-4 text-primary" /> {institution.location}, {institution.county} County
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-muted-foreground leading-relaxed italic">"{institution.description}"</p>
              <div className="pt-6 border-t space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full h-12 rounded-xl gap-2 font-bold border-muted-foreground/20 hover:bg-primary/5 transition-all"
                  onClick={handleVisitWebsite}
                >
                  <Globe className="h-4 w-4 text-primary" /> Visit Website
                </Button>
                <Button 
                  className={cn(
                    "w-full h-12 rounded-xl font-bold transition-all gap-2",
                    isFollowing 
                      ? "bg-green-500 text-white hover:bg-green-600 shadow-inner" 
                      : "bg-primary text-primary-foreground shadow-lg hover:scale-105"
                  )}
                  onClick={handleFollow}
                >
                  {isFollowing ? <><CheckCircle2 className="h-4 w-4" /> Following</> : "Follow Institution"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Vacancies and Skills */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-headline font-bold flex items-center gap-3">
              <Briefcase className="h-8 w-8 text-primary" /> Vetted Vacancies
            </h2>
            <Badge variant="secondary" className="px-4 py-1 rounded-full font-bold"><AnimatedCounter value={vacancies.length} /> Active Listings</Badge>
          </div>

          <div className="space-y-6">
            {vacancies.length > 0 ? ( vacancies.map((job) => (
              <Card key={job.id} className="hover:shadow-xl transition-all border-muted/50 overflow-hidden rounded-[2rem] bg-white group">
                <CardHeader className="bg-muted/5 pb-4 p-8">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <CardTitle className="text-2xl font-headline font-bold text-primary group-hover:underline underline-offset-4 decoration-primary/30 transition-all">{job.title}</CardTitle>
                      <CardDescription className="text-lg font-bold mt-1 text-muted-foreground">{job.field} • {job.type}</CardDescription>
                    </div>
                    <Badge variant="outline" className="bg-white px-3 py-1 font-bold text-[10px] uppercase tracking-widest">{job.posted}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-8 pt-6 space-y-6">
                  <p className="text-muted-foreground leading-relaxed text-lg">{job.description}</p>
                  
                  <div className="space-y-3">
                    <h4 className="font-bold flex items-center gap-2 text-foreground text-xs uppercase tracking-[0.2em]">
                      <Zap className="h-4 w-4 text-accent" /> Essential Skills:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {job.skills.map((skill) => (
                        <Badge key={skill} className="bg-primary/5 text-primary border-primary/10 px-3 py-1 rounded-md hover:bg-primary/10 transition-colors">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <div className="p-8 bg-muted/10 border-t flex justify-end">
                  <Link href={`/apply/${job.id}`}>
                    <Button className="bg-primary text-primary-foreground font-bold px-10 h-12 rounded-xl shadow-lg hover:scale-105 transition-all">Apply for Position</Button>
                  </Link>
                </div>
              </Card>
            ))) : (
              <Card className="p-24 text-center border-dashed border-2 rounded-[3rem] bg-muted/10">
                <Briefcase className="h-16 w-16 text-muted-foreground/20 mx-auto mb-6" />
                <h3 className="text-2xl font-bold mb-2 text-muted-foreground">No active vacancies</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">This institution hasn't synchronized any open positions with the Samaritan network yet.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

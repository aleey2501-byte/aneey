import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { GraduationCap, Search, ExternalLink, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function UniversityHubPage() {
  const universities = [
    { name: "University of Nairobi", location: "Nairobi", students: 120, courses: ["Computer Science", "Engineering"] },
    { name: "Strathmore University", location: "Madaraka", students: 85, courses: ["Business", "IT", "Law"] },
    { name: "Kenyatta University", location: "Ruiru", students: 200, courses: ["Medicine", "Education"] },
    { name: "Jomo Kenyatta University of Agriculture and Technology", location: "Juja", students: 150, courses: ["Agriculture", "Engineering"] },
  ];

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <GraduationCap className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-6">Kenyan University Hub</h1>
        <p className="text-xl text-muted-foreground font-body">
          Connecting Kenyan higher education institutions with the job market. Universities can showcase learner profiles for placements and internships.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-12 max-w-2xl mx-auto">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10 h-12" placeholder="Search by University name..." />
        </div>
        <Button className="h-12 px-8 bg-primary text-primary-foreground font-bold">Search Hub</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {universities.map((uni, i) => (
          <Card key={i} className="group hover:shadow-xl transition-all border-muted">
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-xl font-headline font-bold">{uni.name}</CardTitle>
                <div className="h-10 w-10 bg-muted rounded flex items-center justify-center">
                  <GraduationCap className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="flex items-center text-sm text-muted-foreground gap-1">
                <MapPin className="h-3 w-3" /> {uni.location}, Kenya
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Featured Learner Profiles</p>
                  <div className="flex flex-wrap gap-2">
                    {uni.courses.map(c => (
                      <Badge key={c} variant="secondary">{c}</Badge>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t flex justify-between items-center">
                  <span className="text-sm font-bold text-primary">{uni.students} Profiles Seeking Placement</span>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border-none gap-2">
                View Learner Profiles <ExternalLink className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <section className="mt-24 p-8 md:p-16 rounded-3xl bg-foreground text-background">
        <div className="max-w-3xl">
          <h2 className="text-4xl font-headline font-bold mb-6">Are you a University Representative?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Register your institution to start posting learner profiles. Help your students find placements in top-tier Kenyan banks, hospitals, and tech firms.
          </p>
          <div className="flex gap-4">
            <Button className="bg-primary text-primary-foreground font-bold px-8 h-12">Register University</Button>
            <Button variant="outline" className="text-background border-white/20 hover:bg-white/10 h-12">Learn More</Button>
          </div>
        </div>
      </section>
    </div>
  );
}

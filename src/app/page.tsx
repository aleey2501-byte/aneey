"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight, Globe, ShieldCheck, Users, Briefcase, Zap, MapPin } from 'lucide-react';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function LandingPage() {
  const [year, setYear] = useState<number | null>(null);
  const heroImg = PlaceHolderImages.find(img => img.id === 'hero-bg');
  
  const { user } = useUser();
  const db = useFirestore();
  const userDocRef = useMemoFirebase(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile } = useDoc(userDocRef);

  const isAuthorizedToPost = profile?.role === 'institution' || profile?.role === 'admin';

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <div className="flex flex-col gap-0">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden bg-muted">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center opacity-30 scale-105"
          style={{ backgroundImage: `url(${heroImg?.imageUrl})` }}
          data-ai-hint={heroImg?.imageHint}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/40 to-background z-1" />
        
        <div className="container relative z-10 mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary mb-12 animate-float">
            <Zap className="h-5 w-5" />
            <span className="text-sm font-bold uppercase tracking-widest">Bridging the Gap Between Seekers & Solvers</span>
          </div>
          <h1 className="text-6xl md:text-9xl font-headline font-bold text-foreground mb-8 leading-[0.9]">
            The Phoenix <br /><span className="text-primary italic">Rises.</span>
          </h1>
          <p className="max-w-2xl mx-auto text-2xl text-muted-foreground mb-12 font-body leading-relaxed">
            A hybrid platform fostering inter-institutional collaboration while matching top talent with high-impact careers in Kenya.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center flex-wrap">
            <Link href="/browse">
              <Button size="lg" className="h-16 px-12 text-xl font-bold bg-primary hover:bg-primary/90 rounded-full shadow-2xl hover:scale-110 transition-all phoenix-glow">
                Find Your Path
              </Button>
            </Link>
            
            {isAuthorizedToPost && (
              <Link href="/pigeon-hole">
                <Button size="lg" className="h-16 px-10 text-xl font-bold bg-accent text-accent-foreground hover:bg-accent/90 rounded-full shadow-xl hover:scale-105 transition-all gap-3">
                  <Briefcase className="h-6 w-6" /> Post Vacancies
                </Button>
              </Link>
            )}

            <Link href="/counties">
              <Button size="lg" variant="outline" className="h-16 px-10 text-xl font-bold border-2 border-muted-foreground/20 rounded-full hover:bg-secondary/50 backdrop-blur-sm transition-all gap-3">
                <MapPin className="h-6 w-6 text-primary" /> View by County
              </Button>
            </Link>
          </div>
        </div>

        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-bounce opacity-50">
          <div className="w-6 h-12 border-2 border-primary/30 rounded-full flex justify-center pt-2">
            <div className="w-1.5 h-3 bg-primary/40 rounded-full" />
          </div>
        </div>
      </section>

      {/* Roles / Access Levels */}
      <section className="py-32 bg-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-24">
            <h2 className="text-5xl font-headline font-bold mb-6">A Unified Network</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">Connecting Kenyan job markets through specialized hubs for seekers, leaders, and academics.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-12">
            <RoleCard 
              icon={<Users className="h-10 w-10 text-primary" />}
              title="Job Seekers"
              description="Browse vacancies, manage your career profile, and apply directly to leading Kenyan institutions."
              link="/browse"
              label="Explore Path"
            />
            <RoleCard 
              icon={<Globe className="h-10 w-10 text-accent" />}
              title="Institutions"
              description="Access the 'Pigeon Hole' dashboard to manage staff secondment and post regional challenges."
              link="/signup?role=institution"
              label="Join Network"
            />
            <RoleCard 
              icon={<ShieldCheck className="h-10 w-10 text-primary" />}
              title="Private Hubs"
              description="Join industry-specific verticals for Banking, Medicine, and IT to collaborate securely."
              link="/private-hub"
              label="Request Access"
            />
          </div>
        </div>
      </section>

      {/* Career Sectors */}
      <section className="py-32 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
            <div className="max-w-xl">
              <h2 className="text-5xl font-headline font-bold mb-6">Career Verticals</h2>
              <p className="text-xl text-muted-foreground">Expertly matched opportunities in Kenya's fastest-growing institutional sectors.</p>
            </div>
            <Link href="/browse">
              <Button variant="link" className="text-primary text-lg font-bold group">
                Browse All Fields <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-2" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { name: 'Banking', slug: 'Banking', hint: 'finance building' },
              { name: 'Medicine', slug: 'Medicine', hint: 'medical hospital' },
              { name: 'IT & Cloud', slug: 'IT', hint: 'tech office' },
              { name: 'Aviation', slug: 'Aviation', hint: 'airport logistics' }
            ].map((sector, i) => (
              <Link key={sector.slug} href={`/browse/${sector.slug}`}>
                <Card className="group overflow-hidden cursor-pointer hover:shadow-2xl transition-all border-none h-[400px] relative rounded-3xl">
                  <img 
                    src={`https://picsum.photos/seed/sector-${i}/800/1200`} 
                    alt={sector.name}
                    className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110"
                    data-ai-hint={sector.hint}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="absolute bottom-8 left-8">
                    <h3 className="text-white text-3xl font-headline font-bold mb-2">{sector.name}</h3>
                    <p className="text-primary-foreground/70 text-sm font-bold uppercase tracking-widest">Explore Opportunities</p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-16 mb-20">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-8">
                <div className="h-14 w-14 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground">
                  <Briefcase className="h-8 w-8" />
                </div>
                <span className="text-3xl font-headline font-bold tracking-tight">The Job Samaritan</span>
              </div>
              <p className="text-muted-foreground text-lg max-w-md leading-relaxed">
                Empowering the Kenyan workforce through institutional collaboration and high-impact job matching.
              </p>
            </div>
            <div>
              <h4 className="font-headline font-bold text-xl mb-6 text-primary">Discover</h4>
              <ul className="space-y-4 text-muted-foreground">
                <li><Link href="/browse" className="hover:text-primary transition-colors">Browse Jobs</Link></li>
                <li><Link href="/counties" className="hover:text-primary transition-colors">By County</Link></li>
                <li><Link href="/institutions" className="hover:text-primary transition-colors">Institutions</Link></li>
                <li><Link href="/universities" className="hover:text-primary transition-colors">Universities</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-headline font-bold text-xl mb-6 text-primary">Connect</h4>
              <ul className="space-y-4 text-muted-foreground">
                <li>Nairobi Hub, Westlands</li>
                <li>support@jobsamaritan.com</li>
                <li>+254 700 000 000</li>
              </ul>
            </div>
          </div>
          <div className="pt-12 border-t border-white/10 text-center text-muted-foreground text-sm font-medium tracking-widest uppercase">
            &copy; {year || '...'} The Job Samaritan. Bridging the Gap since 2024.
          </div>
        </div>
      </footer>
    </div>
  );
}

function RoleCard({ icon, title, description, link, label }: { icon: React.ReactNode, title: string, description: string, link: string, label: string }) {
  return (
    <Card className="p-10 border-none bg-muted/30 hover:bg-muted/50 transition-all flex flex-col items-center text-center rounded-[2.5rem] group">
      <div className="mb-8 p-4 bg-background rounded-3xl shadow-sm group-hover:scale-110 transition-transform">{icon}</div>
      <h3 className="text-3xl font-headline font-bold mb-6">{title}</h3>
      <p className="text-lg text-muted-foreground mb-10 flex-1 leading-relaxed">{description}</p>
      <Link href={link}>
        <Button variant="outline" className="h-12 px-8 rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground font-bold text-sm uppercase tracking-widest">
          {label}
        </Button>
      </Link>
    </Card>
  );
}
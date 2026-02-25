import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight, Globe, ShieldCheck, Users, Briefcase, Zap } from 'lucide-react';

export default function LandingPage() {
  const heroImg = PlaceHolderImages.find(img => img.id === 'hero-bg');

  return (
    <div className="flex flex-col gap-0">
      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden bg-muted">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${heroImg?.imageUrl})` }}
          data-ai-hint={heroImg?.imageHint}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background z-1" />
        
        <div className="container relative z-10 mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary mb-8 animate-fade-in">
            <Zap className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider">The Phoenix Rises: New Era of Job Matching</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-headline font-bold text-foreground mb-6 leading-tight">
            Bridge the Gap.<br /><span className="text-primary italic">Empower Your Career.</span>
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-muted-foreground mb-10 font-body">
            The Job Samaritan is a hybrid platform fostering inter-institutional collaboration while matching top talent with their dream careers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/browse">
              <Button size="lg" className="h-14 px-8 text-lg font-bold bg-primary hover:bg-primary/90 rounded-full shadow-lg hover:scale-105 transition-all">
                Find Your Path
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-bold border-2 rounded-full hover:bg-secondary transition-all">
                Register Institution
              </Button>
            </Link>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-muted-foreground/30 rounded-full" />
          </div>
        </div>
      </section>

      {/* Roles / Access Levels */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-headline font-bold mb-4">A Network Built for Everyone</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Three distinct roles, one powerful mission to unite Kenyan job markets and institutions.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <RoleCard 
              icon={<Users className="h-8 w-8 text-primary" />}
              title="Job Seekers"
              description="Browse vacancies, upload your academic certificates, and apply directly to leading institutions."
              link="/browse"
              label="Explore Jobs"
            />
            <RoleCard 
              icon={<Globe className="h-8 w-8 text-accent" />}
              title="Institutions"
              description="Access your 'Pigeon Hole' dashboard to manage listings, skills, and partnerships."
              link="/signup?role=institution"
              label="Manage Workspace"
            />
            <RoleCard 
              icon={<ShieldCheck className="h-8 w-8 text-primary" />}
              title="Career Groups"
              description="Join private field-specific hubs for Banking, Medicine, IT, and more to collaborate."
              link="/private-hub"
              label="Join Collaboration"
            />
          </div>
        </div>
      </section>

      {/* Featured Sectors */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-end justify-between mb-12 gap-6">
            <div>
              <h2 className="text-4xl font-headline font-bold mb-4">Institutional Hubs</h2>
              <p className="text-muted-foreground">Specialized sections for industry leaders and educational giants.</p>
            </div>
            <Link href="/institutions">
              <Button variant="link" className="text-primary font-bold group">
                View All Sectors <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {['Banking', 'Medicine', 'IT & Cloud', 'Aviation'].map((sector, i) => (
              <Card key={sector} className="group overflow-hidden cursor-pointer hover:shadow-xl transition-all border-none">
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={`https://picsum.photos/seed/sector-${i}/600/400`} 
                    alt={sector}
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <h3 className="text-white text-xl font-headline font-bold">{sector}</h3>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* University Hub Teaser */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="bg-secondary/40 rounded-3xl overflow-hidden p-8 md:p-16 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1">
              <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-primary/20">
                <Globe className="h-8 w-8 text-primary-foreground" />
              </div>
              <h2 className="text-4xl font-headline font-bold mb-6">The University Hub</h2>
              <p className="text-lg text-muted-foreground mb-8">
                Dedicated section for Kenyan Universities to post learner profiles. 
                Connecting students and interns with placement opportunities in leading institutions across the country.
              </p>
              <Link href="/universities">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  Explore Learners Hub
                </Button>
              </Link>
            </div>
            <div className="flex-1 w-full max-w-lg aspect-square bg-muted rounded-2xl overflow-hidden border-8 border-white shadow-2xl relative">
              <img 
                src="https://picsum.photos/seed/kenya-uni/800/800" 
                alt="University Hub"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                <PhoenixLogo className="h-32 w-32 text-white/50" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="bg-foreground text-background py-16">
        <div className="container mx-auto px-4 grid md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <PhoenixLogo className="h-12 w-12 text-primary" />
              <span className="text-2xl font-headline font-bold tracking-tight">The Job Samaritan</span>
            </div>
            <p className="text-muted-foreground max-w-sm mb-8">
              Bridging the gap between seekers and solvers. A hybrid platform built for the future of professional collaboration.
            </p>
          </div>
          <div>
            <h4 className="font-headline font-bold mb-4 text-primary">Quick Links</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link href="/browse">Browse Vacancies</Link></li>
              <li><Link href="/institutions">Institution Directory</Link></li>
              <li><Link href="/universities">University Hub</Link></li>
              <li><Link href="/about">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-headline font-bold mb-4 text-primary">Contact</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>Nairobi, Kenya</li>
              <li>support@jobsamaritan.com</li>
              <li>+254 700 000 000</li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-16 pt-8 border-t border-white/10 text-center text-muted-foreground text-sm">
          &copy; {new Date().getFullYear()} The Job Samaritan. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function RoleCard({ icon, title, description, link, label }: { icon: React.ReactNode, title: string, description: string, link: string, label: string }) {
  return (
    <Card className="p-8 border-none bg-muted/50 hover:bg-muted transition-colors flex flex-col items-center text-center">
      <div className="mb-6">{icon}</div>
      <h3 className="text-2xl font-headline font-bold mb-4">{title}</h3>
      <p className="text-muted-foreground mb-8 flex-1">{description}</p>
      <Link href={link}>
        <Button variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground font-bold">
          {label}
        </Button>
      </Link>
    </Card>
  );
}

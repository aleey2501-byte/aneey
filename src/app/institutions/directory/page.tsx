
"use client"

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Building2, Search, MapPin, ArrowRight, Loader2, Globe, ArrowLeft, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { INSTITUTIONS as STATIC_INSTITUTIONS, Institution } from '@/services/data-service';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import Link from 'next/link';
import { AnimatedCounter } from '@/components/animated-counter';

export default function InstitutionalDirectoryPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const db = useFirestore();

  // Optimized Fetch: Use useMemoFirebase to stabilize the collection reference
  const institutionsRef = useMemoFirebase(() => db ? collection(db, 'institutions') : null, [db]);
  const { data: dbInstitutions, isLoading } = useCollection(institutionsRef);

  const filteredInstitutions = useMemo(() => {
    // 1. Create a Map using name as key to de-duplicate. Live DB records overwrite static ones.
    const instMap = new Map<string, any>();
    
    // Add static ones first
    STATIC_INSTITUTIONS.forEach(i => instMap.set(i.name.toLowerCase(), i));
    
    // Add/Overwrite with live DB records
    if (dbInstitutions) {
      dbInstitutions.forEach((i: any) => {
        instMap.set(i.name.toLowerCase(), {
          ...i,
          id: i.id,
          sector: i.field || i.sector || 'General'
        });
      });
    }

    const combined = Array.from(instMap.values());
    
    if (!searchTerm.trim()) return combined;

    const term = searchTerm.toLowerCase().trim();
    return combined.filter(inst => 
      inst.name.toLowerCase().includes(term) ||
      inst.location?.toLowerCase().includes(term) ||
      inst.county?.toLowerCase().includes(term) ||
      inst.sector?.toLowerCase().includes(term)
    );
  }, [dbInstitutions, searchTerm]);

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href="/institutions">
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Network Hub
        </Button>
      </Link>

      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
          <Building2 className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-6">Institutional Directory</h1>
        <p className="text-xl text-muted-foreground font-body max-w-2xl mx-auto">
          Browse all registered organizations, industry leaders, and vetted partners across Kenya.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-16 max-w-2xl mx-auto sticky top-24 z-20 bg-background/80 backdrop-blur p-2 rounded-xl border shadow-lg">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            className="pl-12 h-14 text-lg border-none focus-visible:ring-0" 
            placeholder="Search by name, county, or vertical..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Badge variant="secondary" className="hidden md:flex items-center px-6 text-primary font-bold">
          <AnimatedCounter value={filteredInstitutions.length} /> Partners
        </Badge>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      )}

      {!isLoading && filteredInstitutions.length === 0 ? (
        <div className="text-center py-24 bg-muted/20 rounded-[3rem] border-2 border-dashed border-muted-foreground/20">
          <Building2 className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
          <h3 className="text-2xl font-bold mb-2">No institutions found</h3>
          <p className="text-muted-foreground">Try adjusting your search criteria or vertical filters.</p>
          <Button variant="link" onClick={() => setSearchTerm('')} className="mt-4 text-primary font-bold">Clear all searches</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in duration-700">
          {filteredInstitutions.map((inst) => (
            <Card key={inst.id} className="group hover:shadow-2xl transition-all border-muted/50 rounded-[2rem] overflow-hidden hover:-translate-y-1 bg-white flex flex-col">
              <div className="h-32 bg-muted relative overflow-hidden">
                <img 
                  src={`https://picsum.photos/seed/${inst.imageSeed || inst.id}/600/400`} 
                  alt={inst.name}
                  className="object-cover w-full h-full opacity-60 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4">
                  <Badge className="bg-white/80 text-foreground backdrop-blur-sm border-none shadow-sm uppercase tracking-widest text-[9px] font-bold">
                    {inst.sector}
                  </Badge>
                </div>
              </div>
              <CardHeader className="pt-6">
                <div className="flex justify-between items-start gap-4">
                  <CardTitle className="text-xl font-headline font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2">
                    {inst.name}
                  </CardTitle>
                </div>
                <div className="flex items-center text-sm text-muted-foreground gap-1.5 mt-2">
                  <MapPin className="h-3.5 w-3.5" /> {inst.location}, {inst.county} County
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-2 italic leading-relaxed">
                  {inst.description || "Official partner registered on the Samaritan Institutional Network."}
                </p>
              </CardContent>
              <CardFooter className="pt-0 pb-8 px-8">
                <Link href={`/institutions/${inst.id}`} className="w-full">
                  <Button className="w-full bg-primary text-primary-foreground font-bold rounded-xl gap-2 shadow-sm group/btn">
                    View Profile <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <section className="mt-32 p-12 md:p-20 rounded-[3rem] bg-foreground text-background relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
        <div className="max-w-3xl relative z-10">
          <h2 className="text-5xl font-headline font-bold mb-8 leading-tight">Represent an <br /><span className="text-primary italic">Institution?</span></h2>
          <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
            Ensure your organization is portrayed accurately. Register to manage your official profile, post vertical-restricted vacancies, and join secure industry hubs.
          </p>
          <div className="flex flex-wrap gap-6">
            <Link href="/signup?role=institution">
              <Button size="lg" className="bg-primary text-primary-foreground font-bold px-10 h-14 rounded-full shadow-xl hover:scale-105 transition-transform">
                Claim Organization
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="text-background border-white/20 hover:bg-white/10 h-14 px-10 rounded-full">
              Verification Guide
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

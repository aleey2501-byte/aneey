
"use client"

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { GraduationCap, Search, ExternalLink, MapPin, Building, School, Loader2, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { UNIVERSITIES as STATIC_UNIVERSITIES, UniversityData } from '@/services/data-service';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import Link from 'next/link';

export default function UniversityHubPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useUser();
  const db = useFirestore();

  // Optimized Fetch: Use useMemoFirebase to stabilize the collection reference
  const universitiesRef = useMemoFirebase(() => db ? collection(db, 'universities') : null, [db]);
  const { data: dbUniversities, isLoading } = useCollection(universitiesRef);

  const { data: profile } = useDoc(useMemoFirebase(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]));
  const isAdmin = profile?.role === 'admin' || user?.email === 'aleey2501@gmail.com' || user?.email === 'karaney734@gmail.com';

  const filteredUniversities = useMemo(() => {
    // 1. Create a Map using name as key to de-duplicate. Live DB records overwrite static ones for "portrayed" accuracy.
    const uniMap = new Map<string, UniversityData>();
    
    // Add static ones first
    STATIC_UNIVERSITIES.forEach(u => uniMap.set(u.name.toLowerCase(), u));
    
    // Add/Overwrite with live DB records
    if (dbUniversities) {
      dbUniversities.forEach((u: any) => {
        uniMap.set(u.name.toLowerCase(), {
          ...u,
          id: u.id, 
          category: u.category || 'Private'
        });
      });
    }

    const combined = Array.from(uniMap.values());
    
    if (!searchTerm.trim()) return combined;

    const term = searchTerm.toLowerCase().trim();
    return combined.filter(uni => 
      uni.name.toLowerCase().includes(term) ||
      uni.location.toLowerCase().includes(term) ||
      uni.county.toLowerCase().includes(term)
    );
  }, [dbUniversities, searchTerm]);

  const publicUnis = useMemo(() => filteredUniversities.filter(u => u.category === 'Public'), [filteredUniversities]);
  const privateUnis = useMemo(() => filteredUniversities.filter(u => u.category === 'Private'), [filteredUniversities]);
  const constituentColleges = useMemo(() => filteredUniversities.filter(u => u.category === 'Constituent'), [filteredUniversities]);

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
          <GraduationCap className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-6">Kenyan University Hub</h1>
        <p className="text-xl text-muted-foreground font-body max-w-2xl mx-auto">
          Explore the directory of 70+ accredited higher education institutions across Kenya, bridging the gap between academia and the workforce.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-16 max-w-2xl mx-auto sticky top-24 z-20 bg-background/80 backdrop-blur p-2 rounded-xl border shadow-lg">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            className="pl-12 h-14 text-lg border-none focus-visible:ring-0" 
            placeholder="Search by University name or county..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      <div className="space-y-24">
        {/* Public Universities */}
        {publicUnis.length > 0 && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4 mb-10">
              <div className="p-3 bg-blue-500/10 rounded-2xl">
                <Building className="h-8 w-8 text-blue-500" />
              </div>
              <div>
                <h2 className="text-3xl font-headline font-bold">Public Universities</h2>
                <p className="text-muted-foreground">State-sponsored centers of excellence.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {publicUnis.map((uni) => (
                <UniversityCard key={uni.id} uni={uni} />
              ))}
            </div>
          </section>
        )}

        {/* Private Chartered Universities */}
        {privateUnis.length > 0 && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-4 mb-10">
              <div className="p-3 bg-primary/10 rounded-2xl">
                <GraduationCap className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h2 className="text-3xl font-headline font-bold">Private Chartered Universities</h2>
                <p className="text-muted-foreground">Accredited private academic institutions.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {privateUnis.map((uni) => (
                <UniversityCard key={uni.id} uni={uni} />
              ))}
            </div>
          </section>
        )}

        {/* Constituent Colleges */}
        {constituentColleges.length > 0 && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="flex items-center gap-4 mb-10">
              <div className="p-3 bg-accent/10 rounded-2xl">
                <School className="h-8 w-8 text-accent" />
              </div>
              <div>
                <h2 className="text-3xl font-headline font-bold">Constituent Colleges & Interim Authority</h2>
                <p className="text-muted-foreground">Emerging centers of higher learning and specialized colleges.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {constituentColleges.map((uni) => (
                <UniversityCard key={uni.id} uni={uni} />
              ))}
            </div>
          </section>
        )}
      </div>

      <section className="mt-32 p-12 md:p-20 rounded-[3rem] bg-foreground text-background relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
        <div className="max-w-3xl relative z-10">
          <h2 className="text-5xl font-headline font-bold mb-8">Academic Partnership Inquiries</h2>
          <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
            Registered universities bridge the gap between academia and the workforce by posting learner profiles and managing internships directly with top-tier firms.
          </p>
          <div className="flex flex-wrap gap-6">
            {isAdmin ? (
              <Link href="/signup?role=university">
                <Button size="lg" className="bg-primary text-primary-foreground font-bold px-10 h-14 rounded-full shadow-xl hover:scale-105 transition-transform flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" /> Register University Hub
                </Button>
              </Link>
            ) : (
              <Button size="lg" className="bg-primary text-primary-foreground font-bold px-10 h-14 rounded-full shadow-xl">
                Contact Partnership Office
              </Button>
            )}
            <Button size="lg" variant="outline" className="text-background border-white/20 hover:bg-white/10 h-14 px-10 rounded-full">
              View Academic Standards
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function UniversityCard({ uni }: { uni: UniversityData }) {
  return (
    <Card className="group hover:shadow-2xl transition-all border-muted/50 rounded-3xl overflow-hidden hover:-translate-y-1 bg-white">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start gap-4">
          <CardTitle className="text-xl font-headline font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2">{uni.name}</CardTitle>
          <div className="h-10 w-10 shrink-0 bg-muted rounded-xl flex items-center justify-center">
            <GraduationCap className="h-5 w-5 text-muted-foreground" />
          </div>
        </div>
        <div className="flex items-center text-sm text-muted-foreground gap-1.5 mt-2">
          <MapPin className="h-3.5 w-3.5" /> {uni.location}, {uni.county} County
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="bg-muted/50 text-[10px] font-bold uppercase tracking-wider">
            {uni.category} Hub
          </Badge>
          {uni.id.length > 5 && (
            <Badge className="bg-green-500/10 text-green-600 border-none text-[9px] font-bold uppercase tracking-widest">
              Live Hub Verified
            </Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <Link href={`/universities/${uni.id}`} className="w-full">
          <Button variant="ghost" className="w-full h-12 rounded-2xl hover:bg-primary/5 text-primary font-bold gap-2">
            View Learner Profiles <ExternalLink className="h-4 w-4" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}

import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase';

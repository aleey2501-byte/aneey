
"use client"

import React, { useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Building2, Search, MapPin, ArrowRight, Loader2, Globe, ArrowLeft, Filter, LayoutGrid } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { INSTITUTIONS as STATIC_INSTITUTIONS } from '@/services/data-service';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import Link from 'next/link';
import { AnimatedCounter } from '@/components/animated-counter';

export default function FieldInstitutionalDirectoryPage() {
  const { field } = useParams();
  const router = useRouter();
  const decodedField = decodeURIComponent(field as string);
  const isAll = decodedField === 'all';
  
  const [searchTerm, setSearchTerm] = useState('');
  const db = useFirestore();

  const institutionsRef = useMemoFirebase(() => db ? collection(db, 'institutions') : null, [db]);
  const { data: dbInstitutions, isLoading } = useCollection(institutionsRef);

  const filteredInstitutions = useMemo(() => {
    const instMap = new Map<string, any>();
    
    // 1. Static Filter
    STATIC_INSTITUTIONS.forEach(i => {
      if (isAll || i.sector.toLowerCase().includes(decodedField.toLowerCase()) || decodedField.toLowerCase().includes(i.sector.toLowerCase())) {
        instMap.set(i.name.toLowerCase(), i);
      }
    });
    
    // 2. DB Sync & Filter
    if (dbInstitutions) {
      dbInstitutions.forEach((i: any) => {
        const sector = i.field || i.sector || 'General';
        if (isAll || sector.toLowerCase().includes(decodedField.toLowerCase()) || decodedField.toLowerCase().includes(sector.toLowerCase())) {
          instMap.set(i.name.toLowerCase(), {
            ...i,
            id: i.id,
            sector: sector
          });
        }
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
  }, [dbInstitutions, searchTerm, decodedField, isAll]);

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href="/institutions/directory">
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Sectors
        </Button>
      </Link>

      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
          <Building2 className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-6">
          {isAll ? 'Full Directory' : decodedField}
        </h1>
        <p className="text-xl text-muted-foreground font-body max-w-2xl mx-auto">
          {isAll 
            ? 'Browse all organizations registered across the Samaritan Institutional Network.' 
            : `Discover industry leaders and vetted partners within the ${decodedField} sector.`
          }
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-16 max-w-2xl mx-auto sticky top-24 z-20 bg-background/80 backdrop-blur p-2 rounded-xl border shadow-lg">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            className="pl-12 h-14 text-lg border-none focus-visible:ring-0" 
            placeholder={`Search ${isAll ? 'all partners' : 'in ' + decodedField}...`} 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Badge variant="secondary" className="hidden md:flex items-center px-6 text-primary font-bold">
          <AnimatedCounter value={filteredInstitutions.length} /> Results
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
          <h3 className="text-2xl font-bold mb-2">No organizations found</h3>
          <p className="text-muted-foreground">We couldn't find any institutions in this category matching your search.</p>
          <Button variant="link" onClick={() => setSearchTerm('')} className="mt-4 text-primary font-bold">Clear filters</Button>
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
                <CardTitle className="text-xl font-headline font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2">
                  {inst.name}
                </CardTitle>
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
    </div>
  );
}

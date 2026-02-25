
"use client"

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Building2, MapPin, Search, Filter, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { INSTITUTIONS } from '@/services/data-service';

export default function InstitutionsPage() {
  const [search, setSearch] = React.useState('');
  
  const filteredInstitutions = INSTITUTIONS.filter(inst => 
    inst.name.toLowerCase().includes(search.toLowerCase()) ||
    inst.sector.toLowerCase().includes(search.toLowerCase()) ||
    inst.county.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Building2 className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-6">Institutional Network</h1>
        <p className="text-xl text-muted-foreground font-body">
          Explore the corporate and public institutions bridging the career gap across Kenya.
        </p>
      </div>

      <div className="max-w-2xl mx-auto mb-12 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          className="pl-10 h-14 text-lg shadow-sm" 
          placeholder="Search by institution name, sector, or county..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredInstitutions.map((inst) => (
          <Card key={inst.id} className="group hover:shadow-xl transition-all border-muted overflow-hidden flex flex-col">
            <div className="h-40 bg-muted relative overflow-hidden">
               <img 
                src={`https://picsum.photos/seed/${inst.imageSeed}/600/400`} 
                alt={inst.name}
                className="object-cover w-full h-full opacity-70 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 right-4">
                <Badge className="bg-white/90 text-foreground backdrop-blur-sm border-none shadow-sm">{inst.sector}</Badge>
              </div>
            </div>
            <CardHeader className="pt-6">
              <CardTitle className="text-xl font-headline font-bold">{inst.name}</CardTitle>
              <div className="flex items-center text-sm text-muted-foreground gap-1">
                <MapPin className="h-3 w-3" /> {inst.location}, {inst.county} County
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm text-muted-foreground line-clamp-2">
                {inst.description}
              </p>
            </CardContent>
            <div className="p-6 pt-0 mt-auto">
              <Link href={`/institutions/${inst.id}/vacancies`} className="w-full">
                <Button className="w-full bg-primary text-primary-foreground font-bold gap-2 group">
                  View Vacancy Table <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {filteredInstitutions.length === 0 && (
        <div className="text-center py-24 bg-muted/20 rounded-3xl border border-dashed border-muted">
          <Building2 className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-2">No institutions found</h2>
          <p className="text-muted-foreground mb-8">Try adjusting your search criteria or explore by county.</p>
          <Button variant="link" onClick={() => setSearch('')}>Clear search</Button>
        </div>
      )}
    </div>
  );
}

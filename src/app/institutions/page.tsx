
"use client"

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { COUNTIES } from '@/services/data-service';

export default function InstitutionsByCountyPage() {
  const [search, setSearch] = React.useState('');
  
  const filteredCounties = COUNTIES.filter(c => 
    c.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mx-auto py-16 px-4">
      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <MapPin className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-6">Institutional Network by County</h1>
        <p className="text-xl text-muted-foreground font-body">
          Select a county to explore its registered corporate and public institutions.
        </p>
      </div>

      <div className="max-w-2xl mx-auto mb-12 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          className="pl-10 h-14 text-lg" 
          placeholder="Search for a county..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredCounties.map((county) => (
          <Link key={county} href={`/counties/${county}`}>
            <Card className="hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer border-muted/50 group">
              <CardContent className="p-6 text-center">
                <p className="font-bold text-lg group-hover:scale-110 transition-transform">{county}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {filteredCounties.length === 0 && (
        <div className="text-center py-24 bg-muted/20 rounded-2xl border border-dashed">
          <p className="text-muted-foreground">No counties found matching your search.</p>
          <Button variant="link" onClick={() => setSearch('')}>Clear Search</Button>
        </div>
      )}
    </div>
  );
}

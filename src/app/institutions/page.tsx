"use client"

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Building2, Search, MapPin, Globe, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { INSTITUTIONS } from '@/services/data-service';
import Link from 'next/link';

export default function InstitutionsPage() {
  return (
    <div className="container mx-auto py-16 px-4">
      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Building2 className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-6">Institutional Network</h1>
        <p className="text-xl text-muted-foreground font-body">
          Connect with Kenya's leading corporate and public institutions. From banking giants to healthcare leaders, explore the network that drives our economy.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-12 max-w-2xl mx-auto">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-10 h-12" placeholder="Search by Institution name or sector..." />
        </div>
        <Button className="h-12 px-8 bg-primary text-primary-foreground font-bold">Filter Network</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {INSTITUTIONS.map((inst) => (
          <Card key={inst.id} className="group hover:shadow-xl transition-all border-muted overflow-hidden">
            <div className="h-32 bg-muted relative overflow-hidden">
               <img 
                src={`https://picsum.photos/seed/${inst.imageSeed}/600/400`} 
                alt={inst.name}
                className="object-cover w-full h-full opacity-60 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 right-4">
                <Badge className="bg-white/80 text-foreground backdrop-blur-sm border-none">{inst.sector}</Badge>
              </div>
            </div>
            <CardHeader className="pt-6">
              <CardTitle className="text-xl font-headline font-bold">{inst.name}</CardTitle>
              <div className="flex items-center text-sm text-muted-foreground gap-1">
                <MapPin className="h-3 w-3" /> {inst.location}, Kenya
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {inst.description}
              </p>
            </CardContent>
            <CardFooter className="pt-0">
              <Link href={`/browse?company=${inst.name}`} className="w-full">
                <Button variant="outline" className="w-full hover:bg-primary hover:text-primary-foreground gap-2 group">
                  View Vacancies <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      <section className="mt-24 p-8 md:p-16 rounded-3xl bg-primary/5 border border-primary/10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-headline font-bold mb-6">Institutional Collaboration</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Are you an institutional leader? Join our network to access the 'Pigeon Hole' dashboard, manage staff secondment, and post internal challenges for regional experts.
            </p>
            <div className="flex gap-4">
              <Link href="/signup?role=institution">
                <Button className="bg-primary text-primary-foreground font-bold px-8 h-12">Register Institution</Button>
              </Link>
              <Button variant="outline" className="h-12">Download Partner Deck</Button>
            </div>
          </div>
          <div className="bg-white p-8 rounded-2xl shadow-inner border border-muted">
            <h3 className="font-bold mb-4 flex items-center gap-2"><Globe className="h-5 w-5 text-primary" /> Recent Partnerships</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <span className="text-sm font-bold">Equity Bank × Nairobi Hospital</span>
                <Badge variant="secondary">Medical Insurance Sync</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <span className="text-sm font-bold">Safaricom × Strathmore</span>
                <Badge variant="secondary">Tech Internship Pipeline</Badge>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <span className="text-sm font-bold">Kenya Airways × JKUAT</span>
                <Badge variant="secondary">Aviation Logistics Research</Badge>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

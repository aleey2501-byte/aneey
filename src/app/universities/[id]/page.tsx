
"use client"

import React from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GraduationCap, ArrowLeft, ChevronRight, BookOpen, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { UNIVERSITIES as STATIC_UNIVERSITIES } from '@/services/data-service';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function UniversitySpecializedFieldsPage() {
  const { id } = useParams();
  const db = useFirestore();
  
  // 1. Try to find in static data first
  const staticUni = STATIC_UNIVERSITIES.find(u => u.id === id);
  
  // 2. Try to fetch from Firestore if not in static or if we need fresh data
  const uniRef = useMemoFirebase(() => db ? doc(db, 'universities', id as string) : null, [db, id]);
  const { data: dbUni, isLoading: dbLoading } = useDoc(uniRef);

  const university = staticUni || dbUni;

  if (dbLoading && !staticUni) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!university) {
    return (
      <div className="container mx-auto py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">University Hub not found</h1>
        <Button asChild><Link href="/universities">Back to Hubs</Link></Button>
      </div>
    );
  }

  // Combine specialized fields from both sources if applicable
  const specializedFields = university.specializedFields || [];

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href="/universities">
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to University Hub
        </Button>
      </Link>

      <div className="flex flex-col md:flex-row items-center gap-8 mb-16 p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10">
        <div className="h-24 w-24 bg-primary rounded-3xl flex items-center justify-center text-primary-foreground shadow-lg">
          <GraduationCap className="h-12 w-12" />
        </div>
        <div>
          <h1 className="text-5xl font-headline font-bold mb-2">{university.name}</h1>
          <p className="text-xl text-muted-foreground">Select a specialized field to view verified learner profiles.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {specializedFields.map((field: string) => (
          <Link key={field} href={`/universities/${id}/${encodeURIComponent(field)}`}>
            <Card className="hover:shadow-xl transition-all border-muted group cursor-pointer overflow-hidden">
              <CardContent className="p-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <span className="text-xl font-bold group-hover:text-primary transition-colors">{field}</span>
                </div>
                <ChevronRight className="h-6 w-6 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {specializedFields.length === 0 && (
        <div className="text-center py-24 bg-muted/20 rounded-3xl border border-dashed">
          <GraduationCap className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-2">No specialized fields listed</h2>
          <p className="text-muted-foreground">Currently, there are no specific academic specializations registered for this hub.</p>
        </div>
      )}
    </div>
  );
}

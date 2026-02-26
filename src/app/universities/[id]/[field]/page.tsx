
"use client"

import React from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GraduationCap, ArrowLeft, Users, UserCheck, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { UNIVERSITIES as STATIC_UNIVERSITIES } from '@/services/data-service';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function LearnerPoolSelectionPage() {
  const { id, field } = useParams();
  const decodedField = decodeURIComponent(field as string);
  const db = useFirestore();

  const staticUni = STATIC_UNIVERSITIES.find(u => u.id === id);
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

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href={`/universities/${id}`}>
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to {university.name} Fields
        </Button>
      </Link>

      <div className="max-w-4xl mx-auto text-center mb-16">
        <h1 className="text-5xl font-headline font-bold mb-4">{decodedField}</h1>
        <p className="text-xl text-muted-foreground">Choose a learner pool to find specialized talent from {university.name}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <Card className="group hover:shadow-2xl transition-all border-none bg-muted/30 hover:bg-primary transition-all duration-500 rounded-[2.5rem] overflow-hidden group-hover:-translate-y-2">
          <CardContent className="p-12 flex flex-col items-center text-center">
            <div className="mb-8 p-6 bg-background rounded-3xl shadow-sm text-primary group-hover:scale-110 transition-transform">
              <Users className="h-12 w-12" />
            </div>
            <h3 className="text-3xl font-headline font-bold mb-4 group-hover:text-primary-foreground">Pre-graduate</h3>
            <p className="text-muted-foreground mb-10 leading-relaxed group-hover:text-primary-foreground/80">
              Access profiles of current students seeking internships, industrial attachments, and part-time placements.
            </p>
            <Link href={`/universities/${id}/${encodeURIComponent(decodedField)}/pre-graduate`} className="w-full">
              <Button className="w-full h-14 bg-white text-primary hover:bg-white/90 font-bold rounded-2xl shadow-lg border-none">
                Explore Pre-grads
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-2xl transition-all border-none bg-muted/30 hover:bg-accent transition-all duration-500 rounded-[2.5rem] overflow-hidden group-hover:-translate-y-2">
          <CardContent className="p-12 flex flex-col items-center text-center">
            <div className="mb-8 p-6 bg-background rounded-3xl shadow-sm text-accent group-hover:scale-110 transition-transform">
              <UserCheck className="h-12 w-12" />
            </div>
            <h3 className="text-3xl font-headline font-bold mb-4 group-hover:text-accent-foreground">Post-graduate</h3>
            <p className="text-muted-foreground mb-10 leading-relaxed group-hover:text-accent-foreground/80">
              Direct talent pipeline for recent graduates ready for full-time professional entry and graduate clerkships.
            </p>
            <Link href={`/universities/${id}/${encodeURIComponent(decodedField)}/post-graduate`} className="w-full">
              <Button className="w-full h-14 bg-white text-accent hover:bg-white/90 font-bold rounded-2xl shadow-lg border-none">
                Explore Graduates
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

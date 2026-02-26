
"use client"

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, ChevronRight, ArrowLeft, Loader2, MapPin } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { CAREER_FIELDS, COUNTIES } from '@/services/data-service';

export default function UniversityCollaborationPage() {
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();

  const userDocRef = useMemoFirebase(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile } = useDoc(userDocRef);
  
  const [step, setStep] = useState(1); 
  const [selectedField, setSelectedField] = useState('');
  const [selectedCounty, setSelectedCounty] = useState('');

  const universityQuery = useMemoFirebase(() => {
    if (!db || step !== 3) return null;
    return query(
      collection(db, 'universities'), 
      where('field', '==', selectedField),
      where('county', '==', selectedCounty)
    );
  }, [db, step, selectedField, selectedCounty]);

  const { data: universities, isLoading } = useCollection(universityQuery);

  const startChat = async (targetUni: any) => {
    if (!user || !db) return;
    
    const chatId = [user.uid, targetUni.ownerUserId].sort().join('_');
    const chatRef = doc(db, 'conversations', chatId);

    // If current user is an institution, conversation type is 'i2u'
    const isInstitutionUser = profile?.role === 'institution' || profile?.role === 'admin';

    await setDoc(chatRef, {
      members: {
        [user.uid]: true,
        [targetUni.ownerUserId]: true
      },
      participantNames: {
        [user.uid]: profile?.name || user.displayName || 'Me',
        [targetUni.ownerUserId]: targetUni.name
      },
      type: isInstitutionUser ? 'i2u' : 'u2u',
      updatedAt: serverTimestamp()
    }, { merge: true });

    router.push(`/institutions/chat/${chatId}`);
  };

  return (
    <div className="container mx-auto py-16 px-4 max-w-5xl">
      <div className="flex items-center gap-4 mb-12">
        <div className="h-16 w-16 bg-accent rounded-2xl flex items-center justify-center text-accent-foreground shadow-lg">
          <GraduationCap className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-4xl font-headline font-bold">
            {profile?.role === 'university' ? 'Academic Networking' : 'Academic-Industry Partnership'}
          </h1>
          <p className="text-muted-foreground">Find University Hubs and secure direct talent pipelines.</p>
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-2xl font-bold">Step 1: Select Career Vertical</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CAREER_FIELDS.map((field) => (
              <Button 
                key={field} 
                variant="outline" 
                className="h-20 text-lg font-bold justify-between hover:border-accent hover:bg-accent/5 group"
                onClick={() => {
                  setSelectedField(field);
                  setStep(2);
                }}
              >
                {field}
                <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-transform group-hover:translate-x-1" />
              </Button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setStep(1)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h2 className="text-2xl font-bold">Step 2: Select Regional Hub (County)</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {COUNTIES.map((county) => (
              <Button 
                key={county} 
                variant="outline" 
                className="h-16 text-sm font-bold justify-between hover:border-accent hover:bg-accent/5 group"
                onClick={() => {
                  setSelectedCounty(county);
                  setStep(3);
                }}
              >
                {county}
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-transform group-hover:translate-x-1" />
              </Button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => setStep(2)}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-2xl font-bold">Step 3: Connect with University Hubs</h2>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20">{selectedField}</Badge>
              <Badge variant="outline">{selectedCounty}</Badge>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-24">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : universities && universities.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {universities.map((uni: any) => (
                <Card key={uni.id} className="hover:shadow-lg transition-all group border-muted">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="h-12 w-12 bg-muted rounded flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                        <GraduationCap className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold">{uni.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {uni.location}, {uni.county}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-6 line-clamp-2">{uni.description || 'Official University Hub for direct learner placements.'}</p>
                    <Button 
                      className="w-full bg-accent text-accent-foreground font-bold gap-2"
                      onClick={() => startChat(uni)}
                    >
                      Establish Academic Link <GraduationCap className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-muted/20 rounded-[2rem] border border-dashed">
              <GraduationCap className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
              <h3 className="text-2xl font-bold mb-2">No University Hubs Found</h3>
              <p className="text-muted-foreground mb-8">Currently no universities in {selectedCounty} are registered for {selectedField}.</p>
              <Button onClick={() => setStep(1)} variant="outline">Reset Criteria</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

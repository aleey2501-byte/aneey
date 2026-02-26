
"use client"

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Building2, GraduationCap, Handshake, ArrowRight, PlusCircle, Lock, ShieldCheck, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useUser, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function InstitutionsPage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();

  const userDocRef = React.useMemo(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile, isLoading: profileLoading } = useDoc(userDocRef);

  const isOrg = profile?.role === 'institution' || profile?.role === 'university' || profile?.role === 'admin';
  const isAdmin = profile?.role === 'admin' || user?.email === 'aleey2501@gmail.com' || user?.email === 'karaney734@gmail.com';
  const isLoading = authLoading || profileLoading;

  return (
    <div className="container mx-auto py-16 px-4 min-h-[80vh] flex flex-col justify-center">
      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
          <Building2 className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-5xl md:text-6xl font-headline font-bold mb-6 tracking-tight">Institutional Network</h1>
        <p className="text-xl text-muted-foreground font-body max-w-2xl mx-auto">
          Manage collaborative partnerships, bridge academic gaps, and coordinate industry challenges across Kenya's leading institutional ecosystem.
        </p>
      </div>

      {/* Primary Commands Grid */}
      <div className="max-w-6xl mx-auto w-full mb-20">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* View Institutions - Publicly Accessible */}
            <Link href="/institutions/directory" className="group">
              <Card className="h-full border-none bg-white hover:bg-muted/10 transition-all duration-500 rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-xl group-hover:-translate-y-2 border border-muted">
                <CardContent className="p-10 flex flex-col items-center text-center h-full">
                  <div className="mb-8 p-5 bg-primary/10 rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-500 text-primary">
                    <Search className="h-10 w-10" />
                  </div>
                  <h3 className="text-2xl font-headline font-bold mb-4">View Institutions</h3>
                  <p className="text-muted-foreground mb-8 flex-1 leading-relaxed">
                    Explore the full directory of registered banks, hospitals, and firms within the Samaritan network.
                  </p>
                  <Button variant="outline" className="w-full h-12 rounded-xl border-primary text-primary group-hover:bg-primary group-hover:text-white font-bold uppercase tracking-widest text-xs">
                    Explore Directory <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Restricted Collaboration Commands */}
            {isOrg ? (
              <>
                <Link href="/institutions/collaboration" className="group">
                  <Card className="h-full border-none bg-muted/30 hover:bg-primary transition-all duration-500 rounded-[2.5rem] overflow-hidden group-hover:shadow-2xl group-hover:-translate-y-2">
                    <CardContent className="p-10 flex flex-col items-center text-center h-full">
                      <div className="mb-8 p-5 bg-background rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-500 text-primary">
                        <Handshake className="h-10 w-10" />
                      </div>
                      <h3 className="text-2xl font-headline font-bold mb-4 group-hover:text-primary-foreground">Institution to Institution</h3>
                      <p className="text-muted-foreground mb-8 flex-1 leading-relaxed group-hover:text-primary-foreground/80">
                        Foster inter-institutional collaboration, staff secondment, and shared industry challenges.
                      </p>
                      <Button variant="outline" className="w-full h-12 rounded-xl border-primary text-primary group-hover:bg-white group-hover:text-primary group-hover:border-white font-bold uppercase tracking-widest text-xs">
                        Vertical Collaboration <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/universities/collaboration" className="group">
                  <Card className="h-full border-none bg-muted/30 hover:bg-accent transition-all duration-500 rounded-[2.5rem] overflow-hidden group-hover:shadow-2xl group-hover:-translate-y-2">
                    <CardContent className="p-10 flex flex-col items-center text-center h-full">
                      <div className="mb-8 p-5 bg-background rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-500 text-accent">
                        <GraduationCap className="h-10 w-10" />
                      </div>
                      <h3 className="text-2xl font-headline font-bold mb-4 group-hover:text-accent-foreground">Institution to University</h3>
                      <p className="text-muted-foreground mb-8 flex-1 leading-relaxed group-hover:text-accent-foreground/80">
                        Access learner pools for placements, internships, and direct talent sourcing.
                      </p>
                      <Button variant="outline" className="w-full h-12 rounded-xl border-accent text-accent group-hover:bg-white group-hover:text-accent group-hover:border-white font-bold uppercase tracking-widest text-xs">
                        Explore Universities <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              </>
            ) : (
              <Card className="md:col-span-2 border-none bg-muted/20 p-12 rounded-[3rem] text-center border-2 border-dashed border-primary/20">
                <div className="h-16 w-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm text-primary">
                  <Lock className="h-8 w-8" />
                </div>
                <h3 className="text-3xl font-headline font-bold mb-4">Vetting Required for Collaboration</h3>
                <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-8">
                  Collaborative tools and recruitment pipelines are reserved for verified organizations. Please log in as a partner to access the full networking suite.
                </p>
                <div className="flex justify-center gap-4">
                  <Link href="/login">
                    <Button variant="outline" className="px-8 h-12 rounded-xl border-primary text-primary font-bold">Partner Login</Button>
                  </Link>
                  {isAdmin && (
                    <Link href="/signup?role=institution">
                      <Button className="px-8 h-12 rounded-xl bg-primary text-primary-foreground font-bold">Register Entity</Button>
                    </Link>
                  )}
                </div>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Registration CTA Section - Visible to Admin Only */}
      {isAdmin && (
        <div className="max-w-4xl mx-auto w-full bg-foreground text-background p-12 md:p-16 rounded-[3rem] relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="flex-1 space-y-6">
              <div className="flex items-center gap-2 text-primary">
                <ShieldCheck className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-widest">Admin Oversight</span>
              </div>
              <h2 className="text-4xl font-headline font-bold leading-tight">Authorize a new <br /><span className="text-primary italic">Institutional Profile</span></h2>
              <p className="text-muted-foreground text-lg max-w-md">
                Administrators can use this command to onboard new vetted organizations into the network.
              </p>
            </div>
            <Link href="/signup?role=institution">
              <Button size="lg" className="h-20 px-10 text-xl font-bold bg-primary text-primary-foreground hover:scale-110 transition-all shadow-2xl rounded-3xl gap-3">
                <PlusCircle className="h-6 w-6" /> Register Institution
              </Button>
            </Link>
          </div>
        </div>
      )}

      <div className="mt-20 text-center">
        <p className="text-sm text-muted-foreground font-medium uppercase tracking-[0.2em]">
          Empowering Kenya's Institutional Ecosystem
        </p>
      </div>
    </div>
  );
}

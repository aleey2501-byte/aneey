
"use client"

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ShieldCheck, 
  Lock, 
  Users, 
  MessageSquare, 
  Briefcase, 
  Zap, 
  ChevronRight,
  GraduationCap,
  Scale,
  Stethoscope,
  Wheat,
  HardHat,
  Plane,
  Truck,
  Palette,
  Globe,
  ArrowLeft,
  UserPlus,
  KeyRound,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { CAREER_FIELDS } from '@/services/data-service';

export default function PrivateHubPage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const userDocRef = React.useMemo(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile, isLoading: profileLoading } = useDoc(userDocRef);

  // Mapping icons to fields for a more professional look
  const getFieldIcon = (field: string) => {
    if (field.includes('Banking')) return <Briefcase className="h-6 w-6" />;
    if (field.includes('Health') || field.includes('Medical')) return <Stethoscope className="h-6 w-6" />;
    if (field.includes('Agriculture')) return <Wheat className="h-6 w-6" />;
    if (field.includes('Engineering')) return <HardHat className="h-6 w-6" />;
    if (field.includes('IT') || field.includes('Computer')) return <Zap className="h-6 w-6" />;
    if (field.includes('Law')) return <Scale className="h-6 w-6" />;
    if (field.includes('Education')) return <GraduationCap className="h-6 w-6" />;
    if (field.includes('Arts')) return <Palette className="h-6 w-6" />;
    if (field.includes('Transport')) return <Truck className="h-6 w-6" />;
    if (field.includes('Security')) return <ShieldCheck className="h-6 w-6" />;
    return <Globe className="h-6 w-6" />;
  };

  if (authLoading || profileLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const isInstitution = profile?.role === 'institution' || profile?.role === 'university' || profile?.role === 'admin';

  // Enforcement: Only institutions can see the hub directory
  if (!user || !isInstitution) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 bg-muted/20">
        <div className="max-w-2xl w-full text-center space-y-12 animate-in fade-in zoom-in duration-500">
          <div className="space-y-4">
            <div className="h-24 w-24 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto shadow-sm">
              <Lock className="h-12 w-12 text-primary" />
            </div>
            <h1 className="text-5xl md:text-6xl font-headline font-bold tracking-tight">Institutional Access Only</h1>
            <p className="text-xl text-muted-foreground">
              Private Vertical Hubs are reserved for vetted institutional partners, corporate leaders, and academic placement offices.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
              <Link href="/signup?role=institution" className="block">
                <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer h-full rounded-[2rem] overflow-hidden">
                  <CardContent className="p-10 flex flex-col items-center">
                    <div className="h-20 w-20 bg-accent/10 text-accent rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-all group-hover:bg-accent group-hover:text-white duration-500">
                      <UserPlus className="h-10 w-10" />
                    </div>
                    <h3 className="text-2xl font-headline font-bold mb-4">Register Entity</h3>
                    <p className="text-sm text-muted-foreground mb-8 text-center leading-relaxed">
                      Create an official institutional profile to access restricted vacancy tables and professional verticals.
                    </p>
                    <Button className="w-full bg-accent text-accent-foreground font-bold h-14 rounded-2xl shadow-lg">Onboard Organization</Button>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/login" className="block">
                <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer h-full rounded-[2rem] overflow-hidden">
                  <CardContent className="p-10 flex flex-col items-center">
                    <div className="h-20 w-20 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-all group-hover:bg-primary group-hover:text-white duration-500"><KeyRound className="h-10 w-10" /></div>
                    <h3 className="text-2xl font-headline font-bold mb-4">Partner Login</h3>
                    <p className="text-sm text-muted-foreground mb-8 text-center leading-relaxed">
                      If you are already registered as an institution, log in to verify your vertical clearance and access.
                    </p>
                    <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white font-bold h-14 rounded-2xl shadow-lg">Verify & Enter Hub</Button>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </div>
          <Button variant="ghost" onClick={() => router.push('/')} className="text-muted-foreground gap-2 hover:bg-transparent">
            <ArrowLeft className="h-4 w-4" /> Return to Public Area
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-16 px-4">
      <div className="container mx-auto">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <div className="h-20 w-20 bg-primary/20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
            <Lock className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-5xl md:text-6xl font-headline font-bold mb-6 tracking-tight">Private Vertical Hubs</h1>
          <p className="text-xl text-muted-foreground font-body max-w-2xl mx-auto">
            Secure, vetted environments for professionals to collaborate on industry-wide challenges, share internal opportunities, and network within their specialized "courses" of career excellence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto mb-24">
          {CAREER_FIELDS.map((field, i) => (
            <Card key={i} className="group hover:shadow-2xl transition-all duration-500 border-none shadow-sm overflow-hidden flex flex-col hover:-translate-y-2">
              <CardHeader className="flex flex-row items-center gap-4 bg-white pb-6">
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500 shadow-inner">
                  {getFieldIcon(field)}
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg font-headline font-bold group-hover:text-primary transition-colors">{field}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 font-medium mt-1">
                    <Users className="h-3 w-3" /> Industry Vertical
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="py-6 flex-1">
                <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                  Join the official {field} Private Hub to access restricted vacancy tables, staff secondment requests, and institutional collaboration tools.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="text-[9px] font-bold uppercase tracking-widest bg-muted px-2 py-1 rounded-md text-muted-foreground">Vetted Access</span>
                  <span className="text-[9px] font-bold uppercase tracking-widest bg-primary/5 px-2 py-1 rounded-md text-primary">Live Inquiries</span>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/10 border-t mt-auto">
                <Link href={`/private-hub/${encodeURIComponent(field)}`} className="w-full">
                  <Button className="w-full bg-foreground text-background hover:bg-primary hover:text-primary-foreground font-bold h-12 rounded-xl transition-all gap-2 group/btn">
                    Enter Secure Hub <ChevronRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="bg-foreground text-background p-10 md:p-20 rounded-[3.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-[120px]" />
          <div className="grid md:grid-cols-5 gap-16 items-center relative z-10">
            <div className="md:col-span-3 space-y-10">
              <div className="space-y-4">
                <h2 className="text-5xl font-headline font-bold tracking-tight">The Power of the <br /><span className="text-primary italic">Private Vertical.</span></h2>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
                  Private Hubs are the heartbeat of the Samaritan ecosystem. They bridge the gap by allowing institutions to post challenges that only qualified professionals can solve.
                </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                  <h4 className="font-bold text-primary flex items-center gap-2"><MessageSquare className="h-4 w-4" /> Vertical Networking</h4>
                  <p className="text-sm text-muted-foreground">Direct lines to institutional leadership within your specialized career field.</p>
                </div>
                <div className="space-y-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                  <h4 className="font-bold text-primary flex items-center gap-2"><Briefcase className="h-4 w-4" /> Stealth Opportunities</h4>
                  <p className="text-sm text-muted-foreground">Vacancies shared exclusively within the hub before they reach the public market.</p>
                </div>
                <div className="space-y-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                  <h4 className="font-bold text-primary flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Secure Vetting</h4>
                  <p className="text-sm text-muted-foreground">Every member is verified through our robust institutional and academic verification system.</p>
                </div>
                <div className="space-y-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                  <h4 className="font-bold text-primary flex items-center gap-2"><Zap className="h-4 w-4" /> Rapid Problem Solving</h4>
                  <p className="text-sm text-muted-foreground">Respond to urgent "Pass-out" inquiries from Kenya's top institutions in real-time.</p>
                </div>
              </div>
            </div>
            <div className="md:col-span-2 text-center md:text-right">
              <div className="space-y-4">
                <p className="text-primary font-bold uppercase tracking-widest text-sm">Authorized for {profile?.name}</p>
                <Badge className="bg-primary text-primary-foreground px-4 py-1 text-lg mb-4">{profile?.field} Authorized</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

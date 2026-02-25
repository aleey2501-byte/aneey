
"use client"

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { 
  ShieldCheck, 
  Lock, 
  ArrowLeft, 
  AlertCircle, 
  Briefcase, 
  MessageSquare, 
  Zap,
  Users,
  Building2,
  FileText,
  UserPlus,
  KeyRound,
  CheckCircle2,
  Loader2,
  Send,
  MapPin
} from 'lucide-react';
import { useUser, useDoc, useFirestore, useCollection } from '@/firebase';
import { JOBS, INSTITUTIONAL_ISSUES, INSTITUTIONS as STATIC_INSTITUTIONS } from '@/services/data-service';
import { doc, updateDoc, collection, query, where, setDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function SecureVerticalHubPage() {
  const { field } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const decodedField = decodeURIComponent(field as string);

  const [isDiscussionOpen, setIsDiscussionOpen] = useState(false);

  const userDocRef = React.useMemo(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile, loading: profileLoading } = useDoc(userDocRef);

  // Fetch real-time registered institutions for this vertical
  const institutionsQuery = React.useMemo(() => {
    if (!db || !decodedField) return null;
    return query(
      collection(db, 'users'), 
      where('role', '==', 'institution'),
      where('field', '==', decodedField)
    );
  }, [db, decodedField]);

  const { data: registeredInstitutions, loading: loadingInsts } = useCollection(institutionsQuery);

  // Filter restricted data for this field
  const fieldJobs = JOBS.filter(j => j.field.toLowerCase().includes(decodedField.toLowerCase()) || decodedField.toLowerCase().includes(j.field.toLowerCase()));
  
  // Match issues to institutions in this field
  const fieldInstitutions = STATIC_INSTITUTIONS.filter(inst => inst.sector.toLowerCase().includes(decodedField.toLowerCase()) || decodedField.toLowerCase().includes(inst.sector.toLowerCase()));
  const instNames = fieldInstitutions.map(i => i.name.toLowerCase());
  const fieldIssues = INSTITUTIONAL_ISSUES.filter(issue => instNames.includes(issue.institution.toLowerCase()));

  const startChat = async (targetInst: any) => {
    if (!user || !db) return;
    
    // Create a deterministic chatId based on sorted UIDs
    const chatId = [user.uid, targetInst.uid].sort().join('_');
    const chatRef = doc(db, 'chats', chatId);

    try {
      await setDoc(chatRef, {
        participants: [user.uid, targetInst.uid],
        participantNames: {
          [user.uid]: profile?.name || user.displayName || 'Vetted Member',
          [targetInst.uid]: targetInst.name
        },
        updatedAt: serverTimestamp()
      }, { merge: true });

      router.push(`/institutions/chat/${chatId}`);
    } catch (error) {
      toast({
        title: "Collaboration Error",
        description: "Could not initiate secure channel. Please ensure you have stable clearance.",
        variant: "destructive"
      });
    }
  };

  if (authLoading || profileLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <ShieldCheck className="h-12 w-12 text-primary" />
          <p className="font-bold tracking-widest text-xs uppercase">Verifying Clearance...</p>
        </div>
      </div>
    );
  }

  // Vetting Check: If the user hasn't "registered" for this field, show the choice screen
  const isMember = profile?.field === decodedField || profile?.role === 'admin' || profile?.role === 'institution';

  if (!user || !isMember) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 bg-muted/20">
        <div className="max-w-2xl w-full text-center space-y-12">
          <div className="space-y-4">
            <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-headline font-bold tracking-tight">Vetting Gateway</h1>
            <p className="text-xl text-muted-foreground">
              To access the <span className="text-primary font-bold">{decodedField}</span> Private Hub, you must confirm your professional or institutional standing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Option 1: Register */}
            <Link href={`/signup?role=institution&field=${encodeURIComponent(decodedField)}`} className="block">
              <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer h-full">
                <CardContent className="p-10 flex flex-col items-center">
                  <div className="h-16 w-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <UserPlus className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-headline font-bold mb-4">Register Now</h3>
                  <p className="text-sm text-muted-foreground mb-8 text-center">
                    Provide your institutional details to join this vertical. Your profile will be submitted for network vetting.
                  </p>
                  <Button className="w-full bg-accent text-accent-foreground font-bold h-12 rounded-xl">
                    Institutional Registration
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Option 2: Already Registered */}
            <Link href="/login" className="block">
              <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer h-full">
                <CardContent className="p-10 flex flex-col items-center">
                  <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <KeyRound className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-headline font-bold mb-4">Already Registered</h3>
                  <p className="text-sm text-muted-foreground mb-8 text-center">
                    Already a vetted member of the Samaritan Network? Log in to verify your vertical access tokens.
                  </p>
                  <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white font-bold h-12 rounded-xl">
                    Log In to Verify
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>

          <Button variant="ghost" onClick={() => router.back()} className="text-muted-foreground gap-2">
            <ArrowLeft className="h-4 w-4" /> Return to Vertical Directory
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 py-12 px-4">
      <div className="container mx-auto max-w-7xl animate-in fade-in duration-700">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
          <div className="flex items-center gap-6">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-12 w-12 rounded-full">
              <ArrowLeft className="h-6 w-6" />
            </Button>
            <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg phoenix-glow">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-4xl font-headline font-bold">{decodedField} Secure Hub</h1>
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-green-500/10 text-green-600 border-green-200 text-[10px] uppercase font-bold">Vetted Access</Badge>
                <span className="text-xs text-muted-foreground">• Internal Institutional Network</span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2 font-bold">
              <FileText className="h-4 w-4" /> Hub Bylaws
            </Button>
            
            <Dialog open={isDiscussionOpen} onOpenChange={setIsDiscussionOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground font-bold gap-2">
                  <MessageSquare className="h-4 w-4" /> Start Discussion
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[80vh] flex flex-col">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-headline font-bold">Initiate Discussion</DialogTitle>
                  <DialogDescription>
                    Connect directly with a registered institution in the {decodedField} sector.
                  </DialogDescription>
                </DialogHeader>
                
                <div className="flex-1 overflow-y-auto mt-6 space-y-4 pr-2">
                  {loadingInsts ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : registeredInstitutions && registeredInstitutions.length > 0 ? (
                    registeredInstitutions.map((inst: any) => (
                      <Card key={inst.uid} className="hover:border-primary/50 transition-all cursor-pointer group" onClick={() => startChat(inst)}>
                        <CardContent className="p-4 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                              <Building2 className="h-6 w-6" />
                            </div>
                            <div>
                              <h4 className="font-bold">{inst.name}</h4>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {inst.location}, {inst.county}
                              </p>
                            </div>
                          </div>
                          <Button size="sm" variant="ghost" className="gap-2 font-bold text-primary">
                            Connect <Send className="h-3 w-3" />
                          </Button>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-12 bg-muted/20 rounded-2xl border border-dashed">
                      <p className="text-muted-foreground text-sm">No other institutions are currently active in this hub.</p>
                    </div>
                  )}
                </div>
                
                <DialogFooter className="mt-6">
                  <Button variant="ghost" onClick={() => setIsDiscussionOpen(false)}>Close</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            {/* Restricted Jobs */}
            <Card className="border-none shadow-xl overflow-hidden">
              <CardHeader className="bg-foreground text-background">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-headline font-bold flex items-center gap-2">
                      <Briefcase className="h-5 w-5 text-primary" /> Restricted Vacancy Table
                    </CardTitle>
                    <CardDescription className="text-muted-foreground">Internal opportunities shared exclusively within this vertical.</CardDescription>
                  </div>
                  <Badge variant="outline" className="border-white/20 text-white">{fieldJobs.length} Available</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Position</TableHead>
                      <TableHead>Institution</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fieldJobs.length > 0 ? fieldJobs.map((job) => (
                      <TableRow key={job.id} className="group cursor-pointer">
                        <TableCell className="font-bold group-hover:text-primary transition-colors">{job.title}</TableCell>
                        <TableCell className="text-muted-foreground">{job.company}</TableCell>
                        <TableCell><Badge variant="secondary">{job.type}</Badge></TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="ghost" className="text-primary font-bold">View JD</Button>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={4} className="h-32 text-center text-muted-foreground italic">
                          No restricted vacancies currently listed for this vertical.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Institutional Challenges */}
            <div className="space-y-4">
              <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                <AlertCircle className="h-6 w-6 text-accent" /> Active Institutional Challenges
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fieldIssues.length > 0 ? fieldIssues.map((issue) => (
                  <Card key={issue.id} className="hover:shadow-md transition-shadow border-muted/50">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <Badge className={issue.priority === 'High' ? 'bg-destructive/10 text-destructive border-none' : 'bg-primary/10 text-primary border-none'}>
                          {issue.priority} Priority
                        </Badge>
                        <span className="text-[10px] text-muted-foreground uppercase font-bold">Inquiry ID: {issue.id}</span>
                      </div>
                      <CardTitle className="text-lg font-bold mt-2">{issue.title}</CardTitle>
                      <CardDescription className="font-bold text-xs text-primary">{issue.institution}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-3">{issue.description}</p>
                    </CardContent>
                    <div className="p-4 pt-0 border-t flex justify-end">
                      <Button variant="link" className="text-xs font-bold p-0 h-auto">Propose Solution →</Button>
                    </div>
                  </Card>
                )) : (
                  <div className="col-span-2 p-12 text-center bg-muted/30 rounded-3xl border border-dashed">
                    <p className="text-muted-foreground italic">No open challenges for this vertical at this time.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-none shadow-lg bg-primary text-primary-foreground">
              <CardHeader>
                <CardTitle className="text-lg font-headline">Vertical Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex justify-between items-end">
                  <span className="text-xs opacity-80 font-bold uppercase">Active Institutions</span>
                  <span className="text-3xl font-headline font-bold">{(registeredInstitutions?.length || 0) + fieldInstitutions.length}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-xs opacity-80 font-bold uppercase">Total Members</span>
                  <span className="text-3xl font-headline font-bold">1,204</span>
                </div>
                <div className="pt-6 border-t border-white/20">
                  <p className="text-[10px] uppercase font-bold tracking-widest opacity-70 mb-4">Top Contributing Institution</p>
                  <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl">
                    <div className="h-10 w-10 bg-white rounded-lg flex items-center justify-center text-primary">
                      <Building2 className="h-6 w-6" />
                    </div>
                    <span className="font-bold text-sm">{fieldInstitutions[0]?.name || 'N/A'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg overflow-hidden">
              <CardHeader>
                <CardTitle className="text-lg font-headline flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" /> Active Collaborators
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                      {String.fromCharCode(64 + i)}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold">Senior Consultant {i}</p>
                      <p className="text-[10px] text-muted-foreground">Online • Verified</p>
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full text-xs font-bold mt-4">View All Members</Button>
              </CardContent>
            </Card>

            <div className="p-6 bg-accent/5 border border-accent/20 rounded-3xl">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="h-5 w-5 text-accent" />
                <h3 className="font-bold text-sm">Rapid Response</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                Every member in this vertical has a vetted reputation score. Participate in challenges to increase your institutional visibility.
              </p>
              <Button variant="link" className="p-0 text-accent font-bold text-xs">Learn about Scoring →</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

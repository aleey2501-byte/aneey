
"use client"

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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
  CheckCircle2
} from 'lucide-react';
import { useUser, useDoc, useFirestore } from '@/firebase';
import { JOBS, INSTITUTIONAL_ISSUES, INSTITUTIONS } from '@/services/data-service';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export default function SecureVerticalHubPage() {
  const { field } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const decodedField = decodeURIComponent(field as string);

  const [isVerifying, setIsVerifying] = useState(false);

  const userDocRef = React.useMemo(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile, loading: profileLoading } = useDoc(userDocRef);

  // Filter restricted data for this field
  const fieldJobs = JOBS.filter(j => j.field.toLowerCase().includes(decodedField.toLowerCase()) || decodedField.toLowerCase().includes(j.field.toLowerCase()));
  
  // Match issues to institutions in this field
  const fieldInstitutions = INSTITUTIONS.filter(inst => inst.sector.toLowerCase().includes(decodedField.toLowerCase()) || decodedField.toLowerCase().includes(inst.sector.toLowerCase()));
  const instNames = fieldInstitutions.map(i => i.name.toLowerCase());
  const fieldIssues = INSTITUTIONAL_ISSUES.filter(issue => instNames.includes(issue.institution.toLowerCase()));

  const handleRegisterHub = async () => {
    if (!user || !db) return;
    setIsVerifying(true);
    
    try {
      // In a real app, this would add the user to a 'members' subcollection or update a 'joinedHubs' array.
      // For this prototype, we update their primary field to match.
      await updateDoc(doc(db, 'users', user.uid), {
        field: decodedField,
        updatedAt: new Date().toISOString()
      });
      
      toast({
        title: "Registration Successful",
        description: `You have been registered for the ${decodedField} Secure Hub.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: "Could not complete hub registration. Please try again.",
      });
    } finally {
      setIsVerifying(false);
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

  if (!user) {
    return (
      <div className="container mx-auto py-24 text-center">
        <Lock className="h-16 w-16 text-destructive mx-auto mb-6" />
        <h1 className="text-3xl font-headline font-bold mb-4">Access Restricted</h1>
        <p className="text-muted-foreground mb-8">You must be a vetted member to enter the {decodedField} Secure Hub.</p>
        <Button onClick={() => router.push('/login')} className="bg-primary">Log In to Verify</Button>
      </div>
    );
  }

  // Vetting Check: If the user hasn't "registered" for this field, show the choice screen
  const isMember = profile?.field === decodedField || profile?.role === 'admin';

  if (!isMember) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 bg-muted/20">
        <div className="max-w-2xl w-full text-center space-y-12">
          <div className="space-y-4">
            <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-headline font-bold tracking-tight">Vetting Gateway</h1>
            <p className="text-xl text-muted-foreground">
              To access the <span className="text-primary font-bold">{decodedField}</span> Private Hub, you must confirm your professional standing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Option 1: Register */}
            <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer" onClick={handleRegisterHub}>
              <CardContent className="p-10 flex flex-col items-center">
                <div className="h-16 w-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <UserPlus className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-headline font-bold mb-4">Register Now</h3>
                <p className="text-sm text-muted-foreground mb-8 text-center">
                  Request to join this industry vertical. Your profile will be submitted for institutional vetting.
                </p>
                <Button className="w-full bg-accent text-accent-foreground font-bold h-12 rounded-xl" disabled={isVerifying}>
                  {isVerifying ? 'Processing...' : 'Register for Hub'}
                </Button>
              </CardContent>
            </Card>

            {/* Option 2: Already Registered */}
            <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer" onClick={() => router.push('/dashboard')}>
              <CardContent className="p-10 flex flex-col items-center">
                <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <KeyRound className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-headline font-bold mb-4">Already Registered</h3>
                <p className="text-sm text-muted-foreground mb-8 text-center">
                  Verify your existing access tokens or switch to your primary professional hub dashboard.
                </p>
                <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white font-bold h-12 rounded-xl">
                  Check Credentials
                </Button>
              </CardContent>
            </Card>
          </div>

          <Button variant="ghost" onClick={() => router.back()} className="text-muted-foreground gap-2">
            <ArrowLeft className="h-4 w-4" /> Return to Vertical Directory
          </Button>
        </div>
      </div>
    );
  }

  // Full Secure Hub Content (Only shown if isMember is true)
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
            <Button className="bg-primary text-primary-foreground font-bold gap-2">
              <MessageSquare className="h-4 w-4" /> Start Discussion
            </Button>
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
                  <span className="text-3xl font-headline font-bold">{fieldInstitutions.length}</span>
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

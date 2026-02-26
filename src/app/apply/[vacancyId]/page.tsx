
"use client"

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Briefcase, ArrowLeft, Loader2, Upload, FileText, CheckCircle2, Building2, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { JOBS as STATIC_JOBS } from '@/services/data-service';

export default function JobApplicationPage() {
  const { vacancyId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Fetch real-time job
  const vacancyRef = useMemoFirebase(() => (db ? doc(db, 'job_vacancies', vacancyId as string) : null), [db, vacancyId]);
  const { data: dbVacancy, isLoading: vacancyLoading } = useDoc(vacancyRef);

  // Fallback to static job for prototyping/testing
  const vacancy = dbVacancy || STATIC_JOBS.find(j => j.id === vacancyId);

  const handleApply = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user || !vacancy) return;

    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    // If it's a static job, we use a placeholder owner UID for the prototype
    const ownerUid = vacancy.institutionOwnerUserId || 'system_admin';

    const applicationData = {
      jobVacancyId: vacancyId,
      jobTitle: vacancy.title,
      institutionId: vacancy.institutionId || 'static_inst',
      institutionOwnerUserId: ownerUid,
      userId: user.uid,
      applicantName: user.displayName || user.email?.split('@')[0] || 'Anonymous Seeker',
      applicantEmail: user.email,
      coverLetterText: formData.get('coverLetter'),
      cvUrl: formData.get('cvUrl'),
      portfolioUrl: formData.get('portfolioUrl'),
      status: 'Submitted',
      appliedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    try {
      // 1. Save Application to root collection
      await addDoc(collection(db, 'job_applications'), applicationData);

      // 2. Notify Institution via nested notification
      await addDoc(collection(db, 'users', ownerUid, 'notifications'), {
        recipientUserId: ownerUid,
        notificationType: 'NewJobApplication',
        sourceEntityId: vacancyId,
        sourceEntityType: 'JobApplication',
        message: `New application received for "${vacancy.title}" from ${applicationData.applicantName}.`,
        isRead: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setSubmitted(true);
      toast({
        title: "Application Dispatched",
        description: `Your profile and documents have been sent to ${vacancy.company}.`,
      });
    } catch (error: any) {
      toast({
        title: "Submission Error",
        description: error.message || "Could not process your application. Verify your connection.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (vacancyLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground font-bold tracking-widest text-xs uppercase">Opening Application Portal...</p>
        </div>
      </div>
    );
  }

  if (!vacancy) {
    return (
      <div className="container mx-auto py-24 text-center">
        <h1 className="text-3xl font-headline font-bold mb-4">Vacancy No Longer Available</h1>
        <p className="text-muted-foreground mb-8">This listing may have expired or been removed from the network.</p>
        <Button asChild className="bg-primary px-8 rounded-xl font-bold"><Link href="/browse">Return to Job Board</Link></Button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="container mx-auto py-32 flex flex-col items-center justify-center max-w-2xl text-center">
        <div className="h-24 w-24 bg-green-100 text-green-600 rounded-[2rem] flex items-center justify-center mb-8 animate-in zoom-in duration-500 shadow-inner">
          <CheckCircle2 className="h-12 w-12" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-4 tracking-tight">Application Successful!</h1>
        <p className="text-xl text-muted-foreground mb-12 leading-relaxed font-body">
          Your credentials for <span className="text-primary font-bold">{vacancy.title}</span> at <span className="font-bold text-foreground">{vacancy.company}</span> have been verified and sent. The institution has been notified.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Button asChild className="bg-primary px-10 h-14 rounded-2xl font-bold text-lg shadow-xl hover:scale-105 transition-all">
            <Link href="/dashboard">View Application Status</Link>
          </Button>
          <Button variant="outline" asChild className="px-10 h-14 rounded-2xl font-bold text-lg border-primary text-primary hover:bg-primary/5">
            <Link href="/browse">Browse Similar Roles</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4 max-w-5xl">
      <Button variant="ghost" className="mb-12 gap-2 text-muted-foreground hover:text-primary font-bold" onClick={() => router.back()}>
        <ArrowLeft className="h-4 w-4" /> Cancel & Return
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-10">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest rounded-full">
              <ShieldCheck className="h-3 w-3" /> Secure Application Portal
            </div>
            <h1 className="text-5xl font-headline font-bold tracking-tight">Apply for {vacancy.title}</h1>
            <p className="text-xl text-muted-foreground flex items-center gap-2 font-body">
              <Building2 className="h-5 w-5 text-primary" /> {vacancy.company} • {vacancy.location}
            </p>
          </div>

          <form onSubmit={handleApply} className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
            <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white">
              <CardHeader className="bg-primary/5 p-10 border-b relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                <CardTitle className="text-2xl font-headline flex items-center gap-3 relative z-10 font-bold">
                  <FileText className="h-6 w-6 text-primary" /> Professional Documents
                </CardTitle>
                <CardDescription className="text-lg">Upload your digital credentials and introduce your professional background.</CardDescription>
              </CardHeader>
              <CardContent className="p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label className="font-bold text-lg">Digital CV / Resume Link</Label>
                    <div className="relative">
                      <Upload className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input 
                        name="cvUrl" 
                        placeholder="Link to Google Drive / LinkedIn CV" 
                        required 
                        className="pl-12 h-14 bg-muted/30 border-none rounded-2xl text-lg shadow-inner focus-visible:ring-primary"
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold px-1">Must be a public viewable link.</p>
                  </div>
                  <div className="space-y-3">
                    <Label className="font-bold text-lg">Portfolio / Website (Optional)</Label>
                    <div className="relative">
                      <Zap className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input 
                        name="portfolioUrl" 
                        placeholder="Link to project portfolio" 
                        className="pl-12 h-14 bg-muted/30 border-none rounded-2xl text-lg shadow-inner focus-visible:ring-primary"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="font-bold text-lg">Cover Letter / Professional Statement</Label>
                  <Textarea 
                    name="coverLetter" 
                    placeholder="Briefly explain why you are the ideal candidate for this institution..." 
                    required 
                    className="min-h-[250px] bg-muted/30 border-none rounded-[2rem] p-8 text-xl leading-relaxed shadow-inner focus-visible:ring-primary"
                  />
                </div>
              </CardContent>
              <CardFooter className="p-10 bg-muted/10 border-t flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <ShieldCheck className="h-5 w-5 text-green-500" />
                  <span className="text-xs font-bold uppercase tracking-wider">Secure Transmission Active</span>
                </div>
                <Button 
                  type="submit" 
                  className="bg-primary text-primary-foreground font-bold h-16 px-12 rounded-2xl shadow-2xl text-xl hover:scale-105 transition-all w-full md:w-auto"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin mr-2" /> : <Briefcase className="h-6 w-6 mr-2" />}
                  Submit Official Application
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>

        <div className="lg:col-span-1">
          <Card className="border-none bg-muted/30 p-10 rounded-[2.5rem] sticky top-24 shadow-sm border border-muted">
            <h3 className="font-headline font-bold text-2xl mb-8 border-b border-muted-foreground/10 pb-4">Job Snapshot</h3>
            <div className="space-y-8">
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Career Field</p>
                <p className="font-bold text-xl">{vacancy.field}</p>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Position Type</p>
                <p className="font-bold text-xl">{vacancy.employmentType || vacancy.type}</p>
              </div>
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Required Skills</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {vacancy.skills?.map((s: string) => (
                    <span key={s} className="bg-white text-primary text-[10px] font-bold px-3 py-1 rounded-full shadow-sm border border-primary/10">{s}</span>
                  )) || <span className="italic text-muted-foreground">Varies by role</span>}
                </div>
              </div>
              <div className="pt-8 mt-8 border-t border-muted-foreground/10">
                <div className="flex items-center gap-3 text-xs text-muted-foreground leading-relaxed">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <p>By applying, you agree to share your vetted profile with {vacancy.company}.</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

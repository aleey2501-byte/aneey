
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
import { Briefcase, ArrowLeft, Loader2, Upload, FileText, CheckCircle2, Building2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function JobApplicationPage() {
  const { vacancyId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const vacancyRef = useMemoFirebase(() => (db ? doc(db, 'job_vacancies', vacancyId as string) : null), [db, vacancyId]);
  const { data: vacancy, isLoading: vacancyLoading } = useDoc(vacancyRef);

  const handleApply = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user || !vacancy) return;

    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    const applicationData = {
      jobVacancyId: vacancyId,
      jobTitle: vacancy.title,
      institutionId: vacancy.institutionId,
      institutionOwnerUserId: vacancy.institutionOwnerUserId,
      userId: user.uid,
      applicantName: user.displayName || user.email?.split('@')[0] || 'Anonymous Seeker',
      applicantEmail: user.email,
      coverLetterText: formData.get('coverLetter'),
      cvUrl: formData.get('cvUrl'), // Simulating CV upload/link
      status: 'Submitted',
      appliedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    try {
      // 1. Save Application
      await addDoc(collection(db, 'job_applications'), applicationData);

      // 2. Notify Institution
      await addDoc(collection(db, 'users', vacancy.institutionOwnerUserId, 'notifications'), {
        recipientUserId: vacancy.institutionOwnerUserId,
        notificationType: 'NewJobApplication',
        sourceEntityId: vacancyId,
        sourceEntityType: 'JobApplication',
        message: `New application received for ${vacancy.title} from ${applicationData.applicantName}.`,
        isRead: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setSubmitted(true);
      toast({
        title: "Application Sent!",
        description: `Your profile has been forwarded to ${vacancy.company}.`,
      });
    } catch (error: any) {
      toast({
        title: "Submission Error",
        description: error.message || "Could not process your application.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (vacancyLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!vacancy) {
    return (
      <div className="container mx-auto py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">Vacancy not found</h1>
        <Button asChild><Link href="/browse">Back to Job Board</Link></Button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="container mx-auto py-32 flex flex-col items-center justify-center max-w-2xl text-center">
        <div className="h-24 w-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-8 animate-in zoom-in duration-500">
          <CheckCircle2 className="h-12 w-12" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-4">Application Successful!</h1>
        <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
          Your application for <span className="text-primary font-bold">{vacancy.title}</span> at <span className="font-bold">{vacancy.company}</span> has been received. You can track its status in your dashboard.
        </p>
        <div className="flex gap-4">
          <Button asChild className="bg-primary px-8 h-12 rounded-xl font-bold">
            <Link href="/dashboard">Go to Dashboard</Link>
          </Button>
          <Button variant="outline" asChild className="px-8 h-12 rounded-xl font-bold">
            <Link href="/browse">Browse More Jobs</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4 max-w-4xl">
      <Button variant="ghost" className="mb-8 gap-2" onClick={() => router.back()}>
        <ArrowLeft className="h-4 w-4" /> Cancel Application
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-2">
            <h1 className="text-4xl font-headline font-bold">Apply for {vacancy.title}</h1>
            <p className="text-lg text-muted-foreground flex items-center gap-2">
              <Building2 className="h-4 w-4" /> {vacancy.company} • {vacancy.location}
            </p>
          </div>

          <form onSubmit={handleApply} className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <Card className="border-none shadow-xl rounded-3xl overflow-hidden bg-white">
              <CardHeader className="bg-primary/5 p-8 border-b">
                <CardTitle className="text-xl font-headline flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" /> Application Documents
                </CardTitle>
                <CardDescription>Upload your CV and write a brief introduction.</CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-3">
                  <Label className="font-bold text-lg">Digital CV / Resume Link</Label>
                  <div className="relative">
                    <Upload className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                      name="cvUrl" 
                      placeholder="Paste link to your Google Drive / LinkedIn CV or Portfolio" 
                      required 
                      className="pl-12 h-14 bg-muted/30 border-none rounded-xl"
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold px-1">Ensure the link is publicly viewable for recruiters.</p>
                </div>

                <div className="space-y-3">
                  <Label className="font-bold text-lg">Cover Letter / Statement of Purpose</Label>
                  <Textarea 
                    name="coverLetter" 
                    placeholder="Tell the institution why you are the best fit for this role..." 
                    required 
                    className="min-h-[200px] bg-muted/30 border-none rounded-xl p-6 text-lg leading-relaxed"
                  />
                </div>
              </CardContent>
              <CardFooter className="p-8 bg-muted/10 border-t flex justify-end">
                <Button 
                  type="submit" 
                  className="bg-primary text-primary-foreground font-bold h-14 px-12 rounded-2xl shadow-2xl text-xl hover:scale-105 transition-all"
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
          <Card className="border-none bg-muted/30 p-8 rounded-3xl sticky top-24">
            <h3 className="font-headline font-bold text-xl mb-6">Job Snapshot</h3>
            <div className="space-y-6">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Field</p>
                <p className="font-bold">{vacancy.field}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Type</p>
                <p className="font-bold">{vacancy.employmentType}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Skills Required</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {vacancy.skills?.map((s: string) => (
                    <span key={s} className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">{s}</span>
                  )) || <span className="italic text-muted-foreground">General</span>}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

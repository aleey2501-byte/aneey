"use client"

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { 
  Briefcase, 
  Handshake, 
  Plus, 
  Send,
  Building,
  Loader2,
  Users,
  Settings,
  GraduationCap,
  UserPlus,
  ArrowLeft,
  Mail,
  Building2,
  Network,
  FileText,
  Clock,
  UserMinus,
  Trash2,
  ExternalLink,
  Search,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, addDoc, query, where, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { CAREER_FIELDS, COUNTIES, DISCIPLINE_MAPPING, INSTITUTIONS, UNIVERSITIES } from '@/services/data-service';
import { AnimatedCounter } from '@/components/animated-counter';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';

export default function PigeonHolePage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isPosting, setIsPosting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isStudentDialogOpen, setIsStudentDialogOpen] = useState(false);
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [broadcastStep, setBroadcastStep] = useState<'options' | 'institutions' | 'universities'>('options');
  const [selectedField, setSelectedField] = useState(CAREER_FIELDS[0]);
  
  // Applicant View States
  const [selectedJobForApplicants, setSelectedJobForApplicants] = useState<any>(null);
  const [isApplicantsOpen, setIsApplicantsOpen] = useState(false);

  const userDocRef = useMemoFirebase(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile, isLoading: profileLoading } = useDoc(userDocRef);

  const isUniversity = profile?.role === 'university';
  const isInstitution = profile?.role === 'institution' || profile?.role === 'admin';
  const isVettedOrg = isUniversity || isInstitution;

  // My Jobs
  const jobsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid || isUniversity) return null;
    return query(collection(db, 'job_vacancies'), where('institutionOwnerUserId', '==', user.uid));
  }, [db, user?.uid, isUniversity]);
  const { data: myJobs, isLoading: jobsLoading } = useCollection(jobsQuery);

  // My Applications received
  const applicationsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid || isUniversity) return null;
    return query(collection(db, 'job_applications'), where('institutionOwnerUserId', '==', user.uid));
  }, [db, user?.uid, isUniversity]);
  const { data: applications } = useCollection(applicationsQuery);

  // My Students posted
  const studentsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid || !isUniversity) return null;
    return query(collection(db, 'learner_profiles'), where('universityOwnerUserId', '==', user.uid));
  }, [db, user?.uid, isUniversity]);
  const { data: myStudents, isLoading: studentsLoading } = useCollection(studentsQuery);

  const handleDelete = async (collectionName: string, id: string) => {
    if (!db) return;
    const label = collectionName === 'learner_profiles' ? 'student profile' : 'job vacancy';
    if (!window.confirm(`Are you sure you want to permanently remove this ${label}?`)) return;
    try {
      await deleteDoc(doc(db, collectionName, id));
      toast({ title: "Record Removed", description: "The data has been successfully deleted." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Deletion Failed", description: error.message });
    }
  };

  const handlePostJob = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user) return;
    setIsPosting(true);
    const formData = new FormData(e.currentTarget);
    const newJob = {
      title: formData.get('title'),
      institutionId: profile?.institutionId || user.uid,
      institutionOwnerUserId: user.uid, 
      company: profile?.name || "Independent Institution",
      location: formData.get('location'),
      county: formData.get('county'),
      field: formData.get('field'),
      discipline: formData.get('discipline'),
      employmentType: formData.get('type'),
      description: formData.get('description'),
      status: 'active',
      postedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    try {
      await addDoc(collection(db, 'job_vacancies'), newJob);
      toast({ title: "Job Published!", description: "Your new vacancy is now visible." });
      setIsDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Publishing Error", description: error.message, variant: "destructive" });
    } finally {
      setIsPosting(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user) return;
    setIsPosting(true);
    const formData = new FormData(e.currentTarget);
    const newStudent = {
      universityId: profile?.universityId || user.uid,
      universityOwnerUserId: user.uid,
      learnerName: formData.get('name'),
      email: formData.get('email'),
      field: formData.get('field'),
      pool: formData.get('pool'),
      bio: formData.get('bio'),
      graduationYear: formData.get('graduationYear'),
      skills: (formData.get('skills') as string).split(',').map(s => s.trim()),
      status: 'Seeking',
      postedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    try {
      await addDoc(collection(db, 'learner_profiles'), newStudent);
      toast({ title: "Learner Registered!", description: "Profile is now available for recruitment." });
      setIsStudentDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Directory Error", description: error.message, variant: "destructive" });
    } finally {
      setIsPosting(false);
    }
  };

  const openApplicantsForJob = (job: any) => {
    setSelectedJobForApplicants(job);
    setIsApplicantsOpen(true);
  };

  if (authLoading || profileLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !isVettedOrg) {
    return (
      <div className="container mx-auto py-24 text-center">
        <div className="h-20 w-20 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6 text-muted-foreground shadow-inner">
          <Lock className="h-10 w-10" />
        </div>
        <h2 className="text-3xl font-headline font-bold mb-4 tracking-tight">Vetting Required</h2>
        <p className="text-muted-foreground text-lg max-w-md mx-auto mb-8">
          Management tools are reserved for vetted Institutional and University Hub representatives. Please register your organization to continue.
        </p>
        <div className="flex justify-center gap-4">
          <Button asChild variant="outline" className="rounded-xl px-8 h-12"><Link href="/login">Partner Login</Link></Button>
          <Button asChild className="bg-primary px-8 h-12 rounded-xl font-bold"><Link href="/signup">Register Entity</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 px-4 max-w-7xl animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6 p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="h-20 w-20 bg-primary rounded-3xl flex items-center justify-center text-primary-foreground shadow-2xl phoenix-glow scale-110">
            {isUniversity ? <GraduationCap className="h-10 w-10" /> : <Building className="h-10 w-10" />}
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">Pigeon Hole Central</h1>
            <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs mt-1">
              {isUniversity ? 'University Hub Management' : 'Institutional Management'}: <span className="text-primary font-bold">{profile?.name || 'Vetted Portal'}</span>
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          {isUniversity && (
            <Button variant="outline" className="h-12 px-6 rounded-xl border-destructive/20 hover:bg-destructive/5 text-destructive font-bold">
              <UserMinus className="h-4 w-4 mr-2" /> Remove student
            </Button>
          )}
          {!isUniversity && (
            <Button variant="outline" className="h-12 px-6 rounded-xl border-primary/20 hover:bg-primary/5 font-bold">
              <Settings className="h-4 w-4 mr-2" /> Portal Settings
            </Button>
          )}
          
          {/* Post Vacancy command: Only visible to Institutions and Admins */}
          {isInstitution && (
            <Button 
              className="h-12 px-8 bg-primary text-primary-foreground font-bold rounded-xl shadow-xl hover:scale-105 transition-all"
              onClick={() => setIsDialogOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" /> Post Vacancy
            </Button>
          )}

          {/* Add Student command: Only visible to Universities */}
          {isUniversity && (
            <Button 
              className="h-12 px-8 bg-accent text-accent-foreground font-bold rounded-xl shadow-xl hover:scale-105 transition-all"
              onClick={() => setIsStudentDialogOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" /> Add Student
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none bg-muted/30 shadow-sm p-6 rounded-3xl">
            <CardHeader className="p-0 mb-6"><CardTitle className="text-xl font-headline font-bold flex items-center gap-2"><Network className="h-5 w-5 text-primary" /> Metrics</CardTitle></CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="flex justify-between items-center p-4 bg-white rounded-2xl shadow-sm">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">{isUniversity ? 'Profiles' : 'Active Jobs'}</p>
                  <p className="text-3xl font-headline font-bold text-primary"><AnimatedCounter value={isUniversity ? (myStudents?.length || 0) : (myJobs?.length || 0)} /></p>
                </div>
                <div className={`h-10 w-10 ${isUniversity ? 'bg-accent/10 text-accent' : 'bg-primary/10 text-primary'} rounded-full flex items-center justify-center`}>
                  {isUniversity ? <Users className="h-5 w-5" /> : <Briefcase className="h-5 w-5" />}
                </div>
              </div>
              <div className="flex justify-between items-center p-4 bg-white rounded-2xl shadow-sm">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Applications</p>
                  <p className="text-3xl font-headline font-bold text-accent"><AnimatedCounter value={applications?.length || 0} /></p>
                </div>
                <div className="h-10 w-10 bg-accent/10 text-accent rounded-full flex items-center justify-center"><FileText className="h-5 w-5" /></div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Tabs defaultValue={isUniversity ? "students" : "vacancies"} className="w-full">
            <TabsList className="grid w-full grid-cols-2 h-16 bg-muted/30 p-1.5 rounded-2xl mb-8">
              {isUniversity ? (
                <TabsTrigger value="students" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg h-full gap-2 font-bold transition-all">
                  <Users className="h-4 w-4" /> Learner Pool
                </TabsTrigger>
              ) : (
                <TabsTrigger value="vacancies" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg h-full gap-2 font-bold transition-all">
                  <Briefcase className="h-4 w-4" /> Vacancy Table
                </TabsTrigger>
              )}
              <TabsTrigger value="partnerships" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg h-full gap-2 font-bold transition-all">
                <Handshake className="h-4 w-4" /> Partnerships
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="vacancies" className="mt-0">
              {!isUniversity && (
                <div className="grid gap-4">
                  {jobsLoading ? (
                    <div className="flex justify-center py-24"><Loader2 className="animate-spin h-12 w-12 text-primary" /></div>
                  ) : myJobs && myJobs.length > 0 ? (
                    myJobs.map((job: any) => {
                      const jobApps = applications?.filter(a => a.jobVacancyId === job.id) || [];
                      return (
                        <Card key={job.id} className="hover:border-primary/50 transition-all group overflow-hidden border-muted shadow-sm rounded-2xl">
                          <CardContent className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="h-12 w-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                <Briefcase className="h-6 w-6" />
                              </div>
                              <div className="cursor-pointer" onClick={() => openApplicantsForJob(job)}>
                                <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">{job.title}</h3>
                                <div className="flex gap-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                  <span>{job.field}</span>
                                  <span className="text-primary">•</span>
                                  <span className="flex items-center gap-1 text-accent">
                                    <FileText className="h-3 w-3" /> <AnimatedCounter value={jobApps.length} /> Applicants
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" className="h-10 px-6 font-bold hover:bg-primary/10 text-primary rounded-xl" onClick={() => openApplicantsForJob(job)}>View Applicants</Button>
                              <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:bg-destructive/10 rounded-xl" onClick={() => handleDelete('job_vacancies', job.id)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })
                  ) : (
                    <div className="text-center py-24 border-2 border-dashed rounded-[2.5rem] bg-muted/10 border-primary/20">
                      <Briefcase className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
                      <h3 className="text-2xl font-bold mb-2">No Active Vacancies</h3>
                      <p className="text-muted-foreground mb-8">Publish your first institutional listing to receive applications.</p>
                      <Button onClick={() => setIsDialogOpen(true)} className="bg-primary px-10 h-12 rounded-xl font-bold shadow-xl">Post a Job</Button>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="students" className="mt-0">
              {isUniversity && (
                <div className="grid gap-4">
                  {studentsLoading ? (
                    <div className="flex justify-center py-24"><Loader2 className="animate-spin h-12 w-12 text-accent" /></div>
                  ) : myStudents && myStudents.length > 0 ? (
                    myStudents.map((student: any) => (
                      <Card key={student.id} className="hover:border-accent/50 transition-all group overflow-hidden border-muted shadow-sm rounded-2xl">
                        <CardContent className="p-6 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-accent/10 text-accent rounded-xl flex items-center justify-center">
                              <Users className="h-6 w-6" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold mb-1">{student.learnerName}</h3>
                              <div className="flex gap-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                <span>{student.field}</span>
                                <Badge variant="secondary" className="capitalize text-[10px] bg-accent/10 text-accent">{student.pool.replace('-', ' ')}</Badge>
                              </div>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:bg-destructive/10 rounded-xl" onClick={() => handleDelete('learner_profiles', student.id)}><Trash2 className="h-4 w-4" /></Button>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-24 border-2 border-dashed rounded-[2.5rem] bg-muted/10 border-accent/20">
                      <Users className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
                      <h3 className="text-2xl font-bold mb-2">No Learner Profiles</h3>
                      <p className="text-muted-foreground mb-8">Register your top learners to connect them with industry firms.</p>
                      <Button onClick={() => setIsStudentDialogOpen(true)} className="bg-accent text-accent-foreground px-10 h-12 rounded-xl font-bold shadow-xl">Add a Student</Button>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="partnerships" className="mt-0">
              <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
                <CardHeader className="p-8 border-b">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-2xl font-headline font-bold">Network Hub</CardTitle>
                      <CardDescription>Manage your institutional links and global inquiries.</CardDescription>
                    </div>
                    <Handshake className="h-10 w-10 text-primary opacity-20" />
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  <Button className={`${isUniversity ? 'bg-accent' : 'bg-primary'} font-bold h-14 px-10 rounded-2xl shadow-lg w-full md:w-auto`} onClick={() => { setBroadcastStep('options'); setIsBroadcastOpen(true); }}>
                    <Send className="h-5 w-5 mr-2" /> Broadcast Inquiry
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Post Job Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader><DialogTitle className="text-2xl font-headline font-bold">New Institutional Vacancy</DialogTitle></DialogHeader>
          <form onSubmit={handlePostJob} className="space-y-4 pt-4">
            <div className="grid gap-2"><Label className="font-bold">Job Title</Label><Input name="title" required className="h-12" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2"><Label className="font-bold">Field</Label><select className="h-12 px-3 bg-muted rounded-md text-sm font-bold" name="field" required onChange={(e) => setSelectedField(e.target.value)}>{CAREER_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}</select></div>
              <div className="grid gap-2"><Label className="font-bold">County</Label><select className="h-12 px-3 bg-muted rounded-md text-sm font-bold" name="county" required>{COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            </div>
            <div className="grid gap-2"><Label className="font-bold">Type</Label><Input name="type" placeholder="Full-time" required className="h-12" /></div>
            <div className="grid gap-2"><Label className="font-bold">Summary</Label><Input name="description" required className="h-12" /></div>
            <Button type="submit" className="w-full h-14 bg-primary font-bold rounded-xl mt-4" disabled={isPosting}>{isPosting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Publish Vacancy'}</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Student Dialog */}
      <Dialog open={isStudentDialogOpen} onOpenChange={setIsStudentDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader><DialogTitle className="text-2xl font-headline font-bold">Register Learner</DialogTitle></DialogHeader>
          <form onSubmit={handleAddStudent} className="space-y-4 pt-4">
            <div className="grid gap-2"><Label className="font-bold">Full Name</Label><Input name="name" required className="h-12" /></div>
            <div className="grid gap-2"><Label className="font-bold">Email</Label><Input name="email" type="email" required className="h-12" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2"><Label className="font-bold">Field</Label><select className="h-12 px-3 bg-muted rounded-md text-sm font-bold" name="field" required>{CAREER_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}</select></div>
              <div className="grid gap-2"><Label className="font-bold">Pool</Label><select className="h-12 px-3 bg-muted rounded-md text-sm font-bold" name="pool" required><option value="pre-graduate">Pre-graduate</option><option value="post-graduate">Post-graduate</option></select></div>
            </div>
            <div className="grid gap-2"><Label className="font-bold">Graduation Year</Label><Input name="graduationYear" placeholder="2025" required className="h-12" /></div>
            <div className="grid gap-2"><Label className="font-bold">Skills (comma separated)</Label><Input name="skills" required className="h-12" /></div>
            <Button type="submit" className="w-full h-14 bg-accent text-accent-foreground font-bold rounded-xl mt-4" disabled={isPosting}>{isPosting ? <Loader2 className="animate-spin h-5 w-5" /> : 'Register Student'}</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Applicants List Dialog */}
      <Dialog open={isApplicantsOpen} onOpenChange={setIsApplicantsOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[85vh] flex flex-col p-0 overflow-hidden rounded-3xl">
          <DialogHeader className="p-8 bg-muted/30 border-b">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center"><FileText className="h-6 w-6" /></div>
              <div>
                <DialogTitle className="text-2xl font-headline font-bold">Applicants: {selectedJobForApplicants?.title}</DialogTitle>
                <DialogDescription>Review received credentials and contact candidates.</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-8 space-y-6">
                {applications?.filter(a => a.jobVacancyId === selectedJobForApplicants?.id).length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground italic">No applications received for this listing yet.</div>
                ) : (
                  applications?.filter(a => a.jobVacancyId === selectedJobForApplicants?.id).map((app: any) => (
                    <Card key={app.id} className="border-muted shadow-sm hover:shadow-md transition-shadow">
                      <CardHeader className="pb-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-xl font-bold">{app.applicantName}</CardTitle>
                            <CardDescription className="flex items-center gap-1"><Mail className="h-3 w-3" /> {app.applicantEmail}</CardDescription>
                          </div>
                          <Badge className="bg-primary/10 text-primary border-none text-[9px] uppercase tracking-widest font-bold">Pending Review</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="p-4 bg-muted/20 rounded-xl">
                          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Statement of Purpose</p>
                          <p className="text-sm italic leading-relaxed">"{app.coverLetterText}"</p>
                        </div>
                        <div className="flex gap-3 pt-2">
                          <Button asChild size="sm" variant="outline" className="gap-2 border-primary text-primary font-bold rounded-lg h-10 px-4">
                            <a href={app.cvUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /> View Digital CV</a>
                          </Button>
                          {app.portfolioUrl && (
                            <Button asChild size="sm" variant="ghost" className="gap-2 text-muted-foreground font-bold rounded-lg h-10">
                              <a href={app.portfolioUrl} target="_blank" rel="noopener noreferrer"><Network className="h-4 w-4" /> Portfolio</a>
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
          <DialogFooter className="p-6 bg-muted/10 border-t">
            <Button variant="ghost" onClick={() => setIsApplicantsOpen(false)} className="font-bold">Close List</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Broadcast Dialog */}
      <Dialog open={isBroadcastOpen} onOpenChange={setIsBroadcastOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-3xl">
          <DialogHeader><DialogTitle className="text-2xl font-headline font-bold">Network Broadcast</DialogTitle></DialogHeader>
          <div className="grid gap-6 py-8">
            <Button variant="outline" className="h-24 text-xl font-bold gap-4 justify-between p-8 rounded-2xl hover:border-primary hover:bg-primary/5 transition-all" onClick={() => setBroadcastStep('institutions')}>
              <div className="flex items-center gap-4"><Building2 className="h-8 w-8 text-primary" /><div className="text-left"><p>Corporate Partners</p><p className="text-xs font-normal text-muted-foreground mt-1">Connect with industry firms.</p></div></div>
              <ArrowLeft className="h-6 w-6 rotate-180 text-muted-foreground" />
            </Button>
            <Button variant="outline" className="h-24 text-xl font-bold gap-4 justify-between p-8 rounded-2xl hover:border-accent hover:bg-accent/5 transition-all" onClick={() => setBroadcastStep('universities')}>
              <div className="flex items-center gap-4"><GraduationCap className="h-8 w-8 text-accent" /><div className="text-left"><p>Academic Hubs</p><p className="text-xs font-normal text-muted-foreground mt-1">Contact University placement offices.</p></div></div>
              <ArrowLeft className="h-6 w-6 rotate-180 text-muted-foreground" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
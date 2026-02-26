"use client"

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { 
  Briefcase, 
  AlertCircle, 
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
  ExternalLink,
  ChevronRight,
  Upload,
  Clock
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, addDoc, query, where, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { CAREER_FIELDS, COUNTIES, DISCIPLINE_MAPPING, INSTITUTIONS, UNIVERSITIES } from '@/services/data-service';
import { AnimatedCounter } from '@/components/animated-counter';

export default function PigeonHolePage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isPosting, setIsPosting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isStudentDialogOpen, setIsStudentDialogOpen] = useState(false);
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [broadcastStep, setBroadcastStep] = useState<'options' | 'institutions' | 'universities'>('options');
  const [selectedField, setSelectedField] = useState(CAREER_FIELDS[0]);
  
  // Application details dialog
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [isAppDetailsOpen, setIsAppDetailsOpen] = useState(false);

  const userDocRef = useMemoFirebase(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile } = useDoc(userDocRef);

  const isUniversity = profile?.role === 'university';

  const jobsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid || isUniversity) return null;
    return query(collection(db, 'job_vacancies'), where('institutionOwnerUserId', '==', user.uid));
  }, [db, user?.uid, isUniversity]);
  const { data: myJobs, isLoading: jobsLoading } = useCollection(jobsQuery);

  const applicationsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid || isUniversity) return null;
    return query(collection(db, 'job_applications'), where('institutionOwnerUserId', '==', user.uid));
  }, [db, user?.uid, isUniversity]);
  const { data: applications, isLoading: appsLoading } = useCollection(applicationsQuery);

  const issuesQuery = useMemoFirebase(() => {
    if (!db || !user?.uid || isUniversity) return null;
    return query(collection(db, 'institutional_issues'), where('institutionOwnerUserId', '==', user.uid));
  }, [db, user?.uid, isUniversity]);
  const { data: myIssues, isLoading: issuesLoading } = useCollection(issuesQuery);

  const studentsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid || !isUniversity) return null;
    return query(collection(db, 'learner_profiles'), where('universityOwnerUserId', '==', user.uid));
  }, [db, user?.uid, isUniversity]);
  const { data: myStudents, isLoading: studentsLoading } = useCollection(studentsQuery);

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
      toast({
        title: "Job Published!",
        description: "Your new vacancy is now visible to the Samaritan network.",
      });
      setIsDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Publishing Error",
        description: error.message || "Could not post job.",
        variant: "destructive"
      });
    } finally {
      setIsPosting(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user) return;

    setIsPosting(true);
    const formData = new FormData(e.currentTarget);
    const skills = (formData.get('skills') as string).split(',').map(s => s.trim());

    const newStudent = {
      universityId: profile?.universityId || user.uid,
      universityOwnerUserId: user.uid,
      learnerName: formData.get('name'),
      email: formData.get('email'),
      field: formData.get('field'),
      pool: formData.get('pool'),
      bio: formData.get('bio'),
      graduationYear: formData.get('graduationYear'),
      skills: skills,
      status: 'Seeking',
      postedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'learner_profiles'), newStudent);
      toast({
        title: "Learner Registered!",
        description: "The profile is now available for institutional recruitment.",
      });
      setIsStudentDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Directory Error",
        description: error.message || "Could not add student.",
        variant: "destructive"
      });
    } finally {
      setIsPosting(false);
    }
  };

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
          <Button variant="outline" className="h-12 px-6 rounded-xl border-primary/20 hover:bg-primary/5 font-bold">
            <Settings className="h-4 w-4 mr-2" /> Portal Settings
          </Button>
          
          {isUniversity ? (
            <Dialog open={isStudentDialogOpen} onOpenChange={setIsStudentDialogOpen}>
              <DialogTrigger asChild>
                <Button className="h-12 px-8 bg-accent text-accent-foreground font-bold rounded-xl shadow-xl hover:scale-105 transition-all">
                  <UserPlus className="h-4 w-4 mr-2" /> Add Student Profile
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-headline font-bold">Add Student to Directory</DialogTitle>
                  <DialogDescription>Register a new learner profile in your university hub.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddStudent} className="space-y-4 pt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name" className="font-bold">Student Full Name</Label>
                    <Input id="name" name="name" placeholder="e.g., Jane Doe" required className="h-12" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email" className="font-bold">Email Address (Academic)</Label>
                    <Input id="email" name="email" type="email" placeholder="jane.doe@university.ac.ke" required className="h-12" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="field" className="font-bold">Specialized Field</Label>
                      <select className="w-full h-12 px-3 bg-muted border-none rounded-md text-sm font-bold" name="field" required>
                        {CAREER_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="pool" className="font-bold">Student Pool</Label>
                      <select className="w-full h-12 px-3 bg-muted border-none rounded-md text-sm font-bold" name="pool" required>
                        <option value="pre-graduate">Pre-graduate (Intern/Attaché)</option>
                        <option value="post-graduate">Post-graduate (Graduate)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="graduationYear" className="font-bold">Graduation Year</Label>
                      <Input id="graduationYear" name="graduationYear" placeholder="e.g. 2025" required className="h-12" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="skills" className="font-bold">Core Skills</Label>
                      <Input id="skills" name="skills" placeholder="React, Python, Accounting" required className="h-12" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="bio" className="font-bold">Professional Bio</Label>
                    <Textarea id="bio" name="bio" placeholder="Brief professional summary..." required className="min-h-[100px]" />
                  </div>
                  <Button type="submit" className="w-full h-14 font-bold bg-accent text-accent-foreground rounded-xl text-lg mt-4" disabled={isPosting}>
                    {isPosting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Plus className="h-5 w-5 mr-2" />}
                    Publish Student Profile
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          ) : (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="h-12 px-8 bg-primary text-primary-foreground font-bold rounded-xl shadow-xl hover:scale-105 transition-all">
                  <Plus className="h-4 w-4 mr-2" /> Post New Vacancy
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-headline font-bold">Post a New Vacancy</DialogTitle>
                  <DialogDescription>Fill in the details for your new institutional listing.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handlePostJob} className="space-y-4 pt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title" className="font-bold">Job Title</Label>
                    <Input id="title" name="title" placeholder="e.g. Senior Regional Consultant" required className="h-12" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="field" className="font-bold">Career Field</Label>
                      <select 
                        className="w-full h-12 px-3 bg-muted border-none rounded-md text-sm font-bold" 
                        name="field" 
                        required
                        value={selectedField}
                        onChange={(e) => setSelectedField(e.target.value)}
                      >
                        {CAREER_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="discipline" className="font-bold">Professional Discipline</Label>
                      <select className="w-full h-12 px-3 bg-muted border-none rounded-md text-sm font-bold" name="discipline" required>
                        {DISCIPLINE_MAPPING[selectedField]?.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="county" className="font-bold">County Hub</Label>
                      <select className="w-full h-12 px-3 bg-muted border-none rounded-md text-sm font-bold" name="county" required>
                        {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="type" className="font-bold">Employment Type</Label>
                      <Input id="type" name="type" placeholder="Full-time / Contract" required className="h-12" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="location" className="font-bold">Specific Location</Label>
                    <Input id="location" name="location" placeholder="e.g. Westlands, Nairobi" required className="h-12" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description" className="font-bold">Role Summary</Label>
                    <Input id="description" name="description" placeholder="Brief overview of the role" required className="h-12" />
                  </div>
                  <Button type="submit" className="w-full h-14 font-bold bg-primary text-primary-foreground rounded-xl text-lg mt-4" disabled={isPosting}>
                    {isPosting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Plus className="h-5 w-5 mr-2" />}
                    Publish Vacancy
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none bg-muted/30 shadow-sm p-6 rounded-3xl">
            <CardHeader className="p-0 mb-6">
              <CardTitle className="text-xl font-headline font-bold flex items-center gap-2">
                <Network className="h-5 w-5 text-primary" /> Portal Metrics
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="flex justify-between items-center p-4 bg-white rounded-2xl shadow-sm">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">{isUniversity ? 'Managed Profiles' : 'Active Listings'}</p>
                  <p className="text-3xl font-headline font-bold text-primary">
                    <AnimatedCounter value={isUniversity ? (myStudents?.length || 0) : (myJobs?.length || 0)} />
                  </p>
                </div>
                <div className={`h-10 w-10 ${isUniversity ? 'bg-accent/10 text-accent' : 'bg-primary/10 text-primary'} rounded-full flex items-center justify-center`}>
                  {isUniversity ? <Users className="h-5 w-5" /> : <Briefcase className="h-5 w-5" />}
                </div>
              </div>
              <div className="flex justify-between items-center p-4 bg-white rounded-2xl shadow-sm">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Applications</p>
                  <p className="text-3xl font-headline font-bold text-accent">
                    <AnimatedCounter value={applications?.length || 0} />
                  </p>
                </div>
                <div className="h-10 w-10 bg-accent/10 text-accent rounded-full flex items-center justify-center">
                  <FileText className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Tabs defaultValue={isUniversity ? "students" : "vacancies"} className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-16 bg-muted/30 p-1.5 rounded-2xl mb-8">
              {isUniversity ? (
                <TabsTrigger value="students" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg h-full gap-2 font-bold transition-all">
                  <Users className="h-4 w-4" /> Learner Pool
                </TabsTrigger>
              ) : (
                <TabsTrigger value="vacancies" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg h-full gap-2 font-bold transition-all">
                  <Briefcase className="h-4 w-4" /> Vacancy Table
                </TabsTrigger>
              )}
              <TabsTrigger value="issues" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg h-full gap-2 font-bold transition-all">
                <AlertCircle className="h-4 w-4" /> Challenge Log
              </TabsTrigger>
              <TabsTrigger value="skills" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg h-full gap-2 font-bold transition-all">
                <Users className="h-4 w-4" /> Applied Posts
              </TabsTrigger>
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
                              <div>
                                <h3 className="text-xl font-bold mb-1">{job.title}</h3>
                                <div className="flex gap-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                  <span>{job.field}</span>
                                  <span className="text-primary">•</span>
                                  <span className="flex items-center gap-1 text-accent">
                                    <FileText className="h-3 w-3" /> <AnimatedCounter value={jobApps.length} /> Applicants
                                  </span>
                                  <Badge variant="outline" className="text-[10px] border-primary/20 text-primary">{job.status}</Badge>
                                </div>
                              </div>
                            </div>
                            <Button variant="ghost" className="h-10 px-6 font-bold hover:bg-primary/10 text-primary rounded-xl">Manage Listing</Button>
                          </CardContent>
                        </Card>
                      );
                    })
                  ) : (
                    <div className="text-center py-24 border-2 border-dashed rounded-[2.5rem] bg-muted/10 border-primary/20">
                      <Briefcase className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
                      <h3 className="text-2xl font-bold mb-2">No Active Vacancies</h3>
                      <p className="text-muted-foreground mb-8 max-w-sm mx-auto">Publish your first institutional listing to start receiving applications from the Samaritan network.</p>
                      <Button onClick={() => setIsDialogOpen(true)} className="bg-primary px-10 h-12 rounded-xl font-bold shadow-xl">Post your first job</Button>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="skills" className="mt-0">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-headline font-bold">Applied Posts: Applicant Review</h2>
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Global Candidate Pipeline</p>
                </div>
                
                {appsLoading ? (
                  <div className="flex justify-center py-24"><Loader2 className="animate-spin h-12 w-12 text-accent" /></div>
                ) : applications && applications.length > 0 ? (
                  <div className="grid gap-4">
                    {applications.map((app: any) => (
                      <Card key={app.id} className="hover:border-accent/50 transition-all border-muted shadow-sm rounded-2xl group overflow-hidden">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="h-12 w-12 bg-accent/10 text-accent rounded-full flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-colors">
                                <Users className="h-6 w-6" />
                              </div>
                              <div>
                                <h3 className="text-xl font-bold">{app.applicantName}</h3>
                                <p className="text-sm text-muted-foreground font-bold">Applied for: <span className="text-primary">{app.jobTitle}</span></p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge variant="secondary" className="bg-muted/50">{app.status}</Badge>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="font-bold gap-2"
                                onClick={() => {
                                  setSelectedApp(app);
                                  setIsAppDetailsOpen(true);
                                }}
                              >
                                View Profile <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-24 border-2 border-dashed rounded-[2.5rem] bg-muted/10 border-accent/20">
                    <Users className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
                    <h3 className="text-2xl font-bold mb-2">Syncing talent pools...</h3>
                    <p className="text-muted-foreground mb-8 max-w-sm mx-auto">No applicants have applied to your active vacancies yet. New talent will appear here for vetting.</p>
                  </div>
                )}
              </div>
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
                            <div className="h-12 w-12 bg-accent/10 text-accent rounded-xl flex items-center justify-center group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                              <Users className="h-6 w-6" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold mb-1">{student.learnerName}</h3>
                              <div className="flex gap-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                                <span>{student.field}</span>
                                <span className="text-accent">•</span>
                                <Badge variant="secondary" className="capitalize text-[10px] bg-accent/10 text-accent">{student.pool.replace('-', ' ')}</Badge>
                                <span>Class of {student.graduationYear}</span>
                              </div>
                            </div>
                          </div>
                          <Button variant="ghost" className="h-10 px-6 font-bold hover:bg-accent/10 text-accent rounded-xl">Edit Profile</Button>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-24 border-2 border-dashed rounded-[2.5rem] bg-muted/10 border-accent/20">
                      <Users className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
                      <h3 className="text-2xl font-bold mb-2">No Learner Profiles</h3>
                      <p className="text-muted-foreground mb-8 max-w-sm mx-auto">Register your top learners to connect them with leading Kenyan banks, hospitals, and tech firms.</p>
                      <Button onClick={() => setIsStudentDialogOpen(true)} className="bg-accent text-accent-foreground px-10 h-12 rounded-xl font-bold shadow-xl">Add your first student</Button>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="issues" className="mt-0">
              <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
                <CardHeader className="bg-destructive/5 border-b border-destructive/10 p-8">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-2xl font-headline font-bold">Internal Challenge Log</CardTitle>
                      <CardDescription>Monitor platform inquiries and institutional needs flagged for your attention.</CardDescription>
                    </div>
                    <div className="h-12 w-12 bg-destructive/10 rounded-2xl flex items-center justify-center text-destructive">
                      <AlertCircle className="h-6 w-6" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {issuesLoading ? (
                    <div className="flex justify-center py-12"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
                  ) : myIssues && myIssues.length > 0 ? (
                    <Table>
                      <TableHeader className="bg-muted/10">
                        <TableRow>
                          <TableHead className="pl-8 font-bold uppercase tracking-widest text-[10px]">Date Posted</TableHead>
                          <TableHead className="font-bold uppercase tracking-widest text-[10px]">Problem</TableHead>
                          <TableHead className="font-bold uppercase tracking-widest text-[10px]">Solution</TableHead>
                          <TableHead className="font-bold uppercase tracking-widest text-[10px]">Taken / Not Taken</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {myIssues.map((issue: any) => (
                          <TableRow key={issue.id} className="hover:bg-primary/5 transition-colors border-muted/50">
                            <TableCell className="pl-8">
                              <div className="flex items-center gap-2 text-sm">
                                <Clock className="h-3 w-3 text-muted-foreground" />
                                {issue.postedAt?.toDate ? issue.postedAt.toDate().toLocaleDateString() : 'Recently'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <p className="font-bold text-foreground">{issue.title}</p>
                                <p className="text-[10px] text-muted-foreground line-clamp-1">{issue.description}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm italic text-muted-foreground">
                                {issue.solution || 'Awaiting vertical inquiry...'}
                              </p>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={issue.status === 'Open' ? 'outline' : 'default'}
                                className={issue.status === 'Open' ? 'border-muted-foreground/30 text-muted-foreground' : 'bg-green-500 hover:bg-green-600'}
                              >
                                {issue.status === 'Open' ? 'Not Taken' : 'Taken'}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="p-12 text-center bg-muted/20 rounded-[2rem] border-2 border-dashed m-8">
                      <AlertCircle className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                      <p className="text-muted-foreground font-bold">No active observations currently flagged.</p>
                      <p className="text-xs text-muted-foreground mt-2 uppercase tracking-widest font-bold">System Status: Synchronized</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="partnerships" className="mt-0">
              <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
                <CardHeader className="p-8 border-b">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-2xl font-headline font-bold">Samaritan Network Hub</CardTitle>
                      <CardDescription>Manage your institutional links and broadcast global inquiries.</CardDescription>
                    </div>
                    <div className="h-12 w-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                      <Handshake className="h-6 w-6" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-8 space-y-8">
                  <div className="space-y-4">
                    <h4 className="font-bold text-sm uppercase tracking-widest text-muted-foreground">Global Broadcasting</h4>
                    <Dialog open={isBroadcastOpen} onOpenChange={setIsBroadcastOpen}>
                      <DialogTrigger asChild>
                        <Button 
                          className={`${isUniversity ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground'} gap-2 w-full md:w-auto h-14 px-10 text-lg font-bold rounded-2xl shadow-xl hover:scale-105 transition-all`}
                          onClick={() => setBroadcastStep('options')}
                        >
                          <Send className="h-5 w-5" /> Broadcast to Network
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[600px] rounded-3xl">
                        <DialogHeader>
                          <DialogTitle className="text-3xl font-headline font-bold">
                            {broadcastStep === 'options' ? 'Broadcast Directory' : broadcastStep === 'institutions' ? 'Institutional Partners' : 'Academic Hubs'}
                          </DialogTitle>
                          <DialogDescription className="text-lg">
                            {broadcastStep === 'options' 
                              ? 'Choose the target sector for your Samaritan network inquiry.' 
                              : `Verified ${broadcastStep} currently active in the network.`}
                          </DialogDescription>
                        </DialogHeader>

                        {broadcastStep === 'options' && (
                          <div className="grid gap-6 py-8">
                            <Button 
                              variant="outline" 
                              className="h-24 text-xl font-bold gap-4 justify-between group p-8 rounded-2xl hover:border-primary hover:bg-primary/5 transition-all"
                              onClick={() => setBroadcastStep('institutions')}
                            >
                              <div className="flex items-center gap-4">
                                <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                  <Building2 className="h-6 w-6" />
                                </div>
                                <div className="text-left">
                                  <p>Institutional Directory</p>
                                  <p className="text-xs font-normal text-muted-foreground mt-1">Connect with industry peers and firms.</p>
                                </div>
                              </div>
                              <ArrowLeft className="h-6 w-6 rotate-180 text-muted-foreground group-hover:text-primary transition-transform" />
                            </Button>
                            <Button 
                              variant="outline" 
                              className="h-24 text-xl font-bold gap-4 justify-between group p-8 rounded-2xl hover:border-accent hover:bg-accent/5 transition-all"
                              onClick={() => setBroadcastStep('universities')}
                            >
                              <div className="flex items-center gap-4">
                                <div className="h-12 w-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                                  <GraduationCap className="h-6 w-6" />
                                </div>
                                <div className="text-left">
                                  <p>Academic Hub Directory</p>
                                  <p className="text-xs font-normal text-muted-foreground mt-1">Establish direct links with Universities.</p>
                                </div>
                              </div>
                              <ArrowLeft className="h-6 w-6 rotate-180 text-muted-foreground group-hover:text-accent transition-transform" />
                            </Button>
                          </div>
                        )}

                        {(broadcastStep === 'institutions' || broadcastStep === 'universities') && (
                          <div className="space-y-6 py-6">
                            <Button variant="ghost" className="mb-2 p-0 h-auto gap-2 text-primary font-bold hover:bg-transparent" onClick={() => setBroadcastStep('options')}>
                              <ArrowLeft className="h-4 w-4" /> Back to Directory
                            </Button>
                            <div className="max-h-[400px] overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                              {broadcastStep === 'institutions' ? (
                                INSTITUTIONS.map(inst => (
                                  <div key={inst.id} className="flex items-center justify-between p-5 rounded-2xl hover:bg-muted/50 transition-all border border-muted shadow-sm group">
                                    <div className="flex flex-col gap-1">
                                      <span className="font-bold text-lg group-hover:text-primary transition-colors">{inst.name}</span>
                                      <Badge variant="secondary" className="w-fit text-[9px] uppercase tracking-widest bg-primary/5 text-primary border-none">{inst.sector}</Badge>
                                    </div>
                                    <Button variant="ghost" size="sm" className="gap-2 text-primary h-10 px-4 font-bold border border-primary/20 hover:bg-primary hover:text-white transition-all" onClick={() => window.location.href = `mailto:${inst.email}`}>
                                      <Mail className="h-4 w-4" /> Direct Contact
                                    </Button>
                                  </div>
                                ))
                              ) : (
                                UNIVERSITIES.map(uni => (
                                  <div key={uni.id} className="flex items-center justify-between p-5 rounded-2xl hover:bg-muted/50 transition-all border border-muted shadow-sm group">
                                    <div className="flex flex-col gap-1">
                                      <span className="font-bold text-lg group-hover:text-accent transition-colors">{uni.name}</span>
                                      <Badge variant="secondary" className="w-fit text-[9px] uppercase tracking-widest bg-accent/5 text-accent border-none">{uni.category} Hub</Badge>
                                    </div>
                                    <Button variant="ghost" size="sm" className="gap-2 text-accent h-10 px-4 font-bold border border-accent/20 hover:bg-accent hover:text-white transition-all" onClick={() => window.location.href = `mailto:${uni.email}`}>
                                      <Mail className="h-4 w-4" /> Direct Contact
                                    </Button>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        )}

                        <DialogFooter className="border-t pt-6">
                          <Button variant="ghost" onClick={() => setIsBroadcastOpen(false)} className="font-bold">Close Directory</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Applicant Detail Dialog */}
      <Dialog open={isAppDetailsOpen} onOpenChange={setIsAppDetailsOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto rounded-[2.5rem]">
          {selectedApp && (
            <>
              <DialogHeader className="p-4 bg-primary/5 rounded-t-[2rem]">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-primary">
                    <Users className="h-8 w-8" />
                  </div>
                  <div>
                    <DialogTitle className="text-3xl font-headline font-bold">{selectedApp.applicantName}</DialogTitle>
                    <DialogDescription className="text-lg">Applying for <span className="text-primary font-bold">{selectedApp.jobTitle}</span></DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="p-8 space-y-8">
                <div className="space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <FileText className="h-4 w-4 text-accent" /> Cover Letter / Statement
                  </h4>
                  <div className="bg-muted/30 p-6 rounded-2xl text-lg leading-relaxed italic">
                    "{selectedApp.coverLetterText}"
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <Mail className="h-4 w-4 text-primary" /> Contact Channels
                    </h4>
                    <p className="font-bold">{selectedApp.applicantEmail}</p>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <Upload className="h-4 w-4 text-primary" /> Verified CV/Documents
                    </h4>
                    <Button variant="outline" className="w-full h-12 rounded-xl font-bold gap-2 border-primary/20 text-primary" asChild>
                      <a href={selectedApp.cvUrl} target="_blank" rel="noopener noreferrer">
                        Review CV Portfolio <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                </div>

                <div className="pt-8 border-t flex flex-col sm:flex-row gap-4">
                  <Button className="flex-1 h-14 rounded-xl font-bold bg-primary text-primary-foreground text-lg shadow-xl">Shortlist Candidate</Button>
                  <Button variant="ghost" className="flex-1 h-14 rounded-xl font-bold text-destructive hover:bg-destructive/5" onClick={() => setIsAppDetailsOpen(false)}>Reject Application</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

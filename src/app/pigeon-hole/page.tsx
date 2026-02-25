
"use client"

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  Building2
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useCollection } from '@/firebase';
import { doc, collection, addDoc, query, where, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { CAREER_FIELDS, COUNTIES, DISCIPLINE_MAPPING, INSTITUTIONS, UNIVERSITIES } from '@/services/data-service';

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

  const userDocRef = React.useMemo(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile } = useDoc(userDocRef);

  const isUniversity = profile?.role === 'university';
  const universityId = profile?.institutionId || user?.uid;

  const jobsQuery = React.useMemo(() => {
    if (!db || !user?.uid || isUniversity) return null;
    return query(collection(db, 'jobs'), where('postedBy', '==', user.uid));
  }, [db, user?.uid, isUniversity]);
  const { data: myJobs, loading: jobsLoading } = useCollection(jobsQuery);

  const studentsQuery = React.useMemo(() => {
    if (!db || !universityId || !isUniversity) return null;
    return collection(db, 'universities', universityId, 'students');
  }, [db, universityId, isUniversity]);
  const { data: myStudents, loading: studentsLoading } = useCollection(studentsQuery as any);

  const handlePostJob = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user) return;
    
    setIsPosting(true);
    const formData = new FormData(e.currentTarget);
    
    const newJob = {
      title: formData.get('title'),
      company: profile?.name || "Independent Institution",
      location: formData.get('location'),
      county: formData.get('county'),
      field: formData.get('field'),
      discipline: formData.get('discipline'),
      type: formData.get('type'),
      description: formData.get('description'),
      status: 'active',
      postedBy: user.uid,
      posted: "Just now",
      createdAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'jobs'), newJob);
      toast({
        title: "Job Posted!",
        description: "Your new vacancy is now live on the platform.",
      });
      setIsDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Could not post job.",
        variant: "destructive"
      });
    } finally {
      setIsPosting(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !universityId) return;

    setIsPosting(true);
    const formData = new FormData(e.currentTarget);
    const skills = (formData.get('skills') as string).split(',').map(s => s.trim());

    const newStudent = {
      name: formData.get('name'),
      email: formData.get('email'),
      field: formData.get('field'),
      pool: formData.get('pool'),
      bio: formData.get('bio'),
      graduationYear: formData.get('graduationYear'),
      skills: skills,
      createdAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'universities', universityId, 'students'), newStudent);
      toast({
        title: "Student Added!",
        description: "The learner profile has been added to your hub's directory.",
      });
      setIsStudentDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Could not add student.",
        variant: "destructive"
      });
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg">
            {isUniversity ? <GraduationCap className="h-8 w-8" /> : <Building className="h-8 w-8" />}
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">Pigeon Hole Dashboard</h1>
            <p className="text-muted-foreground">{isUniversity ? 'University Hub Management' : 'Institutional Management'}: {profile?.name || 'My Portal'}</p>
          </div>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="gap-2">
            <Settings className="h-4 w-4" /> Settings
          </Button>
          
          {isUniversity ? (
            <Dialog open={isStudentDialogOpen} onOpenChange={setIsStudentDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-accent text-accent-foreground gap-2">
                  <UserPlus className="h-4 w-4" /> Add Student Profile
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add Student to Directory</DialogTitle>
                  <DialogDescription>Register a new learner profile in your university hub.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddStudent} className="space-y-4 pt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Student Full Name</Label>
                    <Input id="name" name="name" placeholder="John Doe" required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" name="email" type="email" placeholder="john.doe@university.ac.ke" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="field">Specialized Field</Label>
                      <select className="w-full h-10 px-3 bg-muted border-none rounded text-sm" name="field" required>
                        {CAREER_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="pool">Student Pool</Label>
                      <select className="w-full h-10 px-3 bg-muted border-none rounded text-sm" name="pool" required>
                        <option value="pre-graduate">Pre-graduate (Intern/Attaché)</option>
                        <option value="post-graduate">Post-graduate (Graduate)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="graduationYear">Graduation Year</Label>
                      <Input id="graduationYear" name="graduationYear" placeholder="e.g. 2024" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="skills">Skills (Comma separated)</Label>
                      <Input id="skills" name="skills" placeholder="React, Accounting, Teamwork" required />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="bio">Student Bio</Label>
                    <Textarea id="bio" name="bio" placeholder="Brief professional overview of the student..." required />
                  </div>
                  <Button type="submit" className="w-full h-12 font-bold bg-accent text-accent-foreground" disabled={isPosting}>
                    {isPosting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                    Register Student Profile
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          ) : (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground gap-2">
                  <Plus className="h-4 w-4" /> Post New Vacancy
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Post a New Vacancy</DialogTitle>
                  <DialogDescription>Fill in the details for your new institutional listing.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handlePostJob} className="space-y-4 pt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Job Title</Label>
                    <Input id="title" name="title" placeholder="e.g. Senior Accountant" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="field">Career Field</Label>
                      <select 
                        className="w-full h-10 px-3 bg-muted border-none rounded text-sm" 
                        name="field" 
                        required
                        value={selectedField}
                        onChange={(e) => setSelectedField(e.target.value)}
                      >
                        {CAREER_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="discipline">Professional Discipline</Label>
                      <select className="w-full h-10 px-3 bg-muted border-none rounded text-sm" name="discipline" required>
                        {DISCIPLINE_MAPPING[selectedField]?.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="county">County</Label>
                      <select className="w-full h-10 px-3 bg-muted border-none rounded text-sm" name="county" required>
                        {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="type">Employment Type</Label>
                      <Input id="type" name="type" placeholder="Full-time / Contract" required />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="location">Specific Location</Label>
                    <Input id="location" name="location" placeholder="e.g. Westlands" required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Short Description</Label>
                    <Input id="description" name="description" placeholder="Brief overview of the role" required />
                  </div>
                  <Button type="submit" className="w-full h-12 font-bold bg-primary text-primary-foreground" disabled={isPosting}>
                    {isPosting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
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
          <Card className="border-none bg-muted/30">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Portal Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">{isUniversity ? 'Managed Profiles' : 'Active Listings'}</span>
                <Badge variant="secondary">{isUniversity ? (myStudents?.length || 0) : (myJobs?.length || 0)}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Network Links</span>
                <Badge variant="secondary">Active</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Tabs defaultValue={isUniversity ? "students" : "vacancies"} className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-14 bg-muted/30">
              {isUniversity ? (
                <TabsTrigger value="students" className="data-[state=active]:bg-white h-10 gap-2 font-bold">
                  <Users className="h-4 w-4" /> Learner Pool
                </TabsTrigger>
              ) : (
                <TabsTrigger value="vacancies" className="data-[state=active]:bg-white h-10 gap-2 font-bold">
                  <Briefcase className="h-4 w-4" /> Vacancies
                </TabsTrigger>
              )}
              <TabsTrigger value="issues" className="data-[state=active]:bg-white h-10 gap-2 font-bold">
                <AlertCircle className="h-4 w-4" /> Issues
              </TabsTrigger>
              <TabsTrigger value="skills" className="data-[state=active]:bg-white h-10 gap-2 font-bold">
                <Users className="h-4 w-4" /> Skills
              </TabsTrigger>
              <TabsTrigger value="partnerships" className="data-[state=active]:bg-white h-10 gap-2 font-bold">
                <Handshake className="h-4 w-4" /> Partnerships
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="vacancies" className="mt-8">
              {!isUniversity && (
                <div className="grid gap-4">
                  {jobsLoading ? (
                    <div className="flex justify-center py-12"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
                  ) : myJobs && myJobs.length > 0 ? (
                    myJobs.map((job: any) => (
                      <Card key={job.id} className="hover:border-primary/50 transition-colors">
                        <CardContent className="p-6 flex items-center justify-between">
                          <div>
                            <h3 className="text-xl font-bold mb-1">{job.title}</h3>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                              <span>{job.field}</span>
                              <span>{job.discipline}</span>
                              <Badge variant="outline">{job.status}</Badge>
                            </div>
                          </div>
                          <Button variant="ghost">Manage</Button>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-12 border-2 border-dashed rounded-xl bg-muted/10">
                      <Briefcase className="h-10 w-10 text-muted-foreground/30 mx-auto mb-4" />
                      <p className="text-muted-foreground mb-4">You haven't posted any jobs yet.</p>
                      <Button onClick={() => setIsDialogOpen(true)} variant="outline">Post your first job</Button>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="students" className="mt-8">
              {isUniversity && (
                <div className="grid gap-4">
                  {studentsLoading ? (
                    <div className="flex justify-center py-12"><Loader2 className="animate-spin h-8 w-8 text-accent" /></div>
                  ) : myStudents && myStudents.length > 0 ? (
                    myStudents.map((student: any) => (
                      <Card key={student.id} className="hover:border-accent/50 transition-colors">
                        <CardContent className="p-6 flex items-center justify-between">
                          <div>
                            <h3 className="text-xl font-bold mb-1">{student.name}</h3>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                              <span>{student.field}</span>
                              <Badge variant="secondary" className="capitalize">{student.pool.replace('-', ' ')}</Badge>
                              <span>Class of {student.graduationYear}</span>
                            </div>
                          </div>
                          <Button variant="ghost">View Details</Button>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-12 border-2 border-dashed rounded-xl bg-muted/10">
                      <Users className="h-10 w-10 text-muted-foreground/30 mx-auto mb-4" />
                      <p className="text-muted-foreground mb-4">No learner profiles registered yet.</p>
                      <Button onClick={() => setIsStudentDialogOpen(true)} variant="outline">Add your first student</Button>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="issues" className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>Internal Challenges</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/10">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-4 w-4 text-destructive" />
                      <span className="font-bold">Active Observation</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Monitor platform inquiries and institutional needs here.</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="partnerships" className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>Network Hub</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Broadcasting</h4>
                    <Dialog open={isBroadcastOpen} onOpenChange={setIsBroadcastOpen}>
                      <DialogTrigger asChild>
                        <Button 
                          className={`${isUniversity ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground'} gap-2 w-full md:w-auto h-12 font-bold`}
                          onClick={() => setBroadcastStep('options')}
                        >
                          <Send className="h-4 w-4" /> Broadcast to Network
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                          <DialogTitle className="text-2xl font-headline font-bold">
                            {broadcastStep === 'options' ? 'Broadcast to Network' : broadcastStep === 'institutions' ? 'Institutions Available' : 'Universities Available'}
                          </DialogTitle>
                          <DialogDescription>
                            {broadcastStep === 'options' 
                              ? 'Choose the target sector for your broadcast inquiry.' 
                              : `List of registered ${broadcastStep} in the Samaritan network.`}
                          </DialogDescription>
                        </DialogHeader>

                        {broadcastStep === 'options' && (
                          <div className="grid gap-4 py-4">
                            <Button 
                              variant="outline" 
                              className="h-16 text-lg font-bold gap-3 justify-between group"
                              onClick={() => setBroadcastStep('institutions')}
                            >
                              <div className="flex items-center gap-3">
                                <Building2 className="h-6 w-6 text-primary" />
                                <span>Institutions Available</span>
                              </div>
                              <ArrowLeft className="h-5 w-5 rotate-180 text-muted-foreground group-hover:text-primary transition-transform" />
                            </Button>
                            <Button 
                              variant="outline" 
                              className="h-16 text-lg font-bold gap-3 justify-between group"
                              onClick={() => setBroadcastStep('universities')}
                            >
                              <div className="flex items-center gap-3">
                                <GraduationCap className="h-6 w-6 text-accent" />
                                <span>Universities Available</span>
                              </div>
                              <ArrowLeft className="h-5 w-5 rotate-180 text-muted-foreground group-hover:text-accent transition-transform" />
                            </Button>
                          </div>
                        )}

                        {(broadcastStep === 'institutions' || broadcastStep === 'universities') && (
                          <div className="space-y-4 py-4">
                            <Button variant="ghost" className="mb-2 p-0 h-auto gap-2 text-primary font-bold" onClick={() => setBroadcastStep('options')}>
                              <ArrowLeft className="h-4 w-4" /> Back to Options
                            </Button>
                            <div className="max-h-[300px] overflow-y-auto space-y-2 border rounded-md p-2">
                              {broadcastStep === 'institutions' ? (
                                INSTITUTIONS.map(inst => (
                                  <div key={inst.id} className="flex items-center justify-between p-3 rounded hover:bg-muted/50 transition-colors border-b last:border-0">
                                    <div className="flex flex-col">
                                      <span className="font-bold text-sm">{inst.name}</span>
                                      <span className="text-xs text-muted-foreground">{inst.sector}</span>
                                    </div>
                                    <Button variant="ghost" size="sm" className="gap-2 text-primary h-8" onClick={() => window.location.href = `mailto:${inst.email}`}>
                                      <Mail className="h-3 w-3" /> {inst.email}
                                    </Button>
                                  </div>
                                ))
                              ) : (
                                UNIVERSITIES.map(uni => (
                                  <div key={uni.id} className="flex items-center justify-between p-3 rounded hover:bg-muted/50 transition-colors border-b last:border-0">
                                    <div className="flex flex-col">
                                      <span className="font-bold text-sm">{uni.name}</span>
                                      <span className="text-xs text-muted-foreground">{uni.category} Hub</span>
                                    </div>
                                    <Button variant="ghost" size="sm" className="gap-2 text-accent h-8" onClick={() => window.location.href = `mailto:${uni.email}`}>
                                      <Mail className="h-3 w-3" /> {uni.email}
                                    </Button>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        )}

                        <DialogFooter>
                          <Button variant="ghost" onClick={() => setIsBroadcastOpen(false)}>Close</Button>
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
    </div>
  );
}

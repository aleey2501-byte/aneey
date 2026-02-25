
"use client"

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Briefcase, 
  AlertCircle, 
  Handshake, 
  Plus, 
  Mail,
  Send,
  Building,
  Loader2,
  Users,
  Settings
} from 'lucide-react';
import { useUser, useFirestore, useDoc, useCollection } from '@/firebase';
import { doc, collection, addDoc, query, where, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const CAREER_FIELDS = [
  "Banking & Finance", 
  "Medicine & Healthcare", 
  "Information Technology", 
  "Aviation & Logistics", 
  "Legal Services",
  "Agriculture",
  "Engineering",
  "Education",
  "Media",
  "Hospitality",
  "Security & Defense",
  "Construction & Built Environment",
  "Transport & Logistics",
  "Science & Research",
  "Social Sciences & Humanities",
  "Creative & Emerging Fields"
];

export default function PigeonHolePage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isPosting, setIsPosting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const userDocRef = React.useMemo(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile } = useDoc(userDocRef);

  const jobsQuery = React.useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'jobs'), where('postedBy', '==', user.uid));
  }, [db, user?.uid]);
  const { data: myJobs, loading: jobsLoading } = useCollection(jobsQuery);

  const handlePostJob = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user) return;
    
    setIsPosting(true);
    const formData = new FormData(e.currentTarget);
    
    const newJob = {
      title: formData.get('title'),
      company: profile?.name || "Independent Institution",
      location: formData.get('location'),
      field: formData.get('field'),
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

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg">
            <Building className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">Pigeon Hole Dashboard</h1>
            <p className="text-muted-foreground">Managing: {profile?.name || 'My Institution'}</p>
          </div>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="gap-2">
            <Settings className="h-4 w-4" /> Settings
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground gap-2">
                <Plus className="h-4 w-4" /> Post New Vacancy
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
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
                    <select className="w-full h-10 px-3 bg-muted border-none rounded text-sm" name="field" required>
                      {CAREER_FIELDS.map(f => <option key={f}>{f}</option>)}
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" name="location" placeholder="Nairobi" required />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="type">Employment Type</Label>
                  <Input id="type" name="type" placeholder="Full-time / Contract" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Short Description</Label>
                  <Input id="description" name="description" placeholder="Brief overview of the role" required />
                </div>
                <Button type="submit" className="w-full" disabled={isPosting}>
                  {isPosting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                  Publish Vacancy
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Info */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none bg-muted/30">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Institutional Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">My Listings</span>
                <Badge variant="secondary">{myJobs?.length || 0}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Partner Institutions</span>
                <Badge variant="secondary">4</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3">
          <Tabs defaultValue="vacancies" className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-14 bg-muted/30">
              <TabsTrigger value="vacancies" className="data-[state=active]:bg-white h-10 gap-2">
                <Briefcase className="h-4 w-4" /> Vacancies
              </TabsTrigger>
              <TabsTrigger value="issues" className="data-[state=active]:bg-white h-10 gap-2">
                <AlertCircle className="h-4 w-4" /> Issues
              </TabsTrigger>
              <TabsTrigger value="skills" className="data-[state=active]:bg-white h-10 gap-2">
                <Users className="h-4 w-4" /> Skills
              </TabsTrigger>
              <TabsTrigger value="partnerships" className="data-[state=active]:bg-white h-10 gap-2">
                <Handshake className="h-4 w-4" /> Partnerships
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="vacancies" className="mt-8">
              <div className="grid gap-4">
                {jobsLoading ? (
                  <div className="flex justify-center py-12"><Loader2 className="animate-spin" /></div>
                ) : myJobs && myJobs.length > 0 ? (
                  myJobs.map((job: any) => (
                    <Card key={job.id} className="hover:border-primary/50 transition-colors">
                      <CardContent className="p-6 flex items-center justify-between">
                        <div>
                          <h3 className="text-xl font-bold mb-1">{job.title}</h3>
                          <div className="flex gap-4 text-sm text-muted-foreground">
                            <span>Field: {job.field}</span>
                            <Badge variant="outline">{job.status}</Badge>
                          </div>
                        </div>
                        <Button variant="ghost">Manage</Button>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-12 border-2 border-dashed rounded-xl">
                    <p className="text-muted-foreground mb-4">You haven't posted any jobs yet.</p>
                    <Button onClick={() => setIsDialogOpen(true)} variant="outline">Post your first job</Button>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="issues" className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>Institutional Issues</CardTitle>
                  <CardDescription>Track internal challenges or areas needing collaboration.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/10">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-4 w-4 text-destructive" />
                      <span className="font-bold">Urgent: Short-staffed in Cyber Operations</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Seeking temporary secondment of 2 mid-level analysts to support peak audit season.</p>
                  </div>
                  <Button className="w-full mt-4" variant="outline">Log New Issue</Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="partnerships" className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>Partnership Management</CardTitle>
                  <CardDescription>Manage 'Pass-out' emails and employee exchange programs.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Send Pass-out Email</h4>
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Recipient Institution Field</Label>
                        <select className="w-full h-10 px-3 bg-muted border-none rounded">
                          {CAREER_FIELDS.map(f => <option key={f}>{f} Hub</option>)}
                        </select>
                      </div>
                      <Button className="bg-accent text-accent-foreground gap-2">
                        <Send className="h-4 w-4" /> Send Inquiry
                      </Button>
                    </div>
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

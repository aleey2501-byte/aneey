
"use client"

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  MapPin,
  Users2,
  Plus,
  ArrowRight,
  Check
} from 'lucide-react';
import { useUser, useDoc, useFirestore, useCollection } from '@/firebase';
import { JOBS, INSTITUTIONAL_ISSUES, INSTITUTIONS as STATIC_INSTITUTIONS } from '@/services/data-service';
import { doc, updateDoc, collection, query, where, setDoc, serverTimestamp, addDoc, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';

export default function SecureVerticalHubPage() {
  const { field } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const decodedField = decodeURIComponent(field as string);

  const [isDiscussionOpen, setIsDiscussionOpen] = useState(false);
  const [discussionStep, setDiscussionStep] = useState<'options' | 'direct' | 'create-group' | 'my-groups'>('options');
  const [selectedForGroup, setSelectedParticipants] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [groupPassword, setGroupPassword] = useState('');
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);

  // Password verification states
  const [isPasswordVerifyOpen, setIsPasswordVerifyOpen] = useState(false);
  const [passwordToVerify, setPasswordToVerify] = useState('');
  const [activeGroupToEnter, setActiveGroupToVerify] = useState<any>(null);

  const userDocRef = React.useMemo(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile, loading: profileLoading } = useDoc(userDocRef);

  // Fetch registered institutions for this vertical
  const institutionsQuery = React.useMemo(() => {
    if (!db || !decodedField) return null;
    return query(
      collection(db, 'users'), 
      where('role', '==', 'institution'),
      where('field', '==', decodedField)
    );
  }, [db, decodedField]);

  const { data: registeredInstitutions, loading: loadingInsts } = useCollection(institutionsQuery);

  // Fetch existing groups for this user in this vertical
  const myGroupsQuery = React.useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.uid),
      where('type', '==', 'group'),
      where('field', '==', decodedField),
      orderBy('updatedAt', 'desc')
    );
  }, [db, user?.uid, decodedField]);

  const { data: myGroups, loading: loadingGroups } = useCollection(myGroupsQuery);

  const fieldJobs = JOBS.filter(j => j.field.toLowerCase().includes(decodedField.toLowerCase()) || decodedField.toLowerCase().includes(j.field.toLowerCase()));
  const fieldInstitutions = STATIC_INSTITUTIONS.filter(inst => inst.sector.toLowerCase().includes(decodedField.toLowerCase()) || decodedField.toLowerCase().includes(inst.sector.toLowerCase()));
  const instNames = fieldInstitutions.map(i => i.name.toLowerCase());
  const fieldIssues = INSTITUTIONAL_ISSUES.filter(issue => instNames.includes(issue.institution.toLowerCase()));

  const startDirectChat = async (targetInst: any) => {
    if (!user || !db) return;
    const chatId = [user.uid, targetInst.uid].sort().join('_');
    const chatRef = doc(db, 'chats', chatId);

    try {
      await setDoc(chatRef, {
        participants: [user.uid, targetInst.uid],
        participantNames: {
          [user.uid]: profile?.name || user.displayName || 'Vetted Member',
          [targetInst.uid]: targetInst.name
        },
        type: 'i2i',
        field: decodedField,
        updatedAt: serverTimestamp()
      }, { merge: true });

      router.push(`/institutions/chat/${chatId}`);
    } catch (error) {
      toast({ title: "Collaboration Error", description: "Could not initiate secure channel.", variant: "destructive" });
    }
  };

  const createGroupChat = async () => {
    if (!user || !db || selectedForGroup.length === 0 || !groupName.trim()) {
      toast({ title: "Group Details Required", description: "Please enter a group name and select at least one partner.", variant: "destructive" });
      return;
    }

    setIsCreatingGroup(true);
    try {
      const participants = [user.uid, ...selectedForGroup];
      const participantNames: Record<string, string> = {
        [user.uid]: profile?.name || 'Me'
      };
      
      selectedForGroup.forEach(id => {
        const inst = registeredInstitutions.find(i => i.uid === id);
        if (inst) participantNames[id] = inst.name;
      });

      const newChatRef = await addDoc(collection(db, 'chats'), {
        participants,
        participantNames,
        type: 'group',
        groupName: groupName.trim(),
        password: groupPassword.trim() || null,
        field: decodedField,
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp()
      });

      toast({ title: "Group Created", description: "The institutional group is now live with password protection." });
      router.push(`/institutions/chat/${newChatRef.id}`);
    } catch (error) {
      toast({ title: "Creation Error", description: "Could not create collaboration group.", variant: "destructive" });
    } finally {
      setIsCreatingGroup(false);
    }
  };

  const handleEnterGroup = (chat: any) => {
    if (chat.password) {
      setActiveGroupToVerify(chat);
      setIsPasswordVerifyOpen(true);
    } else {
      router.push(`/institutions/chat/${chat.id}`);
    }
  };

  const verifyAndEnterGroup = () => {
    if (passwordToVerify === activeGroupToEnter?.password) {
      setIsPasswordVerifyOpen(false);
      setPasswordToVerify('');
      router.push(`/institutions/chat/${activeGroupToEnter.id}`);
    } else {
      toast({ title: "Access Denied", description: "Incorrect password for this secure channel.", variant: "destructive" });
    }
  };

  const toggleParticipant = (uid: string) => {
    setSelectedParticipants(prev => 
      prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]
    );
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
            <p className="text-xl text-muted-foreground">To access the <span className="text-primary font-bold">{decodedField}</span> Private Hub, confirm your standing.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Link href={`/signup?role=institution&field=${encodeURIComponent(decodedField)}`} className="block">
              <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer h-full">
                <CardContent className="p-10 flex flex-col items-center">
                  <div className="h-16 w-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"><UserPlus className="h-8 w-8" /></div>
                  <h3 className="text-2xl font-headline font-bold mb-4">Register Now</h3>
                  <p className="text-sm text-muted-foreground mb-8 text-center">Provide details to join this vertical. Vetting required.</p>
                  <Button className="w-full bg-accent text-accent-foreground font-bold h-12 rounded-xl">Registration</Button>
                </CardContent>
              </Card>
            </Link>
            <Link href="/login" className="block">
              <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer h-full">
                <CardContent className="p-10 flex flex-col items-center">
                  <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"><KeyRound className="h-8 w-8" /></div>
                  <h3 className="text-2xl font-headline font-bold mb-4">Already Registered</h3>
                  <p className="text-sm text-muted-foreground mb-8 text-center">Log in to verify your vertical access tokens.</p>
                  <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white font-bold h-12 rounded-xl">Verify & Log In</Button>
                </CardContent>
              </Card>
            </Link>
          </div>
          <Button variant="ghost" onClick={() => router.back()} className="text-muted-foreground gap-2"><ArrowLeft className="h-4 w-4" /> Return</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 py-12 px-4">
      <div className="container mx-auto max-w-7xl animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
          <div className="flex items-center gap-6">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-12 w-12 rounded-full"><ArrowLeft className="h-6 w-6" /></Button>
            <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg phoenix-glow"><ShieldCheck className="h-8 w-8" /></div>
            <div>
              <div className="flex items-center gap-2 mb-1"><h1 className="text-4xl font-headline font-bold">{decodedField} Secure Hub</h1><CheckCircle2 className="h-5 w-5 text-green-500" /></div>
              <div className="flex items-center gap-2"><Badge className="bg-green-500/10 text-green-600 border-green-200 text-[10px] uppercase font-bold">Vetted Access</Badge></div>
            </div>
          </div>
          <div className="flex gap-3">
            <Dialog open={isDiscussionOpen} onOpenChange={(open) => { setIsDiscussionOpen(open); if (!open) setDiscussionStep('options'); }}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground font-bold gap-2"><MessageSquare className="h-4 w-4" /> Start Discussion</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[85vh] flex flex-col overflow-hidden">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-headline font-bold">Collaboration Portal</DialogTitle>
                  <DialogDescription>Initiate 1-on-1 or multi-party institutional dialogues.</DialogDescription>
                </DialogHeader>
                
                <div className="flex-1 overflow-y-auto mt-6 px-1">
                  {discussionStep === 'options' && (
                    <div className="grid gap-4">
                      <Button variant="outline" className="h-20 text-lg font-bold gap-4 justify-start p-6 group" onClick={() => setDiscussionStep('direct')}>
                        <Building2 className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                        <div className="text-left">
                          <p>1-on-1 Discussion</p>
                          <p className="text-xs font-normal text-muted-foreground">Connect with a single institution.</p>
                        </div>
                      </Button>
                      <Button variant="outline" className="h-20 text-lg font-bold gap-4 justify-start p-6 group" onClick={() => setDiscussionStep('create-group')}>
                        <Users2 className="h-6 w-6 text-accent group-hover:scale-110 transition-transform" />
                        <div className="text-left">
                          <p>Create Groups</p>
                          <p className="text-xs font-normal text-muted-foreground">Invite multiple partners to a shared channel.</p>
                        </div>
                      </Button>
                      <Button variant="outline" className="h-20 text-lg font-bold gap-4 justify-start p-6 group" onClick={() => setDiscussionStep('my-groups')}>
                        <MessageSquare className="h-6 w-6 text-green-500 group-hover:scale-110 transition-transform" />
                        <div className="text-left">
                          <p>Already have a group</p>
                          <p className="text-xs font-normal text-muted-foreground">Access your active group collaborations.</p>
                        </div>
                      </Button>
                    </div>
                  )}

                  {discussionStep === 'direct' && (
                    <div className="space-y-4">
                      <Button variant="ghost" size="sm" className="mb-2 gap-2" onClick={() => setDiscussionStep('options')}><ArrowLeft className="h-4 w-4" /> Back</Button>
                      {registeredInstitutions?.map((inst: any) => (
                        <Card key={inst.uid} className="hover:border-primary/50 transition-all cursor-pointer group" onClick={() => startDirectChat(inst)}>
                          <CardContent className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="h-10 w-10 bg-primary/10 rounded flex items-center justify-center text-primary"><Building2 className="h-5 w-5" /></div>
                              <div><h4 className="font-bold text-sm">{inst.name}</h4><p className="text-[10px] text-muted-foreground">{inst.location}</p></div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-all" />
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {discussionStep === 'create-group' && (
                    <div className="space-y-6">
                      <Button variant="ghost" size="sm" className="mb-2 gap-2" onClick={() => setDiscussionStep('options')}><ArrowLeft className="h-4 w-4" /> Back</Button>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="font-bold">Group Channel Name</Label>
                          <Input placeholder="e.g. Regional Taskforce" value={groupName} onChange={e => setGroupName(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label className="font-bold flex items-center gap-2"><Lock className="h-3 w-3" /> Access Password</Label>
                          <Input type="password" placeholder="Set channel key" value={groupPassword} onChange={e => setGroupPassword(e.target.value)} />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <Label className="font-bold">Select Institutions to Invite</Label>
                        <div className="grid gap-2">
                          {registeredInstitutions?.filter(i => i.uid !== user?.uid).map((inst: any) => (
                            <div key={inst.uid} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                              <Checkbox id={inst.uid} checked={selectedForGroup.includes(inst.uid)} onCheckedChange={() => toggleParticipant(inst.uid)} />
                              <label htmlFor={inst.uid} className="flex-1 flex items-center justify-between cursor-pointer">
                                <span className="font-bold text-sm">{inst.name}</span>
                                <Badge variant="outline" className="text-[9px] uppercase">{inst.county}</Badge>
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <Button className="w-full bg-primary h-12 font-bold gap-2" onClick={createGroupChat} disabled={isCreatingGroup}>
                        {isCreatingGroup ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                        Create Secure Group & Send Invites
                      </Button>
                    </div>
                  )}

                  {discussionStep === 'my-groups' && (
                    <div className="space-y-4">
                      <Button variant="ghost" size="sm" className="mb-2 gap-2" onClick={() => setDiscussionStep('options')}><ArrowLeft className="h-4 w-4" /> Back</Button>
                      {loadingGroups ? <div className="py-12 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div> : 
                        myGroups && myGroups.length > 0 ? (
                          myGroups.map((chat: any) => (
                            <Card key={chat.id} className="hover:border-primary/50 transition-all cursor-pointer group" onClick={() => handleEnterGroup(chat)}>
                              <CardContent className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="h-10 w-10 bg-accent/10 rounded flex items-center justify-center text-accent"><Users2 className="h-5 w-5" /></div>
                                  <div>
                                    <h4 className="font-bold text-sm">{chat.groupName}</h4>
                                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                                      {chat.participants.length} Members {chat.password && <Lock className="h-2.5 w-2.5" />}
                                    </p>
                                  </div>
                                </div>
                                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-all" />
                              </CardContent>
                            </Card>
                          ))
                        ) : <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed"><p className="text-muted-foreground text-sm">No active groups found in this vertical.</p></div>
                      }
                    </div>
                  )}
                </div>
                
                <DialogFooter className="mt-6 border-t pt-4">
                  <Button variant="ghost" onClick={() => setIsDiscussionOpen(false)}>Cancel</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Password Verification Dialog */}
        <Dialog open={isPasswordVerifyOpen} onOpenChange={setIsPasswordVerifyOpen}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><Lock className="h-5 w-5 text-primary" /> Secure Channel Access</DialogTitle>
              <DialogDescription>Enter the access password for "{activeGroupToEnter?.groupName}".</DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Label className="font-bold mb-2 block">Channel Key</Label>
              <Input 
                type="password" 
                placeholder="Enter password..." 
                value={passwordToVerify} 
                onChange={e => setPasswordToVerify(e.target.value)}
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsPasswordVerifyOpen(false)}>Cancel</Button>
              <Button className="bg-primary px-8 font-bold" onClick={verifyAndEnterGroup}>Enter Channel</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-none shadow-xl overflow-hidden">
              <CardHeader className="bg-foreground text-background">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-headline font-bold flex items-center gap-2"><Briefcase className="h-5 w-5 text-primary" /> Restricted Vacancy Table</CardTitle>
                    <CardDescription className="text-muted-foreground">Internal opportunities shared exclusively within this vertical.</CardDescription>
                  </div>
                  <Badge variant="outline" className="border-white/20 text-white">{fieldJobs.length} Available</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader><TableRow className="hover:bg-transparent"><TableHead>Position</TableHead><TableHead>Institution</TableHead><TableHead>Type</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {fieldJobs.length > 0 ? fieldJobs.map((job) => (
                      <TableRow key={job.id} className="group cursor-pointer">
                        <TableCell className="font-bold group-hover:text-primary transition-colors">{job.title}</TableCell>
                        <TableCell className="text-muted-foreground">{job.company}</TableCell>
                        <TableCell><Badge variant="secondary">{job.type}</Badge></TableCell>
                        <TableCell className="text-right"><Button size="sm" variant="ghost" className="text-primary font-bold">View JD</Button></TableCell>
                      </TableRow>
                    )) : <TableRow><TableCell colSpan={4} className="h-32 text-center text-muted-foreground italic">No restricted vacancies listed.</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <h2 className="text-2xl font-headline font-bold flex items-center gap-2"><AlertCircle className="h-6 w-6 text-accent" /> Institutional Challenges</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fieldIssues.length > 0 ? fieldIssues.map((issue) => (
                  <Card key={issue.id} className="hover:shadow-md transition-shadow border-muted/50">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start"><Badge className={issue.priority === 'High' ? 'bg-destructive/10 text-destructive border-none' : 'bg-primary/10 text-primary border-none'}>{issue.priority} Priority</Badge><span className="text-[10px] text-muted-foreground uppercase font-bold">Inquiry: {issue.id}</span></div>
                      <CardTitle className="text-lg font-bold mt-2">{issue.title}</CardTitle>
                      <CardDescription className="font-bold text-xs text-primary">{issue.institution}</CardDescription>
                    </CardHeader>
                    <CardContent><p className="text-sm text-muted-foreground line-clamp-3">{issue.description}</p></CardContent>
                    <div className="p-4 pt-0 border-t flex justify-end"><Button variant="link" className="text-xs font-bold p-0 h-auto">Propose Solution →</Button></div>
                  </Card>
                )) : <div className="col-span-2 p-12 text-center bg-muted/30 rounded-3xl border border-dashed"><p className="text-muted-foreground italic">No open challenges.</p></div>}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <Card className="border-none shadow-lg bg-primary text-primary-foreground">
              <CardHeader><CardTitle className="text-lg font-headline">Vertical Stats</CardTitle></CardHeader>
              <CardContent className="space-y-6">
                <div className="flex justify-between items-end"><span className="text-xs opacity-80 font-bold uppercase">Institutions</span><span className="text-3xl font-headline font-bold">{(registeredInstitutions?.length || 0) + fieldInstitutions.length}</span></div>
                <div className="flex justify-between items-end"><span className="text-xs opacity-80 font-bold uppercase">Members</span><span className="text-3xl font-headline font-bold">1,204</span></div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-lg overflow-hidden">
              <CardHeader><CardTitle className="text-lg font-headline flex items-center gap-2"><Users className="h-5 w-5 text-primary" /> Active Collaborators</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold">{String.fromCharCode(64 + i)}</div>
                    <div className="flex-1"><p className="text-xs font-bold">Senior Consultant {i}</p><p className="text-[10px] text-muted-foreground">Online • Verified</p></div>
                  </div>
                ))}
                <Button variant="outline" className="w-full text-xs font-bold mt-4">View All Members</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

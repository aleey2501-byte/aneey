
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
  Users,
  Building2,
  UserPlus,
  KeyRound,
  CheckCircle2,
  Loader2,
  MapPin,
  Users2,
  Plus,
  ArrowRight,
  AlertTriangle,
  GraduationCap
} from 'lucide-react';
import { useUser, useDoc, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { JOBS, INSTITUTIONAL_ISSUES, INSTITUTIONS as STATIC_INSTITUTIONS } from '@/services/data-service';
import { doc, collection, query, where, setDoc, serverTimestamp, addDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';
import { AnimatedCounter } from '@/components/animated-counter';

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

  const userDocRef = useMemoFirebase(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile, isLoading: profileLoading } = useDoc(userDocRef);

  // Fetch registered institutions for this vertical
  const institutionsQuery = useMemoFirebase(() => {
    if (!db || !decodedField) return null;
    return query(
      collection(db, 'institutions'), 
      where('field', '==', decodedField)
    );
  }, [db, decodedField]);

  const { data: registeredInstitutions } = useCollection(institutionsQuery);

  // Fetch registered universities specialized in this vertical (Still listed as partners, but cannot enter hub themselves)
  const universitiesQuery = useMemoFirebase(() => {
    if (!db || !decodedField) return null;
    return query(
      collection(db, 'universities'),
      where('specializedFields', 'array-contains', decodedField)
    );
  }, [db, decodedField]);

  const { data: registeredUniversities } = useCollection(universitiesQuery);

  // Fetch existing groups for this user in this vertical
  const myGroupsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'conversations'),
      where(`members.${user.uid}`, '==', true),
      where('type', '==', 'group'),
      where('field', '==', decodedField)
    );
  }, [db, user?.uid, decodedField]);

  const { data: myGroups, isLoading: loadingGroups } = useCollection(myGroupsQuery);

  const sortedGroups = React.useMemo(() => {
    if (!myGroups) return null;
    return [...myGroups].sort((a, b) => {
      const timeA = a.updatedAt?.seconds || 0;
      const timeB = b.updatedAt?.seconds || 0;
      return timeB - timeA;
    });
  }, [myGroups]);

  const fieldJobs = JOBS.filter(j => j.field.toLowerCase().includes(decodedField.toLowerCase()) || decodedField.toLowerCase().includes(j.field.toLowerCase()));
  const fieldInstitutions = STATIC_INSTITUTIONS.filter(inst => inst.sector.toLowerCase().includes(decodedField.toLowerCase()) || decodedField.toLowerCase().includes(inst.sector.toLowerCase()));
  const instNames = fieldInstitutions.map(i => i.name.toLowerCase());
  const fieldIssues = INSTITUTIONAL_ISSUES.filter(issue => instNames.includes(issue.institution.toLowerCase()));

  const startDirectChat = async (targetEntity: any, type: 'i2i' | 'i2u') => {
    if (!user || !db) return;
    const targetUid = targetEntity.ownerUserId;
    const chatId = [user.uid, targetUid].sort().join('_');
    const chatRef = doc(db, 'conversations', chatId);

    try {
      await setDoc(chatRef, {
        members: {
          [user.uid]: true,
          [targetUid]: true
        },
        participantNames: {
          [user.uid]: profile?.name || user.displayName || 'Vetted Member',
          [targetUid]: targetEntity.name
        },
        type: type,
        field: decodedField,
        updatedAt: serverTimestamp()
      }, { merge: true });

      router.push(`/institutions/chat/${chatId}`);
    } catch (error) {
      toast({ title: "Collaboration Error", description: "Could not initiate secure channel. Verify permissions.", variant: "destructive" });
    }
  };

  const createGroupChat = async () => {
    if (!user || !db || selectedForGroup.length === 0 || !groupName.trim()) {
      toast({ title: "Group Details Required", description: "Please enter a group name and select at least one partner.", variant: "destructive" });
      return;
    }

    setIsCreatingGroup(true);
    try {
      const members: Record<string, boolean> = { [user.uid]: true };
      const participantNames: Record<string, string> = {
        [user.uid]: profile?.name || 'Me'
      };
      
      selectedForGroup.forEach(id => {
        members[id] = true;
        const inst = registeredInstitutions?.find(i => i.ownerUserId === id);
        const uni = registeredUniversities?.find(u => u.ownerUserId === id);
        if (inst) participantNames[id] = inst.name;
        else if (uni) participantNames[id] = uni.name;
      });

      const newChatRef = await addDoc(collection(db, 'conversations'), {
        members,
        participantNames,
        type: 'group',
        groupName: groupName.trim(),
        password: groupPassword.trim() || null,
        field: decodedField,
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp()
      });

      toast({ title: "Secure Group Created", description: "The institutional group is now live with password protection." });
      router.push(`/institutions/chat/${newChatRef.id}`);
    } catch (error) {
      toast({ title: "Creation Error", description: "Could not create collaboration group.", variant: "destructive" });
    } finally {
      setIsCreatingGroup(false);
    }
  };

  const handleEnterGroup = (chat: any) => {
    if (chat.password) {
      setActiveGroupToEnter(chat);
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
          <ShieldCheck className="h-16 w-16 text-primary" />
          <p className="font-bold tracking-[0.3em] text-xs uppercase text-primary">Verifying Vertical Clearance...</p>
        </div>
      </div>
    );
  }

  // Universities removed from isMemberUser check
  const isMemberUser = profile?.role === 'admin' || (profile?.role === 'institution' && profile?.field === decodedField);
  const isUniversityUser = profile?.role === 'university';
  const isWrongHub = profile?.role === 'institution' && profile?.field && profile?.field !== decodedField;

  if (!user || !isMemberUser) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 bg-muted/20">
        <div className="max-w-2xl w-full text-center space-y-12 animate-in fade-in zoom-in duration-500">
          <div className="space-y-4">
            <div className="h-24 w-24 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto shadow-sm">
              <ShieldCheck className="h-12 w-12 text-primary" />
            </div>
            <h1 className="text-5xl md:text-6xl font-headline font-bold tracking-tight">Vetting Gateway</h1>
            
            {isWrongHub ? (
              <div className="bg-destructive/10 p-8 rounded-3xl border border-destructive/20 mt-8">
                <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-destructive mb-2">Restricted Access</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Your organization is registered in the <span className="font-bold text-foreground">{profile?.field}</span> Private Hub. 
                  Under Samaritan security protocols, institutions are restricted to one specialized vertical.
                </p>
                <Link href={`/private-hub/${encodeURIComponent(profile?.field as string)}`}>
                  <Button className="mt-6 bg-destructive text-destructive-foreground hover:bg-destructive/90 font-bold">
                    Return to {profile?.field} Hub
                  </Button>
                </Link>
              </div>
            ) : isUniversityUser ? (
              <div className="bg-accent/10 p-8 rounded-3xl border border-accent/20 mt-8">
                <GraduationCap className="h-12 w-12 text-accent mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-accent mb-2">Institutional Space Only</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Private Vertical Hubs are reserved for vetted industry partners. As a University Hub, you can collaborate with these institutions via the **University Hub** portal or direct academic links.
                </p>
                <Link href="/universities">
                  <Button className="mt-6 bg-accent text-accent-foreground hover:bg-accent/90 font-bold">
                    Return to University Hub
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                <p className="text-xl text-muted-foreground">To access the <span className="text-primary font-bold">{decodedField}</span> Secure Hub, you must verify your institutional standing.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
                  <Link href={`/signup?role=institution&field=${encodeURIComponent(decodedField)}`} className="block">
                    <Card className="hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all border-none bg-white group cursor-pointer h-full rounded-[2rem] overflow-hidden">
                      <CardContent className="p-10 flex flex-col items-center">
                        <div className="h-20 w-20 bg-accent/10 text-accent rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-all group-hover:bg-accent group-hover:text-white duration-500"><UserPlus className="h-10 w-10" /></div>
                        <h3 className="text-2xl font-headline font-bold mb-4">Register Now</h3>
                        <p className="text-sm text-muted-foreground mb-8 text-center leading-relaxed">Provide organizational details to join this vertical. Samaritan vetting required.</p>
                        <Button className="w-full bg-accent text-accent-foreground font-bold h-14 rounded-2xl shadow-lg">Begin Registration</Button>
                      </CardContent>
                    </Card>
                  </Link>
                  <Link href="/login" className="block">
                    <Card className="hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all border-none bg-white group cursor-pointer h-full rounded-[2rem] overflow-hidden">
                      <CardContent className="p-10 flex flex-col items-center">
                        <div className="h-20 w-20 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-all group-hover:bg-primary group-hover:text-white duration-500"><KeyRound className="h-10 w-10" /></div>
                        <h3 className="text-2xl font-headline font-bold mb-4">Already Member</h3>
                        <p className="text-sm text-muted-foreground mb-8 text-center leading-relaxed">Log in to verify your vertical access tokens and enter the secure dashboard.</p>
                        <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-white font-bold h-14 rounded-2xl shadow-lg">Verify & Enter Hub</Button>
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              </>
            )}
          </div>
          <Button variant="ghost" onClick={() => router.back()} className="text-muted-foreground gap-2 hover:bg-transparent"><ArrowLeft className="h-4 w-4" /> Return to Public Area</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 py-12 px-4">
      <div className="container mx-auto max-w-7xl animate-in fade-in duration-700">
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6 p-8 bg-white rounded-[2.5rem] shadow-xl border border-white/20">
          <div className="flex items-center gap-6">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-14 w-14 rounded-2xl hover:bg-muted"><ArrowLeft className="h-8 w-8" /></Button>
            <div className="h-20 w-20 bg-primary rounded-3xl flex items-center justify-center text-primary-foreground shadow-2xl phoenix-glow"><ShieldCheck className="h-10 w-10" /></div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-4xl font-headline font-bold tracking-tight">{decodedField} Secure Hub</h1>
                <CheckCircle2 className="h-6 w-6 text-green-500" />
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-green-500 text-white border-none text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full">Vetted Access Authorized</Badge>
                <Badge variant="outline" className="text-[10px] uppercase tracking-widest font-bold border-muted-foreground/20">Official Vertical</Badge>
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            <Dialog open={isDiscussionOpen} onOpenChange={(open) => { setIsDiscussionOpen(open); if (!open) setDiscussionStep('options'); }}>
              <DialogTrigger asChild>
                <Button className="h-14 px-8 bg-primary text-primary-foreground font-bold rounded-2xl shadow-2xl hover:scale-105 transition-all gap-3 text-lg">
                  <MessageSquare className="h-5 w-5" /> Initiate Discussion
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[650px] max-h-[85vh] flex flex-col overflow-hidden rounded-[2.5rem]">
                <DialogHeader className="p-2">
                  <DialogTitle className="text-3xl font-headline font-bold">Secure Collaboration Portal</DialogTitle>
                  <DialogDescription className="text-lg">Initiate 1-on-1 or multi-party institutional dialogues within this vertical.</DialogDescription>
                </DialogHeader>
                
                <div className="flex-1 overflow-y-auto mt-6 px-2 custom-scrollbar">
                  {discussionStep === 'options' && (
                    <div className="grid gap-6">
                      <Button variant="outline" className="h-28 text-xl font-bold gap-6 justify-start p-8 group border-muted rounded-3xl hover:border-primary hover:bg-primary/5 transition-all" onClick={() => setDiscussionStep('direct')}>
                        <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500"><Building2 className="h-8 w-8" /></div>
                        <div className="text-left">
                          <p>Direct Channel</p>
                          <p className="text-sm font-normal text-muted-foreground mt-1">1-on-1 line to a verified Institution or University.</p>
                        </div>
                      </Button>
                      <Button variant="outline" className="h-28 text-xl font-bold gap-6 justify-start p-8 group border-muted rounded-3xl hover:border-accent hover:bg-accent/5 transition-all" onClick={() => setDiscussionStep('create-group')}>
                        <div className="h-14 w-14 bg-accent/10 rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-all duration-500"><Users2 className="h-8 w-8" /></div>
                        <div className="text-left">
                          <p>Create Secure Groups</p>
                          <p className="text-sm font-normal text-muted-foreground mt-1">Invite multiple partners to a shared, encrypted channel.</p>
                        </div>
                      </Button>
                      <Button variant="outline" className="h-28 text-xl font-bold gap-6 justify-start p-8 group border-muted rounded-3xl hover:border-green-500 hover:bg-green-500/5 transition-all" onClick={() => setDiscussionStep('my-groups')}>
                        <div className="h-14 w-14 bg-green-500/10 rounded-2xl flex items-center justify-center text-green-600 group-hover:bg-green-500 group-hover:text-white transition-all duration-500"><MessageSquare className="h-8 w-8" /></div>
                        <div className="text-left">
                          <p>Manage Active Groups</p>
                          <p className="text-sm font-normal text-muted-foreground mt-1">Access your existing secure collaborations.</p>
                        </div>
                      </Button>
                    </div>
                  )}

                  {discussionStep === 'direct' && (
                    <div className="space-y-6">
                      <Button variant="ghost" size="sm" className="mb-2 gap-2 text-primary font-bold" onClick={() => setDiscussionStep('options')}><ArrowLeft className="h-4 w-4" /> Back to Options</Button>
                      
                      <div className="space-y-4">
                        <h4 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Registered Institutions</h4>
                        <div className="grid gap-3">
                          {registeredInstitutions?.map((inst: any) => (
                            <Card key={inst.id} className="hover:border-primary/50 transition-all cursor-pointer group rounded-2xl border-muted" onClick={() => startDirectChat(inst, 'i2i')}>
                              <CardContent className="p-5 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all"><Building2 className="h-6 w-6" /></div>
                                  <div>
                                    <h4 className="font-bold text-lg">{inst.name}</h4>
                                    <p className="text-xs text-muted-foreground flex items-center gap-1 font-medium uppercase tracking-widest"><MapPin className="h-3 w-3" /> {inst.location}</p>
                                  </div>
                                </div>
                                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-all" />
                              </CardContent>
                            </Card>
                          ))}
                        </div>

                        <h4 className="font-bold text-xs uppercase tracking-widest text-accent mt-8">Academic Hubs (Universities)</h4>
                        <div className="grid gap-3">
                          {registeredUniversities?.map((uni: any) => (
                            <Card key={uni.id} className="hover:border-accent/50 transition-all cursor-pointer group rounded-2xl border-muted" onClick={() => startDirectChat(uni, 'i2u')}>
                              <CardContent className="p-5 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="h-12 w-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-all"><GraduationCap className="h-6 w-6" /></div>
                                  <div>
                                    <h4 className="font-bold text-lg">{uni.name}</h4>
                                    <p className="text-xs text-muted-foreground flex items-center gap-1 font-medium uppercase tracking-widest"><MapPin className="h-3 w-3" /> {uni.location}</p>
                                  </div>
                                </div>
                                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-all" />
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {discussionStep === 'create-group' && (
                    <div className="space-y-8 p-2 animate-in slide-in-from-bottom-2 duration-300">
                      <Button variant="ghost" size="sm" className="mb-2 gap-2 text-primary font-bold" onClick={() => setDiscussionStep('options')}><ArrowLeft className="h-4 w-4" /> Back</Button>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <Label className="font-bold text-lg">Group Channel Name</Label>
                          <Input className="h-12 text-lg rounded-xl" placeholder="e.g. Regional Security Taskforce" value={groupName} onChange={e => setGroupName(e.target.value)} />
                        </div>
                        <div className="space-y-3">
                          <Label className="font-bold text-lg flex items-center gap-2"><Lock className="h-4 w-4 text-primary" /> Channel Password</Label>
                          <Input className="h-12 text-lg rounded-xl" type="password" placeholder="Set access key" value={groupPassword} onChange={e => setGroupPassword(e.target.value)} />
                        </div>
                      </div>
                      <div className="space-y-4">
                        <Label className="font-bold text-lg">Select Partners to Invite</Label>
                        <div className="grid gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                          {/* Mix Institutions and Universities in invite list */}
                          {[...(registeredInstitutions || []), ...(registeredUniversities || [])].filter(i => i.ownerUserId !== user?.uid).map((inst: any) => (
                            <div key={inst.id} className="flex items-center space-x-4 p-4 rounded-2xl border hover:bg-primary/5 transition-all cursor-pointer border-muted">
                              <Checkbox id={inst.id} checked={selectedForGroup.includes(inst.ownerUserId)} onCheckedChange={() => toggleParticipant(inst.ownerUserId)} className="h-6 w-6 rounded-md" />
                              <label htmlFor={inst.id} className="flex-1 flex items-center justify-between cursor-pointer">
                                <span className="font-bold text-lg">{inst.name}</span>
                                <Badge variant="outline" className="text-[9px] uppercase font-bold tracking-widest border-muted-foreground/20">
                                  {inst.field ? 'Institution' : 'University'}
                                </Badge>
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <Button className="w-full bg-primary h-16 font-bold gap-3 rounded-2xl text-xl shadow-2xl hover:scale-[1.02] transition-all" onClick={createGroupChat} disabled={isCreatingGroup}>
                        {isCreatingGroup ? <Loader2 className="h-6 w-6 animate-spin" /> : <Plus className="h-6 w-6" />}
                        Create Secure Channel & Send Invites
                      </Button>
                    </div>
                  )}

                  {discussionStep === 'my-groups' && (
                    <div className="space-y-4">
                      <Button variant="ghost" size="sm" className="mb-2 gap-2 text-primary font-bold" onClick={() => setDiscussionStep('options')}><ArrowLeft className="h-4 w-4" /> Back</Button>
                      {loadingGroups ? <div className="py-24 flex justify-center"><Loader2 className="h-16 w-16 animate-spin text-primary" /></div> : 
                        sortedGroups && sortedGroups.length > 0 ? (
                          <div className="grid gap-3">
                            {sortedGroups.map((chat: any) => (
                              <Card key={chat.id} className="hover:border-primary/50 transition-all cursor-pointer group rounded-2xl border-muted" onClick={() => handleEnterGroup(chat)}>
                                <CardContent className="p-5 flex items-center justify-between">
                                  <div className="flex items-center gap-4">
                                    <div className="h-14 w-14 bg-accent/10 rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-all"><Users2 className="h-7 w-7" /></div>
                                    <div>
                                      <h4 className="font-bold text-lg">{chat.groupName}</h4>
                                      <div className="flex items-center gap-3 text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">
                                        <span>{Object.keys(chat.members || {}).length} Members</span>
                                        {chat.password && <span className="flex items-center gap-1 text-primary"><Lock className="h-3 w-3" /> Protected</span>}
                                      </div>
                                    </div>
                                  </div>
                                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-all" />
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : <div className="text-center py-24 bg-muted/20 rounded-[2.5rem] border-2 border-dashed"><p className="text-muted-foreground font-bold text-lg">No active groups found in this vertical.</p></div>
                      }
                    </div>
                  )}
                </div>
                
                <DialogFooter className="mt-6 border-t pt-6 p-2">
                  <Button variant="ghost" onClick={() => setIsDiscussionOpen(false)} className="font-bold text-muted-foreground">Dismiss Discussion</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Password Verification Dialog */}
        <Dialog open={isPasswordVerifyOpen} onOpenChange={setIsPasswordVerifyOpen}>
          <DialogContent className="sm:max-w-[450px] rounded-[2rem]">
            <DialogHeader>
              <div className="h-16 w-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4"><Lock className="h-8 w-8" /></div>
              <DialogTitle className="text-3xl font-headline font-bold text-center">Secure Channel Access</DialogTitle>
              <DialogDescription className="text-center text-lg">Enter the access key for <span className="text-primary font-bold">"{activeGroupToEnter?.groupName}"</span>.</DialogDescription>
            </DialogHeader>
            <div className="py-8">
              <Label className="font-bold text-lg mb-3 block text-center uppercase tracking-widest">Vertical Channel Key</Label>
              <Input 
                type="password" 
                placeholder="Enter 6-digit key or password..." 
                value={passwordToVerify} 
                onChange={e => setPasswordToVerify(e.target.value)}
                autoFocus
                className="h-16 text-2xl text-center font-mono rounded-2xl border-primary/20 focus-visible:ring-primary shadow-inner bg-muted/30"
              />
            </div>
            <DialogFooter className="flex flex-col gap-3">
              <Button className="w-full bg-primary h-14 text-xl font-bold rounded-xl shadow-xl" onClick={verifyAndEnterGroup}>Enter Secure Bubble</Button>
              <Button variant="ghost" onClick={() => setIsPasswordVerifyOpen(false)} className="w-full font-bold">Cancel Access</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white">
              <CardHeader className="bg-foreground text-background p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                <div className="relative z-10 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <Briefcase className="h-8 w-8 text-primary" />
                      <CardTitle className="text-3xl font-headline font-bold">Restricted Vacancy Table</CardTitle>
                    </div>
                    <CardDescription className="text-muted-foreground text-lg">Internal opportunities shared exclusively within the {decodedField} vertical.</CardDescription>
                  </div>
                  <Badge variant="outline" className="border-primary/40 text-primary bg-primary/5 px-6 py-2 rounded-full font-bold text-lg shadow-sm">
                    <AnimatedCounter value={fieldJobs.length} /> Stealth Listings
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30 border-none h-16">
                      <TableHead className="pl-10 text-xs font-bold uppercase tracking-widest">Position Title</TableHead>
                      <TableHead className="text-xs font-bold uppercase tracking-widest">Institution</TableHead>
                      <TableHead className="text-xs font-bold uppercase tracking-widest">Type</TableHead>
                      <TableHead className="text-right pr-10 text-xs font-bold uppercase tracking-widest">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fieldJobs.length > 0 ? fieldJobs.map((job) => (
                      <TableRow key={job.id} className="group cursor-pointer hover:bg-primary/5 h-20 transition-colors border-muted">
                        <TableCell className="pl-10 font-bold text-xl group-hover:text-primary transition-colors">{job.title}</TableCell>
                        <TableCell className="font-medium text-muted-foreground text-lg">{job.company}</TableCell>
                        <TableCell><Badge variant="secondary" className="bg-muted/50 text-[10px] uppercase font-bold tracking-tighter">{job.type}</Badge></TableCell>
                        <TableCell className="text-right pr-10">
                          <Button size="sm" variant="ghost" className="text-primary font-bold h-10 px-6 rounded-xl hover:bg-primary/10 border border-primary/10">View Detailed JD</Button>
                        </TableCell>
                      </TableRow>
                    )) : <TableRow><TableCell colSpan={4} className="h-48 text-center text-muted-foreground italic text-lg">No restricted vacancies currently listed in this vertical.</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <h2 className="text-4xl font-headline font-bold flex items-center gap-4">
                <AlertCircle className="h-10 w-10 text-accent" /> Institutional Challenges
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {fieldIssues.length > 0 ? fieldIssues.map((issue) => (
                  <Card key={issue.id} className="hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all border-muted shadow-sm rounded-[2rem] overflow-hidden group">
                    <CardHeader className="pb-4 p-8 bg-muted/10">
                      <div className="flex justify-between items-start">
                        <Badge className={issue.priority === 'High' ? 'bg-destructive/10 text-destructive border-none font-bold uppercase tracking-widest text-[9px] px-3 py-1' : 'bg-primary/10 text-primary border-none font-bold uppercase tracking-widest text-[9px] px-3 py-1'}>{issue.priority} Priority</Badge>
                        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Inquiry: {issue.id}</span>
                      </div>
                      <CardTitle className="text-2xl font-bold mt-4 group-hover:text-primary transition-colors">{issue.title}</CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Building2 className="h-4 w-4 text-primary" />
                        <CardDescription className="font-bold text-sm text-primary uppercase tracking-wider">{issue.institution}</CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent className="p-8 pt-4">
                      <p className="text-muted-foreground leading-relaxed text-lg line-clamp-3 italic">"{issue.description}"</p>
                    </CardContent>
                    <div className="p-8 pt-0 border-t border-muted/50 flex justify-end">
                      <Button variant="link" className="text-sm font-bold p-0 h-auto text-primary hover:no-underline group/btn">
                        Propose Vertical Solution <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-2 transition-transform" />
                      </Button>
                    </div>
                  </Card>
                )) : (
                  <div className="col-span-2 p-24 text-center bg-white rounded-[3rem] border-4 border-dashed border-muted shadow-sm">
                    <AlertCircle className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
                    <h3 className="text-2xl font-bold text-muted-foreground">No Open Institutional Challenges</h3>
                    <p className="text-muted-foreground mt-2 font-medium">Industry collaborations are currently synchronized.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-8">
            <Card className="border-none shadow-2xl bg-gradient-to-br from-primary to-accent text-white rounded-[2.5rem] overflow-hidden p-8 relative">
              <div className="absolute top-0 left-0 w-full h-full bg-black/10 mix-blend-overlay" />
              <CardHeader className="p-0 mb-8 relative z-10">
                <CardTitle className="text-xl font-headline font-bold uppercase tracking-[0.2em] opacity-80">Vertical Analytics</CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-10 relative z-10">
                <div className="flex justify-between items-end border-b border-white/20 pb-6">
                  <div className="space-y-1">
                    <span className="text-xs opacity-80 font-bold uppercase tracking-widest">Active Institutions</span>
                    <p className="text-5xl font-headline font-bold">
                      <AnimatedCounter value={(registeredInstitutions?.length || 0) + fieldInstitutions.length} />
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md"><Building2 className="h-6 w-6" /></div>
                </div>
                <div className="flex justify-between items-end border-b border-white/20 pb-6">
                  <div className="space-y-1">
                    <span className="text-xs opacity-80 font-bold uppercase tracking-widest">Academic Hubs</span>
                    <p className="text-5xl font-headline font-bold">
                      <AnimatedCounter value={registeredUniversities?.length || 0} />
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md"><GraduationCap className="h-6 w-6" /></div>
                </div>
                <div className="pt-4">
                  <Button className="w-full bg-white text-primary font-bold h-14 rounded-2xl shadow-xl hover:bg-white/90 uppercase tracking-widest text-xs">Download Vertical Report</Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white p-8">
              <CardHeader className="p-0 mb-8">
                <CardTitle className="text-2xl font-headline font-bold flex items-center gap-3">
                  <Users className="h-6 w-6 text-primary" /> Active Collaborators
                </CardTitle>
                <CardDescription className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground mt-2">Verified Real-time Presence</CardDescription>
              </CardHeader>
              <CardContent className="p-0 space-y-6">
                {/* Dynamically list registered partners first */}
                {[...(registeredInstitutions || []), ...(registeredUniversities || [])].slice(0, 5).map((partner: any) => (
                  <div key={partner.id} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-muted/30 transition-all cursor-pointer group">
                    <div className="relative">
                      <div className={`h-12 w-12 rounded-2xl flex items-center justify-center text-white font-bold group-hover:scale-110 transition-all shadow-sm ${partner.specializedFields ? 'bg-accent' : 'bg-primary'}`}>
                        {partner.specializedFields ? <GraduationCap className="h-6 w-6" /> : <Building2 className="h-6 w-6" />}
                      </div>
                      <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-bold group-hover:text-primary transition-colors line-clamp-1">{partner.name}</p>
                      <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                        {partner.specializedFields ? 'Academic Partner' : 'Industry Partner'} • Online
                      </p>
                    </div>
                  </div>
                ))}
                <div className="pt-6 border-t border-muted">
                  <Button variant="outline" className="w-full h-12 rounded-xl text-xs font-bold uppercase tracking-widest border-primary/20 text-primary hover:bg-primary/5">View Full Member Directory</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

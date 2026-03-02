
"use client"

import React, { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Loader2, Chrome, Building2, ShieldCheck, GraduationCap, CheckCircle2, Mail, BookOpen, Briefcase, Lock, ArrowLeft, Phone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, collection, getDoc } from 'firebase/firestore';
import { useAuth, useFirestore, useUser, useMemoFirebase, useCollection, useDoc } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { CAREER_FIELDS, COUNTIES, UNIVERSITIES as STATIC_UNIVERSITIES, INSTITUTIONS as STATIC_INSTITUTIONS, DISCIPLINE_MAPPING } from '@/services/data-service';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';

/**
 * Unified Registration Portal.
 * Restricted: Only admins can register Institutions and Universities.
 * Features: Dynamic Role selection based on Course (Field).
 */
export default function SignupPage() {
  const searchParams = useSearchParams();
  const initialRole = searchParams.get('role') || 'seeker';
  const initialField = searchParams.get('field') || CAREER_FIELDS[0];

  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [field, setField] = useState(initialField);
  const [selectedRole, setSelectedRole] = useState('none');
  const [location, setLocation] = useState('');
  const [county, setCounty] = useState(COUNTIES[0]);
  const [bio, setBio] = useState('');
  
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [selectedStaticUniId, setSelectedStaticUniId] = useState<string>('none');
  const [selectedStaticInstId, setSelectedStaticInstId] = useState<string>('none');

  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: userLoading } = useUser();

  // Fetch admin status
  const userDocRef = useMemoFirebase(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile, isLoading: profileLoading } = useDoc(userDocRef);

  const isAdmin = profile?.role === 'admin' || user?.email === 'aleey2501@gmail.com' || user?.email === 'karaney734@gmail.com';

  // Registry Synchronization
  const instRef = useMemoFirebase(() => db ? collection(db, 'institutions') : null, [db]);
  const { data: dbInstitutions } = useCollection(instRef);
  
  const uniRef = useMemoFirebase(() => db ? collection(db, 'universities') : null, [db]);
  const { data: dbUniversities } = useCollection(uniRef);

  const allAvailableInstitutions = useMemo(() => {
    const instMap = new Map<string, any>();
    STATIC_INSTITUTIONS.forEach(i => instMap.set(i.id, i));
    if (dbInstitutions) {
      dbInstitutions.forEach((i: any) => {
        if (!i.ownerUserId) {
          instMap.set(i.id, { ...i, sector: i.field || i.sector });
        }
      });
    }
    return Array.from(instMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [dbInstitutions]);

  const allAvailableUniversities = useMemo(() => {
    const uniMap = new Map<string, any>();
    STATIC_UNIVERSITIES.forEach(u => uniMap.set(u.id, u));
    if (dbUniversities) {
      dbUniversities.forEach((u: any) => {
        if (!u.ownerUserId) {
          uniMap.set(u.id, u);
        }
      });
    }
    return Array.from(uniMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [dbUniversities]);

  const handleStaticUniSelect = (val: string) => {
    setSelectedStaticUniId(val);
    if (val !== 'none') {
      const uni = allAvailableUniversities.find(u => u.id === val);
      if (uni) {
        setName(uni.name);
        setLocation(uni.location || '');
        setCounty(uni.county || COUNTIES[0]);
        setSelectedCourses(uni.specializedFields || []);
      }
    }
  };

  const handleStaticInstSelect = (val: string) => {
    setSelectedStaticInstId(val);
    if (val !== 'none') {
      const inst = allAvailableInstitutions.find(i => i.id === val);
      if (inst) {
        setName(inst.name);
        setLocation(inst.location || '');
        setCounty(inst.county || COUNTIES[0]);
        const sector = inst.sector || CAREER_FIELDS[0];
        setField(sector);
        setBio(inst.description || '');
        setSelectedCourses([sector]);
      }
    }
  };

  const toggleCourse = (course: string) => {
    setSelectedCourses(prev => 
      prev.includes(course) ? prev.filter(c => c !== course) : [...prev, course]
    );
  };

  const finalizeProfile = async (uid: string, userEmail: string | null, providerName: string) => {
    if (!db) return;
    
    const profileData = {
      uid: uid,
      email: userEmail?.toLowerCase().trim() || null,
      name: name || providerName,
      role: role,
      field: (role === 'institution' || role === 'admin' || role === 'seeker') ? field : null,
      professionalRole: role === 'seeker' ? (selectedRole !== 'none' ? selectedRole : null) : null,
      location: location,
      county: county,
      bio: bio,
      specializedFields: (role === 'university' || role === 'institution') ? selectedCourses : null,
      staticId: role === 'university' ? selectedStaticUniId : role === 'institution' ? selectedStaticInstId : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await setDoc(doc(db, 'users', uid), profileData);

    if (role === 'institution' && selectedStaticInstId !== 'none') {
      await setDoc(doc(db, 'institutions', selectedStaticInstId), {
        ownerUserId: uid,
        field: field,
        specializedFields: selectedCourses,
        updatedAt: serverTimestamp(),
      }, { merge: true });
    } else if (role === 'university' && selectedStaticUniId !== 'none') {
      await setDoc(doc(db, 'universities', selectedStaticUniId), {
        ownerUserId: uid,
        specializedFields: selectedCourses,
        updatedAt: serverTimestamp(),
      }, { merge: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db || isLoading) return;

    if (password !== confirmPassword) {
      toast({ variant: "destructive", title: "Key Mismatch", description: "The confirm access key does not match." });
      return;
    }

    if ((role === 'institution' || role === 'university') && !isAdmin) {
      toast({ variant: "destructive", title: "Access Denied", description: "Only platform administrators can register organizations." });
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.toLowerCase().trim(), password);
      await finalizeProfile(userCredential.user.uid, userCredential.user.email, name);
      toast({ title: "Registration Successful", description: "Welcome to the Samaritan network." });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Registration Failed", description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    if (!auth || !db || isLoading) return;
    
    if ((role === 'institution' || role === 'university') && !isAdmin) {
      toast({ variant: "destructive", title: "Access Denied", description: "Only platform administrators can register organizations." });
      return;
    }

    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await finalizeProfile(result.user.uid, result.user.email, result.user.displayName || name);
      toast({ title: "Google Authorized", description: "Access sequence complete." });
      router.push('/dashboard');
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        toast({ variant: "destructive", title: "Universal Auth Failed", description: "Check your browser settings or connection." });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isRestrictedRole = role === 'institution' || role === 'university';
  const showRestrictionUI = isRestrictedRole && !isAdmin && !userLoading && !profileLoading;

  return (
    <div className="min-h-screen py-20 flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-3xl shadow-2xl border-none overflow-hidden rounded-[3rem]">
        <div className="bg-primary h-2 w-full" />
        <CardHeader className="text-center pb-8 pt-14">
          <div className="flex justify-center mb-6">
            <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center text-primary shadow-sm">
              <PhoenixLogo className="h-12 w-12 animate-float" />
            </div>
          </div>
          <CardTitle className="text-4xl font-headline font-bold tracking-tight text-foreground">Onboard to the Hub</CardTitle>
          <CardDescription className="text-muted-foreground text-lg max-w-md mx-auto">
            Authorized access to Kenya's unified career ecosystem.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-12">
          {isLoading ? (
            <div className="py-24 flex flex-col items-center justify-center space-y-6">
              <Loader2 className="h-16 w-16 animate-spin text-primary" />
              <p className="font-bold text-xl">Synchronizing Credentials...</p>
            </div>
          ) : (
            <>
              <Tabs defaultValue={role} className="w-full mb-12" onValueChange={(val) => { setRole(val); setSelectedCourses([]); }}>
                <TabsList className="grid w-full grid-cols-3 h-16 bg-muted/50 p-1.5 rounded-2xl">
                  <TabsTrigger value="seeker" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-bold">Job Seeker</TabsTrigger>
                  <TabsTrigger value="institution" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-bold">Institution</TabsTrigger>
                  <TabsTrigger value="university" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-bold">University Hub</TabsTrigger>
                </TabsList>
              </Tabs>

              {showRestrictionUI ? (
                <div className="py-24 text-center animate-in fade-in zoom-in duration-500">
                  <div className="h-20 w-20 bg-destructive/10 text-destructive rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                    <Lock className="h-10 w-10" />
                  </div>
                  <h3 className="text-3xl font-headline font-bold mb-4 tracking-tight text-destructive">Restricted Clearance</h3>
                  <p className="text-muted-foreground text-lg max-w-md mx-auto mb-8">
                    Organizational registration is reserved for vetted Samaritan Administrators. Industry partners must contact an admin at 0783648194 or 0768996758 to initiate onboarding.
                  </p>
                  <Button variant="outline" className="rounded-xl px-8" onClick={() => setRole('seeker')}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to Seeker Onboarding
                  </Button>
                </div>
              ) : (
                <div className="space-y-10">
                  {role === 'seeker' && (
                    <div className="space-y-8 animate-in fade-in duration-500 mb-10">
                      <div className="p-8 bg-primary/5 rounded-[2rem] border border-primary/10 shadow-inner space-y-6">
                        <div className="space-y-4">
                          <Label className="font-bold flex items-center gap-2 text-primary uppercase tracking-[0.2em] text-[10px]">
                            <Briefcase className="h-4 w-4" /> Career Course (Field)
                          </Label>
                          <Select value={field} onValueChange={(val) => { setField(val); setSelectedRole('none'); }}>
                            <SelectTrigger className="h-14 border-primary/20 bg-white rounded-xl shadow-sm text-lg">
                              <SelectValue placeholder="Select your primary course..." />
                            </SelectTrigger>
                            <SelectContent className="max-h-[300px] rounded-xl shadow-2xl">
                              {CAREER_FIELDS.map(f => (
                                <SelectItem key={f} value={f}>{f}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-4">
                          <Label className="font-bold flex items-center gap-2 text-primary uppercase tracking-[0.2em] text-[10px]">
                            <ShieldCheck className="h-4 w-4" /> Professional Role
                          </Label>
                          <Select value={selectedRole} onValueChange={setSelectedRole}>
                            <SelectTrigger className="h-14 border-primary/20 bg-white rounded-xl shadow-sm text-lg">
                              <SelectValue placeholder="Select your specific role..." />
                            </SelectTrigger>
                            <SelectContent className="max-h-[300px] rounded-xl shadow-2xl">
                              <SelectItem value="none" disabled>Choose a role from {field}</SelectItem>
                              {DISCIPLINE_MAPPING[field]?.map(r => (
                                <SelectItem key={r} value={r}>{r}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  )}

                  {role === 'institution' && (
                    <div className="space-y-8 animate-in fade-in duration-500">
                      <div className="space-y-4 p-8 bg-primary/5 rounded-[2rem] border border-primary/10 mb-6 shadow-inner">
                        <Label className="font-bold flex items-center gap-2 text-primary uppercase tracking-[0.2em] text-[10px]">
                          <Building2 className="h-4 w-4" /> Vetted Institutional Registry
                        </Label>
                        <Select value={selectedStaticInstId} onValueChange={handleStaticInstSelect}>
                          <SelectTrigger className="h-14 border-primary/20 bg-white rounded-xl shadow-sm text-lg">
                            <SelectValue placeholder="Identify your organization..." />
                          </SelectTrigger>
                          <SelectContent className="max-h-[300px] rounded-xl shadow-2xl">
                            <SelectItem value="none" disabled>Choose Authorized Partner</SelectItem>
                            {allAvailableInstitutions.map(i => (
                              <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-4">
                        <Label className="font-bold flex items-center gap-2 text-muted-foreground uppercase tracking-[0.2em] text-[10px]">
                          <BookOpen className="h-4 w-4 text-primary" /> Specialized Course Selection
                        </Label>
                        <ScrollArea className="h-[300px] rounded-[2rem] border border-muted bg-white p-8 shadow-inner">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {CAREER_FIELDS.map((course) => (
                              <div key={course} className="flex items-center space-x-3 group">
                                <Checkbox 
                                  id={`inst-course-${course}`} 
                                  checked={selectedCourses.includes(course)}
                                  onCheckedChange={() => toggleCourse(course)}
                                  className="h-5 w-5 rounded-md border-muted group-hover:border-primary transition-colors"
                                />
                                <label htmlFor={`inst-course-${course}`} className="text-sm font-medium leading-none cursor-pointer group-hover:text-primary transition-colors">{course}</label>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                        {selectedCourses.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            <Badge className="bg-primary/10 text-primary border-none">{selectedCourses.length} Courses Selected</Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {role === 'university' && (
                    <div className="space-y-8 animate-in fade-in duration-500">
                      <div className="space-y-4 p-8 bg-accent/5 rounded-[2rem] border border-accent/10 shadow-inner">
                        <Label className="font-bold flex items-center gap-2 text-accent uppercase tracking-[0.2em] text-[10px]">
                          <GraduationCap className="h-4 w-4" /> Academic Registry
                        </Label>
                        <Select value={selectedStaticUniId} onValueChange={handleStaticUniSelect}>
                          <SelectTrigger className="h-14 border-accent/20 bg-white rounded-xl shadow-sm text-lg">
                            <SelectValue placeholder="Identify your university hub..." />
                          </SelectTrigger>
                          <SelectContent className="max-h-[300px] rounded-xl shadow-2xl">
                            <SelectItem value="none" disabled>Choose University Hub</SelectItem>
                            {allAvailableUniversities.map(u => (
                              <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-4">
                        <Label className="font-bold flex items-center gap-2 text-muted-foreground uppercase tracking-[0.2em] text-[10px]">
                          <BookOpen className="h-4 w-4 text-primary" /> Specialized Course Portfolios
                        </Label>
                        <ScrollArea className="h-[350px] rounded-[2rem] border border-muted bg-white p-8 shadow-inner">
                          <div className="space-y-10">
                            {Object.entries(DISCIPLINE_MAPPING).map(([f, disciplines]) => (
                              <div key={f} className="space-y-4">
                                <h4 className="text-sm font-bold text-primary flex items-center gap-2 uppercase tracking-wider">
                                  <div className="h-2 w-2 rounded-full bg-primary" /> {f}
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-4">
                                  {disciplines.map((course) => (
                                    <div key={course} className="flex items-center space-x-3 group">
                                      <Checkbox 
                                        id={`course-${course}`} 
                                        checked={selectedCourses.includes(course)} 
                                        onCheckedChange={() => toggleCourse(course)} 
                                        className="h-5 w-5 rounded-md border-muted group-hover:border-primary transition-colors" 
                                      />
                                      <label htmlFor={`course-${course}`} className="text-sm font-medium leading-none cursor-pointer group-hover:text-primary transition-colors">{course}</label>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                        {selectedCourses.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            <Badge className="bg-primary/10 text-primary border-none">{selectedCourses.length} Courses Selected</Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid gap-6">
                    <Button variant="outline" className="w-full h-14 gap-3 font-bold border-muted rounded-2xl shadow-sm" onClick={handleGoogleSignup}>
                      <Chrome className="h-5 w-5 text-primary" /> Continue with Google
                    </Button>
                    <div className="relative my-4">
                      <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-muted" /></div>
                      <div className="relative flex justify-center text-[10px] uppercase"><span className="bg-white px-4 text-muted-foreground font-bold tracking-[0.2em]">Or Credentials</span></div>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="font-bold uppercase tracking-widest text-[10px]">Name / Hub</Label>
                        <Input id="name" required placeholder="John Doe" className="h-12 border-muted rounded-xl" value={name} onChange={(e) => setName(e.target.value)} readOnly={selectedStaticInstId !== 'none' || selectedStaticUniId !== 'none'} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="font-bold uppercase tracking-widest text-[10px]">Email</Label>
                        <Input id="email" type="email" placeholder="m@example.com" required className="h-12 border-muted rounded-xl" value={email} onChange={(e) => setEmail(e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <Label htmlFor="password" title="password" className="font-bold uppercase tracking-widest text-[10px]">Access Key</Label>
                        <Input id="password" type="password" placeholder="••••••••" required className="h-12 border-muted rounded-xl" value={password} onChange={(e) => setPassword(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm" className="font-bold uppercase tracking-widest text-[10px]">Confirm Key</Label>
                        <Input id="confirm" type="password" placeholder="••••••••" required className="h-12 border-muted rounded-xl" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                      </div>
                    </div>
                    <Button type="submit" className="w-full h-16 bg-primary text-primary-foreground font-bold text-xl rounded-2xl shadow-xl hover:scale-[1.02] transition-all">
                      <Mail className="h-6 w-6 mr-2" /> Register with Email
                    </Button>
                  </form>
                </div>
              )}
            </>
          )}
        </CardContent>
        <CardFooter className="flex flex-col items-center border-t py-10 bg-muted/10 gap-4">
          <p className="text-muted-foreground font-medium">Already member? <Link href="/login" className="text-primary font-bold hover:underline">Log In</Link></p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-bold uppercase tracking-widest">
            <Phone className="h-3 w-3" /> Admin Help: 0783648194 | 0768996758
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

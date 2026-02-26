
"use client"

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Loader2, Chrome, Building2, MapPin, ShieldCheck, AlertCircle, GraduationCap, Search, KeyRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, collection } from 'firebase/firestore';
import { useAuth, useFirestore, useUser, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { CAREER_FIELDS, COUNTIES, UNIVERSITIES as STATIC_UNIVERSITIES, INSTITUTIONS as STATIC_INSTITUTIONS } from '@/services/data-service';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function SignupPage() {
  const searchParams = useSearchParams();
  const initialRole = searchParams.get('role') || 'seeker';
  const initialField = searchParams.get('field') || CAREER_FIELDS[0];

  const { user: currentUser } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [field, setField] = useState(initialField);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [location, setLocation] = useState('');
  const [county, setCounty] = useState(COUNTIES[0]);
  const [bio, setBio] = useState('');
  
  // Entity specific claiming
  const [selectedStaticUniId, setSelectedStaticUniId] = useState<string>('none');
  const [selectedStaticInstId, setSelectedStaticInstId] = useState<string>('none');

  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const dbUserRef = useMemoFirebase(() => (db && currentUser?.uid ? doc(db, 'users', currentUser.uid) : null), [db, currentUser?.uid]);
  const { data: profile } = useDoc(dbUserRef);

  // Dynamic Vetting: Fetch institutions and universities from Firestore to include Admin-added ones
  const instRef = useMemoFirebase(() => db ? collection(db, 'institutions') : null, [db]);
  const { data: dbInstitutions } = useCollection(instRef);
  
  const uniRef = useMemoFirebase(() => db ? collection(db, 'universities') : null, [db]);
  const { data: dbUniversities } = useCollection(uniRef);

  // Combine static and live organizations for the "Listed only" registry
  const allAvailableInstitutions = useMemo(() => {
    const instMap = new Map<string, any>();
    // Add static first
    STATIC_INSTITUTIONS.forEach(i => instMap.set(i.id, i));
    // Add/Overwrite with live DB records (only ones not yet claimed)
    if (dbInstitutions) {
      dbInstitutions.forEach((i: any) => {
        if (!i.ownerUserId) {
          instMap.set(i.id, {
            ...i,
            sector: i.field || i.sector
          });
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

  useEffect(() => {
    // Only redirect if not an admin (admins can register others)
    if (profile?.role === 'institution' && profile?.field && profile?.role !== 'admin') {
      toast({
        title: "Already Registered",
        description: `Your organization is already registered in the ${profile.field} hub.`,
      });
      router.push(`/private-hub/${encodeURIComponent(profile.field)}`);
    }
  }, [profile, router, toast]);

  const toggleCourse = (course: string) => {
    setSelectedCourses(prev => 
      prev.includes(course) ? prev.filter(c => c !== course) : [...prev, course]
    );
  };

  const handleStaticUniSelect = (val: string) => {
    setSelectedStaticUniId(val);
    if (val !== 'none') {
      const uni = allAvailableUniversities.find(u => u.id === val);
      if (uni) {
        setName(uni.name);
        setLocation(uni.location);
        setCounty(uni.county);
        setSelectedCourses(uni.specializedFields || []);
      }
    } else {
      setName(''); setLocation('');
    }
  };

  const handleStaticInstSelect = (val: string) => {
    setSelectedStaticInstId(val);
    if (val !== 'none') {
      const inst = allAvailableInstitutions.find(i => i.id === val);
      if (inst) {
        setName(inst.name);
        setLocation(inst.location);
        setCounty(inst.county);
        setField(inst.sector);
        setBio(inst.description || '');
      }
    } else {
      setName(''); setLocation('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db || isLoading) return;

    if (password !== confirmPassword) {
      toast({ variant: "destructive", title: "Passwords do not match", description: "Please ensure both passwords are identical." });
      return;
    }

    if (role === 'institution' && selectedStaticInstId === 'none') {
      toast({ variant: "destructive", title: "Vetted Selection Required", description: "Only listed institutions can register. Select your organization from the registry." });
      return;
    }

    if (role === 'university' && selectedCourses.length === 0) {
      toast({ variant: "destructive", title: "Courses required", description: "Please select at least one academic specialization." });
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 1. Core User Record
      const profileData = {
        uid: user.uid,
        email: user.email,
        name: name,
        phone: phone,
        role: role,
        field: role === 'institution' ? field : null,
        specializedFields: role === 'university' ? selectedCourses : null,
        location: location,
        county: county,
        bio: bio,
        staticId: role === 'university' ? selectedStaticUniId : role === 'institution' ? selectedStaticInstId : null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', user.uid), profileData);

      // 2. Public Institutional Directory Records
      if (role === 'institution') {
        const instId = selectedStaticInstId === 'none' ? user.uid : selectedStaticInstId;
        await setDoc(doc(db, 'institutions', instId), {
          ownerUserId: user.uid,
          id: instId,
          name: name,
          field: field, 
          location: location,
          county: county,
          description: bio,
          contactEmail: email,
          staticId: selectedStaticInstId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      } else if (role === 'university') {
        const uniId = selectedStaticUniId === 'none' ? user.uid : selectedStaticUniId;
        await setDoc(doc(db, 'universities', uniId), {
          ownerUserId: user.uid,
          id: uniId,
          name: name,
          category: 'Private',
          specializedFields: selectedCourses,
          location: location,
          county: county,
          description: bio,
          contactEmail: email,
          staticId: selectedStaticUniId !== 'none' ? selectedStaticUniId : null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      }

      toast({ title: "Registration Successful", description: `Welcome to the ${role === 'institution' ? 'Institutional Network' : 'Samaritan Network'}!` });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Registration Failed", description: error.message || "An error occurred during signup." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    if (!auth || !db || isLoading) return;
    setIsLoading(true);
    
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          uid: user.uid,
          email: user.email,
          name: user.displayName || 'New User',
          role: role,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }

      toast({ title: "Signed up with Google", description: `Welcome, ${user.displayName || 'User'}!` });
      router.push('/dashboard');
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        toast({ title: "Sign-up Cancelled", description: "The registration window was closed. Please try again." });
      } else {
        toast({ variant: "destructive", title: "Google Sign-up Failed", description: error.message || "Could not complete Google authentication." });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-20 flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-3xl shadow-2xl border-none overflow-hidden">
        <div className="bg-primary h-2 w-full" />
        <CardHeader className="text-center pb-8 pt-10">
          <div className="flex justify-center mb-6">
            <PhoenixLogo className="h-20 w-20 text-primary animate-float" />
          </div>
          <CardTitle className="text-4xl font-headline font-bold tracking-tight">Samaritan Network</CardTitle>
          <CardDescription className="text-muted-foreground text-lg max-w-md mx-auto">
            Secure your access to Kenya's unified career and institutional ecosystem.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-10">
          <div className="bg-accent/5 p-4 rounded-xl border border-accent/20 mb-8 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-accent mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-bold text-foreground">Vetting Policy:</span> Institutional registration requires choosing from our authorized registry. If your organization is not listed, contact an administrator.
            </p>
          </div>

          <Tabs defaultValue={role} className="w-full mb-10" onValueChange={setRole}>
            <TabsList className="grid w-full grid-cols-3 h-14 bg-muted/50 p-1 rounded-xl">
              <TabsTrigger value="seeker" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Job Seeker</TabsTrigger>
              <TabsTrigger value="institution" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Institution</TabsTrigger>
              <TabsTrigger value="university" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">University Hub</TabsTrigger>
            </TabsList>

            <TabsContent value="seeker" className="mt-0">
              <p className="text-sm text-center text-muted-foreground mb-8">Register as an individual to find jobs and manage your career profile.</p>
            </TabsContent>
            <TabsContent value="institution" className="mt-0">
              <p className="text-sm text-center text-muted-foreground mb-8 font-bold flex items-center justify-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" /> Listed organizations only. Select from authorized partners below.
              </p>
            </TabsContent>
            <TabsContent value="university" className="mt-0">
              <p className="text-sm text-center text-muted-foreground mb-8 font-bold flex items-center justify-center gap-2">
                <GraduationCap className="h-4 w-4 text-accent" /> Register your University Hub to link talent with the workforce.
              </p>
            </TabsContent>
          </Tabs>

          <form onSubmit={handleSubmit} className="space-y-8">
            {role === 'university' && (
              <div className="space-y-4 p-6 bg-accent/5 rounded-2xl border border-accent/10 mb-8">
                <Label className="font-bold flex items-center gap-2 text-accent">
                  <Search className="h-4 w-4" /> Academic Registry
                </Label>
                <Select value={selectedStaticUniId} onValueChange={handleStaticUniSelect}>
                  <SelectTrigger className="h-12 border-accent/20 bg-white">
                    <SelectValue placeholder="Select your university..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    <SelectItem value="none">New University Profile (Requires Vetting)</SelectItem>
                    {allAvailableUniversities.map(u => (
                      <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {role === 'institution' && (
              <div className="space-y-4 p-6 bg-primary/5 rounded-2xl border border-primary/10 mb-8">
                <Label className="font-bold flex items-center gap-2 text-primary">
                  <Building2 className="h-4 w-4" /> Authorized Institutional Registry
                </Label>
                <Select value={selectedStaticInstId} onValueChange={handleStaticInstSelect}>
                  <SelectTrigger className="h-12 border-primary/20 bg-white">
                    <SelectValue placeholder="Find your organization in our registry..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    <SelectItem value="none" disabled>Choose from Vetted Network</SelectItem>
                    {allAvailableInstitutions.map(i => (
                      <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest italic">Can't find your institution? Contact support to request vertical authorization.</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="font-bold">
                  {role === 'seeker' ? 'Full Name' : role === 'university' ? 'University Name' : 'Institution Name'}
                </Label>
                <Input 
                  id="name" 
                  placeholder="e.g. John Doe" 
                  required 
                  className={`h-12 border-muted focus-visible:ring-primary ${(role === 'institution' && selectedStaticInstId !== 'none') || (role === 'university' && selectedStaticUniId !== 'none') ? 'bg-muted/50' : ''}`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  readOnly={(role === 'institution' && selectedStaticInstId !== 'none') || (role === 'university' && selectedStaticUniId !== 'none')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="font-bold">Contact Number</Label>
                <Input 
                  id="phone" 
                  type="tel" 
                  placeholder="+254 700 000 000" 
                  required 
                  className="h-12 border-muted" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="font-bold">Official Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="contact@entity.ac.ke" 
                required 
                className="h-12 border-muted" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="password" title="password" className="font-bold">Password</Label>
                <Input id="password" type="password" required className="h-12 border-muted" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm" className="font-bold">Confirm Password</Label>
                <Input id="confirm" type="password" required className="h-12 border-muted" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              </div>
            </div>

            {(role === 'institution' || role === 'university') && (
              <div className="space-y-6 pt-4 border-t">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {role === 'institution' ? (
                    <div className="space-y-2">
                      <Label htmlFor="field" className="font-bold flex items-center gap-2">
                        <KeyRound className="h-4 w-4 text-primary" /> Industry Vertical
                      </Label>
                      <Input value={field} disabled className="h-12 bg-muted font-bold text-primary" />
                    </div>
                  ) : (
                    <div className="space-y-2 md:col-span-2">
                      <Label className="font-bold flex items-center gap-2 text-accent">
                        <GraduationCap className="h-4 w-4" /> Academic Specializations
                      </Label>
                      <div className="border border-muted rounded-xl p-4 bg-background">
                        <ScrollArea className="h-48 pr-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {CAREER_FIELDS.map(f => (
                              <div key={f} className="flex items-center space-x-2 p-2 rounded hover:bg-muted/30 transition-colors">
                                <Checkbox id={`course-${f}`} checked={selectedCourses.includes(f)} onCheckedChange={() => toggleCourse(f)} />
                                <label htmlFor={`course-${f}`} className="text-sm font-medium leading-none cursor-pointer flex-1">{f}</label>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="county" className="font-bold flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" /> Regional Hub (County)
                    </Label>
                    <Input value={county} disabled className="h-12 bg-muted font-bold" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location" className="font-bold">Headquarters Location</Label>
                  <Input id="location" required className="h-12 border-muted bg-muted/50" value={location} readOnly />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio" className="font-bold">Organizational Mission</Label>
                  <Textarea id="bio" className="min-h-[100px] border-muted" required value={bio} onChange={(e) => setBio(e.target.value)} />
                </div>
              </div>
            )}

            <Button type="submit" className="w-full h-16 bg-primary text-primary-foreground font-bold text-xl rounded-2xl shadow-xl hover:scale-[1.02] transition-all" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : 'Complete Registration'}
            </Button>
          </form>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-muted" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-4 text-muted-foreground font-bold">Or continue with</span></div>
          </div>

          <Button variant="outline" className="w-full h-14 gap-3 font-bold border-2 rounded-xl" onClick={handleGoogleSignup} disabled={isLoading}>
            <Chrome className="h-5 w-5 text-primary" /> Continue with Google
          </Button>
        </CardContent>
        <CardFooter className="flex justify-center border-t py-8 bg-muted/10">
          <p className="text-muted-foreground font-medium">Already registered? <Link href="/login" className="text-primary font-bold hover:underline">Log in to dashboard</Link></p>
        </CardFooter>
      </Card>
    </div>
  );
}


"use client"

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Loader2, Chrome, Building2, MapPin, ShieldCheck, AlertCircle, GraduationCap, Search, KeyRound, UserPlus, Mail } from 'lucide-react';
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

/**
 * Unified Registration Page supporting both Email and Google methods.
 * Enforces institutional selection from vetted registries.
 */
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
  
  const [selectedStaticUniId, setSelectedStaticUniId] = useState<string>('none');
  const [selectedStaticInstId, setSelectedStaticInstId] = useState<string>('none');

  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const dbUserRef = useMemoFirebase(() => (db && currentUser?.uid ? doc(db, 'users', currentUser.uid) : null), [db, currentUser?.uid]);
  const { data: profile } = useDoc(dbUserRef);

  // Dynamic Vetting Registry - Merges Static and Admin-Added Entities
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

  useEffect(() => {
    if (profile?.role === 'institution' && profile?.field && profile?.role !== 'admin') {
      router.push(`/private-hub/${encodeURIComponent(profile.field)}`);
    }
  }, [profile, router]);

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
    }
  };

  const finalizeProfile = async (uid: string, userEmail: string | null, providerName: string) => {
    const profileData = {
      uid: uid,
      email: userEmail,
      name: name || providerName,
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

    await setDoc(doc(db, 'users', uid), profileData);

    if (role === 'institution') {
      const instId = selectedStaticInstId === 'none' ? uid : selectedStaticInstId;
      await setDoc(doc(db, 'institutions', instId), {
        ownerUserId: uid,
        id: instId,
        name: name || providerName,
        field: field, 
        location: location,
        county: county,
        description: bio,
        updatedAt: serverTimestamp(),
      }, { merge: true });
    } else if (role === 'university') {
      const uniId = selectedStaticUniId === 'none' ? uid : selectedStaticUniId;
      await setDoc(doc(db, 'universities', uniId), {
        ownerUserId: uid,
        id: uniId,
        name: name || providerName,
        specializedFields: selectedCourses,
        location: location,
        county: county,
        updatedAt: serverTimestamp(),
      }, { merge: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db || isLoading) return;

    if (password !== confirmPassword) {
      toast({ variant: "destructive", title: "Passwords do not match" });
      return;
    }

    if (role !== 'seeker' && role === 'institution' && selectedStaticInstId === 'none') {
      toast({ variant: "destructive", title: "Vetted Selection Required", description: "Select your organization from the authorized registry." });
      return;
    }

    if (role !== 'seeker' && role === 'university' && selectedStaticUniId === 'none') {
      toast({ variant: "destructive", title: "Vetted Selection Required", description: "Select your university from the authorized registry." });
      return;
    }

    setIsLoading(true);
    const sanitizedEmail = email.toLowerCase().trim();
    console.log(`[Samaritan Auth] Signing up: ${sanitizedEmail}`);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, sanitizedEmail, password);
      await finalizeProfile(userCredential.user.uid, userCredential.user.email, name);
      toast({ title: "Registration Successful", description: `Welcome to the Samaritan Network.` });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Registration Failed", description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    if (!auth || !db || isLoading) return;

    if (role !== 'seeker' && role === 'institution' && selectedStaticInstId === 'none') {
      toast({ variant: "destructive", title: "Action Blocked", description: "Please select your authorized organization from the list above before signing up with Google." });
      return;
    }

    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await finalizeProfile(result.user.uid, result.user.email, result.user.displayName || 'New Member');
      toast({ title: "Authorized with Google", description: "Your profile has been created and synced." });
      router.push('/dashboard');
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        toast({ variant: "destructive", title: "Google Auth Failed", description: error.message });
      }
    } finally {
      setIsLoading(false);
    }
  };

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
          <CardTitle className="text-4xl font-headline font-bold tracking-tight text-foreground">Join the Hub</CardTitle>
          <CardDescription className="text-muted-foreground text-lg max-w-md mx-auto">
            Authorized access to Kenya's unified career ecosystem.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-12">
          <Tabs defaultValue={role} className="w-full mb-12" onValueChange={setRole}>
            <TabsList className="grid w-full grid-cols-3 h-16 bg-muted/50 p-1.5 rounded-2xl">
              <TabsTrigger value="seeker" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-bold">Job Seeker</TabsTrigger>
              <TabsTrigger value="institution" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-bold">Institution</TabsTrigger>
              <TabsTrigger value="university" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg font-bold">University Hub</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="space-y-10">
            {role === 'institution' && (
              <div className="space-y-4 p-8 bg-primary/5 rounded-[2rem] border border-primary/10 mb-6 shadow-inner">
                <Label className="font-bold flex items-center gap-2 text-primary uppercase tracking-[0.2em] text-[10px]">
                  <Building2 className="h-4 w-4" /> Vetted Registry
                </Label>
                <Select value={selectedStaticInstId} onValueChange={handleStaticInstSelect}>
                  <SelectTrigger className="h-14 border-primary/20 bg-white rounded-xl shadow-sm text-lg">
                    <SelectValue placeholder="Identify your organization..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px] rounded-xl shadow-2xl">
                    <SelectItem value="none" disabled className="font-bold">Choose Authorized Partner</SelectItem>
                    {allAvailableInstitutions.map(i => (
                      <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground uppercase font-bold italic tracking-wider px-1">Note: Only listed organizations can onboard directly.</p>
              </div>
            )}

            {role === 'university' && (
              <div className="space-y-4 p-8 bg-accent/5 rounded-[2rem] border border-accent/10 mb-6 shadow-inner">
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
            )}

            <div className="grid gap-6">
              <Button 
                variant="outline" 
                className="w-full h-14 gap-3 font-bold border-muted hover:bg-muted/10 rounded-2xl shadow-sm" 
                onClick={handleGoogleSignup}
                disabled={isLoading}
              >
                <Chrome className="h-5 w-5 text-primary" /> Continue with Google
              </Button>
              
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-muted" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase">
                  <span className="bg-white px-4 text-muted-foreground font-bold tracking-[0.2em]">Or Register with Email</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label htmlFor="name" className="font-bold uppercase tracking-widest text-[10px]">Full Name / Registry Name</Label>
                  <Input 
                    id="name" 
                    required 
                    className="h-12 border-muted focus-visible:ring-primary rounded-xl"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    readOnly={(role === 'institution' && selectedStaticInstId !== 'none') || (role === 'university' && selectedStaticUniId !== 'none')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-bold uppercase tracking-widest text-[10px]">Official Email</Label>
                  <Input id="email" type="email" required className="h-12 border-muted focus-visible:ring-primary rounded-xl" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label htmlFor="password" title="password" className="font-bold uppercase tracking-widest text-[10px]">Set Access Key</Label>
                  <Input id="password" type="password" required className="h-12 border-muted focus-visible:ring-primary rounded-xl" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm" className="font-bold uppercase tracking-widest text-[10px]">Confirm Access Key</Label>
                  <Input id="confirm" type="password" required className="h-12 border-muted focus-visible:ring-primary rounded-xl" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                </div>
              </div>

              <Button type="submit" className="w-full h-16 bg-primary text-primary-foreground font-bold text-xl rounded-2xl shadow-xl hover:scale-[1.02] transition-all" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <><Mail className="h-6 w-6 mr-2" /> Register with Email</>}
              </Button>
            </form>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center border-t py-10 bg-muted/10">
          <p className="text-muted-foreground font-medium">Already registered? <Link href="/login" className="text-primary font-bold hover:underline">Verify & Log In</Link></p>
        </CardFooter>
      </Card>
    </div>
  );
}

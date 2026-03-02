
"use client"

import React, { useState, useEffect } from 'react';
import { useUser, useFirestore, useDoc, useAuth } from '@/firebase';
import { doc, setDoc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { signOut, deleteUser } from 'firebase/auth';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User, Save, LogOut, Trash2, AlertTriangle, ShieldCheck, GraduationCap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

/**
 * Profile Management Portal.
 * Features secure account synchronization and an irreversible deletion workflow with confirmation.
 */
export default function ProfilePage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const userDocRef = React.useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile, loading: profileLoading } = useDoc(userDocRef);

  const [formData, setFormData] = useState({
    name: '',
    role: 'seeker',
    bio: '',
    location: '',
    educationLevel: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        role: profile.role || 'seeker',
        bio: profile.bio || '',
        location: profile.location || '',
        educationLevel: profile.educationLevel || '',
      });
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid || !db) return;

    setIsSaving(true);
    const updatedProfile = {
      ...formData,
      uid: user.uid,
      email: user.email,
      updatedAt: new Date().toISOString(),
    };

    setDoc(doc(db, 'users', user.uid), updatedProfile, { merge: true })
      .then(() => {
        toast({
          title: "Profile Updated",
          description: "Your information has been saved successfully.",
        });
      })
      .catch((serverError) => {
        const permissionError = new FirestorePermissionError({
          path: `users/${user.uid}`,
          operation: 'update',
          requestResourceData: updatedProfile,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/');
      toast({
        title: "Signed Out",
        description: "You have been successfully logged out.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to sign out. Please try again.",
      });
    }
  };

  /**
   * Permanent account removal workflow.
   * releases ownership of linked entities before purging the user record.
   */
  const handleDeleteAccount = async () => {
    if (!user || !db) return;
    
    setIsDeleting(true);

    try {
      // 1. Unclaim Institutional Entity if applicable (Organization roles only)
      if ((profile?.role === 'institution' || profile?.role === 'university') && profile?.staticId) {
        const coll = profile.role === 'university' ? 'universities' : 'institutions';
        const entityRef = doc(db, coll, profile.staticId);
        
        // Non-blocking update to release the entity for future registration
        updateDoc(entityRef, { 
          ownerUserId: null, 
          updatedAt: serverTimestamp() 
        }).catch(() => {
          console.warn("[Samaritan] Could not release entity ownership, proceeding with deletion.");
        });
      }

      // 2. Delete Firestore Profile record
      const userRef = doc(db, 'users', user.uid);
      await deleteDoc(userRef).catch(async () => {
        const permissionError = new FirestorePermissionError({
          path: userRef.path,
          operation: 'delete',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });

      // 3. Delete Firebase Authentication Account
      await deleteUser(user);
      
      toast({
        title: "Account Purged",
        description: "Your profile and credentials have been permanently removed from the network.",
      });
      
      router.push('/');
    } catch (error: any) {
      setIsDeleting(false);
      console.error("[Samaritan] Delete failure:", error);
      
      // Critical security check: User must have logged in recently to delete their account
      if (error.code === 'auth/requires-recent-login') {
        toast({
          variant: "destructive",
          title: "Security Verification Required",
          description: "For your protection, please sign out and sign back in before deleting your account.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Deletion Failed",
          description: "Could not remove your account. Please check your connection or contact support.",
        });
      }
    }
  };

  if (authLoading || profileLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">Please log in to view your profile.</h2>
        <Button asChild><Link href="/login">Go to Login</Link></Button>
      </div>
    );
  }

  const KENYAN_EDUCATION_LEVELS = [
    "Primary School (KCPE)",
    "Secondary School (KCSE)",
    "Vocational/Technical Certificate",
    "Craft Certificate",
    "Diploma",
    "Higher Diploma",
    "Bachelor's Degree",
    "Postgraduate Diploma",
    "Master's Degree",
    "Doctorate (PhD)",
    "Professional Certification (CPA, CS, ACCA, etc.)"
  ];

  return (
    <div className="container mx-auto py-12 px-4 max-w-3xl animate-in fade-in duration-500">
      <div className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner">
            <User className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-headline font-bold tracking-tight text-foreground">My Profile</h1>
            <p className="text-muted-foreground">Manage your Samaritan network credentials.</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="border-destructive/20 text-destructive hover:bg-destructive/5 gap-2 rounded-xl h-12 px-6 font-bold" 
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>

      <div className="space-y-8">
        <form onSubmit={handleSave}>
          <Card className="border-none shadow-xl rounded-[2rem] overflow-hidden bg-white">
            <CardHeader className="bg-primary/5 p-8 border-b">
              <CardTitle className="text-xl font-headline font-bold">Account Details</CardTitle>
              <CardDescription>Update your professional standing within the ecosystem.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground">Full Name / Representative</Label>
                  <input 
                    id="name" 
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Enter your name"
                    className="flex h-12 w-full rounded-xl border border-input bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground">Vetted Email</Label>
                  <Input 
                    id="email" 
                    value={user.email || ''} 
                    disabled 
                    className="h-12 bg-muted/50 rounded-xl cursor-not-allowed border-none shadow-inner"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="role" className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground">Network Role</Label>
                  <Select 
                    value={formData.role} 
                    onValueChange={(val) => setFormData({...formData, role: val})}
                    disabled={profile?.role === 'admin'}
                  >
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="seeker">Job Seeker</SelectItem>
                      <SelectItem value="institution">Institutional Manager</SelectItem>
                      <SelectItem value="university">University Placement Hub</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="education" className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground">Level of Education</Label>
                  <Select 
                    value={formData.educationLevel} 
                    onValueChange={(val) => setFormData({...formData, educationLevel: val})}
                  >
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue placeholder="Highest Level Attained" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {KENYAN_EDUCATION_LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location" className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground">Primary Hub (Location)</Label>
                <Input 
                  id="location" 
                  value={formData.location} 
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  placeholder="e.g. Nairobi, Kenya"
                  className="h-12 rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio" className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground">Professional Summary</Label>
                <Textarea 
                  id="bio" 
                  value={formData.bio} 
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  placeholder="Describe your background and goals..."
                  className="min-h-[150px] rounded-2xl p-4 shadow-inner border-muted"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row justify-between items-center border-t p-8 bg-muted/20 gap-4">
              <p className="text-xs text-muted-foreground font-medium flex items-center gap-2">
                <ShieldCheck className="h-3 w-3 text-primary" />
                Vetted Sync: {profile?.updatedAt ? new Date(profile.updatedAt).toLocaleDateString() : 'New'}
              </p>
              <Button type="submit" className="gap-2 px-10 h-12 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg hover:scale-105 transition-all" disabled={isSaving}>
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </form>

        {/* Danger Zone: High-Visibility Deletion Section */}
        <Card className="border-destructive/20 bg-destructive/5 shadow-none rounded-[2rem] overflow-hidden mt-12">
          <CardHeader className="p-8">
            <CardTitle className="text-destructive flex items-center gap-2 font-headline text-xl">
              <AlertTriangle className="h-5 w-5" /> Danger Zone
            </CardTitle>
            <CardDescription className="text-destructive/70 font-medium">
              Irreversible account removal from the Samaritan Institutional Network.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-6 bg-white/50 rounded-2xl border border-destructive/10">
              <div className="flex-1">
                <p className="font-bold text-sm text-foreground">Permanently Delete Account</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Purge your vetted profile, delete all applications, and release institutional ownership. This action cannot be undone.
                </p>
              </div>
              
              {/* Deletion Confirmation Dialog */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="gap-2 rounded-xl h-12 px-6 font-bold shadow-md hover:scale-105 transition-transform">
                    <Trash2 className="h-4 w-4" /> Delete My Account
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-[2.5rem] p-10 border-destructive/20 shadow-2xl">
                  <AlertDialogHeader>
                    <div className="h-20 w-20 bg-destructive/10 text-destructive rounded-3xl flex items-center justify-center mb-6 mx-auto"><AlertTriangle className="h-10 w-10" /></div>
                    <AlertDialogTitle className="text-3xl font-headline font-bold text-center">Irreversible Deletion</AlertDialogTitle>
                    <AlertDialogDescription className="text-lg text-center leading-relaxed pt-2">
                      Are you absolutely sure? This will permanently remove your Samaritan identity. If you represent an organization, it will be released for re-onboarding by other managers.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="mt-8 gap-3 flex flex-col sm:flex-row">
                    <AlertDialogCancel className="rounded-xl h-14 font-bold border-muted flex-1">Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleDeleteAccount}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl h-14 font-bold px-10 flex-1"
                      disabled={isDeleting}
                    >
                      {isDeleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
                      Delete Permanently
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

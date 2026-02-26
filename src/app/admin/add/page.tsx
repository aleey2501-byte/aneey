"use client"

import React, { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  ShieldCheck, 
  UserPlus, 
  Trash2, 
  ArrowLeft, 
  Loader2, 
  Mail,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function AddAdminPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const db = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  // Reference the authorized_admins collection
  const adminsRef = useMemoFirebase(() => db ? collection(db, 'authorized_admins') : null, [db]);
  const { data: authorizedAdmins, isLoading } = useCollection(adminsRef);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !email.trim()) return;

    setIsSubmitting(true);
    const sanitizedEmail = email.toLowerCase().trim();

    try {
      // Register the email in the authorization list
      await setDoc(doc(db, 'authorized_admins', sanitizedEmail), {
        email: sanitizedEmail,
        authorizedAt: serverTimestamp(),
        status: 'active'
      });

      setEmail('');
      toast({
        title: "Admin Pre-authorized",
        description: `${sanitizedEmail} can now log in with admin privileges.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Authorization Failed",
        description: error.message || "Could not register admin email.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveAdmin = async (docId: string) => {
    if (!db) return;
    
    // Prevent removing core admins
    if (docId === 'aleey2501@gmail.com' || docId === 'karaney734@gmail.com') {
      toast({
        variant: "destructive",
        title: "Action Restricted",
        description: "Core system administrators cannot be removed.",
      });
      return;
    }

    try {
      await deleteDoc(doc(db, 'authorized_admins', docId));
      toast({
        title: "Authorization Revoked",
        description: "Admin privileges have been removed for this email.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Removal Failed",
        description: error.message,
      });
    }
  };

  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl animate-in fade-in duration-500">
      <Button variant="ghost" onClick={() => router.back()} className="mb-8 gap-2 rounded-xl">
        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
      </Button>

      <div className="grid gap-8">
        <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="bg-primary/5 p-10 border-b">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <div>
                <CardTitle className="text-3xl font-headline font-bold">Admin Privileges</CardTitle>
                <CardDescription className="text-lg">Authorize email addresses to access the system oversight tools.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-10">
            <form onSubmit={handleAddAdmin} className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Enter user email to authorize..." 
                  type="email" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-12 h-14 rounded-2xl border-muted bg-muted/20 text-lg"
                />
              </div>
              <Button type="submit" disabled={isSubmitting} className="h-14 px-10 rounded-2xl font-bold bg-primary text-primary-foreground shadow-xl hover:scale-105 transition-all gap-2">
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <UserPlus className="h-5 w-5" />}
                Authorize Access
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-[2.5rem] overflow-hidden bg-white">
          <CardHeader className="p-10 border-b">
            <CardTitle className="text-2xl font-headline font-bold">Authorized Email Directory</CardTitle>
            <CardDescription>Emails listed here are granted administrative clearance upon login.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="pl-10 h-14 font-bold uppercase tracking-widest text-[10px]">Admin Email</TableHead>
                  <TableHead className="h-14 font-bold uppercase tracking-widest text-[10px]">Access Level</TableHead>
                  <TableHead className="text-right pr-10 h-14 font-bold uppercase tracking-widest text-[10px]">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-32 text-center">
                      <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                    </TableCell>
                  </TableRow>
                ) : authorizedAdmins && authorizedAdmins.length > 0 ? (
                  authorizedAdmins.map((admin: any) => (
                    <TableRow key={admin.id} className="h-20 hover:bg-muted/10 transition-colors">
                      <TableCell className="pl-10 font-bold text-lg">{admin.email}</TableCell>
                      <TableCell>
                        <Badge className="bg-green-500 text-white border-none text-[9px] uppercase tracking-widest font-bold">
                          Full Oversight
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-10">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleRemoveAdmin(admin.id)}
                          className="h-10 w-10 text-destructive hover:bg-destructive/10 rounded-xl"
                          disabled={admin.email === 'aleey2501@gmail.com' || admin.email === 'karaney734@gmail.com'}
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="h-48 text-center text-muted-foreground italic">
                      <AlertTriangle className="h-10 w-10 text-muted-foreground/30 mx-auto mb-4" />
                      No additional emails authorized yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
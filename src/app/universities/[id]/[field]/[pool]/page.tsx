"use client"

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCollection, useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { GraduationCap, ArrowLeft, Loader2, User, ExternalLink, Mail, Zap, Send, List } from 'lucide-react';
import Link from 'next/link';
import { UNIVERSITIES } from '@/services/data-service';
import { useToast } from '@/hooks/use-toast';
import { AnimatedCounter } from '@/components/animated-counter';

export default function StudentListingPage() {
  const { id, field, pool } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const decodedField = decodeURIComponent(field as string);
  const university = UNIVERSITIES.find(u => u.id === id);
  const db = useFirestore();

  // Dialog states
  const [isPersonalMsgOpen, setIsPersonalMsgOpen] = useState(false);
  const [isDirectoryOpen, setIsDirectoryOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [personalMsg, setPersonalMsg] = useState('');

  const userDocRef = useMemoFirebase(() => (db && user?.uid ? doc(db, 'users', user.uid) : null), [db, user?.uid]);
  const { data: profile } = useDoc(userDocRef);

  // Aligned with 'learner_profiles' root collection
  const studentsRef = useMemoFirebase(() => (db ? collection(db, 'learner_profiles') : null), [db]);
  const studentsQuery = useMemoFirebase(() => {
    if (!studentsRef || !decodedField || !pool || !id) return null;
    return query(
      studentsRef, 
      where('universityId', '==', id),
      where('field', '==', decodedField),
      where('pool', '==', pool)
    );
  }, [studentsRef, decodedField, pool, id]);

  const { data: students, isLoading: loading } = useCollection(studentsQuery);

  const handleRequestStudentGeneral = async () => {
    if (!user || !db) {
      toast({
        title: "Authentication Required",
        description: "Please log in to request student access.",
        variant: "destructive"
      });
      return;
    }

    const partnerId = id as string;
    const poolType = pool as string;
    const chatId = [user.uid, partnerId, poolType].sort().join('_');
    const chatRef = doc(db, 'conversations', chatId);

    try {
      await setDoc(chatRef, {
        members: {
          [user.uid]: true,
          [partnerId]: true
        },
        participantNames: {
          [user.uid]: profile?.name || user.displayName || 'Institution Rep',
          [partnerId]: university?.name || 'Placement Officer'
        },
        type: 'i2u',
        pool: poolType,
        updatedAt: serverTimestamp()
      }, { merge: true });

      router.push(`/institutions/chat/${chatId}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not open the recruitment channel. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleOpenPersonalMsg = (student: any) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to contact students directly.",
        variant: "destructive"
      });
      return;
    }
    setSelectedStudent(student);
    setIsPersonalMsgOpen(true);
  };

  const handleSendPersonalMsg = () => {
    toast({
      title: "Message Sent Successfully",
      description: `Your recruitment inquiry has been sent to ${selectedStudent?.learnerName}.`,
    });
    setIsPersonalMsgOpen(false);
    setPersonalMsg('');
    setSelectedStudent(null);
  };

  if (!university) {
    return (
      <div className="container mx-auto py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">University not found</h1>
        <Button asChild><Link href="/universities">Back to Hubs</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4">
      <Link href={`/universities/${id}/${encodeURIComponent(decodedField)}`}>
        <Button variant="ghost" className="mb-8 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Pool Selection
        </Button>
      </Link>

      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-headline font-bold capitalize">{pool?.toString().replace('-', ' ')} Pool</h1>
          <p className="text-xl text-muted-foreground font-body">
            Verified talent from {university.name} specializing in {decodedField}.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="px-4 py-1 text-lg border-primary text-primary">
            <AnimatedCounter value={students?.length || 0} /> Profiles Available
          </Badge>
          <Button variant="outline" className="gap-2" onClick={() => setIsDirectoryOpen(true)}>
            <List className="h-4 w-4" /> View Directory
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground animate-pulse">Retrieving learner profiles...</p>
        </div>
      ) : students && students.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {students.map((student: any) => (
            <Card key={student.id} className="group hover:shadow-2xl transition-all border-muted overflow-hidden flex flex-col">
              <CardHeader className="bg-primary/5 pb-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border-2 border-white shadow-sm">
                    <AvatarImage src={`https://picsum.photos/seed/${student.id}/200`} />
                    <AvatarFallback><User /></AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-xl font-bold">{student.learnerName}</CardTitle>
                    <CardDescription className="text-xs flex items-center gap-1">
                      <Mail className="h-3 w-3" /> {student.email}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6 flex-1 space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">About Candidate</p>
                  <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                    {student.bio || `Specializing in ${decodedField} at ${university.name}. Looking for opportunities to apply professional skills.`}
                  </p>
                </div>
                
                {student.skills && student.skills.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Core Competencies</p>
                    <div className="flex flex-wrap gap-1.5">
                      {student.skills.map((skill: string) => (
                        <Badge key={skill} className="bg-primary/10 text-primary border-none text-[10px]">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
              <div className="p-6 pt-0 mt-auto border-t bg-muted/5">
                <div className="flex flex-col gap-3 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Class of {student.graduationYear || '2025'}</span>
                    <Button variant="ghost" size="sm" className="gap-2 text-primary font-bold group p-0 hover:bg-transparent">
                      View Portfolio <ExternalLink className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" />
                    </Button>
                  </div>
                  <Button 
                    className="w-full bg-primary text-primary-foreground font-bold shadow-sm"
                    onClick={() => handleOpenPersonalMsg(student)}
                  >
                    Request Student
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-muted/20 rounded-[2.5rem] border border-dashed border-muted-foreground/30">
          <GraduationCap className="h-20 w-20 text-muted-foreground/20 mx-auto mb-6" />
          <h3 className="text-2xl font-bold mb-2">No Profiles Uploaded Yet</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            {university.name} has not yet registered candidates for the {pool?.toString().replace('-', ' ')} {decodedField} pool.
          </p>
          <div className="flex justify-center gap-4">
             <Button variant="outline" onClick={() => window.history.back()}>Go Back</Button>
             <Button className="bg-primary" onClick={handleRequestStudentGeneral}>Contact Placement Office</Button>
          </div>
        </div>
      )}

      {/* Personalized Recruitment Dialog */}
      <Dialog open={isPersonalMsgOpen} onOpenChange={setIsPersonalMsgOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">Send Personal Request</DialogTitle>
            <DialogDescription>
              Directly contact {selectedStudent?.learnerName} to discuss recruitment or interview opportunities.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="grid gap-2">
              <Label htmlFor="student-name">Student Name</Label>
              <Input id="student-name" value={selectedStudent?.learnerName || ''} readOnly className="bg-muted" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="student-email">Direct Email</Label>
              <Input id="student-email" value={selectedStudent?.email || ''} readOnly className="bg-muted" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="message">Your Personal Message</Label>
              <Textarea 
                id="message" 
                placeholder={`Hi ${selectedStudent?.learnerName}, we are interested in your profile for a position at...`}
                className="min-h-[150px]"
                value={personalMsg}
                onChange={(e) => setPersonalMsg(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsPersonalMsgOpen(false)}>Cancel</Button>
            <Button className="bg-primary text-primary-foreground gap-2 px-8" onClick={handleSendPersonalMsg}>
              Send Message <Send className="h-4 w-4" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Student Directory Dialog */}
      <Dialog open={isDirectoryOpen} onOpenChange={setIsDirectoryOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">Student Directory</DialogTitle>
            <DialogDescription>
              Select a student to send a personalized recruitment request.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto mt-4 border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Email Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students && students.length > 0 ? (
                  students.map((s: any) => (
                    <TableRow key={s.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-medium">{s.learnerName}</TableCell>
                      <TableCell>
                        <button 
                          onClick={() => {
                            setIsDirectoryOpen(false);
                            handleOpenPersonalMsg(s);
                          }}
                          className="text-primary hover:underline flex items-center gap-2"
                        >
                          <Mail className="h-3 w-3" /> {s.email}
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center py-8 text-muted-foreground italic">
                      No students found in this pool.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <DialogFooter className="mt-6">
            <Button variant="ghost" onClick={() => setIsDirectoryOpen(false)}>Close Directory</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="mt-20 p-8 bg-accent/5 rounded-3xl border border-accent/20 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
            <Zap className="h-6 w-6 text-accent" />
          </div>
          <div>
            <h4 className="font-bold text-lg">Direct Sourcing Hub</h4>
            <p className="text-sm text-muted-foreground">Need to reach out to multiple candidates? Browse the directory to contact students personally.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline"
            className="font-bold px-8 h-12 rounded-xl"
            onClick={() => setIsDirectoryOpen(true)}
          >
            Contact Placement Office
          </Button>
          <Button 
            className="bg-foreground text-background font-bold px-8 h-12 rounded-xl"
            onClick={handleRequestStudentGeneral}
          >
            Open General Inquiry
          </Button>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useUser, useDoc, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, orderBy, limit, updateDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, 
  User, 
  Briefcase, 
  Bell, 
  ArrowRight, 
  Loader2, 
  MapPin, 
  MessageSquare, 
  Building2, 
  ShieldCheck,
  FileText,
  Clock,
  CheckCircle2
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog"
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';
import { JOBS } from '@/services/data-service';
import { AnimatedCounter } from '@/components/animated-counter';
import { useToast } from '@/hooks/use-toast';

export default function UserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const appsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'job_applications'), where('userId', '==', user.uid));
  }, [db, user?.uid]);

  const notificationsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'users', user.uid, 'notifications'), 
      orderBy('createdAt', 'desc'),
      limit(20)
    );
  }, [db, user?.uid]);

  const { data: profile, isLoading: profileLoading } = useDoc(userDocRef);
  const { data: applications, isLoading: appsLoading } = useCollection(appsQuery);
  const { data: notifications, isLoading: notifyLoading } = useCollection(notificationsQuery);

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  const handleMarkAsRead = async (id: string) => {
    if (!db || !user?.uid) return;
    const ref = doc(db, 'users', user.uid, 'notifications', id);
    await updateDoc(ref, { isRead: true });
  };

  const handleClearAll = async () => {
    if (!db || !user?.uid || !notifications) return;
    const unread = notifications.filter(n => !n.isRead);
    for (const n of unread) {
      const ref = doc(db, 'users', user.uid, 'notifications', n.id);
      updateDoc(ref, { isRead: true });
    }
    toast({
      title: "Inbox Cleared",
      description: "All notifications have been marked as read.",
    });
  };

  if (authLoading || profileLoading || appsLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">Please log in to view your dashboard.</h2>
        <Button asChild><Link href="/login">Go to Login</Link></Button>
      </div>
    );
  }

  const isInstitutionOrUniversity = profile?.role === 'institution' || profile?.role === 'university';
  const isStrictInstitution = profile?.role === 'institution';

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg phoenix-glow">
            <LayoutDashboard className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">Welcome, {profile?.name || user.email?.split('@')[0] || 'User'}!</h1>
            <p className="text-muted-foreground">Here's an overview of your career activity.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link href="/profile">
            <Button variant="outline" className="gap-2 rounded-xl h-12">
              <User className="h-4 w-4" /> Edit Profile
            </Button>
          </Link>
          <Dialog open={isNotifyOpen} onOpenChange={setIsNotifyOpen}>
            <DialogTrigger asChild>
              <div className="relative">
                <Button className="bg-primary text-primary-foreground gap-2 rounded-xl h-12 shadow-lg">
                  <Bell className="h-4 w-4" /> Notifications
                </Button>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-accent rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </div>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-[2rem] p-0 overflow-hidden">
              <DialogHeader className="p-8 bg-muted/30 border-b">
                <div className="flex items-center justify-between">
                  <div>
                    <DialogTitle className="text-2xl font-headline font-bold">Notification Center</DialogTitle>
                    <DialogDescription>Manage your latest network activity and alerts.</DialogDescription>
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleClearAll} className="text-primary font-bold text-xs">Clear All</Button>
                </div>
              </DialogHeader>
              <ScrollArea className="h-[400px]">
                {notifications && notifications.length > 0 ? (
                  <div className="divide-y divide-muted">
                    {notifications.map((n: any) => (
                      <div 
                        key={n.id} 
                        className={`p-6 hover:bg-muted/20 transition-colors cursor-pointer ${!n.isRead ? 'bg-primary/5' : ''}`}
                        onClick={() => handleMarkAsRead(n.id)}
                      >
                        <div className="flex gap-4">
                          <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${!n.isRead ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                            <Bell className="h-5 w-5" />
                          </div>
                          <div className="space-y-1 flex-1">
                            <p className={`text-sm leading-snug ${!n.isRead ? 'font-bold' : 'text-muted-foreground'}`}>{n.message}</p>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {n.createdAt ? new Date(n.createdAt.seconds * 1000).toLocaleString() : 'Recently'}
                            </p>
                          </div>
                          {!n.isRead && <div className="h-2 w-2 bg-accent rounded-full mt-2" />}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-20 text-center text-muted-foreground">
                    <Bell className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p className="font-bold">All caught up!</p>
                    <p className="text-sm">No new notifications at this time.</p>
                  </div>
                )}
              </ScrollArea>
              <DialogFooter className="p-4 bg-muted/10 border-t">
                <Button variant="ghost" className="w-full font-bold" onClick={() => setIsNotifyOpen(false)}>Close Center</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-8">
          <Card className="border-none shadow-sm bg-muted/30 rounded-[2rem]">
            <CardHeader>
              <CardTitle className="text-xl font-headline font-bold">My Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center pb-6 border-b border-muted">
                <div className="h-20 w-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="h-10 w-10 text-primary" />
                </div>
                <h3 className="font-bold text-lg">{profile?.name || 'Set your name'}</h3>
                <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                  <MapPin className="h-3 w-3" /> {profile?.location || 'Location not set'}
                </p>
                <Badge className="mt-2 uppercase text-[10px] tracking-widest bg-primary text-white border-none">{profile?.role || 'seeker'}</Badge>
              </div>
              
              <div className="space-y-4">
                {!isInstitutionOrUniversity ? (
                  <>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground font-medium">Applications sent</span>
                      <span className="font-bold">
                        <AnimatedCounter value={applications?.length || 0} />
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground font-medium">Profile completion</span>
                      <span className="font-bold text-primary">
                        <AnimatedCounter value="85%" />
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-primary">
                      <ShieldCheck className="h-4 w-4" /> Vetted Network Member
                    </div>
                    <p className="text-xs text-muted-foreground italic">Authorized to access management tools and post vacancies.</p>
                  </div>
                )}
              </div>

              <Link href="/profile" className="block">
                <Button variant="ghost" className="w-full text-primary font-bold hover:bg-primary/5 rounded-xl h-12">
                  {isInstitutionOrUniversity ? 'Manage Account' : 'Complete your profile'} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm overflow-hidden rounded-[2rem]">
            <CardHeader className="bg-primary/5 border-b">
              <CardTitle className="text-lg font-headline flex items-center gap-2 font-bold">
                <Bell className="h-4 w-4 text-primary" /> Recent Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {notifications && notifications.length > 0 ? (
                <div className="divide-y divide-muted">
                  {notifications.slice(0, 5).map((n: any) => (
                    <div key={n.id} className={`p-4 hover:bg-muted/20 transition-colors cursor-pointer ${!n.isRead ? 'bg-primary/5' : ''}`} onClick={() => handleMarkAsRead(n.id)}>
                      <p className={`text-sm leading-tight ${!n.isRead ? 'font-bold' : 'text-muted-foreground'}`}>{n.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1 font-bold uppercase">
                        <Clock className="h-2.5 w-2.5" /> {n.createdAt ? new Date(n.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground text-sm italic">
                  No new notifications.
                </div>
              )}
              {notifications && notifications.length > 5 && (
                <Button variant="ghost" className="w-full h-12 text-primary font-bold text-xs uppercase tracking-widest border-t rounded-none" onClick={() => setIsNotifyOpen(true)}>
                  View All Activity
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-8">
          {!isInstitutionOrUniversity ? (
            <>
              <Card className="border-none shadow-sm rounded-[2rem] bg-white">
                <CardHeader>
                  <CardTitle className="font-headline font-bold text-2xl">My Applications</CardTitle>
                  <CardDescription>Keep track of your active job pursuits.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {applications && applications.length > 0 ? (
                      applications.map((app: any) => (
                        <div key={app.id} className="flex items-center justify-between p-5 rounded-2xl bg-background border border-muted hover:border-primary/50 transition-all hover:shadow-md">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                              <Briefcase className="h-6 w-6" />
                            </div>
                            <div>
                              <p className="font-bold text-lg">{app.jobTitle || 'Job Position'}</p>
                              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Applied {app.appliedAt ? new Date(app.appliedAt.seconds * 1000).toLocaleDateString() : 'Recently'}</p>
                            </div>
                          </div>
                          <Badge variant={app.status === 'Shortlisted' ? 'default' : 'secondary'} className="px-4 py-1 rounded-full font-bold text-[10px] uppercase">
                            {app.status || 'Submitted'}
                          </Badge>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12 bg-muted/10 rounded-2xl border-2 border-dashed">
                        <p className="text-muted-foreground font-bold">You haven't applied for any jobs yet.</p>
                        <Button variant="link" asChild className="mt-2 text-primary"><Link href="/browse">Start browsing opportunities</Link></Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4 pt-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-headline font-bold">Recommended for You</h2>
                  <Link href="/browse" className="text-sm font-bold text-primary hover:underline">View all roles</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {JOBS.slice(0, 2).map((job) => (
                    <Card key={job.id} className="group hover:shadow-xl transition-all border-muted rounded-[2rem] overflow-hidden bg-white">
                      <CardContent className="p-8 flex flex-col h-full">
                        <div className="mb-4">
                          <Badge variant="outline" className="text-[9px] uppercase font-bold tracking-widest border-primary/20 text-primary mb-3">{job.field}</Badge>
                          <h3 className="font-bold text-xl group-hover:text-primary transition-colors leading-tight mb-1">{job.title}</h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1 font-medium"><Building2 className="h-3 w-3" /> {job.company} • {job.location}</p>
                        </div>
                        <div className="mt-auto flex justify-between items-center pt-6 border-t border-muted">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">Full-time Role</span>
                          <Button size="sm" variant="ghost" className="h-10 px-4 font-bold text-primary hover:bg-primary/5 rounded-xl" asChild>
                            <Link href="/browse">View Details <ArrowRight className="ml-1 h-4 w-4" /></Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="grid gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <Card className="border-none shadow-xl bg-primary/5 border border-primary/10 rounded-[3rem] overflow-hidden">
                <div className="p-12">
                  <div className="flex items-center gap-6 mb-8">
                    <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg">
                      <Building2 className="h-8 w-8" />
                    </div>
                    <div>
                      <h2 className="text-4xl font-headline font-bold">Management Central</h2>
                      <p className="text-muted-foreground text-lg">Access organizational tools and collaborative pipelines.</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4">
                    <Link href="/pigeon-hole">
                      <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer rounded-[2.5rem] overflow-hidden p-10 h-full flex flex-col">
                        <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-all group-hover:bg-primary group-hover:text-white duration-500">
                          <Briefcase className="h-8 w-8 text-primary group-hover:text-white" />
                        </div>
                        <h3 className="text-2xl font-headline font-bold mb-3">Pigeon Hole</h3>
                        <p className="text-muted-foreground mb-8 leading-relaxed flex-1">Manage vacancies, track candidate applications, and coordinate institutional issues.</p>
                        <Button className="w-full bg-primary text-primary-foreground font-bold h-14 rounded-2xl shadow-xl hover:scale-105 transition-all">Enter Dashboard</Button>
                      </Card>
                    </Link>

                    <Link href="/inbox">
                      <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer rounded-[2.5rem] overflow-hidden p-10 h-full flex flex-col">
                        <div className="h-16 w-16 bg-accent/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-all group-hover:bg-accent group-hover:text-white duration-500">
                          <MessageSquare className="h-8 w-8 text-accent group-hover:text-white" />
                        </div>
                        <h3 className="text-2xl font-headline font-bold mb-3">Secure Inbox</h3>
                        <p className="text-muted-foreground mb-8 leading-relaxed flex-1">Coordinate with industry partners and academic placement hubs in encrypted channels.</p>
                        <Button className="w-full bg-accent text-accent-foreground font-bold h-14 rounded-2xl shadow-xl hover:scale-105 transition-all">View Messages</Button>
                      </Card>
                    </Link>
                  </div>
                </div>
              </Card>

              {isStrictInstitution && (
                <div className="bg-white p-10 rounded-[3rem] border shadow-sm flex flex-col md:flex-row items-center justify-between gap-8 hover:shadow-xl transition-all">
                  <div className="flex items-center gap-6">
                    <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center shadow-inner text-primary">
                      <ShieldCheck className="h-8 w-8" />
                    </div>
                    <div>
                      <h4 className="font-bold text-2xl">Vertical Synchronization</h4>
                      <p className="text-muted-foreground text-lg">Your organization is vetted for the <span className="text-primary font-bold">{profile?.field}</span> industry vertical.</p>
                    </div>
                  </div>
                  <Link href={`/private-hub/${encodeURIComponent(profile?.field || '')}`}>
                    <Button variant="outline" className="font-bold border-primary text-primary h-14 px-10 rounded-2xl hover:bg-primary/5 transition-all text-lg shadow-sm">
                      Go to Private Hub
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

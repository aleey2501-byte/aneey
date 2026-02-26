
'use client';

import React from 'react';
import { useUser, useDoc, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, orderBy, limit } from 'firebase/firestore';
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
  Clock
} from 'lucide-react';
import Link from 'next/link';
import { JOBS } from '@/services/data-service';
import { AnimatedCounter } from '@/components/animated-counter';

export default function UserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();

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
    // Query notifications nested under user
    return query(
      collection(db, 'users', user.uid, 'notifications'), 
      orderBy('createdAt', 'desc'),
      limit(5)
    );
  }, [db, user?.uid]);

  const { data: profile, isLoading: profileLoading } = useDoc(userDocRef);
  const { data: applications, isLoading: appsLoading } = useCollection(appsQuery);
  const { data: notifications, isLoading: notifyLoading } = useCollection(notificationsQuery);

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
            <Button variant="outline" className="gap-2">
              <User className="h-4 w-4" /> Edit Profile
            </Button>
          </Link>
          <div className="relative">
            <Button className="bg-primary text-primary-foreground gap-2">
              <Bell className="h-4 w-4" /> Notifications
            </Button>
            {notifications && notifications.some(n => !n.isRead) && (
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-accent rounded-full border-2 border-white" />
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-8">
          <Card className="border-none shadow-sm bg-muted/30">
            <CardHeader>
              <CardTitle className="text-xl font-headline">My Status</CardTitle>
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
                <Badge className="mt-2 uppercase text-[10px] tracking-widest">{profile?.role || 'seeker'}</Badge>
              </div>
              
              <div className="space-y-4">
                {!isInstitutionOrUniversity ? (
                  <>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Applications sent</span>
                      <span className="font-bold">
                        <AnimatedCounter value={applications?.length || 0} />
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Profile completion</span>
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
                <Button variant="ghost" className="w-full text-primary font-bold">
                  {isInstitutionOrUniversity ? 'Manage Account' : 'Complete your profile'} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Real-time Alerts */}
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-primary/5 border-b">
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" /> Recent Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {notifications && notifications.length > 0 ? (
                <div className="divide-y divide-muted">
                  {notifications.map((n: any) => (
                    <div key={n.id} className={`p-4 hover:bg-muted/20 transition-colors ${!n.isRead ? 'bg-primary/5' : ''}`}>
                      <p className="text-sm font-bold leading-tight">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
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
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-8">
          {!isInstitutionOrUniversity ? (
            <>
              <Card className="border-none shadow-sm">
                <CardHeader>
                  <CardTitle className="font-headline">My Applications</CardTitle>
                  <CardDescription>Keep track of your active job pursuits.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {applications && applications.length > 0 ? (
                      applications.map((app: any) => (
                        <div key={app.id} className="flex items-center justify-between p-4 rounded-lg bg-background border border-muted hover:border-primary/50 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 bg-muted rounded flex items-center justify-center">
                              <Briefcase className="h-5 w-5 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="font-bold">{app.jobTitle || 'Job Position'}</p>
                              <p className="text-xs text-muted-foreground">Applied {app.appliedAt ? new Date(app.appliedAt.seconds * 1000).toLocaleDateString() : 'Recently'}</p>
                            </div>
                          </div>
                          <Badge variant={app.status === 'Shortlisted' ? 'default' : 'secondary'}>{app.status || 'Submitted'}</Badge>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <p className="text-muted-foreground text-sm">You haven't applied for any jobs yet.</p>
                        <Button variant="link" asChild><Link href="/browse">Start browsing</Link></Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-headline font-bold">Recommended for You</h2>
                  <Link href="/browse" className="text-sm font-bold text-primary hover:underline">View all</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {JOBS.slice(0, 2).map((job) => (
                    <Card key={job.id} className="group hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <h3 className="font-bold mb-1 group-hover:text-primary transition-colors">{job.title}</h3>
                        <p className="text-xs text-muted-foreground mb-4">{job.company} • {job.location}</p>
                        <div className="flex justify-between items-center">
                          <Badge variant="outline" className="text-[10px]">{job.field}</Badge>
                          <Button size="sm" variant="ghost" className="h-8 p-0 px-2 font-bold" asChild>
                            <Link href="/browse">View Details <ArrowRight className="ml-1 h-3 w-3" /></Link>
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
              <Card className="border-none shadow-xl bg-primary/5 border border-primary/10 rounded-[2.5rem] overflow-hidden">
                <div className="p-10">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="h-12 w-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
                      <Building2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-headline font-bold">Management Central</h2>
                      <p className="text-muted-foreground">Access your organizational tools and collaboration hubs.</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                    <Link href="/pigeon-hole">
                      <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer rounded-3xl overflow-hidden p-8">
                        <div className="h-14 w-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-all group-hover:bg-primary group-hover:text-white duration-500">
                          <Briefcase className="h-8 w-8 text-primary group-hover:text-white" />
                        </div>
                        <h3 className="text-2xl font-headline font-bold mb-2">Pigeon Hole</h3>
                        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">Manage vacancies, track applications, and coordinate organizational issues.</p>
                        <Button className="w-full bg-primary text-primary-foreground font-bold h-12 rounded-xl shadow-lg">Enter Dashboard</Button>
                      </Card>
                    </Link>

                    <Link href="/inbox">
                      <Card className="hover:shadow-2xl transition-all border-none bg-white group cursor-pointer rounded-3xl overflow-hidden p-8">
                        <div className="h-14 w-14 bg-accent/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-all group-hover:bg-accent group-hover:text-white duration-500">
                          <MessageSquare className="h-8 w-8 text-accent group-hover:text-white" />
                        </div>
                        <h3 className="text-2xl font-headline font-bold mb-2">Secure Inbox</h3>
                        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">Coordinate with industry partners and academic placement offices.</p>
                        <Button className="w-full bg-accent text-accent-foreground font-bold h-12 rounded-xl shadow-lg">View Messages</Button>
                      </Card>
                    </Link>
                  </div>
                </div>
              </Card>

              {/* Vertical Synchronization Section - Only for Strict Institutions */}
              {isStrictInstitution && (
                <div className="bg-muted/30 p-8 rounded-[2rem] border border-muted flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-white rounded-full flex items-center justify-center shadow-sm text-primary">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">Vertical Synchronization</h4>
                      <p className="text-sm text-muted-foreground">Your organization is authorized for the <span className="text-primary font-bold">{profile?.field}</span> vertical.</p>
                    </div>
                  </div>
                  <Link href={`/private-hub/${encodeURIComponent(profile?.field || '')}`}>
                    <Button variant="outline" className="font-bold border-primary text-primary h-12 px-8 rounded-xl hover:bg-primary/5 transition-all">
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

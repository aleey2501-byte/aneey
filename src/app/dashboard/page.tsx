
"use client"

import React from 'react';
import { useUser, useDoc, useFirestore, useCollection } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LayoutDashboard, User, Briefcase, Bell, ArrowRight, Loader2, MapPin } from 'lucide-react';
import Link from 'next/link';
import { JOBS } from '@/services/data-service';

export default function UserDashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();

  const userDocRef = React.useMemo(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const appsQuery = React.useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'applications'), where('userId', '==', user.uid));
  }, [db, user?.uid]);

  const { data: profile, loading: profileLoading } = useDoc(userDocRef);
  const { data: applications, loading: appsLoading } = useCollection(appsQuery);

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

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg phoenix-glow">
            <LayoutDashboard className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">Welcome, {profile?.name || user.email?.split('@')[0]}!</h1>
            <p className="text-muted-foreground">Here's an overview of your career activity.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link href="/profile">
            <Button variant="outline" className="gap-2">
              <User className="h-4 w-4" /> Edit Profile
            </Button>
          </Link>
          <Button className="bg-primary text-primary-foreground gap-2">
            <Bell className="h-4 w-4" /> Notifications
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Summary */}
        <Card className="md:col-span-1 border-none shadow-sm bg-muted/30">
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
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Applications sent</span>
                <span className="font-bold">{applications?.length || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Profile completion</span>
                <span className="font-bold text-primary">85%</span>
              </div>
            </div>

            <Link href="/profile" className="block">
              <Button variant="ghost" className="w-full text-primary font-bold">Complete your profile <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </Link>
          </CardContent>
        </Card>

        {/* Main Activity Area */}
        <div className="md:col-span-2 space-y-8">
          {/* Recent Applications */}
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
                          <p className="font-bold">{app.jobTitle}</p>
                          <p className="text-xs text-muted-foreground">{app.company} • Applied {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'Recently'}</p>
                        </div>
                      </div>
                      <Badge variant={app.status === 'Shortlisted' ? 'default' : 'secondary'}>{app.status}</Badge>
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

          {/* Recommended Jobs */}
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
                        <Link href="/browse">Apply <ArrowRight className="ml-1 h-3 w-3" /></Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

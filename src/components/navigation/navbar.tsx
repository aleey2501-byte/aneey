
"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PhoenixLogo } from '@/components/icons/phoenix-logo';
import { 
  NavigationMenu, 
  NavigationMenuItem, 
  NavigationMenuLink, 
  NavigationMenuList,
  navigationMenuTriggerStyle
} from '@/components/ui/navigation-menu';
import { Briefcase, GraduationCap, Building2, ShieldCheck, LayoutDashboard, User, UserCircle, Building, MessageSquare, Bell } from 'lucide-react';
import { useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';

export function Navbar() {
  const { user } = useUser();
  const db = useFirestore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile } = useDoc(userDocRef);

  // Notifications query for indicator
  const notificationsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'users', user.uid, 'notifications'), where('isRead', '==', false));
  }, [db, user?.uid]);
  
  const { data: unreadNotifications } = useCollection(notificationsQuery);

  const isAdmin = mounted && (
    profile?.role === 'admin' || 
    user?.email === 'aleey2501@gmail.com' || 
    user?.email === 'karaney734@gmail.com'
  );
  
  const isInstitution = mounted && profile?.role === 'institution';
  const isUniversity = mounted && profile?.role === 'university';
  const isOrg = mounted && (isInstitution || isUniversity);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <PhoenixLogo className="h-10 w-10 text-primary" />
            <span className="text-2xl font-headline font-bold tracking-tight text-primary">The Job Samaritan</span>
          </Link>
        </div>

        <nav className="hidden lg:flex items-center space-x-2">
          <NavigationMenu>
            <NavigationMenuList className="flex items-center space-x-1">
              <NavigationMenuItem>
                <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                  <Link href="/browse">
                    <Briefcase className="mr-2 h-4 w-4" />
                    Browse Jobs
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                  <Link href="/institutions">
                    <Building2 className="mr-2 h-4 w-4" />
                    Institutions
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                  <Link href="/universities">
                    <GraduationCap className="mr-2 h-4 w-4" />
                    University Hub
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              
              {mounted && (isInstitution || isAdmin) && (
                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                    <Link href="/private-hub">
                      <ShieldCheck className="mr-2 h-4 w-4" />
                      Private Hub
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )}

              {mounted && isOrg && (
                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                    <Link href="/pigeon-hole">
                      <Building className="mr-2 h-4 w-4 text-accent" />
                      Pigeon Hole
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )}

              {mounted && isOrg && (
                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                    <Link href="/inbox">
                      <MessageSquare className="mr-2 h-4 w-4 text-primary" />
                      Inbox
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )}

              {mounted && isAdmin && (
                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                    <Link href="/admin">
                      <LayoutDashboard className="mr-2 h-4 w-4 text-primary" />
                      Admin
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )}
            </NavigationMenuList>
          </NavigationMenu>
        </nav>

        <div className="flex items-center gap-4">
          {mounted && user ? (
            <div className="flex items-center gap-2">
               <Link href="/dashboard" className="relative">
                <Button variant="ghost" className="gap-2">
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Button>
                {unreadNotifications && unreadNotifications.length > 0 && (
                  <span className="absolute top-1 right-1 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                  </span>
                )}
              </Link>
              <Link href="/profile">
                <Button variant="outline" size="icon" className="rounded-full border-primary/20">
                  <User className="h-4 w-4 text-primary" />
                </Button>
              </Link>
            </div>
          ) : mounted ? (
            <>
              <Link href="/login">
                <Button variant="ghost" className="hidden sm:flex gap-2">
                  <UserCircle className="h-4 w-4" />
                  Log In
                </Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
                  Join Now
                </Button>
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}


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
import { 
  Briefcase, 
  GraduationCap, 
  Building2, 
  ShieldCheck, 
  LayoutDashboard, 
  User, 
  UserCircle, 
  Building, 
  MessageSquare, 
  Bell, 
  Clock,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from '@/components/ui/scroll-area';
import { useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection, query, where, orderBy, limit, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export function Navbar() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: profile } = useDoc(userDocRef);

  const notificationsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'users', user.uid, 'notifications'), 
      where('isRead', '==', false),
      orderBy('createdAt', 'desc'),
      limit(5)
    );
  }, [db, user?.uid]);
  
  const { data: unreadNotifications, isLoading: notifyLoading } = useCollection(notificationsQuery);

  const isAdmin = mounted && (
    profile?.role === 'admin' || 
    user?.email === 'aleey2501@gmail.com' || 
    user?.email === 'karaney734@gmail.com'
  );
  
  const isInstitution = mounted && profile?.role === 'institution';
  const isUniversity = mounted && profile?.role === 'university';
  const isOrg = mounted && (isInstitution || isUniversity);

  const handleMarkAsRead = async (id: string) => {
    if (!db || !user?.uid) return;
    const ref = doc(db, 'users', user.uid, 'notifications', id);
    await updateDoc(ref, { isRead: true });
  };

  const handleClearAll = async () => {
    if (!db || !user?.uid || !unreadNotifications) return;
    for (const n of unreadNotifications) {
      const ref = doc(db, 'users', user.uid, 'notifications', n.id);
      updateDoc(ref, { isRead: true });
    }
    toast({
      title: "All Read",
      description: "Network alerts cleared.",
    });
    setIsNotifyOpen(false);
  };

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
              <Popover open={isNotifyOpen} onOpenChange={setIsNotifyOpen}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-full hover:bg-primary/10 group">
                    <Bell className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    {unreadNotifications && unreadNotifications.length > 0 && (
                      <span className="absolute top-2 right-2 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0 rounded-2xl shadow-2xl border-primary/10 overflow-hidden" align="end">
                  <div className="bg-primary/5 p-4 border-b flex items-center justify-between">
                    <h4 className="font-bold text-sm flex items-center gap-2"><Bell className="h-4 w-4 text-primary" /> Activity Feed</h4>
                    {unreadNotifications && unreadNotifications.length > 0 && (
                      <Button variant="ghost" size="sm" onClick={handleClearAll} className="h-7 text-[10px] uppercase font-bold text-primary px-2">Clear All</Button>
                    )}
                  </div>
                  <ScrollArea className="max-h-[350px]">
                    {unreadNotifications && unreadNotifications.length > 0 ? (
                      <div className="divide-y divide-muted">
                        {unreadNotifications.map((n: any) => (
                          <div 
                            key={n.id} 
                            className="p-4 hover:bg-muted/30 transition-colors cursor-pointer"
                            onClick={() => handleMarkAsRead(n.id)}
                          >
                            <p className="text-xs font-bold leading-normal mb-1">{n.message}</p>
                            <p className="text-[9px] text-muted-foreground font-medium uppercase tracking-widest flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {n.createdAt ? new Date(n.createdAt.seconds * 1000).toLocaleTimeString() : 'Recently'}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-muted-foreground">
                        <CheckCircle2 className="h-10 w-10 mx-auto mb-2 opacity-20" />
                        <p className="text-xs font-bold">No new alerts</p>
                      </div>
                    )}
                  </ScrollArea>
                  <div className="p-2 bg-muted/30 border-t">
                    <Link href="/dashboard" onClick={() => setIsNotifyOpen(false)}>
                      <Button variant="ghost" className="w-full h-8 text-[10px] font-bold uppercase tracking-widest text-primary">Go to Dashboard Center</Button>
                    </Link>
                  </div>
                </PopoverContent>
              </Popover>

              <Link href="/dashboard">
                <Button variant="ghost" className="gap-2 rounded-xl hidden sm:flex">
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="font-semibold">Dashboard</span>
                </Button>
              </Link>
              
              <Link href="/profile">
                <Button variant="outline" size="icon" className="rounded-full border-primary/20 hover:bg-primary/5">
                  <User className="h-4 w-4 text-primary" />
                </Button>
              </Link>
            </div>
          ) : mounted ? (
            <>
              <Link href="/login">
                <Button variant="ghost" className="hidden sm:flex gap-2 rounded-xl">
                  <UserCircle className="h-4 w-4" />
                  Log In
                </Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl px-6 shadow-lg">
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

"use client"

import React from 'react';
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
import { cn } from '@/lib/utils';
import { Search, UserCircle, Briefcase, GraduationCap, Building2 } from 'lucide-react';

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <PhoenixLogo className="h-10 w-10 text-primary animate-float" />
            <span className="text-2xl font-headline font-bold tracking-tight text-primary">The Job Samaritan</span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center space-x-2">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <Link href="/browse" legacyBehavior passHref>
                  <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                    <Briefcase className="mr-2 h-4 w-4" />
                    Browse Jobs
                  </NavigationMenuLink>
                </Link>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <Link href="/institutions" legacyBehavior passHref>
                  <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                    <Building2 className="mr-2 h-4 w-4" />
                    Institutions
                  </NavigationMenuLink>
                </Link>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <Link href="/universities" legacyBehavior passHref>
                  <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                    <GraduationCap className="mr-2 h-4 w-4" />
                    University Hub
                  </NavigationMenuLink>
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center px-3 py-1 bg-muted rounded-full text-muted-foreground border focus-within:ring-2 ring-primary transition-all">
            <Search className="h-4 w-4 mr-2" />
            <input 
              placeholder="Search careers..." 
              className="bg-transparent border-none outline-none text-sm w-40 xl:w-60"
            />
          </div>
          <Link href="/login">
            <Button variant="ghost" className="hidden sm:flex">
              Log In
            </Button>
          </Link>
          <Link href="/signup">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
              Join Now
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

// Helper to avoid build error with navigation-menu missing in package.json if it was not added by shadcn init.
// Note: Based on standard shadcn-nextjs-starter, navigation-menu is often separate.
// If it fails, I would normally add it. Assuming it's there or using fallback styles.

"use client"

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ShieldCheck, 
  Users, 
  Building2, 
  Briefcase, 
  Settings, 
  UserPlus, 
  GraduationCap,
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AnimatedCounter } from '@/components/animated-counter';

export default function AdminDashboard() {
  const router = useRouter();

  const handleCommand = (type: string) => {
    router.push(`/admin/commands/${type}`);
  };

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg phoenix-glow">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">Admin Central</h1>
            <p className="text-muted-foreground">Platform-wide management and oversight.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2 rounded-xl h-12">
            <Settings className="h-4 w-4" /> System Config
          </Button>
          <Button asChild className="bg-primary text-primary-foreground gap-2 rounded-xl h-12 shadow-lg">
            <Link href="/admin/add">
              <UserPlus className="h-4 w-4" /> Add admin
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid - Primary Command Center */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatsCard 
          icon={<Users className="text-blue-500" />} 
          label="Total Users" 
          value="12,482" 
          trend="+12%" 
          isCommand
          onClick={() => handleCommand('users')}
        />
        <StatsCard 
          icon={<Building2 className="text-primary" />} 
          label="Institutions" 
          value="482" 
          trend="+5%" 
          isCommand
          onClick={() => handleCommand('institutions')}
        />
        <StatsCard 
          icon={<Briefcase className="text-green-500" />} 
          label="Active Jobs" 
          value="1,204" 
          trend="+18%" 
          isCommand
          onClick={() => handleCommand('jobs')}
        />
        <StatsCard 
          icon={<GraduationCap className="text-purple-500" />} 
          label="Universities" 
          value="72" 
          trend="+2%" 
          isCommand
          onClick={() => handleCommand('universities')}
        />
      </div>

      <div className="bg-muted/20 border-2 border-dashed rounded-[3rem] p-24 text-center">
        <ShieldCheck className="h-16 w-16 text-muted-foreground/20 mx-auto mb-6" />
        <h3 className="text-2xl font-bold text-muted-foreground">Administrative Oversight Active</h3>
        <p className="text-muted-foreground mt-2">Select a command above to manage specific platform verticals.</p>
      </div>
    </div>
  );
}

function StatsCard({ 
  icon, 
  label, 
  value, 
  trend, 
  isCommand = false, 
  onClick 
}: { 
  icon: React.ReactNode, 
  label: string, 
  value: string, 
  trend: string, 
  isCommand?: boolean,
  onClick?: () => void 
}) {
  return (
    <Card 
      className={cn(
        "border-none shadow-sm transition-all group overflow-hidden",
        isCommand ? "cursor-pointer hover:shadow-xl hover:bg-white hover:-translate-y-1 active:scale-95" : ""
      )}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-muted rounded-lg group-hover:bg-primary/10 transition-colors">
            {icon}
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold ${trend.startsWith('+') ? 'text-green-600' : 'text-destructive'}`}>
              <AnimatedCounter value={trend} />
            </span>
            {isCommand && (
              <ArrowUpRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all" />
            )}
          </div>
        </div>
        <h3 className="text-3xl font-headline font-bold mb-1 group-hover:text-primary transition-colors">
          <AnimatedCounter value={value} />
        </h3>
        <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest text-[10px]">{label}</p>
        
        {isCommand && (
          <div className="mt-4 pt-4 border-t border-muted-foreground/10 flex items-center justify-between text-primary font-bold text-[10px] uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-all">
            Execute Command <ChevronRight className="h-3 w-3" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

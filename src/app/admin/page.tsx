
"use client"

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  ShieldCheck, 
  Users, 
  Building2, 
  Briefcase, 
  Settings, 
  BarChart3, 
  AlertTriangle,
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';
import { JOBS, INSTITUTIONS } from '@/services/data-service';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function AdminDashboard() {
  const { toast } = useToast();

  const handleCommand = (label: string) => {
    toast({
      title: `${label} Console`,
      description: `Synchronizing full administrative access for ${label}...`,
    });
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
          <Button className="bg-primary text-primary-foreground gap-2 rounded-xl h-12 shadow-lg">
            <BarChart3 className="h-4 w-4" /> Export Report
          </Button>
        </div>
      </div>

      {/* Stats Grid - Now interactive */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatsCard 
          icon={<Users className="text-blue-500" />} 
          label="Total Users" 
          value="12,482" 
          trend="+12%" 
        />
        <StatsCard 
          icon={<Building2 className="text-primary" />} 
          label="Institutions" 
          value="482" 
          trend="+5%" 
          isCommand
          onClick={() => handleCommand('Institutions')}
        />
        <StatsCard 
          icon={<Briefcase className="text-green-500" />} 
          label="Active Jobs" 
          value="1,204" 
          trend="+18%" 
          isCommand
          onClick={() => handleCommand('Active Jobs')}
        />
        <StatsCard 
          icon={<AlertTriangle className="text-destructive" />} 
          label="Pending Reports" 
          value="14" 
          trend="-2%" 
          isCommand
          onClick={() => handleCommand('Pending Reports')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Job Approvals */}
        <Card className="lg:col-span-2 border-none shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="font-headline text-2xl">Recent Job Listings</CardTitle>
            <CardDescription>Manage and moderate incoming job postings from institutions.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Job Title</TableHead>
                  <TableHead>Institution</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {JOBS.slice(0, 5).map((job) => (
                  <TableRow key={job.id} className="hover:bg-muted/20 transition-colors">
                    <TableCell className="pl-6 font-bold">{job.title}</TableCell>
                    <TableCell>{job.company}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Active</Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button variant="ghost" size="sm" className="font-bold text-primary">Review</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Institution Verification */}
        <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="font-headline text-2xl">Vetting Queue</CardTitle>
            <CardDescription>Institutions awaiting verification.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-6">
            {INSTITUTIONS.slice(0, 3).map((inst) => (
              <div key={inst.id} className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-muted hover:border-primary/20 transition-all group">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-background flex items-center justify-center shadow-sm">
                    <Building2 className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-tight">{inst.name}</p>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5">{inst.sector}</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="h-8 rounded-lg font-bold">Approve</Button>
              </div>
            ))}
            <Button variant="link" className="w-full text-primary font-bold gap-2 pt-2">
              View Full Queue <ChevronRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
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
        "border-none shadow-sm transition-all group",
        isCommand ? "cursor-pointer hover:shadow-xl hover:bg-muted/50 hover:-translate-y-1 active:scale-95" : ""
      )}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-muted rounded-lg group-hover:bg-white transition-colors">
            {icon}
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold ${trend.startsWith('+') ? 'text-green-600' : 'text-destructive'}`}>
              {trend}
            </span>
            {isCommand && (
              <ArrowUpRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all" />
            )}
          </div>
        </div>
        <h3 className="text-3xl font-headline font-bold mb-1 group-hover:text-primary transition-colors">{value}</h3>
        <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest text-[10px]">{label}</p>
        
        {isCommand && (
          <div className="mt-4 pt-4 border-t border-muted-foreground/10 flex items-center justify-between text-primary font-bold text-[10px] uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-all">
            Access Command <ChevronRight className="h-3 w-3" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

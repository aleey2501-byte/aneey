
"use client"

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, Users, Building2, Briefcase, Settings, BarChart3, AlertTriangle } from 'lucide-react';
import { JOBS, INSTITUTIONS } from '@/services/data-service';

export default function AdminDashboard() {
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
          <Button variant="outline" className="gap-2">
            <Settings className="h-4 w-4" /> System Config
          </Button>
          <Button className="bg-primary text-primary-foreground gap-2">
            <BarChart3 className="h-4 w-4" /> Export Report
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatsCard icon={<Users className="text-blue-500" />} label="Total Users" value="12,482" trend="+12%" />
        <StatsCard icon={<Building2 className="text-primary" />} label="Institutions" value="482" trend="+5%" />
        <StatsCard icon={<Briefcase className="text-green-500" />} label="Active Jobs" value="1,204" trend="+18%" />
        <StatsCard icon={<AlertTriangle className="text-destructive" />} label="Pending Reports" value="14" trend="-2%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Job Approvals */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-headline">Recent Job Listings</CardTitle>
            <CardDescription>Manage and moderate incoming job postings from institutions.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Job Title</TableHead>
                  <TableHead>Institution</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {JOBS.slice(0, 5).map((job) => (
                  <TableRow key={job.id}>
                    <TableCell className="font-bold">{job.title}</TableCell>
                    <TableCell>{job.company}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Active</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">Review</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Institution Verification */}
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Vetting Queue</CardTitle>
            <CardDescription>Institutions awaiting verification.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {INSTITUTIONS.slice(0, 3).map((inst) => (
              <div key={inst.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded bg-background flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{inst.name}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{inst.sector}</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="h-8">Approve</Button>
              </div>
            ))}
            <Button variant="link" className="w-full text-primary font-bold">View Full Queue</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatsCard({ icon, label, value, trend }: { icon: React.ReactNode, label: string, value: string, trend: string }) {
  return (
    <Card className="border-none shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-muted rounded-lg">
            {icon}
          </div>
          <span className={`text-xs font-bold ${trend.startsWith('+') ? 'text-green-600' : 'text-destructive'}`}>
            {trend}
          </span>
        </div>
        <h3 className="text-3xl font-headline font-bold mb-1">{value}</h3>
        <p className="text-sm text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}

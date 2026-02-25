"use client"

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Briefcase, 
  MessageSquare, 
  Settings, 
  Users, 
  AlertCircle, 
  Handshake, 
  Plus, 
  Mail,
  Send,
  Building
} from 'lucide-react';

export default function PigeonHolePage() {
  return (
    <div className="container mx-auto py-12 px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg">
            <Building className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">Pigeon Hole Dashboard</h1>
            <p className="text-muted-foreground">Managing: Equity Bank Kenya Ltd.</p>
          </div>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </Button>
          <Button className="bg-primary text-primary-foreground gap-2">
            <Plus className="h-4 w-4" />
            Post New Vacancy
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Info */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none bg-muted/30">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Institutional Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Active Listings</span>
                <Badge variant="secondary">12</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Applicants</span>
                <Badge variant="secondary">148</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Partner Institutions</span>
                <Badge variant="secondary">4</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-accent/5">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Recent Partnership Inquiries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[1, 2].map(i => (
                <div key={i} className="flex items-start gap-3 p-2 rounded hover:bg-white/50 cursor-pointer">
                  <Mail className="h-4 w-4 text-primary mt-1" />
                  <div>
                    <p className="text-sm font-bold">KCB Bank Kenya</p>
                    <p className="text-[10px] text-muted-foreground">Pass-out: Shared API standards discussion</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3">
          <Tabs defaultValue="vacancies" className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-14 bg-muted/30">
              <TabsTrigger value="vacancies" className="data-[state=active]:bg-white h-10 gap-2">
                <Briefcase className="h-4 w-4" /> Vacancies
              </TabsTrigger>
              <TabsTrigger value="issues" className="data-[state=active]:bg-white h-10 gap-2">
                <AlertCircle className="h-4 w-4" /> Issues
              </TabsTrigger>
              <TabsTrigger value="skills" className="data-[state=active]:bg-white h-10 gap-2">
                <Users className="h-4 w-4" /> Skills
              </TabsTrigger>
              <TabsTrigger value="partnerships" className="data-[state=active]:bg-white h-10 gap-2">
                <Handshake className="h-4 w-4" /> Partnerships
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="vacancies" className="mt-8">
              <div className="grid gap-4">
                {[
                  { title: "Senior Cyber Security Analyst", applicants: 24, status: "Active" },
                  { title: "Customer Relationship Manager", applicants: 52, status: "Reviewing" },
                  { title: "Cloud Infrastructure Engineer", applicants: 12, status: "Active" },
                ].map((job, i) => (
                  <Card key={i} className="hover:border-primary/50 transition-colors">
                    <CardContent className="p-6 flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold mb-1">{job.title}</h3>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {job.applicants} Applicants</span>
                          <span className="flex items-center gap-1"><Badge variant={job.status === 'Active' ? 'default' : 'outline'}>{job.status}</Badge></span>
                        </div>
                      </div>
                      <Button variant="ghost">View Details</Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="issues" className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>Institutional Issues</CardTitle>
                  <CardDescription>Track internal challenges or areas needing collaboration.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-destructive/5 border border-destructive/10">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-4 w-4 text-destructive" />
                      <span className="font-bold">Urgent: Short-staffed in Cyber Operations</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Seeking temporary secondment of 2 mid-level analysts to support peak audit season.</p>
                  </div>
                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-4 w-4 text-primary" />
                      <span className="font-bold">Legacy Migration Sync</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Coordinating with field partners on regulatory compliance for cloud migration.</p>
                  </div>
                  <Button className="w-full mt-4" variant="outline">Log New Issue</Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="partnerships" className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>Partnership Management</CardTitle>
                  <CardDescription>Manage 'Pass-out' emails and employee exchange programs.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Send Pass-out Email</h4>
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold">Recipient Institution Field</label>
                        <select className="w-full h-10 px-3 bg-muted border-none rounded">
                          <option>Banking & Finance (Vertical Hub)</option>
                          <option>KCB Bank</option>
                          <option>Co-operative Bank</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold">Inquiry Type</label>
                        <select className="w-full h-10 px-3 bg-muted border-none rounded">
                          <option>Employee Exchange Program</option>
                          <option>Infrastructure Sharing</option>
                          <option>Regulatory Compliance Hub</option>
                        </select>
                      </div>
                      <Button className="bg-accent text-accent-foreground gap-2">
                        <Send className="h-4 w-4" /> Send Inquiry
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

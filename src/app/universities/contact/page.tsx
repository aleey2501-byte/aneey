
"use client"

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { GraduationCap, ArrowLeft, Send, Phone, Mail, Building2, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function PartnershipOfficeContactPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate inquiry submission
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      toast({
        title: "Inquiry Received",
        description: "The Partnership Office has been notified. We will contact you shortly.",
      });
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="container mx-auto py-32 flex flex-col items-center justify-center max-w-2xl text-center px-4">
        <div className="h-24 w-24 bg-green-100 text-green-600 rounded-[2.5rem] flex items-center justify-center mb-8 animate-in zoom-in duration-500 shadow-inner">
          <CheckCircle2 className="h-12 w-12" />
        </div>
        <h1 className="text-5xl font-headline font-bold mb-4 tracking-tight">Message Dispatched</h1>
        <p className="text-xl text-muted-foreground mb-12 leading-relaxed font-body">
          Your inquiry for the <span className="text-primary font-bold">Academic-Industry Partnership Hub</span> has been received. Our vetting officers will review your details and reach out via the provided official channels.
        </p>
        <Button onClick={() => router.push('/universities')} size="lg" className="bg-primary px-12 h-14 rounded-2xl font-bold text-lg shadow-xl hover:scale-105 transition-all">
          Return to University Hub
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4 max-w-5xl">
      <Button variant="ghost" onClick={() => router.back()} className="mb-12 gap-2 text-muted-foreground hover:text-primary font-bold">
        <ArrowLeft className="h-4 w-4" /> Back to University Hub
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Form */}
        <div className="lg:col-span-2 space-y-10">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest rounded-full">
              <GraduationCap className="h-3 w-3" /> Official Channel
            </div>
            <h1 className="text-5xl font-headline font-bold tracking-tight">Contact Partnership Office</h1>
            <p className="text-xl text-muted-foreground font-body">
              Initiate official academic-industry links, discuss regional placements, or request institutional vetting.
            </p>
          </div>

          <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white">
            <form onSubmit={handleSubmit}>
              <CardHeader className="bg-primary/5 p-10 border-b">
                <CardTitle className="text-2xl font-headline flex items-center gap-3 font-bold">
                  <Mail className="h-6 w-6 text-primary" /> Partnership Inquiry Form
                </CardTitle>
                <CardDescription className="text-lg font-medium">Please provide official organizational details for our vetting process.</CardDescription>
              </CardHeader>
              <CardContent className="p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label htmlFor="rep-name" className="font-bold uppercase tracking-widest text-[10px]">Official Representative</Label>
                    <Input id="rep-name" placeholder="Full Name" required className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="org-name" className="font-bold uppercase tracking-widest text-[10px]">Institution / University</Label>
                    <Input id="org-name" placeholder="Legal Entity Name" required className="h-12 rounded-xl" />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="official-email" className="font-bold uppercase tracking-widest text-[10px]">Official Email Address</Label>
                  <Input id="official-email" type="email" placeholder="rep@institution.ac.ke" required className="h-12 rounded-xl" />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="subject" className="font-bold uppercase tracking-widest text-[10px]">Subject of Interest</Label>
                  <Input id="subject" placeholder="e.g. Vetting Request, Direct Placement Pipeline" required className="h-12 rounded-xl" />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="message" className="font-bold uppercase tracking-widest text-[10px]">Detailed Message</Label>
                  <Textarea id="message" placeholder="Describe your partnership goals..." required className="min-h-[200px] rounded-2xl p-6" />
                </div>
              </CardContent>
              <CardFooter className="p-10 bg-muted/10 border-t flex justify-end">
                <Button type="submit" disabled={isSubmitting} className="bg-primary text-primary-foreground font-bold h-14 px-12 rounded-2xl shadow-xl hover:scale-105 transition-all text-lg gap-3">
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                  Dispatch Inquiry
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>

        {/* Right Column: Sidebar info */}
        <div className="lg:col-span-1 space-y-8">
          <Card className="border-none bg-foreground text-background p-10 rounded-[2.5rem] shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
            <h3 className="font-headline font-bold text-2xl mb-8 border-b border-white/10 pb-4">Direct Assistance</h3>
            <div className="space-y-8">
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">Administrative Hotlines</p>
                <div className="space-y-3">
                  <a href="tel:0783648194" className="flex items-center gap-3 text-lg font-bold hover:text-primary transition-colors">
                    <Phone className="h-5 w-5 text-primary" /> 0783 648 194
                  </a>
                  <a href="tel:0768996758" className="flex items-center gap-3 text-lg font-bold hover:text-primary transition-colors">
                    <Phone className="h-5 w-5 text-primary" /> 0768 996 758
                  </a>
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">Office Hours</p>
                <div className="space-y-1">
                  <p className="font-bold">Mon - Fri: 8 AM - 5 PM</p>
                  <p className="text-sm text-muted-foreground">Standard Kenyan Time (EAT)</p>
                </div>
              </div>
              <div className="pt-8 border-t border-white/10">
                <p className="text-sm text-muted-foreground leading-relaxed italic">
                  "Bridging the gap between the lecture hall and the boardroom through rigorous vetting and secure networking."
                </p>
              </div>
            </div>
          </Card>

          <Card className="border-none bg-primary/5 p-8 rounded-[2.5rem] border border-primary/10">
            <h4 className="font-headline font-bold text-xl mb-4 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" /> Regional Hubs
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We coordinate with all 47 Kenyan County governments to ensure local talent is synchronized with regional industrial needs.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { Loader2 } from 'lucide-react';

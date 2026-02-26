"use client"

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, ExternalLink, FileCode, Settings2, Terminal, Chrome, ShieldCheck, HelpCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function SetupGuidePage() {
  const { toast } = useToast();

  const copyPath = () => {
    navigator.clipboard.writeText('src/firebase/config.ts');
    toast({
      title: "Path copied!",
      description: "src/firebase/config.ts copied to clipboard.",
    });
  };

  return (
    <div className="container mx-auto py-16 px-4 max-w-4xl">
      <div className="text-center mb-12">
        <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Settings2 className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl font-headline font-bold mb-4">Project Configuration Guide</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Follow these steps to connect your application to your live Firebase project and enable all features.
        </p>
      </div>

      <div className="space-y-12">
        {/* Step 1: Firebase Config */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">1</div>
            <h2 className="text-2xl font-bold">Connect Firebase SDK</h2>
          </div>
          <Card className="border-none shadow-md overflow-hidden">
            <CardContent className="pt-6 space-y-4">
              <p>
                Go to <strong>Project Settings > General</strong> in the <a href="https://console.firebase.google.com/" target="_blank" className="text-primary hover:underline">Firebase Console</a>. 
                Select your Web App and copy the <code>firebaseConfig</code> object.
              </p>
              <div className="flex items-center gap-2 p-3 bg-muted rounded-md mb-2">
                <FileCode className="h-5 w-5 text-primary" />
                <code className="flex-1 font-bold text-sm">src/firebase/config.ts</code>
                <Button size="icon" variant="ghost" onClick={copyPath} title="Copy path">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="bg-foreground text-background p-4 rounded-lg font-mono text-xs overflow-x-auto">
                const firebaseConfig = &#123;<br />
                &nbsp;&nbsp;apiKey: "...",<br />
                &nbsp;&nbsp;authDomain: "...",<br />
                &nbsp;&nbsp;...<br />
                &#125;;
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Step 2: Google Auth */}
        <section className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">2</div>
            <h2 className="text-2xl font-bold">Enable Google Authentication</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-none shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Chrome className="h-5 w-5 text-primary" /> Firebase Console
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <p>1. Go to <strong>Authentication > Sign-in method</strong>.</p>
                <p>2. Click <strong>Add new provider</strong> and select <strong>Google</strong>.</p>
                <p>3. Enable it, provide a project support email, and save.</p>
              </CardContent>
            </Card>
            <Card className="border-none shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-accent" /> OAuth Consent Screen
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-4">
                <p>1. Go to <a href="https://console.cloud.google.com/apis/credentials/consent" target="_blank" className="text-primary hover:underline">Google Cloud Console</a>.</p>
                <div className="bg-accent/5 p-3 rounded-lg border border-accent/20">
                  <p className="font-bold flex items-center gap-1"><HelpCircle className="h-3 w-3" /> User Type Choice:</p>
                  <p className="text-xs mt-1">Select <strong>"External"</strong>. This allows any user with a Gmail account to sign up for your app.</p>
                </div>
                <p>2. Fill out <strong>App Name</strong> and <strong>Support Email</strong>.</p>
                <p>3. Add <strong>Developer Contact Info</strong> at the bottom and click Save.</p>
              </CardContent>
            </Card>
          </div>
        </section>

        <div className="text-center pt-8">
          <Button asChild size="lg" className="rounded-full px-8 shadow-xl">
            <Link href="/">Return to Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

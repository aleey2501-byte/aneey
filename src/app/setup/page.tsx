
"use client"

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Copy, ExternalLink, FileCode, Settings2, Terminal } from 'lucide-react';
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
        <h1 className="text-4xl font-headline font-bold mb-4">Firebase Configuration Guide</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Follow these steps to connect your application to your live Firebase project.
        </p>
      </div>

      <div className="space-y-8">
        {/* Step 1 */}
        <Card className="border-none shadow-md overflow-hidden">
          <CardHeader className="bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">1</div>
              <CardTitle>Open Firebase Console</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="mb-4">Go to your project in the Firebase Console and click the gear icon to access settings.</p>
            <Button asChild variant="outline" className="gap-2">
              <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer">
                Go to Console <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          </CardContent>
        </Card>

        {/* Step 2 */}
        <Card className="border-none shadow-md overflow-hidden">
          <CardHeader className="bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">2</div>
              <CardTitle>Get your SDK Config</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="mb-4">
              In <strong>Project Settings &gt; General</strong>, scroll down to "Your apps". 
              Select your Web App and copy the <code>firebaseConfig</code> object.
            </p>
            <div className="bg-foreground text-background p-4 rounded-lg font-mono text-sm">
              const firebaseConfig = &#123;<br />
              &nbsp;&nbsp;apiKey: "...",<br />
              &nbsp;&nbsp;authDomain: "...",<br />
              &nbsp;&nbsp;...<br />
              &#125;;
            </div>
          </CardContent>
        </Card>

        {/* Step 3 */}
        <Card className="border-none shadow-md overflow-hidden">
          <CardHeader className="bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">3</div>
              <CardTitle>Open the Config File</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <p className="mb-4">
              In your editor's <strong>left-hand sidebar (File Explorer)</strong>, find this file:
            </p>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-md mb-6">
              <FileCode className="h-5 w-5 text-primary" />
              <code className="flex-1 font-bold">src/firebase/config.ts</code>
              <Button size="icon" variant="ghost" onClick={copyPath} title="Copy path">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-start gap-3 p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <Terminal className="h-5 w-5 text-primary mt-0.5" />
              <p className="text-sm">
                Paste the values from Step 2 into this file. Once saved, your app will automatically connect and become fully functional.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="text-center pt-8">
          <Button asChild size="lg" className="rounded-full px-8">
            <Link href="/">Return to Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

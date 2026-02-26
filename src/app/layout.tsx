
import type {Metadata} from 'next';
import './globals.css';
import { Navbar } from '@/components/navigation/navbar';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { LoadingScreen } from '@/components/loading-screen';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'The Job Samaritan | Hybrid Job Matching & Collaboration',
  description: 'Bridging the gap between job seekers and institutions with AI assistance and inter-institutional collaboration.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400..900;1,400..900&family=Belleza&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen flex flex-col">
        <FirebaseClientProvider>
          <LoadingScreen />
          <Navbar />
          <main className="flex-1">
            <Suspense fallback={null}>
              {children}
            </Suspense>
          </main>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}

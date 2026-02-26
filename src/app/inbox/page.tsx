
"use client"

import React from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, MessageSquare, ArrowRight, Loader2, Clock, Plus, School } from 'lucide-react';
import Link from 'next/link';

export default function InboxPage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();

  const chatsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    // Use membership map for Query-Authorized Rules (QAPs)
    // Removed orderBy to avoid requiring complex composite indexes for dynamic keys
    return query(
      collection(db, 'conversations'),
      where(`members.${user.uid}`, '==', true)
    );
  }, [db, user?.uid]);

  const { data: conversations, isLoading: dataLoading } = useCollection(chatsQuery);

  // Sort conversations client-side by updatedAt to ensure freshness without requiring infinite indexes
  const sortedConversations = React.useMemo(() => {
    if (!conversations) return null;
    return [...conversations].sort((a, b) => {
      const timeA = a.updatedAt?.seconds || 0;
      const timeB = b.updatedAt?.seconds || 0;
      return timeB - timeA;
    });
  }, [conversations]);

  if (authLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">Please log in to access your secure inbox.</h2>
        <Link href="/login">
          <Button className="bg-primary">Go to Login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg phoenix-glow">
            <MessageSquare className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">Secure Inbox</h1>
            <p className="text-muted-foreground">Vetted discussions and institutional collaborations.</p>
          </div>
        </div>
      </div>

      {/* entry to university Talent links integrated into page body */}
      <Card className="mb-8 border-dashed bg-accent/5 border-accent/20 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
              <School className="h-6 w-6 text-accent" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Academic Talent Links</h3>
              <p className="text-sm text-muted-foreground">Direct access to University Hub inquiries and talent pipelines.</p>
            </div>
          </div>
          <Link href="/inbox-university">
            <Button className="bg-accent text-accent-foreground font-bold h-12 px-8 rounded-xl shadow-lg hover:scale-105 transition-transform">
              Open University Inbox
            </Button>
          </Link>
        </CardContent>
      </Card>

      {dataLoading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : sortedConversations && sortedConversations.length > 0 ? (
        <div className="space-y-4">
          {sortedConversations.map((chat: any) => {
            const partnerId = Object.keys(chat.members || {}).find((p: string) => p !== user.uid);
            const partnerName = chat.participantNames?.[partnerId!] || (chat.type === 'group' ? chat.groupName : 'Partner Entity');
            const isGroup = chat.type === 'group';
            
            return (
              <Link key={chat.id} href={`/institutions/chat/${chat.id}`}>
                <Card className="hover:shadow-md transition-all group border-muted rounded-2xl overflow-hidden">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`h-12 w-12 ${isGroup ? 'bg-accent/10 text-accent' : 'bg-primary/10 text-primary'} rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors`}>
                        {isGroup ? <Plus className="h-6 w-6" /> : <Building2 className="h-6 w-6" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-bold">{partnerName}</h3>
                          {isGroup && <span className="text-[10px] bg-accent/10 text-accent px-2 py-0.5 rounded font-bold uppercase">Secure Group</span>}
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Last active: {chat.updatedAt ? new Date(chat.updatedAt.seconds * 1000).toLocaleDateString() : 'Recently'}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" className="gap-2 font-bold text-primary">
                      Open Channel <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-24 bg-muted/20 rounded-[2.5rem] border border-dashed">
          <MessageSquare className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
          <h3 className="text-2xl font-bold mb-2">No Private Messages</h3>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">Initiate a secure discussion within your vertical or browse partners to start collaborating.</p>
          <Link href="/institutions">
            <Button size="lg" className="bg-primary text-primary-foreground font-bold h-14 px-8 rounded-2xl shadow-xl">
              Explore Network
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

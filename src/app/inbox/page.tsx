
"use client"

import React from 'react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, MessageSquare, ArrowRight, Loader2, Clock } from 'lucide-react';
import Link from 'next/link';

export default function InboxPage() {
  const { user } = useUser();
  const db = useFirestore();

  const chatsQuery = React.useMemo(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc')
    );
  }, [db, user]);

  const { data: chats, loading } = useCollection(chatsQuery);

  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
      <div className="flex items-center gap-4 mb-12">
        <div className="h-16 w-16 bg-accent rounded-2xl flex items-center justify-center text-accent-foreground shadow-lg">
          <MessageSquare className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-4xl font-headline font-bold">Inbox</h1>
          <p className="text-muted-foreground">Secure institutional conversations and collaboration requests.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : chats && chats.length > 0 ? (
        <div className="space-y-4">
          {chats.map((chat: any) => {
            const partnerId = chat.participants.find((p: string) => p !== user?.uid);
            const partnerName = chat.participantNames?.[partnerId] || 'Partner Institution';
            
            return (
              <Link key={chat.id} href={`/institutions/chat/${chat.id}`}>
                <Card className="hover:shadow-md transition-all group border-muted">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Building2 className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">{partnerName}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Last active: {chat.updatedAt ? new Date(chat.updatedAt.seconds * 1000).toLocaleDateString() : 'Recently'}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" className="gap-2 font-bold text-primary">
                      Open Chat <ArrowRight className="h-4 w-4" />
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
          <h3 className="text-2xl font-bold mb-2">No conversations yet</h3>
          <p className="text-muted-foreground mb-8">Start a collaboration by finding a partner in the institutional network.</p>
          <Link href="/institutions/collaboration">
            <Button size="lg" className="bg-primary text-primary-foreground font-bold">Find Partners</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

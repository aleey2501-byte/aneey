
"use client"

import React from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, MessageSquare, ArrowRight, Loader2, Clock, Plus, UserPlus, GraduationCap, School } from 'lucide-react';
import Link from 'next/link';

export default function InboxPage() {
  const { user } = useUser();
  const db = useFirestore();

  const chatsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    // Use 'conversations' instead of 'chats' and map-based query for security rules
    return query(
      collection(db, 'conversations'),
      where(`members.${user.uid}`, '==', true),
      where('type', 'in', ['i2i', 'group']),
      orderBy('updatedAt', 'desc')
    );
  }, [db, user?.uid]);

  const { data: conversations, isLoading } = useCollection(chatsQuery);

  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg phoenix-glow">
            <MessageSquare className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">Private Hub Inbox</h1>
            <p className="text-muted-foreground">Secure discussions and group collaborations from your career verticals.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link href="/inbox-university">
            <Button variant="outline" className="border-accent text-accent hover:bg-accent hover:text-white font-bold gap-2 h-12 px-6 rounded-xl">
              <School className="h-4 w-4" /> University Inbox
            </Button>
          </Link>
          <Link href="/institutions/collaboration">
            <Button className="bg-primary text-primary-foreground font-bold gap-2 h-12 px-6 rounded-xl shadow-lg">
              <UserPlus className="h-4 w-4" /> New Discussion
            </Button>
          </Link>
        </div>
      </div>

      <div className="mb-8 p-6 bg-accent/5 border border-accent/10 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
            <GraduationCap className="h-6 w-6 text-accent" />
          </div>
          <div>
            <h3 className="font-bold">Talent Pipeline Messages</h3>
            <p className="text-sm text-muted-foreground">Inquiries sent to University Placement Offices are managed separately.</p>
          </div>
        </div>
        <Link href="/inbox-university">
          <Button variant="link" className="font-bold text-accent">Open University Inbox <ArrowRight className="ml-2 h-4 w-4" /></Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : conversations && conversations.length > 0 ? (
        <div className="space-y-4">
          {conversations.map((chat: any) => {
            const partnerId = Object.keys(chat.members || {}).find((p: string) => p !== user?.uid);
            const partnerName = chat.participantNames?.[partnerId!] || (chat.type === 'group' ? chat.groupName : 'Partner Institution');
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
                          <Clock className="h-3 w-3" /> {chat.lastMessage || 'Open to view conversation'}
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
          <h3 className="text-2xl font-bold mb-2">No Private Hub Messages</h3>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">Initiate a secure discussion within your vertical or browse partners to start collaborating.</p>
          <Link href="/private-hub">
            <Button size="lg" className="bg-primary text-primary-foreground font-bold h-14 px-8 rounded-2xl shadow-xl">
              Go to Private Hubs
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

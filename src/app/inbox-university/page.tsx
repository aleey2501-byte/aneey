
"use client"

import React, { useState } from 'react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GraduationCap, ArrowRight, Loader2, Clock, Users, UserCheck } from 'lucide-react';
import Link from 'next/link';

export default function InboxUniversityPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [activeTab, setActiveTab] = useState('pre-graduate');

  const chatsQuery = React.useMemo(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.uid),
      where('type', '==', 'i2u'),
      where('pool', '==', activeTab),
      orderBy('updatedAt', 'desc')
    );
  }, [db, user, activeTab]);

  const { data: chats, loading } = useCollection(chatsQuery);

  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
      <div className="flex items-center gap-4 mb-12">
        <div className="h-16 w-16 bg-accent rounded-2xl flex items-center justify-center text-accent-foreground shadow-lg">
          <GraduationCap className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-4xl font-headline font-bold">Inbox University</h1>
          <p className="text-muted-foreground">Secure academic partnerships and talent pipelines.</p>
        </div>
      </div>

      <Tabs defaultValue="pre-graduate" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 h-14 bg-muted/30 mb-8">
          <TabsTrigger value="pre-graduate" className="data-[state=active]:bg-white h-10 gap-2 font-bold">
            <Users className="h-4 w-4" /> Pre-graduate Inbox
          </TabsTrigger>
          <TabsTrigger value="post-graduate" className="data-[state=active]:bg-white h-10 gap-2 font-bold">
            <UserCheck className="h-4 w-4" /> Post-graduate Inbox
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          {loading ? (
            <div className="flex justify-center py-24">
              <Loader2 className="h-12 w-12 animate-spin text-accent" />
            </div>
          ) : chats && chats.length > 0 ? (
            <div className="space-y-4">
              {chats.map((chat: any) => {
                const partnerId = chat.participants.find((p: string) => p !== user?.uid);
                const partnerName = chat.participantNames?.[partnerId] || 'University Partner';
                
                return (
                  <Link key={chat.id} href={`/institutions/chat/${chat.id}`}>
                    <Card className="hover:shadow-md transition-all group border-muted">
                      <CardContent className="p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 bg-accent/10 rounded-full flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                            <GraduationCap className="h-6 w-6" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold">{partnerName}</h3>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" /> Last active: {chat.updatedAt ? new Date(chat.updatedAt.seconds * 1000).toLocaleDateString() : 'Recently'}
                            </p>
                          </div>
                        </div>
                        <Button variant="ghost" className="gap-2 font-bold text-accent">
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
              {activeTab === 'pre-graduate' ? <Users className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" /> : <UserCheck className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />}
              <h3 className="text-2xl font-bold mb-2">No {activeTab.replace('-', ' ')} Links</h3>
              <p className="text-muted-foreground mb-8">Start a talent partnership by connecting with a University Hub in the {activeTab.replace('-', ' ')} pool.</p>
              <Link href="/universities/collaboration">
                <Button size="lg" className="bg-accent text-accent-foreground font-bold">Connect Universities</Button>
              </Link>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

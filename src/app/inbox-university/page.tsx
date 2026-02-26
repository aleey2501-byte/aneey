
"use client"

import React, { useState } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GraduationCap, ArrowRight, Loader2, Clock, Users, UserCheck, MessageSquare } from 'lucide-react';
import Link from 'next/link';

export default function InboxUniversityPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [activeTab, setActiveTab] = useState('pre-graduate');

  const chatsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    // Sorted client-side to prevent index restrictions on dynamic membership keys
    return query(
      collection(db, 'conversations'),
      where(`members.${user.uid}`, '==', true),
      where('type', '==', 'i2u'),
      where('pool', '==', activeTab)
    );
  }, [db, user?.uid, activeTab]);

  const { data: conversations, isLoading } = useCollection(chatsQuery);

  const sortedConversations = React.useMemo(() => {
    if (!conversations) return null;
    return [...conversations].sort((a, b) => {
      const timeA = a.updatedAt?.seconds || 0;
      const timeB = b.updatedAt?.seconds || 0;
      return timeB - timeA;
    });
  }, [conversations]);

  return (
    <div className="container mx-auto py-12 px-4 max-w-4xl">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-accent rounded-2xl flex items-center justify-center text-accent-foreground shadow-lg">
            <GraduationCap className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">University Inbox</h1>
            <p className="text-muted-foreground">Direct lines to Academic Placement Offices and talent pools.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link href="/inbox">
            <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white font-bold gap-2 h-12 px-6 rounded-xl">
              <MessageSquare className="h-4 w-4" /> Private Hub Inbox
            </Button>
          </Link>
        </div>
      </div>

      <Tabs defaultValue="pre-graduate" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 h-16 bg-muted/30 p-1.5 rounded-2xl mb-8">
          <TabsTrigger value="pre-graduate" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg h-full gap-2 font-bold transition-all">
            <Users className="h-4 w-4" /> Pre-graduate Inquiries
          </TabsTrigger>
          <TabsTrigger value="post-graduate" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-lg h-full gap-2 font-bold transition-all">
            <UserCheck className="h-4 w-4" /> Post-graduate Inquiries
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-0">
          {isLoading ? (
            <div className="flex justify-center py-24">
              <Loader2 className="h-12 w-12 animate-spin text-accent" />
            </div>
          ) : sortedConversations && sortedConversations.length > 0 ? (
            <div className="space-y-4">
              {sortedConversations.map((chat: any) => {
                const partnerId = Object.keys(chat.members || {}).find((p: string) => p !== user?.uid);
                const partnerName = chat.participantNames?.[partnerId!] || 'University Hub Partner';
                
                return (
                  <Link key={chat.id} href={`/institutions/chat/${chat.id}`}>
                    <Card className="hover:shadow-md transition-all group border-muted rounded-2xl overflow-hidden">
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
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">Start a talent partnership by connecting with a University Hub in the {activeTab.replace('-', ' ')} pool.</p>
              <Link href="/universities">
                <Button size="lg" className="bg-accent text-accent-foreground font-bold h-14 px-10 rounded-2xl shadow-xl">
                  Browse University Hubs
                </Button>
              </Link>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

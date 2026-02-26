
"use client"

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, addDoc, serverTimestamp, doc, where } from 'firebase/firestore';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, ArrowLeft, Loader2, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export default function InstitutionChatPage() {
  const { chatId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const chatRef = useMemoFirebase(() => (db ? doc(db, 'conversations', chatId as string) : null), [db, chatId]);
  const { data: chat, isLoading: chatLoading } = useDoc(chatRef);

  const messagesQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    // CRITICAL: Filter by membership map to satisfy Query-Authorized Permission (QAP) rules
    return query(
      collection(db, 'conversations', chatId as string, 'messages'), 
      where(`members.${user.uid}`, '==', true),
      orderBy('timestamp', 'asc')
    );
  }, [db, chatId, user?.uid]);

  const { data: messages } = useCollection(messagesQuery);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user || !db || !chat) return;

    const text = input;
    setInput('');

    const messageData = {
      members: chat.members, // Denormalize members map into message for security rule compliance
      senderId: user.uid,
      senderName: chat?.participantNames?.[user.uid] || 'Me',
      text: text,
      timestamp: serverTimestamp()
    };

    // Use non-blocking write with proper error emission
    addDoc(collection(db, 'conversations', chatId as string, 'messages'), messageData)
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: `conversations/${chatId}/messages`,
          operation: 'create',
          requestResourceData: messageData,
        } satisfies SecurityRuleContext);

        errorEmitter.emit('permission-error', permissionError);
      });
  };

  if (chatLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const partnerId = Object.keys(chat?.members || {}).find((p: string) => p !== user?.uid);
  const partnerName = chat?.participantNames?.[partnerId!] || 'Partner Institution';

  return (
    <div className="container mx-auto py-8 px-4 h-[calc(100vh-120px)] flex flex-col">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="h-10 w-10 bg-primary/10 rounded flex items-center justify-center text-primary">
          <Building2 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold">{partnerName}</h1>
          <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Secure Collaboration Channel</p>
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden border-none shadow-xl glass-card">
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full p-6">
            <div className="space-y-4">
              {messages?.map((msg: any) => (
                <div 
                  key={msg.id} 
                  className={cn(
                    "flex flex-col max-w-[80%]",
                    msg.senderId === user?.uid ? "ml-auto items-end" : "items-start"
                  )}
                >
                  <span className="text-[10px] text-muted-foreground font-bold mb-1">{msg.senderName}</span>
                  <div 
                    className={cn(
                      "p-3 rounded-2xl text-sm shadow-sm",
                      msg.senderId === user?.uid 
                        ? "bg-primary text-primary-foreground rounded-tr-none" 
                        : "bg-muted text-foreground rounded-tl-none"
                    )}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="p-4 bg-background border-t">
          <form onSubmit={handleSendMessage} className="flex w-full gap-2">
            <Input 
              placeholder="Type your message..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 h-12 bg-muted/50 border-none focus-visible:ring-primary"
            />
            <Button type="submit" size="icon" className="h-12 w-12 bg-primary text-primary-foreground shadow-lg">
              <Send className="h-5 w-5" />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}

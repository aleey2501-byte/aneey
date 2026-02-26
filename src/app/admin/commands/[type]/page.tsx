"use client"

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Loader2, 
  Users, 
  Building2, 
  Briefcase, 
  GraduationCap,
  CheckCircle2,
  XCircle,
  MoreVertical,
  ShieldAlert,
  Settings,
  Plus,
  Building
} from 'lucide-react';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AnimatedCounter } from '@/components/animated-counter';
import { CAREER_FIELDS, COUNTIES } from '@/services/data-service';
import { useToast } from '@/hooks/use-toast';

export default function AdminCommandDetailPage() {
  const { type } = useParams();
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Determine collection based on command type
  const collectionName = React.useMemo(() => {
    switch (type) {
      case 'users': return 'users';
      case 'institutions': return 'institutions';
      case 'jobs': return 'job_vacancies';
      case 'universities': return 'universities';
      default: return 'users';
    }
  }, [type]);

  const dataQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, collectionName), limit(50));
  }, [db, collectionName]);

  const { data, isLoading } = useCollection(dataQuery);

  const handleAddEntity = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db) return;

    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const coll = type === 'universities' ? 'universities' : 'institutions';
    
    const newEntity = type === 'universities' ? {
      name: formData.get('name'),
      category: formData.get('category'),
      county: formData.get('county'),
      location: formData.get('location'),
      description: formData.get('description'),
      isAuthorized: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    } : {
      name: formData.get('name'),
      field: formData.get('field'),
      county: formData.get('county'),
      location: formData.get('location'),
      description: formData.get('description'),
      isAuthorized: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, coll), newEntity);
      toast({
        title: "Entity Authorized",
        description: `${newEntity.name} is now available for registration in the Samaritan network.`,
      });
      setIsAddOpen(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Authorization Failed",
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTitle = () => {
    switch (type) {
      case 'users': return 'User Directory';
      case 'institutions': return 'Institutional Registry';
      case 'jobs': return 'Job Moderation Center';
      case 'universities': return 'University Hub Registry';
      default: return 'System Oversight';
    }
  };

  const getIcon = () => {
    const iconClass = "h-10 w-10 text-primary";
    switch (type) {
      case 'users': return <Users className={iconClass} />;
      case 'institutions': return <Building2 className={iconClass} />;
      case 'jobs': return <Briefcase className={iconClass} />;
      case 'universities': return <GraduationCap className={iconClass} />;
      default: return <ShieldAlert className={iconClass} />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground font-bold tracking-widest text-xs uppercase">Retrieving Records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 px-4 max-w-6xl animate-in fade-in duration-500">
      <div className="mb-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-12 w-12 rounded-xl">
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="h-16 w-16 bg-muted rounded-2xl flex items-center justify-center shadow-sm">
            {getIcon()}
          </div>
          <div>
            <h1 className="text-4xl font-headline font-bold">{getTitle()}</h1>
            <p className="text-muted-foreground">Managing <AnimatedCounter value={data?.length || 0} /> active platform records.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {(type === 'institutions' || type === 'universities') && (
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground font-bold gap-2 rounded-xl h-12 shadow-lg">
                  <Plus className="h-4 w-4" /> Authorize New {type === 'universities' ? 'University' : 'Entity'}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-headline font-bold">Authorize {type === 'universities' ? 'University' : 'Institution'}</DialogTitle>
                  <DialogDescription>Add a new organization to the vetted Samaritan registry.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddEntity} className="space-y-4 pt-4">
                  <div className="grid gap-2">
                    <Label className="font-bold">Official Name</Label>
                    <Input name="name" placeholder={type === 'universities' ? "e.g. Nairobi University" : "e.g. Kenya Ports Authority"} required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label className="font-bold">{type === 'universities' ? 'Category' : 'Industry Vertical'}</Label>
                      {type === 'universities' ? (
                        <select name="category" className="h-10 px-3 bg-muted rounded-md text-sm font-bold" required>
                          <option value="Public">Public</option>
                          <option value="Private">Private</option>
                          <option value="Constituent">Constituent</option>
                        </select>
                      ) : (
                        <select name="field" className="h-10 px-3 bg-muted rounded-md text-sm font-bold" required>
                          {CAREER_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                      )}
                    </div>
                    <div className="grid gap-2">
                      <Label className="font-bold">County Hub</Label>
                      <select name="county" className="h-10 px-3 bg-muted rounded-md text-sm font-bold" required>
                        {COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label className="font-bold">Headquarters Location</Label>
                    <Input name="location" placeholder="e.g. Westlands, Nairobi" required />
                  </div>
                  <div className="grid gap-2">
                    <Label className="font-bold">Brief Description</Label>
                    <Input name="description" placeholder="Mission and role within the ecosystem..." required />
                  </div>
                  <DialogFooter className="pt-4">
                    <Button type="submit" className="w-full h-12 font-bold" disabled={isSubmitting}>
                      {isSubmitting ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <ShieldAlert className="h-4 w-4 mr-2" />}
                      Issue Access Authorization
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
          <Badge variant="outline" className="px-4 py-1 text-xs uppercase tracking-widest font-bold border-primary text-primary">
            Live Feed
          </Badge>
        </div>
      </div>

      <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white">
        <CardHeader className="bg-muted/30 border-b p-8">
          <CardTitle className="text-2xl font-headline font-bold">Data Control Console</CardTitle>
          <CardDescription>Perform administrative actions and vet platform entries.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/10 h-16">
              <TableRow>
                {type === 'users' && (
                  <>
                    <TableHead className="pl-8">User / Entity</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                  </>
                )}
                {type === 'institutions' && (
                  <>
                    <TableHead className="pl-8">Institution Name</TableHead>
                    <TableHead>Vertical</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead>Auth Status</TableHead>
                  </>
                )}
                {type === 'universities' && (
                  <>
                    <TableHead className="pl-8">University Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>County</TableHead>
                    <TableHead>Auth Status</TableHead>
                  </>
                )}
                {type === 'jobs' && (
                  <>
                    <TableHead className="pl-8">Vacancy Title</TableHead>
                    <TableHead>Institution</TableHead>
                    <TableHead>Field</TableHead>
                    <TableHead>Status</TableHead>
                  </>
                )}
                <TableHead className="text-right pr-8">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data && data.length > 0 ? (
                data.map((item: any) => (
                  <TableRow key={item.id} className="h-20 hover:bg-muted/20 transition-colors border-muted">
                    {type === 'users' && (
                      <>
                        <TableCell className="pl-8 font-bold">{item.name || 'Anonymous'}</TableCell>
                        <TableCell className="text-muted-foreground">{item.email}</TableCell>
                        <TableCell><Badge variant="secondary" className="uppercase text-[9px] font-bold">{item.role}</Badge></TableCell>
                        <TableCell><Badge className="bg-green-500 text-white border-none text-[9px]">Verified</Badge></TableCell>
                      </>
                    )}
                    {type === 'institutions' && (
                      <>
                        <TableCell className="pl-8 font-bold">{item.name}</TableCell>
                        <TableCell>{item.field || item.sector}</TableCell>
                        <TableCell>{item.county}</TableCell>
                        <TableCell>
                          <Badge className={item.ownerUserId ? "bg-green-500 text-white border-none text-[9px]" : "bg-primary text-white border-none text-[9px]"}>
                            {item.ownerUserId ? "Claimed" : "Authorized"}
                          </Badge>
                        </TableCell>
                      </>
                    )}
                    {type === 'universities' && (
                      <>
                        <TableCell className="pl-8 font-bold">{item.name}</TableCell>
                        <TableCell>{item.category || 'Private'}</TableCell>
                        <TableCell>{item.county}</TableCell>
                        <TableCell>
                          <Badge className={item.ownerUserId ? "bg-green-500 text-white border-none text-[9px]" : "bg-accent text-white border-none text-[9px]"}>
                            {item.ownerUserId ? "Claimed" : "Authorized"}
                          </Badge>
                        </TableCell>
                      </>
                    )}
                    {type === 'jobs' && (
                      <>
                        <TableCell className="pl-8 font-bold">{item.title}</TableCell>
                        <TableCell className="text-primary font-medium">{item.company}</TableCell>
                        <TableCell>{item.field}</TableCell>
                        <TableCell><Badge variant="outline" className="text-[9px] border-green-500 text-green-600">Published</Badge></TableCell>
                      </>
                    )}
                    <TableCell className="text-right pr-8">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem className="gap-2 text-green-600 font-bold">
                            <CheckCircle2 className="h-4 w-4" /> Approve Entry
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 text-destructive font-bold">
                            <XCircle className="h-4 w-4" /> Flag / Suspend
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2">
                            <Settings className="h-4 w-4" /> Edit Metadata
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-48 text-center text-muted-foreground italic">
                    No records found in this administrative vertical.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

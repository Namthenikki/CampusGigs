
"use client";

import { useState, useEffect } from 'react';
import { getFirestore, collection, query, where, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { Gig } from '@/lib/types';
import { Loader2, Trash2, PlusCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { EditGigDialog } from './edit-gig-dialog';

interface UserGigsProps {
  userId: string;
}

export function UserGigs({ userId }: UserGigsProps) {
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);
  const db = getFirestore();
  const { toast } = useToast();

  const fetchGigs = async () => {
    setLoading(true);
    try {
      const gigsQuery = query(collection(db, 'gigs'), where('sellerId', '==', userId));
      const querySnapshot = await getDocs(gigsQuery);
      const userGigs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Gig));
      userGigs.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
      setGigs(userGigs);
    } catch (error) {
      console.error("Error fetching user gigs:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch your gigs.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGigs();
  }, [userId]);

  const handleDelete = async (gigId: string) => {
    try {
      await deleteDoc(doc(db, 'gigs', gigId));
      toast({ title: 'Gig Deleted', description: 'Your gig has been successfully removed.' });
      fetchGigs(); // Refresh the list
    } catch (error) {
      console.error("Error deleting gig:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not delete the gig.' });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-48">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Your Gigs</CardTitle>
        <CardDescription>Manage your posted gigs here.</CardDescription>
      </CardHeader>
      <CardContent>
        {gigs.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-lg">
            <h3 className="text-xl font-semibold">You haven't posted any gigs yet.</h3>
            <Button asChild variant="link" className="mt-2">
              <Link href="/gigs/post">
                <PlusCircle className="mr-2 h-4 w-4" />
                Post your first gig
              </Link>
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Gig Title</TableHead>
                <TableHead>Date Posted</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {gigs.map(gig => (
                <TableRow key={gig.id}>
                  <TableCell className="font-medium">{gig.title}</TableCell>
                  <TableCell>{format(gig.createdAt.toDate(), 'PPP')}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <EditGigDialog gig={gig} onGigUpdated={fetchGigs} />
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your gig posting.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(gig.id)}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

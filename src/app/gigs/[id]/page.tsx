
"use client";

import { useEffect, useState } from 'react';
import { doc, getDoc, getFirestore, collection, addDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { useAuth } from '@/context/AuthContext';
import { useRouter, notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DollarSign, Briefcase, ShoppingCart, Loader2 } from 'lucide-react';
import type { Gig } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface GigPageProps {
  params: {
    id: string;
  };
}

export default function GigPage({ params }: GigPageProps) {
  const [gig, setGig] = useState<Gig | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOrdering, setIsOrdering] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const db = getFirestore();
  const { toast } = useToast();

  useEffect(() => {
    const fetchGig = async () => {
      setLoading(true);
      const docRef = doc(db, 'gigs', params.id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setGig({ id: docSnap.id, ...docSnap.data() } as Gig);
      } else {
        notFound();
      }
      setLoading(false);
    };

    if (params.id) {
      fetchGig();
    }
  }, [db, params.id]);

  const handleRequestService = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!gig) return;

    setIsOrdering(true);
    try {
      const batch = writeBatch(db);
      
      // 1. Create the new order document
      const orderRef = doc(collection(db, 'orders'));
      batch.set(orderRef, {
        gigId: gig.id,
        buyerId: user.uid,
        buyerName: user.displayName || 'Anonymous',
        sellerId: gig.sellerId,
        title: gig.title,
        price: gig.price,
        status: 'pending_approval',
        createdAt: serverTimestamp(),
      });

      // 2. Create a notification for the seller
      const notificationRef = doc(collection(db, 'notifications'));
      batch.set(notificationRef, {
          userId: gig.sellerId,
          type: "new_request",
          message: `${user.displayName || 'A user'} requested your gig: "${gig.title}"`,
          orderId: orderRef.id,
          read: false,
          createdAt: serverTimestamp()
      });
      
      await batch.commit();

      toast({
        title: 'Request Sent!',
        description: 'Your request has been sent to the seller for approval.',
      });
      router.push('/my-orders');
    } catch (error) {
      console.error('Error requesting service:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to send request. Please try again.',
      });
    } finally {
      setIsOrdering(false);
    }
  };

  if (loading || authLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }
  
  if (!gig) {
      return notFound();
  }


  return (
    <div className="max-w-4xl mx-auto">
      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/50 p-6">
          <div className='flex flex-col sm:flex-row justify-between sm:items-start gap-4'>
            <div>
              <Badge variant="secondary" className="mb-2">{gig.category}</Badge>
              <CardTitle className="text-3xl font-headline">{gig.title}</CardTitle>
              <CardDescription className="text-lg">{gig.sellerName}</CardDescription>
            </div>
            <div className="flex-shrink-0 w-full sm:w-auto">
              <Button onClick={handleRequestService} size="lg" className='w-full' disabled={isOrdering || user?.uid === gig.sellerId}>
                {isOrdering ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending Request...
                  </>
                ) : user?.uid === gig.sellerId ? (
                  "This is your gig"
                ) : (
                  <>
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Request Service (${gig.price.toFixed(2)})
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="flex items-center gap-3 p-4 bg-secondary/50 rounded-lg">
              <div className="p-2 bg-primary/10 rounded-md">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-muted-foreground">Pricing</p>
                <p className="font-semibold text-lg">Starting at ${gig.price.toFixed(2)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-secondary/50 rounded-lg">
              <div className="p-2 bg-primary/10 rounded-md">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-muted-foreground">Contact</p>
                <p className="font-semibold text-lg">{gig.sellerEmail}</p>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-headline font-semibold mb-2">Service Description</h3>
            <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap">
              {gig.description}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

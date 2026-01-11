
"use client";

import { useEffect, useState } from 'react';
import { doc, getDoc, getFirestore } from 'firebase/firestore';
import { useAuth } from '@/context/AuthContext';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DollarSign, Briefcase, Loader2 } from 'lucide-react';
import type { Gig } from '@/lib/types';
import { RequestServiceDialog } from '@/components/gigs/request-service-dialog';

interface GigPageProps {
  params: {
    id: string;
  };
}

export default function GigPage({ params }: GigPageProps) {
  const [gig, setGig] = useState<Gig | null>(null);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();
  const db = getFirestore();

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
              <RequestServiceDialog gig={gig} disabled={user?.uid === gig.sellerId} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="flex items-center gap-3 p-4 bg-secondary/50 rounded-lg">
              <div className="p-2 bg-primary/10 rounded-md">
                <p className="font-bold text-lg text-primary">Rs.</p>
              </div>
              <div>
                <p className="text-muted-foreground">Pricing</p>
                <p className="font-semibold text-lg">Starting at Rs.{gig.price.toFixed(2)}</p>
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

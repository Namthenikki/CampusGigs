
'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getFirestore, collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import type { Order, OrderStatus } from '@/lib/types';
import { Loader2, MessageCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  pending_approval: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  in_progress: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

export default function InboxPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const db = getFirestore();
  const [conversations, setConversations] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchConversations = async () => {
      if (!user) return;

      try {
        const buyingQuery = query(collection(db, 'orders'), where('buyerId', '==', user.uid));
        const sellingQuery = query(collection(db, 'orders'), where('sellerId', '==', user.uid));

        const [buyingSnapshot, sellingSnapshot] = await Promise.all([
          getDocs(buyingQuery),
          getDocs(sellingQuery)
        ]);
        
        const buyingOrders = buyingSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
        const sellingOrders = sellingSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));

        const allOrders = [...buyingOrders, ...sellingOrders];

        // Deduplicate orders
        const uniqueOrders = Array.from(new Map(allOrders.map(order => [order.id, order])).values());

        // Sort by creation date
        uniqueOrders.sort((a, b) => {
          const dateA = a.createdAt?.toDate() ?? new Date(0);
          const dateB = b.createdAt?.toDate() ?? new Date(0);
          return dateB.getTime() - dateA.getTime();
        });

        setConversations(uniqueOrders);
      } catch (error) {
        console.error("Error fetching conversations:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchConversations();
    }
  }, [user, db]);

  if (loading || authLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <MessageCircle className="h-8 w-8" />
        <div>
          <h1 className="text-3xl font-bold font-headline">Inbox</h1>
          <p className="text-muted-foreground">All your conversations in one place.</p>
        </div>
      </div>
      
      <Card>
        <CardContent className="p-0">
          {conversations.length > 0 ? (
            <div className="divide-y">
              {conversations.map(order => {
                const isSeller = user?.uid === order.sellerId;
                const otherPartyName = isSeller ? order.buyerName : order.sellerName;
                const otherPartyPhoto = isSeller ? order.buyerPhoto : order.sellerPhoto;

                return (
                  <Link href={`/order/${order.id}`} key={order.id} className="block hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-4 p-4">
                      <Avatar className="h-12 w-12 border">
                        <AvatarImage src={otherPartyPhoto || undefined} alt={otherPartyName} />
                        <AvatarFallback>{otherPartyName?.charAt(0).toUpperCase() ?? '?'}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold">{otherPartyName}</p>
                            <p className="text-sm text-muted-foreground truncate max-w-xs sm:max-w-sm">
                              Order: {order.title}
                            </p>
                          </div>
                          <Badge variant="outline" className={cn("border-0 capitalize text-xs", statusColors[order.status])}>
                            {order.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <MessageCircle className="mx-auto h-12 w-12" />
              <h3 className="mt-4 text-xl font-semibold">No Messages Yet</h3>
              <p className="mt-2">Start an order to begin a conversation.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { getFirestore, collection, query, where, getDocs, orderBy, doc, updateDoc } from 'firebase/firestore';
import type { Order } from '@/lib/types';
import { Loader2, ShoppingCart, DollarSign, Check, X } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OrderList } from '@/components/orders/order-list';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const db = getFirestore();
  const { toast } = useToast();

  const [purchasedOrders, setPurchasedOrders] = useState<Order[]>([]);
  const [soldOrders, setSoldOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Fetch purchased orders
      const purchasesQuery = query(
        collection(db, 'orders'),
        where('buyerId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const purchasesSnapshot = await getDocs(purchasesQuery);
      const purchasesData = purchasesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      setPurchasedOrders(purchasesData);

      // Fetch sold orders
      const salesQuery = query(
        collection(db, 'orders'),
        where('sellerId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const salesSnapshot = await getDocs(salesQuery);
      const salesData = salesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      setSoldOrders(salesData);
    } catch (error) {
      console.error("Error fetching orders: ", error);
       toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch orders.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, db, authLoading]);

  const handleUpdateRequest = async (orderId: string, newStatus: 'in_progress' | 'rejected') => {
    try {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, { status: newStatus });
        toast({
            title: `Request ${newStatus === 'in_progress' ? 'Accepted' : 'Declined'}`,
            description: `The order has been updated.`,
        });
        // Re-fetch orders to update the UI
        fetchOrders();
    } catch (error) {
        console.error("Error updating order request: ", error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not update the request. Please try again.',
        });
    }
  };


  if (authLoading || (loading && user)) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!user) {
    return (
        <div className="flex justify-center items-center h-64">
             <p>Please log in to view your orders.</p>
        </div>
    )
  }

  const approvalRequests = soldOrders.filter(o => o.status === 'pending_approval');
  const activeSales = soldOrders.filter(o => o.status !== 'pending_approval');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Orders</h1>
        <p className="text-muted-foreground">Track your purchases and sales.</p>
      </div>

      <Tabs defaultValue="purchases" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="purchases">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Purchased Gigs
          </TabsTrigger>
          <TabsTrigger value="sales">
            <DollarSign className="mr-2 h-4 w-4" />
            Sales Dashboard
          </TabsTrigger>
        </TabsList>
        <TabsContent value="purchases" className="mt-6">
          <OrderList orders={purchasedOrders} listType="purchase" />
        </TabsContent>
        <TabsContent value="sales" className="mt-6 space-y-8">
          <Card>
            <CardHeader>
                <CardTitle>Approval Requests</CardTitle>
                <CardDescription>New requests from buyers that need your attention.</CardDescription>
            </CardHeader>
            <CardContent>
                {approvalRequests.length > 0 ? (
                    <div className="space-y-4">
                        {approvalRequests.map(order => (
                            <div key={order.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border rounded-lg">
                                <div>
                                    <p className="font-semibold">{order.title}</p>
                                    <p className="text-sm text-muted-foreground">From: {order.buyerName} - ${order.price.toFixed(2)}</p>
                                </div>
                                <div className="flex gap-2 flex-shrink-0">
                                    <Button size="sm" onClick={() => handleUpdateRequest(order.id, 'in_progress')}>
                                        <Check className="mr-2 h-4 w-4"/> Accept
                                    </Button>
                                    <Button size="sm" variant="destructive" onClick={() => handleUpdateRequest(order.id, 'rejected')}>
                                        <X className="mr-2 h-4 w-4"/> Decline
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-center py-4">No new requests.</p>
                )}
            </CardContent>
          </Card>
          <OrderList orders={activeSales} listType="sale" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

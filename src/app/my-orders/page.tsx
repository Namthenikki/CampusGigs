
"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { getFirestore, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import type { Order } from '@/lib/types';
import { Loader2, ShoppingCart, DollarSign } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OrderList } from '@/components/orders/order-list';

export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const db = getFirestore();

  const [purchasedOrders, setPurchasedOrders] = useState<Order[]>([]);
  const [soldOrders, setSoldOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      const fetchOrders = async () => {
        setLoading(true);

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

        setLoading(false);
      };

      fetchOrders();
    }
  }, [user, db]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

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
        <TabsContent value="sales" className="mt-6">
          <OrderList orders={soldOrders} listType="sale" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

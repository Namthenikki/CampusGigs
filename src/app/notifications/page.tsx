
"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { getFirestore, collection, query, where, onSnapshot, orderBy, doc, updateDoc } from 'firebase/firestore';
import type { Notification } from '@/lib/types';
import { Loader2, Bell, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function NotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const db = getFirestore();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      const notificationsRef = collection(db, 'notifications');
      const q = query(
        notificationsRef,
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const notifsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
        setNotifications(notifsData);
        setLoading(false);
      }, (error) => {
        console.error("Error fetching notifications:", error);
        setLoading(false);
      });

      return () => unsubscribe();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, db, authLoading]);

  const handleMarkAsRead = async (notificationId: string) => {
    const notificationRef = doc(db, 'notifications', notificationId);
    try {
      await updateDoc(notificationRef, { read: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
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
        <p>Please log in to view your notifications.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Bell className="h-8 w-8" />
        <div>
            <h1 className="text-3xl font-bold font-headline">Notifications</h1>
            <p className="text-muted-foreground">Your latest updates and alerts.</p>
        </div>
      </div>
      
      <Card>
        <CardContent className="p-0">
          {notifications.length > 0 ? (
            <div className="divide-y">
              {notifications.map(notif => (
                <div key={notif.id} className={cn("flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4", !notif.read && "bg-primary/5")}>
                    <div className="flex items-start gap-3">
                         {!notif.read && <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-primary" />}
                        <div className="space-y-1">
                            <p className="text-sm">{notif.message}</p>
                            <p className="text-xs text-muted-foreground">
                                {notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true }) : ''}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2 self-end sm:self-center">
                        {notif.type === 'new_request' && (
                            <Button asChild size="sm">
                                <Link href={`/order/${notif.orderId}`}>View Request</Link>
                            </Button>
                        )}
                         {notif.type === 'order_update' && (
                            <Button asChild size="sm">
                                <Link href={`/order/${notif.orderId}`}>View Order</Link>
                            </Button>
                        )}
                        {!notif.read && (
                            <Button variant="secondary" size="sm" onClick={() => handleMarkAsRead(notif.id)}>
                                <Check className="mr-2 h-4 w-4" />
                                Mark as Read
                            </Button>
                        )}
                    </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <Bell className="mx-auto h-12 w-12" />
              <h3 className="mt-4 text-xl font-semibold">No Notifications Yet</h3>
              <p className="mt-2">We'll let you know when something comes up.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

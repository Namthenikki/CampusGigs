
"use client";

import { useEffect, useState } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc, writeBatch } from 'firebase/firestore';
import type { Notification } from '@/lib/types';
import { Loader2, Bell, Check, Mail, CaseSensitive, User as UserIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

export default function NotificationsPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const db = useFirestore();
  const { toast } = useToast();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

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
    } else if (!isUserLoading) {
      setLoading(false);
    }
  }, [user, db, isUserLoading]);

  const handleMarkAsRead = async (notificationId: string) => {
    const notificationRef = doc(db, 'notifications', notificationId);
    try {
      await updateDoc(notificationRef, { read: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!user || notifications.length === 0) return;
    
    const unreadNotifications = notifications.filter(n => !n.read);
    if(unreadNotifications.length === 0) {
      toast({description: "No unread notifications."})
      return;
    };

    const batch = writeBatch(db);
    unreadNotifications.forEach(notif => {
        const notifRef = doc(db, 'notifications', notif.id);
        batch.update(notifRef, { read: true });
    });
    
    try {
        await batch.commit();
        toast({ title: "Success", description: "All notifications marked as read."});
    } catch (error) {
        console.error("Error marking all as read: ", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not mark all as read.'});
    }
  };

  const getIconForType = (type: Notification['type']) => {
    switch (type) {
      case 'new_request':
        return <CaseSensitive className="h-5 w-5 text-blue-500" />;
      case 'order_update':
        return <Bell className="h-5 w-5 text-purple-500" />;
      case 'new_message':
        return <Mail className="h-5 w-5 text-green-500" />;
      case 'welcome':
        return <UserIcon className="h-5 w-5 text-accent" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  const getLinkForNotification = (notif: Notification) => {
    if (notif.type === 'welcome') {
        return '/profile';
    }
    if (notif.orderId) {
        return `/order/${notif.orderId}`;
    }
    return '#';
  };


  if (isUserLoading || (loading && user)) {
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
            <Bell className="h-8 w-8" />
            <div>
                <h1 className="text-3xl font-bold font-headline">Notifications</h1>
                <p className="text-muted-foreground">Your latest updates and alerts.</p>
            </div>
        </div>
        <Button onClick={handleMarkAllAsRead} variant="outline" size="sm">
            <Check className="mr-2 h-4 w-4" />
            Mark all as read
        </Button>
      </div>
      
      <Card>
        <CardContent className="p-0">
          {notifications.length > 0 ? (
            <div className="divide-y">
              {notifications.map(notif => (
                <div key={notif.id} className={cn("p-4 transition-colors", !notif.read && "bg-primary/5")}>
                    <Link href={getLinkForNotification(notif)} className="block hover:bg-muted/20 rounded-md -m-2 p-2" onClick={() => !notif.read && handleMarkAsRead(notif.id)}>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                {!notif.read && <span className="flex h-2.5 w-2.5 translate-y-1.5 rounded-full bg-primary" />}
                                {getIconForType(notif.type)}
                                <div className="space-y-1">
                                    <p className="text-sm font-medium">{notif.message}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true }) : ''}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Link>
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

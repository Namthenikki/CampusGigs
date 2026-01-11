
"use client";

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, notFound, useParams } from 'next/navigation';
import { getFirestore, doc, onSnapshot, updateDoc, collection, addDoc, serverTimestamp, query, orderBy, writeBatch, getDoc } from 'firebase/firestore';
import type { Order, Message } from '@/lib/types';
import { Loader2, Send, Download, CheckCircle, Ban, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const db = getFirestore();
  const { toast } = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    
    if (!orderId) {
      notFound();
      return;
    }

    const orderRef = doc(db, 'orders', orderId as string);
    const orderUnsubscribe = onSnapshot(orderRef, (docSnap) => {
      if (docSnap.exists()) {
        const orderData = { id: docSnap.id, ...docSnap.data() } as Order;
        if (orderData.buyerId !== user.uid && orderData.sellerId !== user.uid) {
            toast({ variant: 'destructive', title: 'Access Denied', description: 'You are not authorized to view this order.' });
            router.push('/my-orders');
            return;
        }
        setOrder(orderData);
        setLoading(false);
      } else {
        notFound();
      }
    }, (error) => {
        console.error("Error fetching order:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not load order details.' });
        setLoading(false);
    });

    const messagesRef = collection(db, 'orders', orderId as string, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'));
    const messagesUnsubscribe = onSnapshot(q, (querySnapshot) => {
        const msgs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
        setMessages(msgs);
    });

    return () => {
      orderUnsubscribe();
      messagesUnsubscribe();
    };
  }, [db, orderId, user, authLoading, router, toast]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !order) return;

    setIsSubmitting(true);
    try {
        const userProfileRef = doc(db, 'users', user.uid);
        const userProfileSnap = await getDoc(userProfileRef);
        const senderName = userProfileSnap.data()?.name || 'New User';

        const batch = writeBatch(db);

        // 1. Add new message
        const messagesRef = doc(collection(db, 'orders', order.id, 'messages'));
        batch.set(messagesRef, {
            text: newMessage.trim(),
            senderId: user.uid,
            senderName: senderName,
            timestamp: serverTimestamp(),
        });
        
        // 2. Create notification for the other user
        const recipientId = user.uid === order.sellerId ? order.buyerId : order.sellerId;
        const notificationRef = doc(collection(db, 'notifications'));
        batch.set(notificationRef, {
            userId: recipientId,
            type: "new_message",
            message: `New message from ${senderName} about "${order.title}"`,
            orderId: order.id,
            read: false,
            createdAt: serverTimestamp()
        });

        await batch.commit();
        setNewMessage('');
    } catch (error) {
      console.error("Error sending message:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not send message.' });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleRequestUpdate = async (newStatus: 'in_progress' | 'rejected') => {
    if (!order || !user || user.uid !== order.sellerId) return;

    setIsUpdating(true);
    try {
        const batch = writeBatch(db);
        const orderRef = doc(db, 'orders', order.id);
        batch.update(orderRef, { status: newStatus });

        const notificationRef = doc(collection(db, 'notifications'));
        batch.set(notificationRef, {
            userId: order.buyerId,
            type: "order_update",
            message: `Your request for "${order.title}" was ${newStatus === 'in_progress' ? 'accepted' : 'declined'} by the seller.`,
            orderId: order.id,
            read: false,
            createdAt: serverTimestamp()
        });

        await batch.commit();
        toast({
            title: `Request ${newStatus === 'in_progress' ? 'Accepted' : 'Declined'}`,
            description: `The buyer has been notified.`,
        });
    } catch (error) {
        console.error("Error updating order:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not update order status.' });
    } finally {
        setIsUpdating(false);
    }
  };

  const handleMarkAsComplete = async () => {
    if (!order || !user || user.uid !== order.sellerId) return;

    const batch = writeBatch(db);
    const orderRef = doc(db, 'orders', order.id);
    batch.update(orderRef, { status: 'completed' });

    // Notify buyer
    const notificationRef = doc(collection(db, 'notifications'));
    batch.set(notificationRef, {
        userId: order.buyerId,
        type: "order_update",
        message: `The order "${order.title}" has been marked as complete by the seller.`,
        orderId: order.id,
        read: false,
        createdAt: serverTimestamp()
    });

    try {
        await batch.commit();
        toast({ title: 'Order Updated', description: 'The order has been marked as complete.' });
    } catch (error) {
        console.error("Error updating order:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not update order status.' });
    }
  };

  const isSeller = user?.uid === order?.sellerId;
  const isBuyer = user?.uid === order?.buyerId;
  
  if (loading || authLoading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (!order) {
    return notFound();
  }

  const isChatDisabled = order.status !== 'in_progress' && order.status !== 'completed';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
      <div className="lg:col-span-1 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Order Details</CardTitle>
            <CardDescription>Order placed on {order.createdAt ? format(order.createdAt.toDate(), 'PPP') : 'N/A'}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <h3 className="font-semibold text-lg">{order.title}</h3>
            <div className="flex justify-between items-center text-xl font-bold text-primary">
              <span>Total Price</span>
              <span>Rs.{order.price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Status</span>
              <Badge className={cn('capitalize', {
                  'bg-yellow-400/20 text-yellow-700 border-yellow-400/50': order.status === 'pending_approval',
                  'bg-purple-400/20 text-purple-700 border-purple-400/50': order.status === 'in_progress',
                  'bg-green-400/20 text-green-700 border-green-400/50': order.status === 'completed',
                  'bg-red-400/20 text-red-700 border-red-400/50': order.status === 'cancelled' || order.status === 'rejected',
              })} variant="outline">{order.status.replace('_', ' ')}</Badge>
            </div>
            {isSeller && order.status === 'in_progress' && (
                <Button onClick={handleMarkAsComplete} className="w-full">
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Mark as Complete
                </Button>
            )}
            {isBuyer && (
                 <Button className="w-full" variant="secondary" disabled={order.status !== 'completed'}>
                    <Download className="mr-2 h-4 w-4" />
                    Download Files
                </Button>
            )}
          </CardContent>
        </Card>
        {isBuyer && order.status === 'pending_approval' && (
            <Alert variant="default" className="bg-blue-50 border-blue-200 text-blue-800">
                <AlertTitle>Waiting for Approval</AlertTitle>
                <AlertDescription>The seller has been notified. You can chat with them once they accept your request.
                <p className="text-sm text-muted-foreground italic p-3 border-l-2 mt-2">
                    Your message: "{order.initialMessage}"
                </p>
                </AlertDescription>
            </Alert>
        )}
        {isBuyer && order.status === 'rejected' && (
             <Alert variant="destructive">
                <Ban className="h-4 w-4" />
                <AlertTitle>Request Declined</AlertTitle>
                <AlertDescription>The seller has declined this request. You can browse for other gigs.</AlertDescription>
            </Alert>
        )}
      </div>

      <div className="lg:col-span-2">
        <Card className="h-full flex flex-col">
            <CardHeader>
                <CardTitle className="font-headline">Conversation</CardTitle>
                <CardDescription>Chat with {isSeller ? order.buyerName : order.sellerName}</CardDescription>
            </CardHeader>

            {isSeller && order.status === 'pending_approval' && (
                 <div className="p-4 border-b">
                    <Card className="bg-muted/30">
                        <CardHeader>
                            <CardTitle className="text-lg">New Request from {order.buyerName}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className="text-sm text-muted-foreground italic p-3 border-l-4">
                                "{order.initialMessage}"
                            </p>
                            <div className="flex gap-2 justify-end">
                                <Button variant="destructive" onClick={() => handleRequestUpdate('rejected')} disabled={isUpdating}>
                                    {isUpdating ? <Loader2 className="h-4 w-4 animate-spin"/> : <ThumbsDown className="mr-2 h-4 w-4"/>}
                                    Decline
                                </Button>
                                <Button className="bg-green-600 hover:bg-green-700" onClick={() => handleRequestUpdate('in_progress')} disabled={isUpdating}>
                                     {isUpdating ? <Loader2 className="h-4 w-4 animate-spin"/> : <ThumbsUp className="mr-2 h-4 w-4"/>}
                                    Accept Order
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                 </div>
            )}
            
            <CardContent className="flex-1 overflow-y-auto p-4 pr-2 space-y-4 bg-muted/20">
                {messages.length > 0 ? (
                    messages.map(msg => (
                        <div key={msg.id} className={cn("flex items-end gap-2", msg.senderId === user?.uid ? "justify-end" : "justify-start")}>
                            {msg.senderId !== user?.uid && (
                                <Avatar className="h-8 w-8">
                                     <AvatarImage src={isSeller ? order.buyerPhoto || undefined : order.sellerPhoto || undefined} />
                                    <AvatarFallback>{msg.senderName?.charAt(0).toUpperCase() ?? '?'}</AvatarFallback>
                                </Avatar>
                            )}
                             <div className={cn("max-w-xs md:max-w-md p-3 rounded-lg", msg.senderId === user?.uid ? "bg-primary text-primary-foreground" : "bg-card border")}>
                                <p className="text-sm">{msg.text}</p>
                                <p className={cn("text-xs mt-1", msg.senderId === user?.uid ? "text-primary-foreground/70" : "text-muted-foreground")}>
                                    {msg.timestamp ? format(msg.timestamp.toDate(), 'p') : ''}
                                </p>
                             </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center text-muted-foreground py-8">
                      {order.status === 'pending_approval' && 'Once you accept the request, you can start chatting with the buyer.'}
                      {(order.status === 'in_progress' || order.status === 'completed') && 'Start the conversation!'}
                      {order.status === 'rejected' && 'This request was declined.'}
                    </div>
                )}
                 <div ref={messagesEndRef} />
            </CardContent>
            <div className="p-4 border-t">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                    <Input 
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={isChatDisabled ? "Chat is disabled for this order" : "Type your message..."}
                        disabled={isSubmitting || isChatDisabled}
                    />
                    <Button type="submit" disabled={isSubmitting || !newMessage.trim() || isChatDisabled}>
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        <span className="sr-only">Send</span>
                    </Button>
                </form>
            </div>
        </Card>
      </div>
    </div>
  );
}

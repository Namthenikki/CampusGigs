
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Send, Loader2, ShoppingCart } from 'lucide-react';
import type { Gig } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { getFirestore, writeBatch, doc, collection, serverTimestamp, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

const requestSchema = z.object({
  initialMessage: z.string().min(10, "Message must be at least 10 characters.").max(1000, "Message is too long."),
});

interface RequestServiceDialogProps {
  gig: Gig;
  disabled?: boolean;
}

export function RequestServiceDialog({ gig, disabled }: RequestServiceDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const db = getFirestore();
  const router = useRouter();

  const form = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      initialMessage: "",
    },
  });

  async function onSubmit(values: z.infer<typeof requestSchema>) {
    if (!user) {
        toast({ variant: 'destructive', title: 'Not Logged In', description: 'You must be logged in to request a service.' });
        return;
    }
    
    form.control.disabled = true;

    try {
      // Fetch the buyer's profile to get their name and photo
      const userProfileRef = doc(db, 'users', user.uid);
      const userProfileSnap = await getDoc(userProfileRef);
      const userProfile = userProfileSnap.data();

      const batch = writeBatch(db);
      
      const orderRef = doc(collection(db, 'orders'));
      batch.set(orderRef, {
        gigId: gig.id,
        buyerId: user.uid,
        buyerName: userProfile?.name || 'New User',
        buyerPhoto: userProfile?.avatarUrl || null,
        sellerId: gig.sellerId,
        sellerName: gig.sellerName,
        sellerPhoto: gig.sellerPhoto || null,
        title: gig.title,
        price: gig.price,
        status: 'pending_approval',
        createdAt: serverTimestamp(),
        initialMessage: values.initialMessage,
      });

      const notificationRef = doc(collection(db, 'notifications'));
      batch.set(notificationRef, {
          userId: gig.sellerId,
          type: "new_request",
          message: `${userProfile?.name || 'A new user'} requested your gig: "${gig.title}"`,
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
      setOpen(false);

    } catch (error) {
      console.error('Error requesting service:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to send request. Please try again.',
      });
    } finally {
      form.control.disabled = false;
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className='w-full' disabled={disabled}>
           {disabled ? (
              "This is your gig"
            ) : (
              <>
                <ShoppingCart className="mr-2 h-4 w-4" />
                Request Service (Rs.{gig.price.toFixed(2)})
              </>
            )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Describe your request</DialogTitle>
          <DialogDescription>
            Send a message to {gig.sellerName} with more details about your needs.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="initialMessage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Message</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={`Hi, I'm interested in your service for "${gig.title}". I'd like to...`}
                      className="resize-none min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setOpen(false)} disabled={form.control.disabled}>Cancel</Button>
              <Button type="submit" disabled={form.control.disabled}>
                {form.control.disabled ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Request <Send className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

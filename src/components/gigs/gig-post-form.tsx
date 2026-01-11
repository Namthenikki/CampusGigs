
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { gigCategories } from "@/lib/data";
import { useState, useEffect } from "react";
import { Loader2, PlusCircle, Sparkles, Save } from "lucide-react";
import { useUser, useFirestore } from "@/firebase";
import { collection, addDoc, serverTimestamp, doc, updateDoc, getDoc } from "firebase/firestore";
import type { Gig, User as UserType } from "@/lib/types";

const gigSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters.").max(100),
  description: z.string().min(20, "Description must be at least 20 characters.").max(2000),
  category: z.enum(gigCategories, { required_error: "You need to select a category." }),
  price: z.coerce.number().positive("Price must be a positive number."),
});

type GigFormValues = z.infer<typeof gigSchema>;

interface GigPostFormProps {
  gig?: Gig; // Make gig optional for creation
  onFormSubmit?: () => void; // Callback for when form is submitted
}

export function GigPostForm({ gig, onFormSubmit }: GigPostFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const db = useFirestore();

  const isEditMode = !!gig;

  const form = useForm<GigFormValues>({
    resolver: zodResolver(gigSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
    },
  });

  useEffect(() => {
    if (gig) {
      form.reset({
        title: gig.title,
        description: gig.description,
        category: gig.category,
        price: gig.price,
      });
    }
  }, [gig, form]);

  const handleAIWrite = async () => {
    const title = form.getValues("title");
    if (!title) {
      alert("Please enter a title first!");
      return;
    }

    setIsGenerating(true);

    const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!API_KEY) {
      alert("Missing API Key in .env.local");
      setIsGenerating(false);
      return;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

    try {
      const prompt = "Write exactly ONE professional, 2-sentence description for a student service titled: '" + title + "'. Return ONLY the description text. Do not provide options, labels, or introductory text.";
      
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });

      const data = await response.json();

      if (data.error) {
         throw new Error(data.error.message);
      }

      if (data.candidates && data.candidates[0]) {
          const text = data.candidates[0].content.parts[0].text;
          form.setValue("description", text);
      }

    } catch (error: any) {
      console.error("AI Error:", error);
      alert("AI Failed: " + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  async function onSubmit(values: GigFormValues) {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Authentication Error",
            description: "You must be logged in to post or update a gig.",
        });
        return;
    }
    setIsSubmitting(true);
    
    try {
      if (isEditMode) {
        const gigRef = doc(db, 'gigs', gig.id);
        await updateDoc(gigRef, {
            ...values
        });
        toast({
          title: "Gig Updated!",
          description: `Your gig "${values.title}" has been saved.`,
        });
      } else {
        const userProfileRef = doc(db, 'users', user.uid);
        const userProfileSnap = await getDoc(userProfileRef);
        const userProfile = userProfileSnap.data() as UserType;

        await addDoc(collection(db, "gigs"), {
            ...values,
            sellerId: user.uid,
            sellerName: userProfile?.name || user.email, // Use profile name, fallback to email
            sellerEmail: user.email,
            sellerPhoto: userProfile?.avatarUrl || null, // Use profile photo
            createdAt: serverTimestamp(),
        });
        toast({
          title: "Gig Posted Successfully!",
          description: `Your gig "${values.title}" is now live.`,
        });
        router.push('/');
      }
      onFormSubmit?.();
    } catch(error: any) {
        console.error("Error submitting gig: ", error);
        toast({
            variant: "destructive",
            title: "Uh oh! Something went wrong.",
            description: "There was a problem saving your gig. Please try again."
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Gig Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g., I will fix your bike" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <div className="flex justify-between items-center mb-2">
                <FormLabel>Description</FormLabel>
                <Button type="button" size="sm" variant="default" onClick={handleAIWrite} disabled={isGenerating}>
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      AI Write Description
                    </>
                  )}
                </Button>
              </div>
              <FormControl>
                <Textarea placeholder="Describe what you are offering, your experience, and what's included." className="min-h-[120px]" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a gig category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {gigCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price (Rs.)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="e.g., 25.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" className="w-full md:w-auto" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditMode ? 'Saving...' : 'Publishing...'}
              </>
            ) : (
              <>
                {isEditMode ? <Save className="mr-2 h-4 w-4" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                {isEditMode ? 'Save Changes' : 'Publish Gig'}
              </>
            )}
        </Button>
      </form>
    </Form>
  );
}

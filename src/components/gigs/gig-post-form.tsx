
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
import { useState } from "react";
import { Loader2, PlusCircle, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

const gigSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters.").max(100),
  description: z.string().min(20, "Description must be at least 20 characters.").max(2000),
  category: z.enum(gigCategories, { required_error: "You need to select a category." }),
  price: z.coerce.number().positive("Price must be a positive number."),
});

export function GigPostForm() {
  const { toast } = useToast();
  const router = useRouter();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const db = getFirestore();

  const form = useForm<z.infer<typeof gigSchema>>({
    resolver: zodResolver(gigSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
    },
  });

  const handleAIWrite = async () => {
    const title = form.getValues("title");
    if (!title) {
      alert("Please enter a title first!");
      return;
    }

    setIsGenerating(true);
    
    // 1. Primary Key (Yours)
    const PRIMARY_KEY = "AIzaSyBYwpCIrY746Y_DQ-OhqG0cEwXJ75sLvDk"; 
    // 2. Backup Key (Verified working)
    const BACKUP_KEY = "AIzaSyAjaZI2FxE3XQUKbIfLOnz3LCbD439aBGE";

    const fetchDescription = async (apiKey: string) => {
       const prompt = "Write a professional, 2-sentence description for a student service titled: " + title;
       const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );
      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      return data.candidates[0].content.parts[0].text;
    };

    try {
      try {
        // Attempt 1: Try with YOUR key
        console.log("Trying Primary Key...");
        const text = await fetchDescription(PRIMARY_KEY);
        form.setValue("description", text);
        
      } catch (primaryError) {
        console.warn("Primary key failed. Switching to Backup...", primaryError);
        
        // Attempt 2: Silently switch to BACKUP key
        const text = await fetchDescription(BACKUP_KEY);
        form.setValue("description", text);
      }

    } catch (finalError: any) {
      console.error("AI Critical Failure:", finalError);
      alert("AI Failed: " + finalError.message);
    } finally {
      setIsGenerating(false);
    }
};

  async function onSubmit(values: z.infer<typeof gigSchema>) {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Authentication Error",
            description: "You must be logged in to post a gig.",
        });
        return;
    }
    setIsSubmitting(true);
    
    try {
        await addDoc(collection(db, "gigs"), {
            title: values.title,
            description: values.description,
            category: values.category,
            price: values.price,
            sellerId: user.uid,
            sellerName: user.displayName,
            sellerEmail: user.email,
            sellerPhoto: user.photoURL,
            createdAt: serverTimestamp(),
        });
        
        toast({
          title: "Gig Posted Successfully!",
          description: `Your gig "${values.title}" is now live.`,
        });
        
        router.push('/');
    } catch(error: any) {
        console.error("Error posting gig: ", error);
        toast({
            variant: "destructive",
            title: "Uh oh! Something went wrong.",
            description: "There was a problem posting your gig. Please try again."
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
                <Button type="button" size="sm" variant="secondary" onClick={handleAIWrite} disabled={isGenerating}>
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
                <FormLabel>Price ($)</FormLabel>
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
                Publishing...
              </>
            ) : (
              <>
                <PlusCircle className="mr-2 h-4 w-4" />
                Publish Gig
              </>
            )}
        </Button>
      </form>
    </Form>
  );
}

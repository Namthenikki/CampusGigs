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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { gigCategories } from "@/lib/data";
import { useState } from "react";
import { Loader2, PlusCircle } from "lucide-react";

const gigSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters.").max(100),
  companyName: z.string().min(2, "Company name is required.").max(50),
  description: z.string().min(20, "Description must be at least 20 characters.").max(2000),
  category: z.enum(gigCategories, { required_error: "You need to select a category." }),
  payRate: z.coerce.number().positive("Pay rate must be a positive number."),
  payType: z.enum(["hourly", "fixed"], { required_error: "You need to select a pay type." }),
  contact: z.string().email("Please enter a valid email address."),
});

export function GigPostForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof gigSchema>>({
    resolver: zodResolver(gigSchema),
    defaultValues: {
      title: "",
      companyName: "",
      description: "",
      payRate: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof gigSchema>) {
    setIsSubmitting(true);
    // Simulate API call to post gig
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log("New Gig Data:", values);
    
    toast({
      title: "Gig Posted Successfully!",
      description: `Your gig "${values.title}" is now live.`,
    });
    
    setIsSubmitting(false);
    router.push('/');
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
                <Input placeholder="e.g., Library Assistant" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="companyName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Department / Company Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Campus Library" {...field} />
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
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe the responsibilities, requirements, and benefits of the gig." className="min-h-[120px]" {...field} />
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
            name="payRate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pay Rate ($)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="e.g., 15.50" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="payType"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Pay Type</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-6"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="hourly" />
                    </FormControl>
                    <FormLabel className="font-normal">Hourly</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="fixed" />
                    </FormControl>
                    <FormLabel className="font-normal">Fixed Price</FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="contact"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Contact Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="e.g., hiring@department.edu" {...field} />
              </FormControl>
              <FormDescription>This email will be used for applications.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full md:w-auto" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Posting...
              </>
            ) : (
              <>
                <PlusCircle className="mr-2 h-4 w-4" />
                Post Gig
              </>
            )}
        </Button>
      </form>
    </Form>
  );
}


"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";
import type { User } from '@/lib/types';
import { getFirestore, doc, updateDoc } from "firebase/firestore";
import { useUser } from "@/firebase";
import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  availability: z.string().optional(),
  skills: z.array(z.object({ value: z.string().min(1, "Skill cannot be empty.") })).optional(),
  experience: z.array(z.object({ value: z.string().min(1, "Experience cannot be empty.") })).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface EditProfileDialogProps {
  user: User;
  children: React.ReactNode;
}

export function EditProfileDialog({ user, children }: EditProfileDialogProps) {
  const { toast } = useToast();
  const db = getFirestore();
  const { user: authUser } = useUser();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name || "",
      availability: user.availability || "",
      skills: user.skills?.map(skill => ({ value: skill })) || [],
      experience: user.experience?.map(exp => ({ value: exp })) || [],
    },
  });

  const { fields: skillFields, append: appendSkill, remove: removeSkill } = useFieldArray({
    control: form.control,
    name: "skills",
  });

  const { fields: experienceFields, append: appendExperience, remove: removeExperience } = useFieldArray({
    control: form.control,
    name: "experience",
  });
  
  useEffect(() => {
    if (open) {
      form.reset({
        name: user.name || "",
        availability: user.availability || "",
        skills: user.skills?.map(skill => ({ value: skill })) || [],
        experience: user.experience?.map(exp => ({ value: exp })) || [],
      });
    }
  }, [user, open, form]);

  async function onSubmit(values: ProfileFormValues) {
    if (!authUser) {
        toast({ variant: "destructive", title: "Authentication Error", description: "You are not logged in." });
        return;
    }
    setIsSubmitting(true);

    try {
        const userRef = doc(db, 'users', authUser.uid);
        await updateDoc(userRef, {
            name: values.name,
            availability: values.availability,
            skills: values.skills?.map(s => s.value),
            experience: values.experience?.map(e => e.value),
        });

        toast({
            title: "Profile Updated",
            description: "Your profile has been saved successfully.",
        });
        setOpen(false);

    } catch (error) {
        console.error("Error updating profile:", error);
        toast({ variant: "destructive", title: "Error", description: "Failed to update profile. Please try again." });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Edit Your Profile</DialogTitle>
          <DialogDescription>
            Keep your information up to date to attract the best gigs.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-h-[70vh] overflow-y-auto pr-4">
            
            <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={user.avatarUrl || undefined} />
                  <AvatarFallback>{user.name?.charAt(0).toUpperCase() ?? 'U'}</AvatarFallback>
                </Avatar>
                <div className="text-sm text-muted-foreground">
                    Profile pictures are managed via your Google account.
                </div>
            </div>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your full name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="availability"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Availability</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Weekends, 10-15 hrs/week" {...field} />
                  </FormControl>
                   <FormDescription>Let others know when you're free to work.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel>Skills</FormLabel>
              <div className="space-y-2 mt-2">
                {skillFields.map((field, index) => (
                  <div key={field.id} className="flex items-center gap-2">
                    <FormField
                      control={form.control}
                      name={`skills.${index}.value`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input placeholder="e.g., Python" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="button" variant="destructive" size="icon" onClick={() => removeSkill(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => appendSkill({ value: "" })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Skill
              </Button>
            </div>
            
            <div>
              <FormLabel>Experience</FormLabel>
               <div className="space-y-2 mt-2">
                {experienceFields.map((field, index) => (
                  <div key={field.id} className="flex items-center gap-2">
                    <FormField
                      control={form.control}
                      name={`experience.${index}.value`}
                      render={({ field }) => (
                         <FormItem className="flex-1">
                          <FormControl>
                            <Textarea placeholder="e.g., Cashier at Campus Cafe (2022-2023)" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="button" variant="destructive" size="icon" onClick={() => removeExperience(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => appendExperience({ value: "" })}>
                 <PlusCircle className="mr-2 h-4 w-4" /> Add Experience
              </Button>
            </div>

            <DialogFooter className="sticky bottom-0 bg-background py-4 border-t mt-6">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

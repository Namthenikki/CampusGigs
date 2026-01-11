
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import type { User as UserType } from '@/lib/types';

import { User, Briefcase, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserProfile } from "@/components/profile/user-profile";
import { UserGigs } from '@/components/profile/user-gigs';

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const db = useFirestore();

  const [profile, setProfile] = useState<UserType | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    // If auth is done loading and there's no user, redirect to login.
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    // If we have a user, subscribe to their profile document.
    if (user && db) {
      setLoadingProfile(true);
      const docRef = doc(db, "users", user.uid);
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserType);
        } else {
          // This case might occur briefly if the user document is still being created after signup.
          console.log("No such document!");
          setProfile(null);
        }
        setLoadingProfile(false);
      }, (error) => {
        console.error("Error fetching user profile:", error);
        setLoadingProfile(false);
      });

      return () => unsubscribe(); // Cleanup listener on component unmount
    } else if (!isUserLoading) {
      // If auth is done and we still don't have a user, stop loading.
        setLoadingProfile(false);
    }
  }, [user, db, isUserLoading]);


  if (isUserLoading || loadingProfile) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!profile || !user) {
      // This might be shown if the profile doc doesn't exist or if not logged in.
       return (
        <div className="flex justify-center items-center h-64">
            <p>Could not load user profile. Please try logging in again.</p>
        </div>
       )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">Manage your information and track your applications.</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="profile">
            <User className="mr-2 h-4 w-4" />
            My Info
          </TabsTrigger>
          <TabsTrigger value="gigs">
            <Briefcase className="mr-2 h-4 w-4" />
            Your Gigs
          </TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-6">
          <UserProfile user={profile} />
        </TabsContent>
        <TabsContent value="gigs" className="mt-6">
          <UserGigs userId={user.uid} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

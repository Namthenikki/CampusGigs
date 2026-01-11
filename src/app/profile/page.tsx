
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import type { User as UserType } from '@/lib/types';

import { User, FileText, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserProfile } from "@/components/profile/user-profile";
import { ApplicationHistory } from "@/components/profile/application-history";
import { userApplications } from "@/lib/data"; // Keep mock data for now

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const db = getFirestore();

  const [profile, setProfile] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserType);
        } else {
          console.warn("No user profile found, redirecting to create one.");
          // This case may happen if document creation failed or is slow
          // For now, we will assume signup page handles it.
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProfile();
    }
  }, [user, db]);

  if (authLoading || loading || !profile) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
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
          <TabsTrigger value="applications">
            <FileText className="mr-2 h-4 w-4" />
            Application History
          </TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-6">
          <UserProfile user={profile} />
        </TabsContent>
        <TabsContent value="applications" className="mt-6">
          <ApplicationHistory applications={userApplications} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

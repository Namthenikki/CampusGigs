
"use client";

import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Mail, Clock, Loader2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { EditProfileDialog } from './edit-profile-dialog';

interface UserProfileProps {
  user: User | null;
}

export function UserProfile({ user }: UserProfileProps) {
  const searchParams = useSearchParams();
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      setIsNewUser(true);
    }
  }, [searchParams]);

  const closeWelcomeDialog = () => {
    setIsNewUser(false);
    // Optionally remove the query param from URL
    window.history.replaceState({}, '', '/profile');
  };

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <div className="flex justify-center items-center h-48">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <Dialog open={isNewUser} onOpenChange={setIsNewUser}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">Welcome to CampusGigs!</DialogTitle>
            <DialogDescription>
              Your profile has been created. Please take a moment to fill out your details to get the best gig recommendations.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <EditProfileDialog user={user}>
                <Button onClick={closeWelcomeDialog}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Profile
                </Button>
            </EditProfileDialog>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20 border-4 border-primary/20 dark:border-slate-700">
              <AvatarImage src={user.avatarUrl || undefined} alt={user.name} data-ai-hint="person portrait" />
              <AvatarFallback>{user.name?.charAt(0).toUpperCase() ?? 'U'}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-2xl font-headline">{user.name || 'New User'}</CardTitle>
              <CardDescription className="flex items-center gap-2">
                <Mail className="h-4 w-4" /> {user.email}
              </CardDescription>
              {user.availability && (
                <CardDescription className="flex items-center gap-2 mt-1">
                  <Clock className="h-4 w-4" /> {user.availability}
                </CardDescription>
              )}
            </div>
          </div>
          <EditProfileDialog user={user}>
            <Button variant="outline">
              <Edit className="mr-2 h-4 w-4" />
              Edit Profile
            </Button>
          </EditProfileDialog>
        </CardHeader>
        <CardContent className="space-y-6 pt-4">
          <div>
            <h3 className="text-lg font-semibold font-headline mb-3">Skills</h3>
            {user.skills?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {user.skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-base py-1 px-3">{skill}</Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Click 'Edit Profile' to add your skills.</p>
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold font-headline mb-3">Experience</h3>
            {user.experience?.length > 0 ? (
               <ul className="space-y-2 list-inside text-muted-foreground">
                {user.experience.map((exp, index) => (
                  <li key={index} className="pl-2">{exp}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Click 'Edit Profile' to add your experience.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
}


"use client";

import Link from 'next/link';
import { Briefcase, User, LogOut, PlusCircle, LogIn, ShoppingCart, Bell, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser, useFirestore } from '@/firebase';
import { getAuth } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { ThemeToggleButton } from '../theme-toggle';

export function Header() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const db = useFirestore();
  const [unreadNotifications, setUnreadNotifications] = useState(0);


  useEffect(() => {
    if (user && db) {
      const notificationsRef = collection(db, 'notifications');
      const q = query(notificationsRef, where('userId', '==', user.uid), where('read', '==', false));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setUnreadNotifications(snapshot.size);
      }, (error) => {
        console.error("Error fetching unread notifications:", error);
      });

      return () => unsubscribe();
    }
  }, [user, db]);


  const handleLogout = async () => {
    const auth = getAuth();
    await auth.signOut();
    router.push('/');
  };

  const handleProtectedLink = (path: string) => {
    if (user) {
      router.push(path);
    } else {
      router.push('/login');
    }
  };

  return (
    <header className="bg-card shadow-sm sticky top-0 z-40">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Briefcase className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold font-headline text-foreground">CampusGigs</span>
        </Link>
        <nav className="hidden md:flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/">All Gigs</Link>
          </Button>
          <Button variant="ghost" onClick={() => handleProtectedLink('/gigs/post')}>Post a Gig</Button>
          {user && (
            <>
                <Button variant="ghost" asChild>
                  <Link href="/my-orders">My Orders</Link>
                </Button>
                <Button variant="ghost" asChild>
                  <Link href="/profile">My Profile</Link>
                </Button>
            </>
          )}
        </nav>
        <div className="flex items-center gap-2">
           <ThemeToggleButton />
           {user && (
            <>
              <Button onClick={() => router.push('/inbox')} variant="ghost" size="icon">
                <MessageCircle className="h-5 w-5" />
              </Button>
              <Button onClick={() => router.push('/notifications')} variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-accent text-xs items-center justify-center text-accent-foreground">{unreadNotifications}</span>
                  </span>
                )}
              </Button>
            </>
           )}
          <Button onClick={() => handleProtectedLink('/gigs/post')} className="hidden sm:flex" variant="outline">
              <PlusCircle className="mr-2 h-4 w-4" />
              Post a Gig
          </Button>
          {isUserLoading ? (
             <Avatar className="h-10 w-10 border-2 border-primary/50">
                <AvatarFallback>CG</AvatarFallback>
             </Avatar>
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10 border-2 border-primary/50 dark:border-slate-700">
                    <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                    <AvatarFallback>{user.displayName?.charAt(0).toUpperCase() ?? user.email?.charAt(0).toUpperCase() ?? 'U'}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.displayName || user.email}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="md:hidden cursor-pointer">
                   <Link href="/">
                      All Gigs
                   </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleProtectedLink('/gigs/post')} className="md:hidden cursor-pointer">
                   <div className="flex items-center">
                     Post a Gig
                   </div>
                </DropdownMenuItem>
                 <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/my-orders">
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    My Orders
                  </Link>
                </DropdownMenuItem>
                 <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/inbox">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Inbox
                  </Link>
                </DropdownMenuItem>
                 <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/notifications">
                    <Bell className="mr-2 h-4 w-4" />
                    Notifications 
                    {unreadNotifications > 0 && <span className="ml-auto text-xs bg-accent text-accent-foreground rounded-full px-2">{unreadNotifications}</span>}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer">
                  <Link href="/profile">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className='cursor-pointer'>
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild>
              <Link href="/login">
                <LogIn className="mr-2 h-4 w-4" />
                Sign In
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

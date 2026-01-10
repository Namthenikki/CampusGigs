
"use client";

import Link from 'next/link';
import { Briefcase, User, LogOut, PlusCircle, LogIn, ShoppingCart } from 'lucide-react';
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
import { useAuth, getFirebaseAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export function Header() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    const auth = getFirebaseAuth();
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
          <Button onClick={() => handleProtectedLink('/gigs/post')} className="hidden sm:flex" variant="outline">
              <PlusCircle className="mr-2 h-4 w-4" />
              Post a Gig
          </Button>
          {loading ? (
             <Avatar className="h-10 w-10 border-2 border-primary/50">
                <AvatarFallback>CG</AvatarFallback>
             </Avatar>
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10 border-2 border-primary/50">
                    <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                    <AvatarFallback>{user.displayName?.charAt(0) ?? 'U'}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.displayName}</p>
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

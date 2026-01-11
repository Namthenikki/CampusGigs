
"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Edit } from 'lucide-react';
import type { Gig } from '@/lib/types';
import { GigPostForm } from '../gigs/gig-post-form';

interface EditGigDialogProps {
  gig: Gig;
  onGigUpdated: () => void;
}

export function EditGigDialog({ gig, onGigUpdated }: EditGigDialogProps) {
  const [open, setOpen] = useState(false);

  const handleFormSubmit = () => {
    onGigUpdated();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit className="mr-2 h-4 w-4" /> Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Edit Gig</DialogTitle>
          <DialogDescription>
            Make changes to your gig listing below.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <GigPostForm gig={gig} onFormSubmit={handleFormSubmit} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

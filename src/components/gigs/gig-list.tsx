import type { Gig } from '@/lib/types';
import { GigCard } from '@/components/gigs/gig-card';
import { Briefcase } from 'lucide-react';

interface GigListProps {
  gigs: Gig[];
}

export function GigList({ gigs }: GigListProps) {
  if (gigs.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground bg-card rounded-lg border border-dashed">
        <Briefcase className="mx-auto h-12 w-12" />
        <h3 className="mt-4 text-xl font-semibold">No Gigs Found</h3>
        <p className="mt-2">Try adjusting your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {gigs.map((gig) => (
        <GigCard key={gig.id} gig={gig} />
      ))}
    </div>
  );
}

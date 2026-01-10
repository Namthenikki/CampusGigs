"use client";

import { useState } from 'react';
import { GigFilters } from '@/components/gigs/gig-filters';
import { GigList } from '@/components/gigs/gig-list';
import { RecommendedGigs } from '@/components/gigs/recommended-gigs';
import { gigs as allGigs, gigCategories } from '@/lib/data';
import type { Gig } from '@/lib/types';

export default function Home() {
  const [filteredGigs, setFilteredGigs] = useState<Gig[]>(allGigs);

  const handleFilterChange = (filters: { searchTerm: string; category: string }) => {
    let newGigs = allGigs;

    if (filters.searchTerm) {
      newGigs = newGigs.filter(gig => 
        gig.title.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        gig.description.toLowerCase().includes(filters.searchTerm.toLowerCase())
      );
    }

    if (filters.category && filters.category !== 'All') {
      newGigs = newGigs.filter(gig => gig.category === filters.category);
    }

    setFilteredGigs(newGigs);
  };

  return (
    <div className="space-y-12">
      <section className="text-center py-8">
        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Find Your Next Gig</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Discover opportunities on and off campus to earn, learn, and grow.
        </p>
      </section>

      <section>
        <RecommendedGigs />
      </section>

      <section className="space-y-8">
        <h2 className="text-3xl font-bold font-headline">All Gigs</h2>
        <GigFilters categories={gigCategories} onFilterChange={handleFilterChange} />
        <GigList gigs={filteredGigs} />
      </section>
    </div>
  );
}

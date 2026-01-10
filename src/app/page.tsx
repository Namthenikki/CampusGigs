"use client";

import { useState, useEffect } from 'react';
import { GigFilters } from '@/components/gigs/gig-filters';
import { GigList } from '@/components/gigs/gig-list';
import { RecommendedGigs } from '@/components/gigs/recommended-gigs';
import { gigCategories } from '@/lib/data';
import type { Gig } from '@/lib/types';
import { collection, getDocs, getFirestore, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [allGigs, setAllGigs] = useState<Gig[]>([]);
  const [filteredGigs, setFilteredGigs] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);
  const db = getFirestore();

  useEffect(() => {
    const fetchGigs = async () => {
      setLoading(true);
      try {
        const gigsCollection = collection(db, 'gigs');
        const q = query(gigsCollection, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const gigsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Gig));
        setAllGigs(gigsData);
        setFilteredGigs(gigsData);
      } catch (error) {
        console.error("Error fetching gigs: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchGigs();
  }, [db]);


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
        <RecommendedGigs gigs={allGigs.slice(0, 5)} loading={loading} />
      </section>

      <section className="space-y-8">
        <h2 className="text-3xl font-bold font-headline">All Gigs</h2>
        <GigFilters categories={gigCategories} onFilterChange={handleFilterChange} />
        {loading ? (
           <div className="flex justify-center items-center h-64">
             <Loader2 className="h-8 w-8 animate-spin text-primary" />
           </div>
        ) : (
          <GigList gigs={filteredGigs} />
        )}
      </section>
    </div>
  );
}

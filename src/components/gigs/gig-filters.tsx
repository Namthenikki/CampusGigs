"use client";

import { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from 'lucide-react';
import type { GigCategory } from '@/lib/types';

interface GigFiltersProps {
  categories: GigCategory[];
  onFilterChange: (filters: { searchTerm: string; category: string }) => void;
}

export function GigFilters({ categories, onFilterChange }: GigFiltersProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const handler = setTimeout(() => {
      onFilterChange({ searchTerm, category });
    }, 300); // Debounce search input

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm, category, onFilterChange]);

  return (
    <div className="flex flex-col md:flex-row gap-4 p-4 bg-card rounded-lg shadow-sm border">
      <div className="relative flex-grow">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search by keyword, company, etc."
          className="pl-10 h-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search for gigs"
        />
      </div>
      <Select value={category} onValueChange={setCategory}>
        <SelectTrigger className="w-full md:w-[220px] h-10">
          <SelectValue placeholder="All Categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Categories</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

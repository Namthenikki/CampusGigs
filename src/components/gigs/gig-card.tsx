import Link from 'next/link';
import type { Gig } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DollarSign, ArrowRight } from 'lucide-react';

interface GigCardProps {
  gig: Gig;
}

export function GigCard({ gig }: GigCardProps) {
  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow duration-300 bg-card">
      <CardHeader>
        <div className="flex justify-between items-start gap-4">
          <CardTitle className="font-headline text-lg">{gig.title}</CardTitle>
          <Badge variant="secondary">{gig.category}</Badge>
        </div>
        <CardDescription>{gig.companyName}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="line-clamp-3 text-sm text-muted-foreground">
          {gig.description}
        </p>
      </CardContent>
      <CardFooter className="flex justify-between items-center border-t pt-4">
        <div className="flex items-center gap-2 font-semibold text-primary">
          <DollarSign className="h-5 w-5" />
          <span>{gig.payRate.toFixed(2)} / {gig.payType}</span>
        </div>
        <Button asChild variant="default" size="sm">
          <Link href={`/gigs/${gig.id}`}>
            View Details
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

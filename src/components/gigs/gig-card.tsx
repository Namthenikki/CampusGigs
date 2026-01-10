import Link from 'next/link';
import type { Gig } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DollarSign } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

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
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <p className="line-clamp-3 text-sm text-muted-foreground h-[60px]">
          {gig.description}
        </p>
         <div className="flex items-center gap-2 font-semibold text-primary">
          <DollarSign className="h-5 w-5" />
          <span>Starting at ${gig.price.toFixed(2)}</span>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center border-t pt-4">
        <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
                <AvatarImage src={gig.sellerPhoto || undefined} alt={gig.sellerName} />
                <AvatarFallback>{gig.sellerName?.charAt(0) ?? 'U'}</AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">{gig.sellerName}</span>
        </div>
        <Button asChild variant="default" size="sm">
          <a href={`mailto:${gig.sellerEmail}`}>
            Contact Seller
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}

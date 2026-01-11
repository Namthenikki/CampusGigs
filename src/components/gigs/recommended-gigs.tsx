
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '../ui/button';
import { ArrowRight, Star } from 'lucide-react';
import type { Gig } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

interface RecommendedGigsProps {
    gigs: Gig[];
    loading: boolean;
}

export function RecommendedGigs({ gigs, loading }: RecommendedGigsProps) {

  if (loading) {
      return (
          <section className="space-y-4">
              <div className="flex items-center gap-2">
                  <Star className="text-accent fill-current" />
                  <h2 className="text-2xl font-bold font-headline">Recommended For You</h2>
              </div>
              <div className="flex space-x-4">
                  <Skeleton className="h-48 w-1/3" />
                  <Skeleton className="h-48 w-1/3" />
                  <Skeleton className="h-48 w-1/3" />
              </div>
          </section>
      )
  }

  if (gigs.length === 0) {
      return null;
  }
  
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Star className="text-accent fill-current" />
        <h2 className="text-2xl font-bold font-headline">Recommended For You</h2>
      </div>
      <Carousel
        opts={{
          align: "start",
          loop: gigs.length > 2,
        }}
        className="w-full"
      >
        <CarouselContent>
          {gigs.map((gig) => (
            <CarouselItem key={gig.id} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1">
                <Card className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                        <CardTitle className="font-headline text-lg line-clamp-1">{gig.title}</CardTitle>
                        <Badge variant="outline" className="text-accent-foreground bg-accent/20 border-accent/50">{gig.category}</Badge>
                    </div>
                    <CardDescription>{gig.sellerName}</CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <p className="line-clamp-2 text-sm text-muted-foreground h-10">
                      {gig.description}
                    </p>
                    <div className='flex justify-between items-center'>
                        <div className="font-semibold text-primary">
                            Rs.{gig.price.toFixed(2)}
                        </div>
                        <Button asChild size="sm" variant="secondary">
                            <a href={`mailto:${gig.sellerEmail}`}>
                                Contact <ArrowRight className="ml-2 h-4 w-4" />
                            </a>
                        </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden sm:flex" />
        <CarouselNext className="hidden sm:flex" />
      </Carousel>
    </section>
  );
}

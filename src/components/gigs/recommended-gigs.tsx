import { gigs } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '../ui/button';
import { ArrowRight, Star } from 'lucide-react';

// In a real application, this would be a server component that calls an AI flow.
// For demonstration purposes, we are simulating this by taking the first 3 gigs.
async function getRecommendedGigs() {
  // const recommended = await runAiFlow(currentUser);
  return gigs.slice(0, 5);
}

export async function RecommendedGigs() {
  const recommendedGigs = await getRecommendedGigs();

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Star className="text-accent fill-current" />
        <h2 className="text-2xl font-bold font-headline">Recommended For You</h2>
      </div>
      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent>
          {recommendedGigs.map((gig) => (
            <CarouselItem key={gig.id} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1">
                <Card className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                        <CardTitle className="font-headline text-lg line-clamp-1">{gig.title}</CardTitle>
                        <Badge variant="outline" className="text-accent-foreground bg-accent/20 border-accent/50">{gig.category}</Badge>
                    </div>
                    <CardDescription>{gig.companyName}</CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <p className="line-clamp-2 text-sm text-muted-foreground h-10">
                      {gig.description}
                    </p>
                    <div className='flex justify-between items-center'>
                        <div className="font-semibold text-primary">
                            ${gig.payRate}/{gig.payType}
                        </div>
                        <Button asChild size="sm" variant="secondary">
                            <Link href={`/gigs/${gig.id}`}>
                                View <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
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

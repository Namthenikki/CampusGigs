import { gigs } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DollarSign, Briefcase } from 'lucide-react';
import { notFound } from 'next/navigation';
import { GigApplicationDialog } from '@/components/gigs/gig-application-dialog';

interface GigPageProps {
  params: {
    id: string;
  };
}

export default function GigPage({ params }: GigPageProps) {
    // This is using mock data. In a real app, you would fetch this from Firestore.
  const gig = {
      id: '1',
      title: 'I will design your club poster',
      description: 'Professional and eye-catching posters for your campus club or event. I will work with you to create a design that stands out and gets noticed. Fast turnaround and unlimited revisions.',
      category: 'Design' as const,
      price: 50.00,
      sellerId: 'seller-1',
      sellerName: 'Jane Doe',
      sellerEmail: 'jane@campus.edu',
  };


  if (!gig) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="overflow-hidden">
        <CardHeader className="bg-muted/50 p-6">
            <div className='flex flex-col sm:flex-row justify-between sm:items-center gap-4'>
                <div>
                    <Badge variant="secondary" className="mb-2">{gig.category}</Badge>
                    <CardTitle className="text-3xl font-headline">{gig.title}</CardTitle>
                    <CardDescription className="text-lg">{gig.sellerName}</CardDescription>
                </div>
                <div className="flex-shrink-0">
                    <GigApplicationDialog gigId={gig.id} gigTitle={gig.title} />
                </div>
            </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="flex items-center gap-3 p-4 bg-secondary/50 rounded-lg">
              <div className="p-2 bg-primary/10 rounded-md">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-muted-foreground">Pricing</p>
                <p className="font-semibold text-lg">Starting at ${gig.price.toFixed(2)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-secondary/50 rounded-lg">
              <div className="p-2 bg-primary/10 rounded-md">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-muted-foreground">Contact</p>
                <p className="font-semibold text-lg">{gig.sellerEmail}</p>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-headline font-semibold mb-2">Service Description</h3>
            <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap">
              {gig.description}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

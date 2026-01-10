import { gigs } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DollarSign, Briefcase, Tag } from 'lucide-react';
import { notFound } from 'next/navigation';
import { GigApplicationDialog } from '@/components/gigs/gig-application-dialog';

interface GigPageProps {
  params: {
    id: string;
  };
}

export default function GigPage({ params }: GigPageProps) {
  const gig = gigs.find((g) => g.id === params.id);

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
                    <CardDescription className="text-lg">{gig.companyName}</CardDescription>
                </div>
                <div className="flex-shrink-0">
                    <GigApplicationDialog gig={gig} />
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
                <p className="text-muted-foreground">Pay Rate</p>
                <p className="font-semibold text-lg">${gig.payRate.toFixed(2)} / {gig.payType}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-secondary/50 rounded-lg">
              <div className="p-2 bg-primary/10 rounded-md">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-muted-foreground">Contact</p>
                <p className="font-semibold text-lg">{gig.contact}</p>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-xl font-headline font-semibold mb-2">Job Description</h3>
            <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap">
              {gig.description}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { GigPostForm } from '@/components/gigs/gig-post-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function PostGigPage() {
  return (
    <div className="max-w-2xl mx-auto">
        <Card>
            <CardHeader>
                <CardTitle className="text-3xl font-headline">Post a New Gig</CardTitle>
                <CardDescription>
                    Fill out the form below to create a new gig listing for students.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <GigPostForm />
            </CardContent>
        </Card>
    </div>
  );
}

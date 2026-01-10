import type { Application } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { Button } from '../ui/button';
import { ArrowRight } from 'lucide-react';

interface ApplicationHistoryProps {
  applications: Application[];
}

const statusColors = {
  Submitted: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  Viewed: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  Accepted: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  Rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

export function ApplicationHistory({ applications }: ApplicationHistoryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">My Applications</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gig Title</TableHead>
              <TableHead>Date Submitted</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((app) => (
              <TableRow key={app.id}>
                <TableCell className="font-medium">{app.gigTitle}</TableCell>
                <TableCell>{app.submittedAt.toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={cn("border-0", statusColors[app.status])}>
                    {app.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                    <Button asChild variant="ghost" size="sm">
                        <Link href={`/gigs/${app.gigId}`}>
                            View Gig
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}


import type { Order, OrderStatus } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Button } from '../ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface OrderListProps {
  orders: Order[];
  listType: 'purchase' | 'sale';
}

const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

export function OrderList({ orders, listType }: OrderListProps) {
  const cardTitle = listType === 'purchase' ? 'My Purchases' : 'My Sales';
  const cardDescription = listType === 'purchase' ? 'Gigs you have ordered.' : 'Gigs you have sold.';

  if (orders.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">{cardTitle}</CardTitle>
                <CardDescription>{cardDescription}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-center py-10 text-muted-foreground">
                    <p>No orders to display.</p>
                </div>
            </CardContent>
        </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">{cardTitle}</CardTitle>
        <CardDescription>{cardDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gig Title</TableHead>
              {listType === 'sale' && <TableHead>Buyer</TableHead>}
              <TableHead>Order Date</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.title}</TableCell>
                {listType === 'sale' && <TableCell>{order.buyerName}</TableCell>}
                <TableCell>
                  {order.createdAt ? format(order.createdAt.toDate(), 'PPP') : 'N/A'}
                </TableCell>
                <TableCell>${order.price.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={cn("border-0 capitalize", statusColors[order.status])}>
                    {order.status}
                  </Badge>
                </TableCell>
                 <TableCell className="text-right">
                    <Button asChild variant="secondary" size="sm">
                        <Link href={`/order/${order.id}`}>
                            Open Order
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

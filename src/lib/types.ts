
import type { Timestamp } from 'firebase/firestore';

export interface User {
  id: string;
  name: string;
  avatarUrl?: string;
  email: string;
  skills: string[];
  experience: string[];
  availability: string;
}

export type GigCategory = 'Design' | 'Tech' | 'Photography' | 'Writing' | 'Marketing' | 'Academic' | 'Errands' | 'Creative' | 'Video Editing';

export interface Gig {
  id: string;
  title: string;
  description: string;
  category: GigCategory;
  price: number;
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  sellerPhoto?: string;
  createdAt: Timestamp;
}

export interface Application {
  id: string;
  gigId: string;
  gigTitle: string;
  submittedAt: Date;
  status: 'Submitted' | 'Viewed' | 'Accepted' | 'Rejected';
}

export type OrderStatus = 'pending_approval' | 'in_progress' | 'completed' | 'rejected' | 'pending' | 'cancelled';


export interface Order {
  id: string;
  gigId: string;
  buyerId: string;
  buyerName: string;
  buyerPhoto?: string;
  sellerId: string;
  sellerName: string;
  sellerPhoto?: string;
  title: string;
  price: number;
  status: OrderStatus;
  createdAt: Timestamp;
  initialMessage: string;
}

export interface Message {
    id: string;
    text: string;
    senderId: string;
    senderName: string;
    timestamp: Timestamp;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'new_request' | 'order_update' | 'new_message' | 'welcome';
  message: string;
  orderId?: string;
  read: boolean;
  createdAt: Timestamp;
}

export interface User {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
  skills: string[];
  experience: string[];
  availability: string;
}

export type GigCategory = 'Design' | 'Tech' | 'Photography' | 'Writing' | 'Marketing';

export interface Gig {
  id: string;
  title: string;
  description: string;
  category: GigCategory;
  payRate: number;
  payType: 'hourly' | 'fixed';
  contact: string;
  companyName: string;
}

export interface Application {
  id: string;
  gigId: string;
  gigTitle: string;
  submittedAt: Date;
  status: 'Submitted' | 'Viewed' | 'Accepted' | 'Rejected';
}

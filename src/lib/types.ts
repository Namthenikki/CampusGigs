export interface User {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
  skills: string[];
  experience: string[];
  availability: string;
}

export type GigCategory = 'On-Campus' | 'Remote' | 'Tutoring' | 'Event Help' | 'Creative';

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

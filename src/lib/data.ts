import type { User, Application, GigCategory } from './types';

export const gigCategories: GigCategory[] = ['Design', 'Tech', 'Photography', 'Writing', 'Marketing', 'Academic', 'Errands', 'Creative', 'Video Editing'];

export const currentUser: User = {
  id: 'user-123',
  name: 'Alex Doe',
  avatarUrl: 'https://picsum.photos/seed/user-avatar/100/100',
  email: 'alex.doe@campus.edu',
  skills: ['React', 'Node.js', 'Graphic Design', 'Public Speaking', 'Data Analysis'],
  experience: [
    'Web Development Intern at Tech Corp (Summer 2023)',
    'President of the Coding Club (2022-2023)',
  ],
  availability: 'Part-time, 15-20 hours/week',
};

export const userApplications: Application[] = [
  {
    id: 'app-1',
    gigId: '2',
    gigTitle: 'I will debug your C++ assignment',
    submittedAt: new Date('2024-05-10T10:00:00Z'),
    status: 'Viewed',
  },
  {
    id: 'app-2',
    gigId: '5',
    gigTitle: 'I will manage your student org\'s social media',
    submittedAt: new Date('2024-05-08T15:30:00Z'),
    status: 'Accepted',
  },
  {
    id: 'app-3',
    gigId: '1',
    gigTitle: 'I will design your club poster',
    submittedAt: new Date('2024-05-12T09:00:00Z'),
    status: 'Submitted',
  },
];

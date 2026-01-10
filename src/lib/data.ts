import type { Gig, User, Application, GigCategory } from './types';

export const gigCategories: GigCategory[] = ['Design', 'Tech', 'Photography', 'Writing', 'Marketing'];

export const gigs: Gig[] = [
  {
    id: '1',
    title: 'I will design your club poster',
    description: 'Professional and eye-catching posters for your campus club or event. I will work with you to create a design that stands out and gets noticed. Fast turnaround and unlimited revisions.',
    category: 'Design',
    payRate: 50.00,
    payType: 'fixed',
    contact: 'design@campus.edu',
    companyName: 'Creative Designs',
  },
  {
    id: '2',
    title: 'I will debug your C++ assignment',
    description: 'Stuck on a tricky C++ assignment? I can help you find and fix bugs, explain complex concepts, and get your code working. Available for quick consultations.',
    category: 'Tech',
    payRate: 40.00,
    payType: 'fixed',
    contact: 'codinghelp@campus.edu',
    companyName: 'Code Busters',
  },
  {
    id: '3',
    title: 'I will take professional grad photos',
    description: 'Capture your graduation milestone with a professional photoshoot. I offer packages that include a session at iconic campus locations and high-resolution edited photos.',
    category: 'Photography',
    payRate: 150.00,
    payType: 'fixed',
    contact: 'photos@campus.edu',
    companyName: 'Campus Captures',
  },
  {
    id: '4',
    title: 'I will proofread your essay',
    description: 'Need a second pair of eyes on your paper? I will check for grammar, spelling, and clarity to help you get the best grade possible. Quick and confidential service.',
    category: 'Writing',
    payRate: 30.00,
    payType: 'fixed',
    contact: 'writing@campus.edu',
    companyName: 'Essay Experts',
  },
  {
    id: '5',
    title: 'I will manage your student org\'s social media',
    description: 'Grow your student organization\'s online presence. I\'ll create content, manage posts, and engage with your followers across different platforms to boost your visibility.',
    category: 'Marketing',
    payRate: 200.00,
    payType: 'fixed',
    contact: 'social@campus.edu',
    companyName: 'Social Hub',
  },
  {
    id: '6',
    title: 'I will build a website for your project',
    description: 'Get a modern and responsive website for your personal project or startup idea. I use the latest technologies to create fast and beautiful sites. Includes basic SEO setup.',
    category: 'Tech',
    payRate: 300.00,
    payType: 'fixed',
    contact: 'webdev@campus.edu',
    companyName: 'Web Wizards',
  },
];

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

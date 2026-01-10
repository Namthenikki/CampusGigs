import type { Gig, User, Application, GigCategory } from './types';

export const gigCategories: GigCategory[] = ['On-Campus', 'Remote', 'Tutoring', 'Event Help', 'Creative'];

export const gigs: Gig[] = [
  {
    id: '1',
    title: 'Library Assistant',
    description: 'Assist students and faculty at the main campus library. Duties include shelving books, managing checkouts, and providing information. A great opportunity to work in a quiet environment and learn about university resources.',
    category: 'On-Campus',
    payRate: 15.50,
    payType: 'hourly',
    contact: 'library@campus.edu',
    companyName: 'Campus Library',
  },
  {
    id: '2',
    title: 'Social Media Intern',
    description: 'Help manage the university\'s social media channels. Create engaging content, schedule posts, and monitor analytics. Perfect for students interested in marketing or communications. Flexible hours.',
    category: 'Remote',
    payRate: 18.00,
    payType: 'hourly',
    contact: 'social@campus.edu',
    companyName: 'University Communications',
  },
  {
    id: '3',
    title: 'Calculus I Tutor',
    description: 'Tutor undergraduate students in Calculus I. Must have a strong understanding of the material and have received an A in the course. Sessions will be held at the student success center.',
    category: 'Tutoring',
    payRate: 25.00,
    payType: 'hourly',
    contact: 'tutoring@campus.edu',
    companyName: 'Academic Success Center',
  },
  {
    id: '4',
    title: 'Spring Fest Event Staff',
    description: 'Help with setup, coordination, and breakdown for the annual Spring Fest. A fun, high-energy event. Requires being on your feet and working with a team. Food and merch included!',
    category: 'Event Help',
    payRate: 120.00,
    payType: 'fixed',
    contact: 'events@campus.edu',
    companyName: 'Student Life Office',
  },
  {
    id: '5',
    title: 'Graphic Designer for Student Magazine',
    description: 'Design layouts, graphics, and cover art for the monthly student-run magazine. Proficiency in Adobe Creative Suite (Illustrator, InDesign) is required. A great portfolio-building opportunity.',
    category: 'Creative',
    payRate: 500.00,
    payType: 'fixed',
    contact: 'magazine@campus.edu',
    companyName: 'The Campus Chronicle',
  },
  {
    id: '6',
    title: 'Campus Tour Guide',
    description: 'Lead tours for prospective students and their families. Must be enthusiastic, knowledgeable about the campus, and have excellent public speaking skills. A great way to share your school spirit.',
    category: 'On-Campus',
    payRate: 16.00,
    payType: 'hourly',
    contact: 'admissions@campus.edu',
    companyName: 'Admissions Office',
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
    gigTitle: 'Social Media Intern',
    submittedAt: new Date('2024-05-10T10:00:00Z'),
    status: 'Viewed',
  },
  {
    id: 'app-2',
    gigId: '5',
    gigTitle: 'Graphic Designer for Student Magazine',
    submittedAt: new Date('2024-05-08T15:30:00Z'),
    status: 'Accepted',
  },
  {
    id: 'app-3',
    gigId: '1',
    gigTitle: 'Library Assistant',
    submittedAt: new Date('2024-05-12T09:00:00Z'),
    status: 'Submitted',
  },
];

export type ProjectCategory = 'Cyber Security' | 'Web Development' | 'Systems';

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  year: string;
  role: string;
  summary: string;
  challenge: string;
  solution: string;
  outcomes: string[];
  techStack: string[];
  imageUrl?: string;
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
  order: number;
}

export type ArticleCategory = 'Cyber Security' | 'Web Development' | 'Research Notes';

export interface Article {
  id: string;
  title: string;
  category: ArticleCategory;
  dateLabel: string;
  readTime: string;
  summary: string;
  paragraphs: string[];
  imageUrl?: string;
  published: boolean;
  order: number;
}

export type InquiryType =
  | 'Web Development'
  | 'Cyber Security'
  | 'Internship or Role'
  | 'Collaboration'
  | 'General';

export type InquiryStatus = 'unread' | 'read' | 'replied' | 'archived';

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  inquiryType: InquiryType;
  message: string;
  status: InquiryStatus;
  createdAt?: any;
}

export interface SiteProfile {
  fullName: string;
  headline: string;
  tagline: string;
  bio: string;
  university: string;
  degree: string;
  availability: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  xUrl?: string;
  websiteUrl?: string;
  location: string;
  portraitUrl?: string;
  heroPortraitUrl?: string;
  heroGreeting?: string;
  aboutIntro?: string;
  footerNote?: string;
  closingTitle?: string;
}

export type RouteKey = 'home' | 'projects' | 'research' | 'about' | 'contact' | 'admin';

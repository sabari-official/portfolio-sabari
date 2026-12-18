export type PublishStatus = "draft" | "published";

export type SkillCategory = string;

export interface MediaAsset {
  id: string;
  filename: string;
  storagePath: string;
  mimeType: string;
  byteSize: number;
  width: number;
  height: number;
  altText: string;
  category: "portrait" | "project" | "tech-logo" | "resume" | "general";
  createdAt: string;
  usageCount?: number;
  usedBy?: string[];
}

export interface ProfileContent {
  id: string;
  name: string;
  roleTitle: string;
  tagline: string;
  introLead: string;
  aboutHeadline: string;
  aboutParagraphs: string[];
  philosophy: string;
  interests: string[];
  goals: string;
  resumeUrl: string;
  heroPhotoPath: string;
  introPhotoPath: string;
  aboutPhotoPath: string;
  skillsPhotoPath: string;
  projectsPhotoPath: string;
  labPhotoPath: string;
  contactPhotoPath: string;
  status: PublishStatus;
  updatedAt: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  description: string;
  highlights: string[];
  displayOrder: number;
  isVisible: boolean;
  status: PublishStatus;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  details: string;
  displayOrder: number;
  isVisible: boolean;
  status: PublishStatus;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
  displayOrder: number;
  isVisible: boolean;
  status: PublishStatus;
}

export interface SkillItem {
  id: string;
  name: string;
  normalizedSlug: string;
  category: SkillCategory;
  description: string;
  logoUrl: string;
  logoSource: "simpleicons" | "devicon" | "upload" | "fallback";
  isFeatured: boolean;
  isVisible: boolean;
  displayOrder: number;
  status: PublishStatus;
}

export interface ProjectItem {
  id: string;
  slug: string;
  indexLabel: string;
  category: string;
  title: string;
  subtitle: string;
  shortDescription: string;
  problemStatement: string;
  proposedSolution: string;
  features: string[];
  keyAreas: string[];
  technologies: string[];
  architectureSummary: string;
  implementationDetails: string;
  coverImageUrl: string;
  galleryImageUrls: string[];
  videoUrl: string;
  githubUrl: string;
  liveUrl: string;
  projectStatus: "Completed" | "Live" | "Open Source" | "In Development" | "Research" | "Archived";
  personalContribution: string;
  challenges: string[];
  learnings: string[];
  timeline: string;
  isFeatured: boolean;
  isVisible: boolean;
  displayOrder: number;
  status: PublishStatus;
  updatedAt: string;
}

export interface LabNoteItem {
  id: string;
  slug: string;
  title: string;
  focusArea: string;
  summary: string;
  topics: string[];
  displayOrder: number;
  isVisible: boolean;
  status: PublishStatus;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  url: string;
  logoUrl: string;
}

export interface ContactSettings {
  id: string;
  headline: string;
  subheadline: string;
  email: string;
  locationLabel: string;
  githubUrl: string;
  linkedinUrl: string;
  otherLinks: SocialLinkItem[];
  availabilityNote: string;
  formEnabled: boolean;
  status: PublishStatus;
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  displayOrder: number;
  isVisible: boolean;
}

export type AiPulseMode = "auto" | "motivation" | "tagline" | "custom";

export interface SiteMetadata {
  id: string;
  siteTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  seoKeywords: string[];
  aiSummary: string;
  aiTopics: string[];
  canonicalUrl: string;
  introEnabled: boolean;
  aiPulseMode: AiPulseMode;
  aiPulseIntervalSec: number;
  aiPulseSources: string[];
  aiPulseQuery: string;
  aiPulseCustomItems: string[];
  projectsKicker: string;
  projectsHeading: string;
  projectsSummary: string;
  skillsKicker: string;
  skillsHeading: string;
  heroImageScale: number;
  projectsImageScale: number;
  skillsImageScale: number;
  aboutImageScale: number;
  contactImageScale: number;
  sectionImageScale: number;
}

export interface PortfolioSnapshot {
  mode: PublishStatus;
  profile: ProfileContent;
  experiences: ExperienceItem[];
  education: EducationItem[];
  achievements: AchievementItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  labNotes: LabNoteItem[];
  contact: ContactSettings;
  navigation: NavigationItem[];
  metadata: SiteMetadata;
}

export interface ContentVersionRecord {
  id: string;
  entityType: string;
  entityId: string;
  versionNumber: number;
  action: "save_draft" | "publish" | "restore";
  snapshotJson: string;
  createdAt: string;
}

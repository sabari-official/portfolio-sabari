import { z } from "zod";

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(val),
    "Must be a valid http(s) URL or local asset path"
  );

const safeSocialUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      val.startsWith("mailto:") ||
      /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(val),
    "Must be a valid http(s), mailto:, or local path"
  );

export const defaultSkillCategories = [
  "AI & Machine Learning",
  "Programming",
  "Frontend Development",
  "Backend Development",
  "AI Frameworks & Libraries",
  "Databases",
  "Cloud & DevOps",
  "Developer Tools",
  "Other",
] as const;

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(120),
  roleTitle: z.string().trim().min(1).max(160),
  tagline: z.string().trim().max(220).optional().default(""),
  introLead: z.string().trim().max(2000).optional().default(""),
  aboutHeadline: z.string().trim().min(1).max(300),
  aboutParagraphs: z.array(z.string().trim().min(1).max(2000)).min(1).max(12),
  philosophy: z.string().trim().max(2000),
  interests: z.array(z.string().trim().min(1).max(120)).max(20),
  goals: z.string().trim().max(1500),
  resumeUrl: safeUrlSchema.optional().default(""),
  heroPhotoPath: safeUrlSchema,
  introPhotoPath: safeUrlSchema,
  aboutPhotoPath: safeUrlSchema,
  skillsPhotoPath: safeUrlSchema,
  projectsPhotoPath: safeUrlSchema,
  labPhotoPath: safeUrlSchema,
  contactPhotoPath: safeUrlSchema,
});

export const experienceSchema = z.object({
  id: z.string().optional(),
  role: z.string().trim().min(1).max(160),
  organization: z.string().trim().min(1).max(160),
  location: z.string().trim().max(120),
  period: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000),
  highlights: z.array(z.string().trim().min(1).max(400)).max(12),
  displayOrder: z.number().int().min(0).max(999),
  isVisible: z.boolean(),
});

export const educationSchema = z.object({
  id: z.string().optional(),
  degree: z.string().trim().min(1).max(180),
  institution: z.string().trim().min(1).max(180),
  location: z.string().trim().max(120),
  period: z.string().trim().min(1).max(120),
  details: z.string().trim().max(2000),
  displayOrder: z.number().int().min(0).max(999),
  isVisible: z.boolean(),
});

export const achievementSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1).max(180),
  issuer: z.string().trim().max(160),
  year: z.string().trim().max(40),
  description: z.string().trim().max(1500),
  displayOrder: z.number().int().min(0).max(999),
  isVisible: z.boolean(),
});

// Allows any custom category name (Item 10)
export const skillSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(80),
  normalizedSlug: z.string().trim().min(1).max(80).optional(),
  category: z.string().trim().min(1, "Category is required").max(80),
  description: z.string().trim().max(400),
  logoUrl: safeUrlSchema,
  logoSource: z.enum(["simpleicons", "devicon", "upload", "fallback"]),
  isFeatured: z.boolean(),
  isVisible: z.boolean(),
  displayOrder: z.number().int().min(0).max(999),
});

export const projectSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only"),
  indexLabel: z.string().trim().min(1).max(12),
  category: z.string().trim().min(1).max(80).optional().default("Applied AI"),
  title: z.string().trim().min(1).max(180),
  subtitle: z.string().trim().max(240),
  shortDescription: z.string().trim().min(1).max(800),
  problemStatement: z.string().trim().max(3000),
  proposedSolution: z.string().trim().max(3000),
  features: z.array(z.string().trim().min(1).max(300)).max(20),
  keyAreas: z.array(z.string().trim().min(1).max(120)).max(12),
  technologies: z.array(z.string().trim().min(1).max(80)).max(24),
  architectureSummary: z.string().trim().max(4000),
  implementationDetails: z.string().trim().max(5000),
  coverImageUrl: safeUrlSchema,
  galleryImageUrls: z.array(safeUrlSchema).max(16),
  videoUrl: safeUrlSchema,
  githubUrl: safeUrlSchema,
  liveUrl: safeUrlSchema,
  projectStatus: z.enum(["Completed", "Live", "Open Source", "In Development", "Research", "Archived"]),
  personalContribution: z.string().trim().max(2000),
  challenges: z.array(z.string().trim().min(1).max(400)).max(15),
  learnings: z.array(z.string().trim().min(1).max(400)).max(15),
  timeline: z.string().trim().max(120),
  isFeatured: z.boolean(),
  isVisible: z.boolean(),
  displayOrder: z.number().int().min(0).max(999),
});

export const labNoteSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(1).max(160),
  focusArea: z.string().trim().max(120),
  summary: z.string().trim().min(1).max(1000),
  topics: z.array(z.string().trim().min(1).max(80)).max(12),
  displayOrder: z.number().int().min(0).max(999),
  isVisible: z.boolean(),
});

export const socialLinkSchema = z.object({
  id: z.string().min(1).max(80),
  platform: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  url: safeSocialUrlSchema.refine((v) => v.length > 0, "URL required"),
  logoUrl: safeUrlSchema.optional().default(""),
});

export const contactSettingsSchema = z.object({
  headline: z.string().trim().min(1).max(200),
  subheadline: z.string().trim().max(600),
  email: z.string().trim().email().max(160),
  locationLabel: z.string().trim().max(120),
  githubUrl: safeUrlSchema.optional().default(""),
  linkedinUrl: safeUrlSchema.optional().default(""),
  otherLinks: z.array(socialLinkSchema).max(16),
  availabilityNote: z.string().trim().max(200).optional().default(""),
  formEnabled: z.boolean().optional().default(false),
});

export const siteMetadataSchema = z.object({
  siteTitle: z.string().trim().min(1).max(120),
  metaDescription: z.string().trim().min(1).max(320),
  ogTitle: z.string().trim().min(1).max(120),
  ogDescription: z.string().trim().min(1).max(320),
  seoKeywords: z.array(z.string().trim().min(1).max(80)).max(30).optional().default([]),
  aiSummary: z.string().trim().max(600).optional().default(""),
  aiTopics: z.array(z.string().trim().min(1).max(80)).max(25).optional().default([]),
  canonicalUrl: safeUrlSchema.optional().default(""),
  introEnabled: z.boolean(),
  aiPulseMode: z.enum(["auto", "motivation", "tagline", "custom"]).optional().default("auto"),
  aiPulseIntervalSec: z.number().int().min(0).max(300).optional().default(30),
  aiPulseSources: z.array(z.enum(["motivation", "tagline"]))
    .max(2)
    .optional()
    .default(["motivation", "tagline"]),
  aiPulseQuery: z.string().trim().max(160).optional().default(""),
  aiPulseCustomItems: z.array(z.string().trim().min(1).max(260)).max(20).optional().default([]),
  projectsKicker: z.string().trim().min(1).max(80).optional().default("01 / Selected Work"),
  projectsHeading: z.string().trim().min(1).max(120).optional().default("Engineered Systems"),
  projectsSummary: z
    .string()
    .trim()
    .max(400)
    .optional()
    .default("Applied AI agents, retrieval architectures, and computer vision pipelines engineered from research through production."),
  skillsKicker: z.string().trim().min(1).max(80).optional().default("Skills & Stack"),
  skillsHeading: z.string().trim().min(1).max(120).optional().default("Technical Domains"),
  heroImageScale: z.number().int().min(75).max(135).optional().default(108),
  projectsImageScale: z.number().int().min(75).max(135).optional().default(108),
  skillsImageScale: z.number().int().min(75).max(135).optional().default(108),
  aboutImageScale: z.number().int().min(75).max(135).optional().default(108),
  contactImageScale: z.number().int().min(75).max(135).optional().default(108),
  sectionImageScale: z.number().int().min(75).max(135).optional().default(108),
});

export const navigationUpdateSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().trim().min(1).max(40),
        href: z.string().trim().min(1).max(80),
        displayOrder: z.number().int().min(0).max(50),
        isVisible: z.boolean(),
      })
    )
    .min(1)
    .max(12),
  metadata: siteMetadataSchema,
});

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  subject: z.string().trim().min(2, "Please enter a brief subject").max(180),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
  companyWebsite: z.string().max(0, "Spam detected").optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(200),
});

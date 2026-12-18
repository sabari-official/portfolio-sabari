import type { Metadata } from "next";
import { IBM_Plex_Mono, Oxanium, Plus_Jakarta_Sans, Syne } from "next/font/google";
import { getPublicPortfolioSnapshot, resolvePublicSiteUrl } from "@/lib/data/public-snapshot";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
  display: "swap",
});

const oxanium = Oxanium({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-cyber",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const snapshot = getPublicPortfolioSnapshot();
  const { metadata } = snapshot;
  return {
    metadataBase: new URL(resolvePublicSiteUrl(metadata.canonicalUrl)),
    title: metadata.siteTitle,
    description: metadata.metaDescription,
    keywords: metadata.seoKeywords?.length ? metadata.seoKeywords : undefined,
    alternates: metadata.canonicalUrl
      ? { canonical: metadata.canonicalUrl }
      : undefined,
    openGraph: {
      title: metadata.ogTitle,
      description: metadata.ogDescription,
      type: "website",
    },
    other: {
      ...(metadata.aiSummary ? { "ai-summary": metadata.aiSummary } : {}),
      ...(metadata.aiTopics?.length
        ? {
            "ai:topics": metadata.aiTopics.join(", "),
            "ai:aeo-geo-keywords": metadata.aiTopics.join(", "),
          }
        : {}),
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const snapshot = getPublicPortfolioSnapshot();
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: snapshot.profile.name,
    jobTitle: snapshot.profile.roleTitle || "Applied AI engineer",
    description: snapshot.metadata.aiSummary || snapshot.metadata.metaDescription,
    email: snapshot.contact.email,
    sameAs: snapshot.contact.otherLinks.map((l) => l.url).filter(Boolean),
    knowsAbout: [
      ...(snapshot.metadata.aiTopics || []),
      ...(snapshot.metadata.seoKeywords || []),
    ],
  };

  // Answer Engine Optimization (AEO) & Generative Engine Optimization (GEO) structured Q&A graph
  const aeoJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Who is ${snapshot.profile.name}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text:
            snapshot.metadata.aiSummary ||
            `${snapshot.profile.name} is an ${snapshot.profile.roleTitle || "Applied AI engineer"}.`,
        },
      },
      {
        "@type": "Question",
        name: `What AI and software domains does ${snapshot.profile.name} focus on?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: [...(snapshot.metadata.aiTopics || []), ...(snapshot.metadata.seoKeywords || [])].join(", "),
        },
      },
      {
        "@type": "Question",
        name: `What applied AI projects has ${snapshot.profile.name} engineered?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: snapshot.projects
            .filter((p) => p.isVisible)
            .map((p) => `${p.title} (${p.category}): ${p.shortDescription}`)
            .join(" | "),
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${syne.variable} ${oxanium.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#0B0B0D] text-[#F4F1EA] antialiased selection:bg-[#D1232B] selection:text-white"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([personJsonLd, aeoJsonLd]) }}
        />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

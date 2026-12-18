import type { Metadata } from "next";
import localFont from "next/font/local";
import { getPublicPortfolioSnapshot, resolvePublicSiteUrl } from "@/lib/data/public-snapshot";
import { serializeJsonLd } from "@/lib/seo";
import "./globals.css";

const syne = localFont({
  src: [
    { path: "../../node_modules/@fontsource/syne/files/syne-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../node_modules/@fontsource/syne/files/syne-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
});

const oxanium = localFont({
  src: [
    { path: "../../node_modules/@fontsource/oxanium/files/oxanium-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../node_modules/@fontsource/oxanium/files/oxanium-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-cyber",
  display: "swap",
});

const plusJakarta = localFont({
  src: [
    { path: "../../node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = localFont({
  src: [
    { path: "../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});

const orbitronHero = localFont({
  src: [
    { path: "../../node_modules/@fontsource/tektur/files/tektur-latin-800-normal.woff2", weight: "800", style: "normal" },
    { path: "../../node_modules/@fontsource/tektur/files/tektur-latin-900-normal.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-hero-name",
  display: "swap",
});

const chakraHero = localFont({
  src: [
    { path: "../../node_modules/@fontsource/black-ops-one/files/black-ops-one-latin-400-normal.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-hero-role",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const snapshot = getPublicPortfolioSnapshot();
  const { metadata } = snapshot;
  const baseUrl = resolvePublicSiteUrl(metadata.canonicalUrl);
  const portrait = snapshot.profile.heroPhotoPath || "/photos/hero-portrait.webp";
  return {
    metadataBase: new URL(resolvePublicSiteUrl(metadata.canonicalUrl)),
    title: metadata.siteTitle,
    description: metadata.metaDescription,
    keywords: metadata.seoKeywords?.length ? metadata.seoKeywords : undefined,
    alternates: metadata.canonicalUrl
      ? { canonical: metadata.canonicalUrl }
      : undefined,
    verification: {
      google: "BfzLJuAayFz80xl37SZl7h37NW47Xl56rA7-a5mN-Wg",
    },
    openGraph: {
      title: metadata.ogTitle,
      description: metadata.ogDescription,
      type: "website",
      url: baseUrl,
      images: [{ url: portrait, alt: `${snapshot.profile.name} portrait` }],
    },
    twitter: {
      card: "summary_large_image",
      title: metadata.ogTitle,
      description: metadata.ogDescription,
      images: [portrait],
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
  const siteUrl = resolvePublicSiteUrl(snapshot.metadata.canonicalUrl);
  const indexedName = snapshot.metadata.siteTitle.split(/[|—]/, 1)[0]?.trim() || snapshot.profile.name;
  const sameAs = Array.from(
    new Set([
      snapshot.contact.githubUrl,
      snapshot.contact.linkedinUrl,
      ...snapshot.contact.otherLinks.map((link) => link.url),
    ].filter(Boolean))
  );
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: indexedName,
    alternateName: snapshot.profile.name,
    jobTitle: snapshot.profile.roleTitle || "Applied AI engineer",
    description: snapshot.metadata.aiSummary || snapshot.metadata.metaDescription,
    url: siteUrl,
    image: new URL(snapshot.profile.heroPhotoPath || "/photos/hero-portrait.webp", siteUrl).toString(),
    email: snapshot.contact.email,
    sameAs,
    knowsAbout: snapshot.metadata.aiTopics || [],
  };
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: snapshot.metadata.siteTitle,
    url: siteUrl,
    description: snapshot.metadata.metaDescription,
    publisher: { "@id": `${siteUrl}/#person` },
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${syne.variable} ${oxanium.variable} ${plusJakarta.variable} ${ibmPlexMono.variable} ${orbitronHero.variable} ${chakraHero.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#0B0B0D] text-[#F4F1EA] antialiased selection:bg-[#D1232B] selection:text-white"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd([personJsonLd, websiteJsonLd]) }}
        />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

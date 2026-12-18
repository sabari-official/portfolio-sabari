import type { Metadata } from "next";
import Link from "next/link";
import { getPublicPortfolioSnapshot, resolvePublicSiteUrl } from "@/lib/data/public-snapshot";
import { serializeJsonLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, metadata } = getPublicPortfolioSnapshot();
  const name = metadata.siteTitle.split(/[|—]/, 1)[0]?.trim() || profile.name;
  const title = `${name} | ${profile.roleTitle || "Applied AI Engineer"}`;
  return {
    title,
    description: metadata.aiSummary || metadata.metaDescription,
    keywords: metadata.seoKeywords,
    alternates: { canonical: `${resolvePublicSiteUrl(metadata.canonicalUrl)}/about` },
    openGraph: {
      title,
      description: metadata.aiSummary || metadata.metaDescription,
      type: "profile",
      url: `${resolvePublicSiteUrl(metadata.canonicalUrl)}/about`,
    },
  };
}

export default function AboutPage() {
  const snapshot = getPublicPortfolioSnapshot();
  const { profile, metadata, projects, skills, contact } = snapshot;
  const siteUrl = resolvePublicSiteUrl(metadata.canonicalUrl);
  const indexedName = metadata.siteTitle.split(/[|—]/, 1)[0]?.trim() || profile.name;
  const profilePageJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${siteUrl}/about#profile`,
    url: `${siteUrl}/about`,
    name: `${indexedName} | ${profile.roleTitle || "Applied AI Engineer"}`,
    mainEntity: {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: indexedName,
      alternateName: profile.name,
      jobTitle: profile.roleTitle || "Applied AI Engineer",
      description: metadata.aiSummary || metadata.metaDescription,
      knowsAbout: metadata.aiTopics,
      sameAs: [contact.githubUrl, contact.linkedinUrl, ...contact.otherLinks.map((link) => link.url)].filter(Boolean),
    },
  };
  const visibleProjects = projects.filter((project) => project.isVisible);
  const visibleSkills = skills.filter((skill) => skill.isVisible);
  const visibleExperiences = snapshot.experiences.filter((experience) => experience.isVisible);
  const visibleEducation = snapshot.education.filter((item) => item.isVisible);

  return (
    <article className="studio-container min-w-0 py-14 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(profilePageJsonLd) }}
      />

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#262830] pb-6">
        <Link href="/#about" className="inline-flex min-h-11 items-center rounded-lg border border-[#262830] bg-[#141519] px-4 text-sm text-[#C2BFB8] hover:border-[#D1232B] hover:text-white">
          &larr; Portfolio
        </Link>
        <span className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#38B87C]">Profile · Applied AI</span>
      </div>

      <header className="max-w-4xl border-l-2 border-[#D1232B] pl-5 sm:pl-8">
        <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">{profile.roleTitle || "Applied AI Engineer"}</p>
        <h1 className="font-display mt-3 break-words text-[clamp(1.25rem,7vw,5rem)] font-extrabold leading-[1.02] tracking-tight text-[#F4F1EA]">
          {indexedName}
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[#C2BFB8] sm:text-xl">
          {metadata.aiSummary || metadata.metaDescription}
        </p>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(250px,0.6fr)] lg:gap-16">
        <section aria-labelledby="profile-story">
          <h2 id="profile-story" className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">Engineering approach</h2>
          <h3 className="font-display mt-3 max-w-3xl text-2xl font-bold leading-tight text-[#F4F1EA] sm:text-3xl">{profile.aboutHeadline}</h3>
          <div className="mt-6 flex max-w-3xl flex-col gap-4 text-base leading-[1.8] text-[#C2BFB8]">
            {profile.aboutParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
          {profile.philosophy && (
            <blockquote className="mt-8 max-w-3xl border-l-2 border-[#D1232B] pl-5 text-base italic leading-relaxed text-[#E6E3DC]">
              {profile.philosophy}
            </blockquote>
          )}

          {(visibleExperiences.length > 0 || visibleEducation.length > 0) && (
            <section
              className="mt-12 grid gap-8 sm:grid-cols-2"
              aria-label="Education and experience"
            >
              {visibleExperiences.length > 0 && (
                <section aria-labelledby="profile-experience">
                  <h2 id="profile-experience" className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">
                    Experience
                  </h2>
                  <div className="mt-4 flex flex-col gap-3">
                    {visibleExperiences.map((experience) => (
                      <article key={experience.id} className="rounded-xl border border-[#262830] bg-[#141519]/70 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                          <h3 className="text-sm font-bold text-[#F4F1EA]">{experience.role}</h3>
                          {experience.period && (
                            <p className="font-mono-tech text-[11px] text-[#A6A39B]">{experience.period}</p>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-medium text-[#FF8A8E]">{experience.organization}</p>
                        {experience.location && (
                          <p className="mt-1 text-xs text-[#8D8F98]">{experience.location}</p>
                        )}
                        {experience.description && (
                          <p className="mt-3 text-sm leading-relaxed text-[#A6A39B]">{experience.description}</p>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {visibleEducation.length > 0 && (
                <section aria-labelledby="profile-education">
                  <h2 id="profile-education" className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">
                    Education
                  </h2>
                  <div className="mt-4 flex flex-col gap-3">
                    {visibleEducation.map((item) => (
                      <article key={item.id} className="rounded-xl border border-[#262830] bg-[#141519]/70 p-4">
                        <h3 className="text-sm font-bold leading-relaxed text-[#F4F1EA]">{item.degree}</h3>
                        <p className="mt-2 text-sm font-medium text-[#FF8A8E]">{item.institution}</p>
                        {item.location && (
                          <p className="mt-1 text-xs text-[#8D8F98]">{item.location}</p>
                        )}
                        {item.period && (
                          <p className="mt-2 font-mono-tech text-[11px] text-[#A6A39B]">{item.period}</p>
                        )}
                        {item.details && (
                          <p className="mt-3 text-sm leading-relaxed text-[#A6A39B]">{item.details}</p>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </section>
          )}

          <section className="mt-12" aria-labelledby="profile-projects">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">Selected work</p>
                <h2 id="profile-projects" className="font-display mt-2 text-2xl font-bold text-[#F4F1EA]">Applied AI in practice</h2>
              </div>
              <Link href="/projects" className="min-h-11 rounded-lg border border-[#3A3D48] px-4 py-2.5 text-sm text-[#F4F1EA] hover:border-[#FF6B70]">Browse all projects <span aria-hidden="true">-&gt;</span></Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {visibleProjects.slice(0, 4).map((project) => (
                <Link key={project.id} href={`/projects/${project.slug}`} className="group rounded-xl border border-[#262830] bg-[#141519]/70 p-5 transition-colors hover:border-[#D1232B]">
                  <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#FF6B70]">{project.category || "Applied AI"} · {project.indexLabel}</span>
                  <h3 className="mt-2 text-lg font-bold text-[#F4F1EA] group-hover:text-[#FF8A8E]">{project.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A6A39B]">{project.shortDescription}</p>
                </Link>
              ))}
            </div>
          </section>
        </section>

        <aside className="flex flex-col gap-8">
          <section aria-labelledby="profile-focus">
            <h2 id="profile-focus" className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">Technical focus</h2>
            <ul className="mt-4 flex flex-col gap-2">
              {metadata.aiTopics.map((topic) => <li key={topic} className="rounded-lg border border-[#262830] bg-[#141519] px-4 py-3 text-sm text-[#E6E3DC]">{topic}</li>)}
            </ul>
          </section>
          {visibleSkills.length > 0 && (
            <section aria-labelledby="profile-skills">
              <h2 id="profile-skills" className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">Tools &amp; methods</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {visibleSkills.slice(0, 18).map((skill) => <span key={skill.id} className="rounded-full border border-[#30333D] px-3 py-1.5 text-xs text-[#C2BFB8]">{skill.name}</span>)}
              </div>
            </section>
          )}
          <section className="rounded-xl border border-[#30333D] bg-[#141519]/70 p-5">
            <h2 className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FF6B70]">Connect</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A6A39B]">For conversations about applied AI, reliable agents, retrieval systems, and software engineering.</p>
            <a href={`mailto:${contact.email}`} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#D1232B] px-4 text-sm font-semibold text-white hover:bg-[#B81D24]">Contact Sabarivasan</a>
          </section>
        </aside>
      </div>
    </article>
  );
}

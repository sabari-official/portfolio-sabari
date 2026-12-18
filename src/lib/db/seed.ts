import fs from "node:fs";
import path from "node:path";
import type Database from "better-sqlite3";
import { hashPassword } from "../auth/crypto";
import { normalizeSkillName, resolveLogoCandidates } from "../tech-logos/aliases";
import type { SkillCategory } from "../types";

const NOW = () => new Date().toISOString();

function seedAdmin(db: Database.Database) {
  const email = (process.env.ADMIN_EMAIL || "sabarivasanoff@gmail.com").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!password) return;

  const existing = db.prepare("SELECT id FROM admin_users WHERE email = ?").get(email) as
    | { id: string }
    | undefined;
  if (!existing) {
    db.prepare(
      "INSERT INTO admin_users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)"
    ).run("admin-primary", email, hashPassword(password), NOW());
  }
}

export function ensureSeeded(db: Database.Database): void {
  seedAdmin(db);

  const hasProfile = db.prepare("SELECT COUNT(*) as cnt FROM profile").get() as { cnt: number };
  if (hasProfile.cnt > 0) {
    // Idempotent v3 migration: Enforce Home -> Projects -> Skills -> About -> Contact nav order
    const currNav = db
      .prepare("SELECT href FROM navigation_items WHERE status = 'published' ORDER BY display_order ASC")
      .all() as Array<{ href: string }>;
    const currSequence = currNav.map((r) => r.href).join(",");
    const targetSequence = "/#home,/#projects,/#skills,/#about,/#contact";
    if (currSequence !== targetSequence) {
      const navSeed = [
        { id: "nav-home", label: "Home", href: "/#home", order: 1 },
        { id: "nav-projects", label: "Projects", href: "/#projects", order: 2 },
        { id: "nav-skills", label: "Skills", href: "/#skills", order: 3 },
        { id: "nav-about", label: "About", href: "/#about", order: 4 },
        { id: "nav-contact", label: "Contact", href: "/#contact", order: 5 },
      ];
      db.prepare("DELETE FROM navigation_items").run();
      const insNav = db.prepare(
        "INSERT INTO navigation_items (id, status, label, href, display_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)"
      );
      for (const st of ["published", "draft"] as const) {
        for (const n of navSeed) {
          insNav.run(`${n.id}-${st}`, st, n.label, n.href, n.order, 1);
        }
      }
    }

    // Sync upgraded frontal hero cutout portrait if using initial default
    db.prepare(
      "UPDATE profile SET hero_photo_path = '/photos/hero-portrait.webp' WHERE hero_photo_path = '/photos/home-stride.webp'"
    ).run();

    const hasHeroPortrait = db
      .prepare("SELECT COUNT(*) as cnt FROM media_assets WHERE id = 'media-hero-portrait'")
      .get() as { cnt: number };
    if (hasHeroPortrait.cnt === 0) {
      db.prepare(`
        INSERT OR IGNORE INTO media_assets (id, filename, storage_path, mime_type, byte_size, width, height, alt_text, category, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        "media-hero-portrait",
        "hero-portrait.webp",
        "/photos/hero-portrait.webp",
        "image/webp",
        0,
        1122,
        1402,
        "Sabarivasan studio bust portrait with warm crimson rim lighting",
        "portrait",
        NOW()
      );
      db.prepare(
        "UPDATE profile SET hero_photo_path = '/photos/hero-portrait.webp' WHERE hero_photo_path = '/photos/home-stride.webp'"
      ).run();
    }

    // Remove legacy case-study & old intro photo references if present; sync swapped portrait slots & dimensions
    db.prepare("DELETE FROM media_assets WHERE id IN ('media-case-study-point', 'media-home-stride', 'media-intro-stride', 'media-projects-point') OR category = 'case-study'").run();
    db.prepare("UPDATE profile SET intro_photo_path = '' WHERE intro_photo_path = '/photos/intro-stride.webp'").run();
    db.prepare("UPDATE profile SET projects_photo_path = '/photos/about-thoughtful.webp' WHERE projects_photo_path IN ('/photos/projects-point.webp', '/photos/case-study-point.webp')").run();
    db.prepare("UPDATE profile SET skills_photo_path = '/photos/lab-sleeve-roll.webp' WHERE skills_photo_path = '/photos/skills-downward.webp'").run();
    db.prepare("UPDATE profile SET about_photo_path = '/photos/skills-downward.webp' WHERE about_photo_path = '/photos/about-thoughtful.webp'").run();
    db.prepare("UPDATE projects SET cover_image_url = '/photos/about-thoughtful.webp' WHERE cover_image_url IN ('/photos/projects-point.webp', '/photos/case-study-point.webp')").run();
    const dimSync: Array<[string, number, number]> = [
      ["media-hero-portrait", 854, 1282],
      ["media-about-thoughtful", 815, 1382],
      ["media-skills-downward", 667, 1439],
      ["media-lab-sleeve-roll", 1022, 1290],
      ["media-contact-point", 875, 1314],
    ];
    const updDim = db.prepare("UPDATE media_assets SET width = ?, height = ? WHERE id = ?");
    for (const [id, w, h] of dimSync) updDim.run(w, h, id);

    // Enforce initial main-page slot caps (<= 4 featured projects per status)
    for (const st of ["published", "draft"] as const) {
      const featProjs = db
        .prepare("SELECT id FROM projects WHERE status = ? AND is_featured = 1 ORDER BY display_order ASC")
        .all(st) as { id: string }[];
      if (featProjs.length > 4) {
        const overflowIds = featProjs.slice(4).map((r) => r.id);
        const stmt = db.prepare("UPDATE projects SET is_featured = 0 WHERE id = ?");
        for (const oid of overflowIds) stmt.run(oid);
      }
    }

    return;
  }

  const now = NOW();

  const insertProfile = db.prepare(`
    INSERT INTO profile (
      id, status, name, role_title, tagline, intro_lead, about_headline,
      about_paragraphs_json, philosophy, interests_json, goals, resume_url,
      hero_photo_path, intro_photo_path, about_photo_path, skills_photo_path,
      projects_photo_path, lab_photo_path, contact_photo_path, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const aboutParagraphs = JSON.stringify([
    "I work at the intersection of Artificial Intelligence and Software Engineering, turning emerging models and ideas into reliable, working products.",
    "My focus spans Generative AI, LLMs, RAG pipelines, Agentic systems, and Computer Vision, paired with full-stack engineering across frontend interfaces, backend APIs, databases, and cloud infrastructure.",
  ]);
  const interests = JSON.stringify([
    "Generative AI",
    "Large Language Models",
    "RAG & Semantic Search",
    "Agentic AI",
    "Computer Vision",
    "Full-Stack Systems",
  ]);

  const introLead = "";

  const philosophy =
    "Building something is more than making it work: understand the problem, make thoughtful engineering decisions, and continuously refine the solution.";

  const goals =
    "Deepen applied engineering craft across multi-agent orchestration, context-grounded retrieval pipelines, and production software infrastructure.";

  for (const status of ["published", "draft"] as const) {
    insertProfile.run(
      `profile-${status}`,
      status,
      "SABARIVASAN",
      "Applied AI & Software Engineer",
      "Bridging the gap between raw AI capabilities and dependable user products.",
      introLead,
      "Turning ideas and models into working software.",
      aboutParagraphs,
      philosophy,
      interests,
      goals,
      "/Sabarivasan-Resume.pdf",
      "/photos/hero-portrait.webp",
      "",
      "/photos/skills-downward.webp",
      "/photos/lab-sleeve-roll.webp",
      "/photos/about-thoughtful.webp",
      "/photos/lab-sleeve-roll.webp",
      "/photos/contact-point.webp",
      now
    );

    db.prepare(`
      INSERT INTO experiences (id, status, role, organization, location, period, description, highlights_json, display_order, is_visible, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `exp-codetech-${status}`,
      status,
      "Python Intern",
      "CODTECH IT SOLUTIONS",
      "Hyderabad, Telangana · Remote",
      "Jan 2026 – Feb 2026",
      "Remote internship in Python development.",
      JSON.stringify([]),
      1,
      1,
      now
    );

    db.prepare(
      "INSERT INTO experiences (id, status, role, organization, location, period, description, highlights_json, display_order, is_visible, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(
      "exp-adroit-" + status,
      status,
      "Full-Stack Development Intern (MERN Stack)",
      "AdroIT Technologies",
      "Coimbatore, Tamil Nadu",
      "Sep 2025 – Oct 2025",
      "Internship focused on full-stack development with the MERN stack.",
      JSON.stringify([]),
      2,
      1,
      now
    );

    db.prepare(
      "INSERT INTO education (id, status, degree, institution, location, period, details, display_order, is_visible, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(
      "edu-chettinad-" + status,
      status,
      "B.Tech. Artificial Intelligence and Data Science",
      "Chettinad College of Engineering & Technology",
      "Karur, Tamil Nadu",
      "",
      "",
      1,
      1,
      now
    );

    const skillsSeed: Array<{ name: string; category: SkillCategory; featured: boolean }> = [
      // AI & Machine Learning
      { name: "Machine Learning", category: "AI & Machine Learning", featured: true },
      { name: "Deep Learning", category: "AI & Machine Learning", featured: true },
      { name: "Generative AI", category: "AI & Machine Learning", featured: true },
      { name: "LLMs", category: "AI & Machine Learning", featured: true },
      { name: "RAG", category: "AI & Machine Learning", featured: true },
      { name: "Agentic AI", category: "AI & Machine Learning", featured: true },
      { name: "AI Agents", category: "AI & Machine Learning", featured: false },
      { name: "NLP", category: "AI & Machine Learning", featured: false },
      { name: "Computer Vision", category: "AI & Machine Learning", featured: true },
      { name: "Prompt Engineering", category: "AI & Machine Learning", featured: false },
      { name: "Embeddings", category: "AI & Machine Learning", featured: false },
      { name: "Semantic Search", category: "AI & Machine Learning", featured: false },
      // Programming
      { name: "Python", category: "Programming", featured: true },
      { name: "JavaScript", category: "Programming", featured: false },
      { name: "TypeScript", category: "Programming", featured: true },
      { name: "SQL", category: "Programming", featured: false },
      { name: "Java", category: "Programming", featured: false },
      // Frontend
      { name: "React.js", category: "Frontend Development", featured: true },
      { name: "Next.js", category: "Frontend Development", featured: true },
      { name: "HTML5", category: "Frontend Development", featured: false },
      { name: "CSS3", category: "Frontend Development", featured: false },
      { name: "Tailwind CSS", category: "Frontend Development", featured: false },
      // Backend
      { name: "FastAPI", category: "Backend Development", featured: true },
      { name: "Node.js", category: "Backend Development", featured: false },
      { name: "Express.js", category: "Backend Development", featured: false },
      { name: "Flask", category: "Backend Development", featured: false },
      { name: "REST APIs", category: "Backend Development", featured: false },
      // AI Frameworks
      { name: "PyTorch", category: "AI Frameworks & Libraries", featured: true },
      { name: "TensorFlow", category: "AI Frameworks & Libraries", featured: false },
      { name: "Hugging Face", category: "AI Frameworks & Libraries", featured: true },
      { name: "LangChain", category: "AI Frameworks & Libraries", featured: true },
      { name: "Scikit-learn", category: "AI Frameworks & Libraries", featured: false },
      { name: "Pandas", category: "AI Frameworks & Libraries", featured: false },
      { name: "NumPy", category: "AI Frameworks & Libraries", featured: false },
      { name: "OpenCV", category: "AI Frameworks & Libraries", featured: false },
      // Databases
      { name: "PostgreSQL", category: "Databases", featured: true },
      { name: "MySQL", category: "Databases", featured: false },
      { name: "MongoDB", category: "Databases", featured: false },
      { name: "Redis", category: "Databases", featured: false },
      { name: "Supabase", category: "Databases", featured: false },
      { name: "ChromaDB", category: "Databases", featured: false },
      { name: "pgvector", category: "Databases", featured: true },
      // Cloud & DevOps
      { name: "AWS", category: "Cloud & DevOps", featured: false },
      { name: "Docker", category: "Cloud & DevOps", featured: true },
      { name: "Linux", category: "Cloud & DevOps", featured: false },
      { name: "Git", category: "Cloud & DevOps", featured: false },
      { name: "GitHub", category: "Cloud & DevOps", featured: false },
      { name: "CI/CD", category: "Cloud & DevOps", featured: false },
    ];

    const insertSkill = db.prepare(`
      INSERT INTO skills (id, status, name, normalized_slug, category, description, logo_url, logo_source, is_featured, is_visible, display_order, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    skillsSeed.forEach((sk, idx) => {
      const slug = normalizeSkillName(sk.name);
      const cand = resolveLogoCandidates(sk.name)[0];
      const logoSlug = cand?.slug || slug;
      const localSvgPath = path.join(process.cwd(), "public", "uploads", "tech-logos", `${logoSlug}.svg`);
      const hasCachedLogo = fs.existsSync(localSvgPath);
      insertSkill.run(
        `skill-${slug}-${status}`,
        status,
        sk.name,
        slug,
        sk.category,
        "",
        hasCachedLogo ? `/uploads/tech-logos/${logoSlug}.svg` : "",
        hasCachedLogo ? (cand?.devicon ? "devicon" : "simpleicons") : "fallback",
        sk.featured ? 1 : 0,
        1,
        idx + 1,
        now
      );
    });

    const insertProject = db.prepare(`
      INSERT INTO projects (
        id, status, slug, index_label, category, title, subtitle, short_description,
        problem_statement, proposed_solution, features_json, key_areas_json,
        technologies_json, architecture_summary, implementation_details,
        cover_image_url, gallery_image_urls_json, video_url, github_url, live_url,
        project_status, personal_contribution, challenges_json, learnings_json,
        timeline, is_featured, is_visible, display_order, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertProject.run(
      `proj-guardian-${status}`,
      status,
      "guardian-ai",
      "01",
      "Agentic AI",
      "GUARDIAN AI",
      "AI-Powered Development & Code Intelligence Platform",
      "A multi-agent development assistant exploring how AI can help developers investigate software issues, analyze logs, inspect code changes, execute tests, diagnose errors, and verify potential fixes.",
      "Software debugging often involves investigating logs, tracing errors, understanding code changes, and repeatedly testing possible solutions. These activities can become time-consuming and difficult to coordinate.",
      "Explore a multi-agent architecture where specialized agents handle different stages of software investigation, coordinating log analysis, Git diff inspection, automated test execution, diagnosis, and fix verification.",
      JSON.stringify([
        "Log analysis and process monitoring workflows",
        "Git change inspection and diff context correlation",
        "Automated test execution and verification loop",
        "Specialized multi-agent task coordination for issue diagnosis",
      ]),
      JSON.stringify([
        "Log Analysis",
        "Code Intelligence",
        "Multi-Agent Systems",
        "Automated Testing",
      ]),
      JSON.stringify(["Python", "FastAPI", "React", "Docker", "Git", "LLM APIs"]),
      "Modular FastAPI orchestration backend coordinating specialized LLM-driven diagnostic, code-inspection, and test-verification agents inside containerized execution boundaries with a React inspection interface.",
      "Built around structured handoffs between log monitoring, Git history analysis, and sandboxed Docker test runs so proposed repairs are checked against actual test outcomes rather than unverified suggestions.",
      "/uploads/projects/guardian-ai-banner.webp",
      JSON.stringify([]),
      "",
      "",
      "",
      "Completed",
      "Designed and implemented the multi-agent coordination workflow, FastAPI backend orchestration, Docker test execution pipeline, and React diagnostic interface.",
      JSON.stringify([
        "Coordinating state across specialized diagnosis, repair, and verification agents",
        "Evaluating the reliability of AI-generated fixes against automated tests",
      ]),
      JSON.stringify([
        "Isolating agent responsibilities improves debuggability and trace inspection",
        "Automated test verification is essential before trusting LLM-proposed code changes",
      ]),
      "2026",
      1,
      1,
      1,
      now
    );

    insertProject.run(
      `proj-kurinji-${status}`,
      status,
      "kurinji-explorer",
      "02",
      "Computer Vision",
      "KURINJI EXPLORER",
      "AI-Powered Botanical Identification System",
      "A computer vision application focused on identifying flowers from images and providing relevant botanical information through AI-powered image recognition.",
      "Identifying flowers from images requires distinguishing subtle visual characteristics across different species, including flowers with similar appearances.",
      "Combine PyTorch computer vision and foundation-model classification workflows with a FastAPI inference service and React interface to identify flower species and surface structured botanical context.",
      JSON.stringify([
        "Image-based flower species identification",
        "Botanical information retrieval linked to model predictions",
        "Evaluation workflow across visually similar flower species",
        "FastAPI inference endpoint paired with a React client",
      ]),
      JSON.stringify([
        "Image Classification",
        "Computer Vision",
        "Foundation Models",
        "Botanical Identification",
      ]),
      JSON.stringify(["Python", "PyTorch", "FastAPI", "React"]),
      "PyTorch image preprocessing and classification inference wrapped in a FastAPI service returning species predictions and linked botanical metadata to a React frontend.",
      "Investigated botanical datasets and foundation model representations to handle fine-grained visual differences across flower morphologies and lighting conditions.",
      "/uploads/projects/kurinji-explorer-banner.webp",
      JSON.stringify([]),
      "",
      "",
      "",
      "Completed",
      "Researched datasets, evaluated PyTorch vision models, designed the image identification pipeline, and built the FastAPI + React application.",
      JSON.stringify([
        "Distinguishing visually similar botanical species from real-world photographs",
        "Selecting and evaluating datasets with balanced species coverage",
      ]),
      JSON.stringify([
        "Model suitability evaluation depends heavily on intra-species visual variance",
        "Connecting predictions directly to clear botanical context makes vision tools practical",
      ]),
      "2025 - 2026",
      1,
      1,
      2,
      now
    );

    insertProject.run(
      `proj-rag-${status}`,
      status,
      "intelligent-document-research-assistant",
      "03",
      "RAG & LLM Systems",
      "INTELLIGENT DOCUMENT RESEARCH ASSISTANT",
      "LLM-Powered Document Understanding & Knowledge Retrieval",
      "An AI-powered document assistant that allows users to upload documents, retrieve relevant information, and ask questions using natural language. It combines semantic search and Retrieval-Augmented Generation to produce context-aware answers.",
      "Finding specific information in large documents through manual searching can be inefficient. General-purpose language models may also produce answers that are not grounded in the uploaded content.",
      "Implement an end-to-end Retrieval-Augmented Generation pipeline that ingests documents, generates vector embeddings, indexes them in PostgreSQL with pgvector, and grounds LLM responses in retrieved document passages.",
      JSON.stringify([
        "Document upload, text extraction, and semantic chunking",
        "Dense vector storage and similarity search via pgvector",
        "Context-grounded natural-language Q&A via LangChain",
        "FastAPI retrieval API paired with an interactive React reader",
      ]),
      JSON.stringify([
        "Document Processing",
        "Semantic Search",
        "Vector Retrieval",
        "RAG",
      ]),
      JSON.stringify(["Python", "FastAPI", "LangChain", "PostgreSQL", "pgvector", "React"]),
      "Ingestion and chunking worker writing embeddings into PostgreSQL/pgvector, queried by a FastAPI + LangChain semantic retrieval layer that assembles grounded prompts for LLM generation.",
      "Focused on chunking boundaries, vector similarity retrieval quality, and prompt context assembly so responses stay anchored to the uploaded source material.",
      "/uploads/projects/document-research-banner.webp",
      JSON.stringify([]),
      "",
      "",
      "",
      "Live",
      "Engineered the document ingestion pipeline, pgvector indexing schema, LangChain RAG orchestration, FastAPI endpoints, and React user interface.",
      JSON.stringify([
        "Balancing chunk size so semantic context is preserved without diluting embedding precision",
        "Evaluating retrieval relevance and minimizing ungrounded LLM responses",
      ]),
      JSON.stringify([
        "Retrieval quality directly bounds final answer reliability in RAG systems",
        "PostgreSQL with pgvector simplifies transactional metadata and vector search in one store",
      ]),
      "2025 - 2026",
      1,
      1,
      3,
      now
    );

    const labSeed = [
      {
        slug: "agentic-systems",
        title: "Agentic Systems",
        focusArea: "Multi-Agent Orchestration",
        summary: "Multi-agent architectures, tool calling, planning, and intelligent workflows.",
        topics: ["Tool Calling", "Planning Loops", "Verification Agents", "State Handoffs"],
      },
      {
        slug: "llm-engineering",
        title: "LLM Engineering",
        focusArea: "Inference & Retrieval",
        summary: "Model behaviour, prompt design, embeddings, retrieval pipelines, and inference.",
        topics: ["Prompt Design", "Embeddings", "RAG Pipelines", "Grounding Evaluation"],
      },
      {
        slug: "applied-machine-learning",
        title: "Applied Machine Learning",
        focusArea: "Vision & Experimentation",
        summary: "Model experimentation, dataset preparation, evaluation, and deployment.",
        topics: ["Dataset Curation", "PyTorch Evaluation", "Fine-Grained Vision", "Model Serving"],
      },
      {
        slug: "systems-engineering",
        title: "Systems Engineering",
        focusArea: "Infrastructure & APIs",
        summary: "Backend architecture, cloud infrastructure, containerization, and scalable applications.",
        topics: ["FastAPI Services", "Docker Containers", "PostgreSQL & pgvector", "Cloud Deployment"],
      },
    ];

    const insertLab = db.prepare(`
      INSERT INTO lab_notes (id, status, slug, title, focus_area, summary, topics_json, display_order, is_visible, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    labSeed.forEach((lab, idx) => {
      insertLab.run(
        `lab-${lab.slug}-${status}`,
        status,
        lab.slug,
        lab.title,
        lab.focusArea,
        lab.summary,
        JSON.stringify(lab.topics),
        idx + 1,
        1,
        now
      );
    });

    const socialSeed = [
      {
        id: "soc-linkedin",
        platform: "LinkedIn",
        label: "sabarivasan-e",
        url: "https://www.linkedin.com/in/sabarivasan-e/",
        logoUrl: "/uploads/tech-logos/linkedin.svg",
      },
      {
        id: "soc-github",
        platform: "GitHub",
        label: "sabari-official",
        url: "https://github.com/sabari-official",
        logoUrl: "/uploads/tech-logos/github.svg",
      },
      {
        id: "soc-whatsapp",
        platform: "WhatsApp",
        label: "Direct Chat",
        url: "https://wa.me/",
        logoUrl: "/uploads/tech-logos/whatsapp.svg",
      },
    ];

    db.prepare(`
      INSERT INTO contact_settings (
        id, status, headline, subheadline, email, location_label,
        github_url, linkedin_url, other_links_json, availability_note, form_enabled, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `contact-${status}`,
      status,
      "Let's make something useful.",
      "Have an interesting idea, a project to discuss, or something worth building together?",
      "sabarivasanoff@gmail.com",
      "India",
      "https://github.com/sabari-official",
      "https://www.linkedin.com/in/sabarivasan-e/",
      JSON.stringify(socialSeed),
      "",
      0,
      now
    );

    const navSeed = [
      { id: "nav-home", label: "Home", href: "/#home", order: 1 },
      { id: "nav-projects", label: "Projects", href: "/#projects", order: 2 },
      { id: "nav-skills", label: "Skills", href: "/#skills", order: 3 },
      { id: "nav-about", label: "About", href: "/#about", order: 4 },
      { id: "nav-contact", label: "Contact", href: "/#contact", order: 5 },
    ];
    const insertNav = db.prepare(
      "INSERT INTO navigation_items (id, status, label, href, display_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)"
    );
    navSeed.forEach((n) => {
      insertNav.run(`${n.id}-${status}`, status, n.label, n.href, n.order, 1);
    });

    db.prepare(
      "INSERT INTO site_metadata (id, status, site_title, meta_description, og_title, og_description, seo_keywords_json, ai_summary, ai_topics_json, canonical_url, intro_enabled) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(
      `meta-${status}`,
      status,
      "Sabarivasan E | Applied AI Engineer",
      "Sabarivasan E is an Applied AI Engineer building multi-agent systems, retrieval-augmented generation (RAG), computer vision, and production software with Python and TypeScript.",
      "Sabarivasan E | Applied AI Engineer",
      "Explore Sabarivasan E's applied AI work: Guardian AI multi-agent debugging, Kurinji Explorer computer vision, and a pgvector-powered document research assistant.",
      JSON.stringify([
        "Sabarivasan E",
        "Sabarivasan Applied AI Engineer",
        "Sabarivasan Portfolio",
        "Applied AI Engineer",
        "Generative AI Engineer",
        "AI Agent Engineer",
        "Multi-Agent Systems",
        "Large Language Models",
        "Retrieval-Augmented Generation",
        "RAG Engineer",
        "Computer Vision Engineer",
        "PyTorch",
        "Python Developer",
        "FastAPI",
        "PostgreSQL pgvector",
        "Next.js",
        "TypeScript",
        "Guardian AI",
        "Kurinji Explorer",
        "Intelligent Document Research Assistant"
      ]),
      "Sabarivasan E is an Applied AI Engineer focused on Generative AI, multi-agent systems, retrieval-augmented generation (RAG), computer vision, and full-stack Python and TypeScript. His portfolio includes Guardian AI, Kurinji Explorer, and an intelligent document research assistant.",
      JSON.stringify([
        "Applied AI Engineering",
        "Generative AI and Large Language Models",
        "Multi-Agent Systems and Agentic AI",
        "Retrieval-Augmented Generation with PostgreSQL pgvector",
        "Computer Vision with PyTorch",
        "Python, FastAPI, TypeScript, and Next.js"
      ]),
      "https://sabarivasan-portfolio.vercel.app",
      1
    );
  }

  // Register processed personal portraits & project banners in media_assets so Media Library tracks their usage
  const photoAssets = [
    { id: "media-hero-portrait", name: "hero-portrait.webp", path: "/photos/hero-portrait.webp", w: 854, h: 1282, alt: "Red rim-lit studio cutout portrait of Sabarivasan with arms crossed", cat: "portrait" },
    { id: "media-about-thoughtful", name: "about-thoughtful.webp", path: "/photos/about-thoughtful.webp", w: 815, h: 1382, alt: "Cinematic portrait of Sabarivasan with crimson accents for Projects showcase", cat: "portrait" },
    { id: "media-lab-sleeve-roll", name: "lab-sleeve-roll.webp", path: "/photos/lab-sleeve-roll.webp", w: 1022, h: 1290, alt: "Seated cutout of Sabarivasan atop the Skills matrix plinth", cat: "portrait" },
    { id: "media-skills-downward", name: "skills-downward.webp", path: "/photos/skills-downward.webp", w: 667, h: 1439, alt: "Wall-leaning cutout of Sabarivasan sliding along the right edge of About", cat: "portrait" },
    { id: "media-contact-point", name: "contact-point.webp", path: "/photos/contact-point.webp", w: 875, h: 1314, alt: "Seated cutout of Sabarivasan on stool facing direct contact channels", cat: "portrait" },
    { id: "media-banner-guardian", name: "guardian-ai-banner.webp", path: "/uploads/projects/guardian-ai-banner.webp", w: 1280, h: 720, alt: "Guardian AI multi-agent codebase auditing architectural banner", cat: "project" },
    { id: "media-banner-kurinji", name: "kurinji-explorer-banner.webp", path: "/uploads/projects/kurinji-explorer-banner.webp", w: 1280, h: 720, alt: "Kurinji Explorer botanical computer vision banner", cat: "project" },
    { id: "media-banner-rag", name: "document-research-banner.webp", path: "/uploads/projects/document-research-banner.webp", w: 1280, h: 720, alt: "Intelligent Document Research Assistant pgvector RAG banner", cat: "project" },
  ];
  const insertMedia = db.prepare(`
    INSERT INTO media_assets (id, filename, storage_path, mime_type, byte_size, width, height, alt_text, category, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of photoAssets) {
    insertMedia.run(p.id, p.name, p.path, "image/webp", 0, p.w, p.h, p.alt, p.cat, now);
  }
}

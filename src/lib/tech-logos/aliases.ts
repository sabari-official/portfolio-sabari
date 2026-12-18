export interface LogoCandidate {
  slug: string;
  label: string;
  simpleIcon?: string;
  devicon?: string;
  color?: string;
}

const ALIAS_MAP: Record<string, LogoCandidate> = {
  python: { slug: "python", label: "Python", simpleIcon: "python", devicon: "python/python-original.svg", color: "#3776AB" },
  javascript: { slug: "javascript", label: "JavaScript", simpleIcon: "javascript", devicon: "javascript/javascript-original.svg", color: "#F7DF1E" },
  js: { slug: "javascript", label: "JavaScript", simpleIcon: "javascript", devicon: "javascript/javascript-original.svg", color: "#F7DF1E" },
  typescript: { slug: "typescript", label: "TypeScript", simpleIcon: "typescript", devicon: "typescript/typescript-original.svg", color: "#3178C6" },
  ts: { slug: "typescript", label: "TypeScript", simpleIcon: "typescript", devicon: "typescript/typescript-original.svg", color: "#3178C6" },
  sql: { slug: "sql", label: "SQL", simpleIcon: "postgresql", devicon: "azuresqldatabase/azuresqldatabase-original.svg", color: "#4169E1" },
  java: { slug: "java", label: "Java", simpleIcon: "openjdk", devicon: "java/java-original.svg", color: "#EA2D2E" },
  react: { slug: "react", label: "React", simpleIcon: "react", devicon: "react/react-original.svg", color: "#61DAFB" },
  reactjs: { slug: "react", label: "React.js", simpleIcon: "react", devicon: "react/react-original.svg", color: "#61DAFB" },
  nextjs: { slug: "nextdotjs", label: "Next.js", simpleIcon: "nextdotjs", devicon: "nextjs/nextjs-original.svg", color: "#FFFFFF" },
  html5: { slug: "html5", label: "HTML5", simpleIcon: "html5", devicon: "html5/html5-original.svg", color: "#E34F26" },
  html: { slug: "html5", label: "HTML5", simpleIcon: "html5", devicon: "html5/html5-original.svg", color: "#E34F26" },
  css3: { slug: "css3", label: "CSS3", simpleIcon: "css3", devicon: "css3/css3-original.svg", color: "#1572B6" },
  css: { slug: "css3", label: "CSS3", simpleIcon: "css3", devicon: "css3/css3-original.svg", color: "#1572B6" },
  tailwindcss: { slug: "tailwindcss", label: "Tailwind CSS", simpleIcon: "tailwindcss", devicon: "tailwindcss/tailwindcss-original.svg", color: "#06B6D4" },
  tailwind: { slug: "tailwindcss", label: "Tailwind CSS", simpleIcon: "tailwindcss", devicon: "tailwindcss/tailwindcss-original.svg", color: "#06B6D4" },
  fastapi: { slug: "fastapi", label: "FastAPI", simpleIcon: "fastapi", devicon: "fastapi/fastapi-original.svg", color: "#009688" },
  nodejs: { slug: "nodedotjs", label: "Node.js", simpleIcon: "nodedotjs", devicon: "nodejs/nodejs-original.svg", color: "#5FA04E" },
  node: { slug: "nodedotjs", label: "Node.js", simpleIcon: "nodedotjs", devicon: "nodejs/nodejs-original.svg", color: "#5FA04E" },
  expressjs: { slug: "express", label: "Express.js", simpleIcon: "express", devicon: "express/express-original.svg", color: "#FFFFFF" },
  express: { slug: "express", label: "Express.js", simpleIcon: "express", devicon: "express/express-original.svg", color: "#FFFFFF" },
  flask: { slug: "flask", label: "Flask", simpleIcon: "flask", devicon: "flask/flask-original.svg", color: "#FFFFFF" },
  pytorch: { slug: "pytorch", label: "PyTorch", simpleIcon: "pytorch", devicon: "pytorch/pytorch-original.svg", color: "#EE4C2C" },
  tensorflow: { slug: "tensorflow", label: "TensorFlow", simpleIcon: "tensorflow", devicon: "tensorflow/tensorflow-original.svg", color: "#FF6F00" },
  huggingface: { slug: "huggingface", label: "Hugging Face", simpleIcon: "huggingface", color: "#FFD21E" },
  langchain: { slug: "langchain", label: "LangChain", simpleIcon: "langchain", color: "#1C3C3C" },
  scikitlearn: { slug: "scikitlearn", label: "Scikit-learn", simpleIcon: "scikitlearn", devicon: "scikitlearn/scikitlearn-original.svg", color: "#F7931E" },
  sklearn: { slug: "scikitlearn", label: "Scikit-learn", simpleIcon: "scikitlearn", devicon: "scikitlearn/scikitlearn-original.svg", color: "#F7931E" },
  pandas: { slug: "pandas", label: "Pandas", simpleIcon: "pandas", devicon: "pandas/pandas-original.svg", color: "#150458" },
  numpy: { slug: "numpy", label: "NumPy", simpleIcon: "numpy", devicon: "numpy/numpy-original.svg", color: "#013243" },
  opencv: { slug: "opencv", label: "OpenCV", simpleIcon: "opencv", devicon: "opencv/opencv-original.svg", color: "#5C3EE8" },
  postgresql: { slug: "postgresql", label: "PostgreSQL", simpleIcon: "postgresql", devicon: "postgresql/postgresql-original.svg", color: "#4169E1" },
  postgres: { slug: "postgresql", label: "PostgreSQL", simpleIcon: "postgresql", devicon: "postgresql/postgresql-original.svg", color: "#4169E1" },
  mysql: { slug: "mysql", label: "MySQL", simpleIcon: "mysql", devicon: "mysql/mysql-original.svg", color: "#4479A1" },
  mongodb: { slug: "mongodb", label: "MongoDB", simpleIcon: "mongodb", devicon: "mongodb/mongodb-original.svg", color: "#47A248" },
  redis: { slug: "redis", label: "Redis", simpleIcon: "redis", devicon: "redis/redis-original.svg", color: "#FF4438" },
  supabase: { slug: "supabase", label: "Supabase", simpleIcon: "supabase", devicon: "supabase/supabase-original.svg", color: "#3FCF8E" },
  chromadb: { slug: "chromadb", label: "ChromaDB", simpleIcon: "chroma", color: "#FF6B70" },
  chroma: { slug: "chromadb", label: "ChromaDB", simpleIcon: "chroma", color: "#FF6B70" },
  pgvector: { slug: "pgvector", label: "pgvector", simpleIcon: "postgresql", devicon: "postgresql/postgresql-original.svg", color: "#4169E1" },
  aws: { slug: "amazonaws", label: "AWS", simpleIcon: "amazonaws", devicon: "amazonwebservices/amazonwebservices-original-wordmark.svg", color: "#FF9900" },
  docker: { slug: "docker", label: "Docker", simpleIcon: "docker", devicon: "docker/docker-original.svg", color: "#2496ED" },
  linux: { slug: "linux", label: "Linux", simpleIcon: "linux", devicon: "linux/linux-original.svg", color: "#FCC624" },
  git: { slug: "git", label: "Git", simpleIcon: "git", devicon: "git/git-original.svg", color: "#F05032" },
  github: { slug: "github", label: "GitHub", simpleIcon: "github", devicon: "github/github-original.svg", color: "#FFFFFF" },
  cicd: { slug: "githubactions", label: "CI/CD", simpleIcon: "githubactions", devicon: "githubactions/githubactions-original.svg", color: "#2088FF" },
  openai: { slug: "openai", label: "OpenAI", simpleIcon: "openai", color: "#FFFFFF" },
  anthropic: { slug: "anthropic", label: "Anthropic", simpleIcon: "anthropic", color: "#FFFFFF" },
  threejs: { slug: "threedotjs", label: "Three.js", simpleIcon: "threedotjs", devicon: "threejs/threejs-original.svg", color: "#FFFFFF" },
  sqlite: { slug: "sqlite", label: "SQLite", simpleIcon: "sqlite", devicon: "sqlite/sqlite-original.svg", color: "#003B57" },
  graphql: { slug: "graphql", label: "GraphQL", simpleIcon: "graphql", devicon: "graphql/graphql-plain.svg", color: "#E10098" },
  kubernetes: { slug: "kubernetes", label: "Kubernetes", simpleIcon: "kubernetes", devicon: "kubernetes/kubernetes-original.svg", color: "#326CE5" },
  vercel: { slug: "vercel", label: "Vercel", simpleIcon: "vercel", devicon: "vercel/vercel-original.svg", color: "#FFFFFF" },
  restapis: { slug: "restapis", label: "REST APIs", simpleIcon: "openapiinitiative", color: "#6BA539" },
  llmapis: { slug: "openai", label: "LLM APIs", simpleIcon: "openai", color: "#FFFFFF" },
  // Social & Blog platforms (Item 7)
  linkedin: { slug: "linkedin", label: "LinkedIn", simpleIcon: "linkedin", devicon: "linkedin/linkedin-original.svg", color: "#0A66C2" },
  whatsapp: { slug: "whatsapp", label: "WhatsApp", simpleIcon: "whatsapp", color: "#25D366" },
  reddit: { slug: "reddit", label: "Reddit", simpleIcon: "reddit", color: "#FF4500" },
  medium: { slug: "medium", label: "Medium", simpleIcon: "medium", color: "#F4F1EA" },
  hashnode: { slug: "hashnode", label: "Hashnode", simpleIcon: "hashnode", color: "#2962FF" },
  substack: { slug: "substack", label: "Substack", simpleIcon: "substack", color: "#FF6719" },
  devto: { slug: "devdotto", label: "Dev.to", simpleIcon: "devdotto", color: "#F4F1EA" },
  x: { slug: "x", label: "X", simpleIcon: "x", color: "#F4F1EA" },
  twitter: { slug: "x", label: "X / Twitter", simpleIcon: "x", color: "#F4F1EA" },
  youtube: { slug: "youtube", label: "YouTube", simpleIcon: "youtube", color: "#FF0000" },
  instagram: { slug: "instagram", label: "Instagram", simpleIcon: "instagram", color: "#E4405F" },
  blog: { slug: "rss", label: "Blog", simpleIcon: "rss", color: "#FFA500" },
  rss: { slug: "rss", label: "RSS / Blog", simpleIcon: "rss", color: "#FFA500" },
};

export function normalizeSkillName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\+/g, "plus")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]/g, "");
}

export function resolveLogoCandidates(name: string): LogoCandidate[] {
  const key = normalizeSkillName(name);
  const exact = ALIAS_MAP[key];
  if (exact) {
    return [exact];
  }
  const slugGuess = name
    .toLowerCase()
    .trim()
    .replace(/\.js$/i, "dotjs")
    .replace(/[^a-z0-9]/g, "");
  return [
    {
      slug: slugGuess || "tech",
      label: name.trim(),
      simpleIcon: slugGuess || undefined,
      devicon: slugGuess ? `${slugGuess}/${slugGuess}-original.svg` : undefined,
    },
  ];
}

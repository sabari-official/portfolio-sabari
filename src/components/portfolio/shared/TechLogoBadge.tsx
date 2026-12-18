interface TechLogoBadgeProps {
  name: string;
  logoUrl: string;
  size?: "sm" | "md";
}

export function TechLogoBadge({ name, logoUrl, size = "md" }: TechLogoBadgeProps) {
  const dim = size === "sm" ? 20 : 26;
  const initials = name
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || name.slice(0, 2).toUpperCase();

  if (logoUrl) {
    return (
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#262830] bg-[#0B0B0D] p-1.5">
        <img
          src={logoUrl}
          alt={`${name} logo`}
          width={dim}
          height={dim}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="font-mono-tech inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#262830] bg-[#0B0B0D] text-[11px] font-medium text-[#FF6B70]"
    >
      {initials}
    </span>
  );
}

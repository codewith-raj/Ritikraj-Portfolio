import {
  achievements,
  certifications,
  chapters,
  experiences,
  internships,
  projects,
  skillCategories,
} from "./content";

export interface Destination {
  chapter: number;
  record: string;
  title: string;
  category: string;
  keywords: string;
}

export const skillAnchor = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");

export const directory: Destination[] = [
  ...chapters.map((ch, chapter) => ({
    chapter,
    record: "",
    title: ch.name,
    category: ch.room,
    keywords: ch.title,
  })),
  ...projects.map((p) => ({
    chapter: 2,
    record: p.id,
    title: p.title,
    category: "Project",
    keywords: [p.category, ...p.tech].join(" "),
  })),
  ...achievements.map((a) => ({
    chapter: 3,
    record: a.id,
    title: a.label,
    category: "Achievement",
    keywords: [a.title, a.subtitle, a.reference].join(" "),
  })),
  ...[internships, experiences].flatMap((records, i) =>
    records.map((r) => ({
      chapter: 4 + i,
      record: r.id,
      title: r.company,
      category: i ? "Experience" : "Internship",
      keywords: [r.role, ...r.skills].join(" "),
    })),
  ),
  ...skillCategories.map((group) => ({
    chapter: 6,
    record: skillAnchor(group.title),
    title: group.title,
    category: "Skills",
    keywords: group.skills.join(" "),
  })),
  ...certifications.map((c) => ({
    chapter: 6,
    record: c.id,
    title: c.title,
    category: "Certification",
    keywords: [c.issuer, ...c.skills].join(" "),
  })),
];

export function searchDirectory(query: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return directory.filter((d) => !d.record);
  return directory
    .filter((d) => {
      const text = [d.title, d.category, chapters[d.chapter].name, d.keywords]
        .join(" ")
        .toLowerCase();
      return terms.every((term) => text.includes(term));
    })
    .sort(
      (a, b) =>
        Number(b.title.toLowerCase().startsWith(terms[0])) -
        Number(a.title.toLowerCase().startsWith(terms[0])),
    );
}

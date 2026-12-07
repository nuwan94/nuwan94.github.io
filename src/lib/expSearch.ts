import { employers, skillGroups, type Employer } from '@/data/profile';
import { projects, type Project } from '@/data/projects';
import { mentions, rankSkills } from './skillText';
import { techLabels, type TechIconName } from '@/components/site/tech-icons';

// Technologies a visitor can ask about, the same list as the Skills screen.
export const allSkills = [...new Set(skillGroups.flatMap((g) => g.tags))];

const iconFor = new Map(
  (Object.entries(techLabels) as [TechIconName, string][]).map(([name, label]) => [label.toLowerCase(), name]),
);

export const skillMatches = (query: string) => rankSkills(allSkills, query);

// Work projects that sit under an employer (the project's tag is the company's short name).
const projectsAt = (e: Employer, icon: TechIconName | undefined, label: string): Project[] =>
  projects.filter(
    (p) =>
      p.category === 'work' &&
      e.company.toLowerCase().startsWith(p.tag.toLowerCase().split(' ')[0]) &&
      ((icon && p.tech.includes(icon)) || mentions(`${p.headline} ${p.description}`, label)),
  );

export type ExpHits = {
  // "company|role start" of roles whose highlights mention the technology
  roles: Set<string>;
  // companies with a match in a role or in one of their projects
  employers: Set<string>;
  projects: Map<string, Project[]>;
  // projects outside employer work (side, client, university) that use it
  others: Project[];
};

export function expHits(label: string): ExpHits {
  const needle = label.toLowerCase();
  const icon = iconFor.get(needle);
  const hits: ExpHits = { roles: new Set(), employers: new Set(), projects: new Map(), others: [] };
  for (const e of employers) {
    for (const r of e.roles) {
      if (r.bullets.some((b) => mentions(b, label))) {
        hits.roles.add(roleKey(e.company, r.start));
        hits.employers.add(e.company);
      }
    }
    const ps = projectsAt(e, icon, label);
    if (ps.length) {
      hits.projects.set(e.company, ps);
      hits.employers.add(e.company);
    }
  }
  hits.others = projects.filter(
    (p) => p.category !== 'work' && ((icon && p.tech.includes(icon)) || mentions(p.description, label)),
  );
  return hits;
}

export const roleKey = (company: string, start: string) => `${company}|${start}`;

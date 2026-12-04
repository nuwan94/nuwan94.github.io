export type Accent = 'cyan' | 'pink';

// Skill groups on the Skills screen. `icon` names an art file
// (src/assets/gta/icon-<icon>.png); until it exists a drawn glyph is shown.
export const skillGroups: { title: string; sub: string; icon: string; accent: Accent; tags: string[] }[] = [
  {
    title: 'Frontend',
    sub: 'Interfaces people use daily',
    icon: 'frontend',
    accent: 'cyan',
    tags: ['React', 'Redux', 'TypeScript', 'JavaScript', 'Next.js', 'Tailwind CSS', 'HTML5', 'CSS3', 'Jest'],
  },
  {
    title: 'Backend',
    sub: 'APIs and microservices',
    icon: 'backend',
    accent: 'pink',
    tags: ['Java', 'Spring Boot', 'JPA / Hibernate', 'REST APIs', 'Microservices', 'IBM MQ', 'Apache Kafka', 'GraphQL'],
  },
  {
    title: 'Databases',
    sub: 'Schemas to query tuning',
    icon: 'database',
    accent: 'cyan',
    tags: ['PostgreSQL', 'MySQL', 'Oracle', 'PL/SQL', 'Redis'],
  },
  {
    title: 'Cloud & DevOps',
    sub: 'From commit to production',
    icon: 'cloud',
    accent: 'pink',
    tags: ['AWS', 'Docker', 'Terraform', 'GitHub Actions', 'Jenkins', 'Git', 'DataDog'],
  },
  {
    title: 'AI Tooling',
    sub: 'Agents and assistants',
    icon: 'ai',
    accent: 'cyan',
    tags: ['Claude', 'MCP', 'Cursor', 'GitHub Copilot', 'LM Studio', 'Ollama'],
  },
  {
    title: 'Practices',
    sub: 'How I build',
    icon: 'practices',
    accent: 'pink',
    tags: ['OOP', 'SOLID', 'Clean Code', 'RESTful APIs', 'Microservices', 'TDD', 'Cloud Native'],
  },
];

// Dates are 'YYYY-MM'; leave `end` out for a current role.
export type Role = { role: string; start: string; end?: string; bullets: string[] };
export type Employer = { company: string; location: string; about: string; roles: Role[] };

// Newest first, both the employers and the roles within each.
export const employers: Employer[] = [
  {
    company: 'Cut+Dry Inc',
    location: 'Palo Alto, CA (remote)',
    about:
      'A venture-backed e-commerce platform for the foodservice industry, connecting distributors, restaurants and manufacturers for online ordering, product catalogs, invoicing and payments.',
    roles: [
      {
        role: 'Software Engineer',
        start: '2026-01',
        end: '2026-10',
        bullets: [
          'Re-architected core application workflows and microservices to reduce tech debt.',
          'Refactored backend API contracts with Spring Boot and JPA for performance and maintainability.',
        ],
      },
    ],
  },
  {
    company: 'Sysco LABS Technologies',
    location: 'Colombo, Sri Lanka',
    about:
      "The innovation and engineering arm of Sysco, the world's largest foodservice distributor. Its Colombo teams build software across Sysco's business, from sourcing and warehouse operations to e-commerce, pricing and last-mile delivery.",
    roles: [
      {
        role: 'Associate Technical Lead',
        start: '2024-08',
        end: '2025-12',
        bullets: [
          'Designed end-to-end features across React, Redux, TypeScript and Spring Boot microservices.',
          'CI/CD with Jenkins, Docker, GitHub Actions and Terraform: 90% fewer deployment errors, release cycles halved.',
          'Mentored 3 to 4 engineers on API integration, RBAC and enterprise React practices.',
        ],
      },
      {
        role: 'Senior Software Engineer',
        start: '2022-08',
        end: '2024-08',
        bullets: [
          'Microservices and REST APIs with Spring Boot and JPA, used by 1,000+ operators.',
          'Tuned heavy PostgreSQL and Oracle queries from minutes to under 30 seconds.',
          'Built shared React component libraries that cut frontend timelines by 80%.',
        ],
      },
      {
        role: 'Software Engineer',
        start: '2021-07',
        end: '2022-08',
        bullets: [
          'Responsive React front ends on secure Spring Boot REST APIs during legacy migrations.',
          'Better reliability through state management, error handling and SQL tuning.',
        ],
      },
    ],
  },
  {
    company: 'Zone24x7 Inc',
    location: 'Colombo, Sri Lanka',
    about:
      'A San Jose-headquartered technology company founded in 2003, with its engineering centre in Colombo. It builds software and hardware for large retailers and tech companies, including RFID, IoT, robotics and computer vision.',
    roles: [
      {
        role: 'Trainee Associate Software Engineer',
        start: '2019-07',
        end: '2020-03',
        bullets: [
          'Built an internal code-quality dashboard (Spring Boot, Kotlin, Angular, PostgreSQL) that halved unresolved code smells in three months.',
        ],
      },
    ],
  },
];

// The road to the degree, shown beside it on the Education panel.
export const journey: { title: string; sub: string }[] = [
  { title: 'Caught the bug at 12', sub: 'Curiosity about how computers work turned into an obsession' },
  { title: 'Self-taught', sub: 'Learned VB6, HTML and PHP on my own' },
  { title: 'Freelancing', sub: 'Took on early client work on Fiverr' },
  { title: 'University of Kelaniya', sub: 'B.Sc. (Hons) Software Engineering, First Class' },
];

const monthName = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

const thisMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

// "Aug 2024 – Dec 2025", or "… – present" when there's no end.
export const period = (start: string, end?: string) => `${monthName(start)} – ${end ? monthName(end) : 'present'}`;

// Length counting both the first and last month, as LinkedIn does:
// Aug 2024 – Dec 2025 is "1 yr 5 mos".
export function duration(start: string, end = thisMonth()) {
  const [sy, sm] = start.split('-').map(Number);
  const [ey, em] = end.split('-').map(Number);
  const months = (ey - sy) * 12 + (em - sm) + 1;
  const y = Math.floor(months / 12);
  const m = months % 12;
  const part = (n: number, one: string, many: string) => (n ? `${n} ${n === 1 ? one : many}` : '');
  return [part(y, 'yr', 'yrs'), part(m, 'mo', 'mos')].filter(Boolean).join(' ');
}

// An employer's overall span: first start to last end (open if any role is current).
export const tenure = (e: Employer) => {
  const starts = e.roles.map((r) => r.start).sort();
  const current = e.roles.some((r) => !r.end);
  const end = current ? undefined : e.roles.map((r) => r.end!).sort().at(-1);
  return { start: starts[0], end };
};

export const roleCount = employers.reduce((n, e) => n + e.roles.length, 0);

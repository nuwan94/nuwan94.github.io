export type Accent = 'cyan' | 'pink';

// Skill groups on the Skills screen. `icon` names an art file
// (src/assets/gta/icon-<icon>.png); until it exists a drawn glyph is shown.
export const skillGroups: { title: string; sub: string; icon: string; accent: Accent; tags: string[] }[] = [
  {
    title: 'Frontend',
    sub: 'Interfaces people use daily',
    icon: 'frontend',
    accent: 'cyan',
    tags: [
      'React',
      'Redux',
      'TypeScript',
      'JavaScript',
      'Next.js',
      'Vite',
      'Tailwind CSS',
      'Ant Design',
      'Apollo GraphQL',
      'Chart.js',
      'HTML5',
      'CSS3',
      'Jest',
      'AngularJS',
      'Materialize',
    ],
  },
  {
    title: 'Backend',
    sub: 'APIs and microservices',
    icon: 'backend',
    accent: 'pink',
    tags: [
      'Java',
      'Spring Boot',
      'JPA / Hibernate',
      'REST APIs',
      'Microservices',
      'IBM MQ',
      'Apache Kafka',
      'GraphQL',
      'Node.js',
      'Express',
      'Socket.IO',
      'PHP',
      'Python',
      'Jupyter',
    ],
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
    tags: [
      'AWS',
      'Google Cloud',
      'Docker',
      'Kubernetes',
      'Terraform',
      'GitHub Actions',
      'Jenkins',
      'CircleCI',
      'Git',
      'SonarQube',
      'DataDog',
    ],
  },
  {
    title: 'AI Tooling',
    sub: 'Agents and assistants',
    icon: 'ai',
    accent: 'cyan',
    tags: ['Claude', 'MCP', 'Cursor', 'GitHub Copilot', 'LM Studio', 'Ollama'],
  },
  {
    title: 'Mobile & Games',
    sub: 'Beyond the browser',
    icon: 'games',
    accent: 'pink',
    tags: ['Android', 'Unity', 'C#'],
  },
  {
    title: 'Practices',
    sub: 'How I build',
    icon: 'practices',
    accent: 'cyan',
    tags: ['OOP', 'SOLID', 'Clean Code', 'RESTful APIs', 'Microservices', 'TDD', 'Cloud Native'],
  },
];

// Dates are 'YYYY-MM'; leave `end` out for a current role.
export type Role = { role: string; start: string; end?: string; bullets: string[] };
export type Employer = { company: string; location: string; about: string; roles: Role[] };

// Newest first, both the employers and the roles within each. Dates and
// roles follow LinkedIn (linkedin.com/in/nsa94).
export const employers: Employer[] = [
  {
    company: 'Cut+Dry Inc',
    location: 'Remote · Contract',
    about:
      'A venture-backed e-commerce platform for the foodservice industry, connecting distributors, restaurants and manufacturers for online ordering, product catalogs, invoicing and payments.',
    roles: [
      {
        role: 'Software Engineer',
        start: '2026-01',
        end: '2026-10',
        bullets: [
          'Re-architected core application workflows within a PHP modular monolith to reduce tech debt.',
          'Provided customer production support on the Java Spring Boot integration service, resolving issues across different customer integration patterns.',
          'Used AI coding agents (Claude, Cursor) for around 90% of development, shortening development cycles.',
        ],
      },
    ],
  },
  {
    company: 'Sysco LABS Technologies',
    location: 'Colombo, Sri Lanka · Full-time, hybrid',
    about:
      "The innovation and engineering arm of Sysco, the world's largest foodservice distributor. Its Colombo teams build software across Sysco's business, from sourcing and warehouse operations to e-commerce, pricing and last-mile delivery.",
    roles: [
      {
        role: 'Associate Technical Lead',
        start: '2024-08',
        end: '2025-12',
        bullets: [
          'Led a team of engineers modernising core warehouse management processes for a system used across 200+ warehouses worldwide.',
          'Designed REST APIs in Java and Spring Boot following Onion Architecture, plus an isolated Node.js service for user management across multiple databases.',
          'Built a Backend-for-Frontend proxy layer that aggregates data from multiple core services.',
          'Upgraded the SWMS services from Spring Boot 2 to 3, including the move to Java 17 and from javax to jakarta packages.',
          'Shipped Redux frontend features with 100% unit test coverage, cutting regressions.',
          'Used GitHub Copilot in day-to-day development.',
        ],
      },
      {
        role: 'Senior Software Engineer',
        start: '2022-08',
        end: '2024-07',
        bullets: [
          'Owned the full lifecycle: requirements, cross-team dependencies, CI/CD, testing and releases.',
          'Built REST APIs and scheduled jobs with Java and Spring Boot, deployed on AWS (ECS, S3, DynamoDB, RDS).',
          'Worked with IBM MQ messaging alongside the Java services.',
          'Set up Datadog Real User Monitoring and improved distributed tracing across the services.',
          'Moved the shared packages for the SWMS services from JFrog to GitHub Packages.',
          'Reviewed code and mentored developers, reducing tech debt.',
          'Built responsive React and Redux UIs, and led SWMS Core UI, a shared component library on Ant Design with an editable data table and advanced search, cutting development time by over 80%.',
          'Won the Sysco LABS Hall of Fame 2023 (Supply Chain & Merchandising) with the SWMS New UI team, and the Maverick Award 2023.',
        ],
      },
      {
        role: 'Software Engineer',
        start: '2021-07',
        end: '2022-07',
        bullets: [
          'Built REST APIs with Java, Spring Boot and JPA, deployed on AWS.',
          'Built Jenkins CI/CD pipelines for the SWMS services, with the AWS infrastructure in Terraform, cutting deployment errors by 90% and release cycles by 50%.',
          'Tuned the AWS infrastructure for scalability, cost and availability.',
          'Designed key features and fixed bugs, with React and Redux front ends, to drive adoption of the new warehouse UI.',
        ],
      },
    ],
  },
  {
    company: 'Zone24x7 Inc',
    location: 'Colombo, Sri Lanka · Internship',
    about:
      'A San Jose-headquartered technology company founded in 2003, with its engineering centre in Colombo. It builds software and hardware for large retailers and tech companies, including RFID, IoT, robotics and computer vision.',
    roles: [
      {
        role: 'Trainee Associate Software Engineer',
        start: '2019-08',
        end: '2020-02',
        bullets: [
          'Built an internal code-quality dashboard with Spring Boot, Angular and PostgreSQL, fed by the SonarQube APIs.',
          'Automated secure employee-data sync between the ERP and HRMS platforms.',
          'Contributed to a client warehouse management system modernisation.',
        ],
      },
    ],
  },
  {
    company: 'Fiverr',
    location: 'Remote · Freelance',
    about: 'Freelance work for clients around the world through the Fiverr marketplace.',
    roles: [
      {
        role: 'Freelance Web Developer',
        start: '2013-10',
        end: '2018-12',
        bullets: [
          'Designed responsive websites with HTML5, CSS3, JavaScript and jQuery.',
          'Built and customised WordPress sites with themes and plugins.',
          'Kept clients happy with on-time delivery and clear communication.',
        ],
      },
      {
        role: 'Freelance Graphic Designer',
        start: '2013-09',
        end: '2017-01',
        bullets: [],
      },
    ],
  },
];

// Short excerpts from LinkedIn recommendations, shown on the Experience screen.
export const recommendations: { quote: string; name: string; role: string; relation: string }[] = [
  {
    quote:
      'Over the years that he was in my team, he consistently delivered good ideas, great implementations and wonderful teamwork.',
    name: 'Binujaya Padmakumara',
    role: 'Senior Tech Lead',
    relation: 'Managed Nuwan directly',
  },
  {
    quote:
      "He is one of the best developers I've had the pleasure of working with. He has significantly improved our project standards by maintaining a clean and efficient codebase.",
    name: 'Chamika Jayathilaka',
    role: 'Technical Lead, Sysco LABS',
    relation: 'Worked on the same team',
  },
  {
    quote:
      'Although he is highly skilled as a Frontend expert, his capabilities go far beyond that. He is also a very talented Full Stack Engineer with a strong understanding of both architecture and implementation.',
    name: 'Vinura Perera',
    role: 'Associate Technical Lead, Sysco LABS',
    relation: 'Worked on the same team',
  },
];

// The road to the degree, shown beside it on the Education panel.
export const journey: { title: string; sub: string }[] = [
  { title: 'Caught the bug at 12', sub: 'Curiosity about how computers work turned into an obsession' },
  { title: 'Self-taught', sub: 'Learned VB6, HTML and PHP on my own' },
  { title: 'Freelancing', sub: 'Took on early client work on Fiverr' },
  { title: 'University of Kelaniya', sub: 'B.Sc. (Hons) Software Engineering, First Class' },
];

// Degree extras: the two focus areas and the societies I was part of.
export const degreeAreas = ['Net-Centric Applications', 'Digital Gaming & Animation'];
export const degreeRoles: [string, string][] = [
  ['Editor · Executive Committee', 'IEEE Student Branch, UoK'],
  ['Member', 'Software Engineering Students’ Association'],
  ['Member', 'Free & Open Source Software Society'],
];

export const school = {
  name: 'Royal College, Colombo 07',
  when: '2005 – 2015',
  title: 'G.C.E. Advanced Level · Mathematics',
  zScore: '1.7702',
  scholarship:
    'Selected for Royal College through the all-island Grade 5 Scholarship exam, placing in the top 200 in the country.',
  subjects: ['Combined Maths', 'Physics', 'Chemistry'],
  clubs: ['Young Inventors Club', 'Computer Society', 'Environmental Conservation Society'],
};

// Self-study between 2019 and 2021, alongside the degree.
export const learning = {
  when: 'Jul 2019 – Jan 2021',
  stats: [
    ['36', 'Certificates'],
    ['4', 'Specialisations'],
    ['15', 'Courses'],
    ['38', 'Qwiklabs quests'],
  ] as [string, string][],
  specialisations: [
    {
      name: 'Data Engineering, Big Data & ML on GCP',
      when: 'Sep 2020',
      url: 'https://coursera.org/verify/D4Y3Y79TS3FY',
    },
    {
      name: 'Machine Learning with TensorFlow on GCP',
      when: 'Sep 2020',
      url: 'https://coursera.org/verify/VGRZAZ2Y2UF4',
    },
    { name: 'Data Engineering with Google Cloud', when: 'May 2020', url: 'https://coursera.org/verify/UAAZMD59JUF7' },
    { name: 'Cloud Engineering with Google Cloud', when: 'Apr 2020', url: 'https://coursera.org/verify/2RBZ8TN592ZM' },
  ],
  notable: [
    { name: 'Algorithmic Toolbox', by: 'UC San Diego', url: 'https://coursera.org/verify/H9S8VFSRSPQP' },
    {
      name: 'Open Source Development Methods',
      by: 'The Linux Foundation',
      url: 'https://coursera.org/verify/YPEBPBE37FWB',
    },
    { name: 'AI For Everyone', by: 'DeepLearning.AI', url: 'https://coursera.org/verify/DDA2NWHVPZFE' },
    {
      name: 'Problem Solving (Intermediate)',
      by: 'HackerRank',
      url: 'https://www.hackerrank.com/certificates/7d321d504160',
    },
  ],
};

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
  const end = current
    ? undefined
    : e.roles
        .map((r) => r.end!)
        .sort()
        .at(-1);
  return { start: starts[0], end };
};

export const roleCount = employers.reduce((n, e) => n + e.roles.length, 0);

// URL-friendly id for a skill area ("Cloud & DevOps" -> "cloud-devops"),
// used by /skills?area=... links.
export const areaSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// The skill area that lists a technology, matched by its label.
export const areaFor = (label: string) =>
  skillGroups.find((g) => g.tags.some((t) => t.toLowerCase() === label.toLowerCase()));

// Moments worth pointing at: competition wins others posted about.
export const spotlight = {
  wins: [
    {
      title: 'Winner of the Week',
      by: 'Qwiklabs · #GoogleCloudBadge',
      when: 'Sep 2020',
      note: '183 labs and 12 quests completed on Google Cloud.',
      image: 'qwiklabs',
      url: 'https://www.linkedin.com/feed/update/urn:li:activity:6711275669260685312/',
    },
    {
      title: '3rd place, Go Kubernetes Expert with Azure',
      by: 'Microsoft APAC Azure Community',
      note: 'Third place in the APAC Azure Community Portal challenge, run with STYAVA.DEV.',
      image: 'azure',
      url: 'https://www.facebook.com/styavadev/photos/pb.100070144118122.-2207520000./244637717870155/',
    },
  ],
};

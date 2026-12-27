import type { TechIconName } from '@/components/site/tech-icons';
import cutAndDryVideo from '@/assets/cutanddry-video.mp4';
import swmsVideo from '@/assets/swms-video.mp4';
import coreUiVideo from '@/assets/coreui-video.mp4';
import planningPokerVideo from '@/assets/planning-poker-video.mp4';
import hotelPmsVideo from '@/assets/hotel-pms-video.mp4';
import qrVideo from '@/assets/qr-registration-video.mp4';
import taxVideo from '@/assets/tax-simplified-video.mp4';
import devrateVideo from '@/assets/devrate-video.mp4';
import ratesVideo from '@/assets/rates-video.mp4';
import gringottsVideo from '@/assets/gringotts-video.mp4';
import devtoolsCover from '@/assets/devtools-cover.webp';
import timetableCover from '@/assets/timetable-cover.webp';
import payslipCover from '@/assets/payslip-ledger-cover.webp';
import taxCover from '@/assets/tax-cover.webp';
import qrCover from '@/assets/qr-registration-cover.jpg';
import fisCover from '@/assets/fis-cover.jpg';
import praimfayaCover from '@/assets/praimfaya-cover.jpg';
import gringottsCover from '@/assets/gringotts-cover.webp';
import gpaCover from '@/assets/gpa-calculator-cover.jpg';
import notebookCover from '@/assets/interview-notebook-cover.jpg';
import notebookThumb from '@/assets/interview-notebook-thumb.webp';

export type ProjectCategory = 'work' | 'client' | 'side' | 'university';

// Filter chips on the Projects screen, in display order.
export const categories: { id: ProjectCategory; label: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'client', label: 'Client' },
  { id: 'side', label: 'Side projects' },
  { id: 'university', label: 'University' },
];

export const categoryLabel = (id: ProjectCategory) => categories.find((c) => c.id === id)!.label;

export type Project = {
  category: ProjectCategory;
  stat?: string;
  statLabel?: string;
  tag: string;
  headline: string;
  // Kept in the data but left out of every list, page and sitemap entry.
  hidden?: boolean;
  description: string;
  tech: TechIconName[];
  from: string;
  // Headline of the main project this is part of. Sub-projects are listed
  // straight after their parent in the Work view, not in the main timeline.
  parent?: string;
  // When the work started (YYYY-MM or YYYY-MM-DD); main projects are newest first.
  started?: string;
  video?: string;
  image?: string;
  // Card-only artwork; the case study still shows `image`.
  thumb?: string;
  // YouTube video id for a walkthrough, embedded on the project's detail page.
  youtube?: string;
  link?: string;
};

// Label for a project's external link: repos are "View on GitHub", everything
// else is a live demo.
export const linkLabel = (url: string) => (new URL(url).hostname === 'github.com' ? 'View on GitHub' : 'See demo');

// URL slug for a project's detail page, derived from its headline
// ("Cut+Dry" -> "cut-dry", "SWMS Core UI" -> "swms-core-ui").
export const projectSlug = (p: Project) =>
  p.headline
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const list: Project[] = [
  {
    category: 'work',
    stat: '10 mos',
    statLabel: 'Jan – Oct 2026',
    tag: 'Cut+Dry Inc',
    headline: 'Cut+Dry',
    started: '2026-01',
    description:
      "Worked on Cut+Dry's core B2B e-commerce platform, connecting foodservice distributors, restaurants, and manufacturers for online ordering, invoicing, and payments. Re-architected core application workflows and refactored backend API contracts to reduce tech debt and improve performance and maintainability. Also gave customers production support on the Java Spring Boot integration service, across different integration patterns. Around 90% of development was done with AI coding agents, which shortened development cycles.",
    tech: [
      'php',
      'java',
      'springBoot',
      'react',
      'graphql',
      'apollographql',
      'circleci',
      'aws',
      'jest',
      'cursor',
      'claude',
    ],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
    video: cutAndDryVideo,
  },
  {
    category: 'work',
    stat: '200+',
    statLabel: 'warehouses',
    tag: 'Sysco LABS',
    headline: 'SWMS Modernization',
    started: '2021-07',
    description:
      'Migrating a legacy Oracle Forms-based Warehouse Management System to Java and React, serving thousands of users across 200+ large-scale warehouses worldwide — managing inventory, orders, returns, and reporting.',
    tech: [
      'java',
      'springBoot',
      'react',
      'redux',
      'typescript',
      'oracle',
      'aws',
      'jest',
      'plsql',
      'ibmmq',
      'githubCopilot',
    ],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
    video: swmsVideo,
  },
  {
    category: 'work',
    stat: '80%',
    statLabel: 'Developer Experience Improvement',
    tag: 'Sysco LABS',
    headline: 'SWMS Core UI',
    parent: 'SWMS Modernization',
    started: '2022-08',
    description:
      'A React component library wrapping Ant Design with a custom theme — standardizing UI across the warehouse management system with an editable data table and an advanced search module, cutting frontend dev time by 80%.',
    tech: ['react', 'typescript', 'antdesign', 'redux', 'jest'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
    video: coreUiVideo,
  },
  {
    category: 'client',
    stat: 'Live',
    statLabel: 'Sigiriya, Sri Lanka',
    tag: 'Thalkote Boutique Villas',
    headline: 'Thalkote Villas',
    started: '2025-12',
    description:
      'End-to-end platform for a luxury boutique villa resort — a public marketing and booking website, plus a full admin property management system with a live booking engine (room types, rate plans, date/guest search, and checkout).',
    tech: ['nextjs', 'typescript', 'tailwindcss', 'postgresql'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
    video: hotelPmsVideo,
    youtube: 'axkCbGQITDI',
    link: 'https://thalkotevillas.com',
  },
  {
    category: 'client',
    stat: 'Freelance',
    statLabel: 'Jan – Apr 2021',
    tag: 'Local client, Sri Lanka',
    headline: 'EPES',
    started: '2021-01',
    description:
      'Employee Performance Evaluation System, built as a freelance PHP developer for a local client. A role-based web app where HR, department heads and team members run evaluations and self-evaluations, compare performance, manage vacancies, interviews and resignations, and keep in touch through announcements, a shared calendar and chat. Evaluations and reports export to PDF.',
    tech: ['php', 'mysql', 'javascript', 'html5', 'css3', 'chartjs'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
    link: 'https://github.com/nuwan94/employee-performance-evaluation-system',
  },
  {
    category: 'client',
    stat: 'Freelance',
    statLabel: 'Feb – Apr 2021',
    tag: 'Local client, Sri Lanka',
    headline: 'TMS',
    started: '2021-02',
    description:
      'Talent Management System, built as a freelance PHP developer for a local client. An online learning platform for soft-skills courses (communication, attitude, manners and personality) with student, lecturer and admin roles. Lecturers author courses from rich text, photo, PDF, video and quiz lessons and submit them for approval; students enroll, pay through PayHere and earn certificates, belts and badges; admins review courses and payments and run income, profit and progress reports.',
    tech: ['php', 'mysql', 'javascript', 'html5', 'css3'],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
  },
  {
    category: 'side',
    stat: 'Open Source',
    statLabel: 'Personal project',
    tag: 'Side Project',
    headline: 'Planning Poker',
    started: '2025-10',
    description:
      'A real-time collaborative estimation tool for agile teams — synchronized voting over WebSockets, multiple card decks (Fibonacci, T-shirt sizes, Powers of 2), configurable voting timers, and room-based sessions with live reveal/clear, built type-safe end to end.',
    tech: ['react', 'typescript', 'nodejs', 'express', 'socketio', 'tailwindcss'],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
    video: planningPokerVideo,
    link: 'https://github.com/nuwan94/planning-poker',
  },
  {
    category: 'side',
    stat: '30 min',
    statLabel: 'Auto-refresh cycle',
    tag: 'Side Project',
    headline: 'Sri Lanka Bank Rates',
    started: '2026-05',
    description:
      'A live comparison of exchange rates across Sri Lankan banks. Python scrapers run on a GitHub Actions schedule every 30 minutes and commit the latest rates, feeding a React dashboard that highlights the best USD buying rate, per-bank trend arrows, and a zoomable historical chart.',
    tech: ['python', 'githubActions', 'react', 'vite', 'chartjs', 'tailwindcss', 'claude'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
    video: ratesVideo,
    link: 'https://rates.nuwan.dev',
  },
  {
    category: 'side',
    stat: '24',
    statLabel: 'Tools, all in the browser',
    tag: 'Side Project',
    headline: 'Bytebox Dev Tools',
    started: '2026-10-10',
    description:
      'A playful collection of small developer tools that run entirely in the browser, so nothing you paste is uploaded: JSON formatter, Base64, UUID, regex tester, JWT reader, text diff, SQL formatter, QR codes, and more.',
    tech: ['nextjs', 'react', 'typescript', 'claude'],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
    image: devtoolsCover,
    link: 'https://devtools.nuwan.dev',
  },
  {
    category: 'side',
    stat: '3',
    statLabel: 'Languages',
    tag: 'Side Project',
    headline: 'School Timetable',
    started: '2026-10-27',
    description:
      'A free timetable maker for Sri Lankan schools. Generates clash-free class and teacher timetables, arranges daily relief cover, plans term tests, and prints sheets in English, Sinhala and Tamil. Private by design: no account, nothing uploaded, works offline.',
    tech: ['react', 'vite', 'claude'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
    image: timetableCover,
    link: 'https://timetable.nuwan.dev',
  },
  {
    category: 'side',
    stat: '2025/26',
    statLabel: 'Year of assessment',
    tag: 'Side Project',
    headline: 'Tax Simplified',
    started: '2026-11-07',
    description:
      'A free Sri Lanka income tax calculator for the 2025/26 year of assessment. Works out salary tax and APIT from payslips or a T-10, USD freelance income at no more than 15%, and bank interest, then shows what you owe or get back. Private by design: figures are saved in your browser only and nothing is uploaded.',
    tech: ['nextjs', 'react', 'claude'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
    image: taxCover,
    video: taxVideo,
    link: 'https://tax.nuwan.dev',
  },
  {
    category: 'side',
    stat: '19',
    statLabel: 'Currencies with CBSL rates',
    tag: 'Side Project',
    headline: 'Payslip Ledger',
    started: '2026-11-17',
    description:
      'A tracker for Sri Lankan salary income from payslips, month by month and by year of assessment, across several employers, including those paid in a foreign currency. Imports payslip PDFs on the device and uses Central Bank exchange rates. Private by design: everything is stored in the browser and nothing is uploaded.',
    tech: ['react', 'typescript', 'vite', 'githubActions', 'claude'],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
    image: payslipCover,
    link: 'https://income.nuwan.dev',
  },
  {
    category: 'side',
    stat: '110',
    statLabel: 'Lessons, 170+ animated labs',
    tag: 'Side Project',
    headline: 'Interview Notebook',
    hidden: true,
    started: '2026-11-12',
    description:
      'A ruled-notebook-style site for backend and full-stack interview prep: 110 lessons with replayable animations, 2,000+ interview questions with sample answers, a glossary tooltip on every non-obvious word, search, and read-aloud with word-by-word highlighting.',
    tech: ['react', 'vite', 'tailwindcss', 'javascript', 'githubActions', 'claude'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
    image: notebookCover,
    thumb: notebookThumb,
    link: 'https://interview.nuwan.dev',
  },
  {
    category: 'side',
    stat: 'Ongoing',
    statLabel: 'Learning project',
    tag: 'Side Project',
    headline: 'Gringotts',
    started: '2026-10-17',
    description:
      'An ongoing project for learning fintech microservice patterns: a wizarding bank built the way a real bank would be. Spring Boot microservices, a double-entry ledger, Kafka events through a transactional outbox, Keycloak, and Kubernetes with GitOps.',
    tech: [
      'java',
      'springBoot',
      'postgresql',
      'apacheKafka',
      'redis',
      'docker',
      'kubernetes',
      'githubActions',
      'claude',
    ],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
    image: gringottsCover,
    video: gringottsVideo,
    link: 'https://github.com/nuwan94/gringotts',
  },
  {
    category: 'university',
    stat: 'Unity',
    statLabel: 'Single-player PC game',
    tag: 'University project',
    headline: 'Praimfaya',
    started: '2021-03',
    description:
      'A single-player adventure game for PC, built in Unity as a university project. An unofficial, fan-made game based on "The 100" TV show and book series, with a cinematic main menu and a playable first version.',
    tech: ['unity', 'csharp'],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
    image: praimfayaCover,
    youtube: 'nVgZRikLzM4',
    link: 'https://github.com/nuwan94/praimfaya',
  },
  {
    category: 'university',
    stat: '2018',
    statLabel: 'RealHack hackathon',
    tag: 'University project',
    headline: 'QR Registration System',
    started: '2018-09',
    description:
      "A QR check-in system for the RealHack 2018 hackathon. Organisers scanned each participant's badge with an Android app, a Node.js server checked and recorded it, and a big screen welcomed them by name with live counts for registration and every meal.",
    tech: ['android', 'java', 'nodejs', 'express', 'socketio', 'mysql', 'php'],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
    image: qrCover,
    video: qrVideo,
    link: 'https://github.com/nuwan94/qr-registration-system',
  },
  {
    category: 'university',
    stat: 'SENG 21253',
    statLabel: 'Course module project',
    tag: 'University project',
    headline: 'Faculty Information System',
    started: '2018-07',
    description:
      'A student management system for a university faculty, built for a software engineering course module at the University of Kelaniya. Students check their profile, results, GPA and syllabus; staff manage courses, subjects, students and FAQs.',
    tech: ['php', 'mysql', 'javascript', 'html5', 'css3'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
    image: fisCover,
    link: 'https://github.com/nuwan94/faculty-information-system',
  },
  {
    category: 'university',
    stat: '14 ★',
    statLabel: '12 forks on GitHub',
    tag: 'University project',
    headline: 'SE GPA Calculator',
    started: '2018-11',
    description:
      'A simple GPA calculator for the Software Engineering degree at the University of Kelaniya, built in my first year. Pick your grades and it works out semester, year and overall GPA and which degree class you are on track for. Still live, with 14 stars and 12 forks on GitHub.',
    tech: ['angularjs', 'javascript', 'html5', 'css3', 'materializecss'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
    image: gpaCover,
    link: 'https://gpa.nuwan.dev',
  },
  {
    category: 'university',
    stat: '728',
    statLabel: 'Commits scored for code quality in one run',
    tag: 'University research · Machine learning',
    headline: 'DevRate',
    started: '2020-09',
    description:
      'My final-year research at the University of Kelaniya: recommending developers for a task based on the quality of the code they have actually written. I built the data pipeline that replays a repository commit by commit through SonarQube on Google Cloud, to feed a recommendation model.',
    tech: ['python', 'jupyter', 'sonarqube', 'googlecloud', 'git'],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
    link: 'https://github.com/devrate/qual-checker',
    video: devrateVideo,
  },
  // SWMS Modernization sub-projects
  {
    category: 'work',
    stat: '90%',
    statLabel: 'fewer deployment errors',
    tag: 'Sysco LABS',
    headline: 'CI/CD Pipelines',
    parent: 'SWMS Modernization',
    description:
      'Build and deployment pipelines for the SWMS services with Jenkins, with the AWS infrastructure they deploy to defined in Terraform. Deployment errors dropped by 90% and release cycles got 50% shorter.',
    tech: ['jenkins', 'terraform', 'aws'],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
  },
  {
    category: 'work',
    tag: 'Sysco LABS',
    headline: 'Package Registry Migration',
    parent: 'SWMS Modernization',
    description: 'Moved the shared packages for the SWMS services from JFrog to GitHub Packages.',
    tech: ['github'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
  },
  {
    category: 'work',
    tag: 'Sysco LABS',
    headline: 'Datadog RUM & Tracing',
    parent: 'SWMS Modernization',
    description:
      'Set up Datadog Real User Monitoring for the SWMS front ends and improved distributed tracing across the services.',
    tech: ['datadog', 'react', 'springBoot'],
    from: 'from-cosmic-purple/22 to-cosmic-blue/16',
  },
  {
    category: 'work',
    tag: 'Sysco LABS',
    headline: 'Spring Boot 3 Migration',
    parent: 'SWMS Modernization',
    description:
      'Upgraded the SWMS services from Spring Boot 2 to Spring Boot 3, which also means Java 17 and the move from javax to jakarta packages.',
    tech: ['springBoot', 'java'],
    from: 'from-cosmic-blue/22 to-cosmic-purple/16',
  },
];

// Every project, main ones newest first.
export const projects = list.filter((p) => !p.hidden).sort((a, b) => (b.started ?? '').localeCompare(a.started ?? ''));

export const subProjects = (p: Project) => projects.filter((q) => q.parent === p.headline);
export const parentOf = (p: Project) => projects.find((q) => q.headline === p.parent);

// Shown before everything else, in this order.
const featured = ['Cut+Dry', 'SWMS Modernization', 'Thalkote Villas'];
const rank = (p: Project) => (featured.includes(p.headline) ? featured.indexOf(p.headline) : featured.length);

// The order projects are shown and browsed in for a filter. Featured ones come
// first, then the rest newest first; in the Work view each one is followed by its sub-projects.
export const projectList = (type?: ProjectCategory) => {
  const main = projects
    .filter((p) => !p.parent && (!type || p.category === type))
    .sort((a, b) => rank(a) - rank(b));
  return type === 'work' ? main.flatMap((p) => [p, ...subProjects(p)]) : main;
};

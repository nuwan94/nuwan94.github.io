// Extra detail for each project's case-study page, keyed by project slug
// (see projectSlug). Every field is optional: a page only shows the sections
// it has. Wrap a lead-in in **double asterisks** to bold it.

export type CaseStudy = {
  // Short role line for the briefing card.
  role?: string;
  period?: string;
  // Defaults to the project's card description.
  overview?: string;
  // A longer note on what I owned, shown under the overview.
  roleNote?: string;
  built?: string[];
  highlights?: string[];
  outcome?: string[];
};

export const caseStudies: Record<string, CaseStudy> = {
  'cut-dry': {
    role: 'Software Engineer',
    period: 'Jan – Oct 2026 · Remote contract',
    overview:
      'Cut+Dry is a B2B e-commerce platform that connects foodservice distributors, restaurants and manufacturers for online ordering, invoicing and payments. I worked on the core platform.',
    roleNote: 'Software Engineer on the core platform, focused on backend architecture and API design.',
    built: [
      'Re-architected core application workflows and microservices so the structure is simpler and easier to change',
      'Refactored backend API contracts built on Spring Boot and JPA',
      'Worked across the GraphQL layer (Apollo) and the React front end where the contracts meet the UI',
      "Shipped through the team's CircleCI pipelines to AWS",
    ],
    highlights: [
      'Reduced tech debt by reshaping service boundaries and API contracts, not by rewriting from scratch',
    ],
  },
  'swms-modernization': {
    role: 'Software Engineer → Associate Technical Lead',
    period: 'Jul 2021 – Dec 2025',
    overview:
      'SWMS is a warehouse management system used across 200+ large warehouses worldwide, covering inventory, orders, returns and reporting. It started life on Oracle Forms. The modernization replaced it, one area at a time, with Java Spring Boot services and React front ends, for thousands of users.',
    roleNote:
      'Four years on the programme, growing from engineer to Associate Technical Lead. I built both the front end and the back end, and led a small group of engineers in the last stretch.',
    built: [
      'Responsive React front ends connected to secure Spring Boot REST APIs, built while the legacy system was still running',
      'Microservices and REST APIs (Spring Boot, JPA) serving over 1,000 warehouse operators',
      'End-to-end labor management features for warehouse operations (React, Redux, TypeScript, Spring Boot)',
      'CI/CD pipelines with Jenkins, Docker, GitHub Actions and Terraform',
    ],
    highlights: [
      '**Query tuning:** heavy tasks on PostgreSQL and Oracle went from minutes to under 30 seconds',
      '**Delivery:** the new pipelines cut deployment errors by 90% and release cycles by 50%',
      '**Team:** mentored 3 to 4 engineers on clean API integration, RBAC and enterprise React practices',
    ],
    outcome: [
      '200+ warehouses and thousands of users on the modernized system',
      '90% fewer deployment errors, 50% shorter release cycles, minutes to under 30 seconds on heavy tasks',
    ],
  },
  'swms-core-ui': {
    role: 'Senior Software Engineer',
    overview:
      'Teams building the warehouse management front ends kept rebuilding the same tables, filters and forms. SWMS Core UI is a shared React library that wraps Ant Design with a custom theme, so every screen looks and behaves the same and new screens take a fraction of the time.',
    built: [
      'A themed wrapper over Ant Design components, so teams use one consistent set',
      'An **editable data table** for in-place editing of warehouse records',
      'An **advanced search module** with composable filters',
      'Shared patterns for forms, validation and state (Redux)',
    ],
    highlights: [
      'Written in TypeScript, so teams get typed props and autocomplete',
      'One theme file controls look and feel across every consuming app',
    ],
    outcome: ['Frontend development time for the teams using it dropped by 80%'],
  },
  'thalkote-villas': {
    overview:
      'Thalkote Boutique Villas is a lakeside resort at the foot of Sigiriya Rock. I built the whole digital side of the business: a public website for guests, a private admin system for staff, and a booking engine that connects the two. The walkthrough video shows the admin system.',
    built: [
      '**Public website:** about, accommodations, experiences, offers and contact pages, with an early-access enquiry flow',
      '**Booking engine:** room types, rate plans, date and guest search, and checkout',
      '**Admin system (property management):** dashboard with occupancy, check-ins and check-outs, booking calendar and reservations',
      'Structured data for search engines (lodging, location, check-in and check-out times)',
    ],
    highlights: [
      'Next.js and TypeScript across the whole stack, with PostgreSQL for bookings and rates',
      'Tailwind CSS for a consistent, fast-loading design',
    ],
    outcome: ['Live at thalkotevillas.com'],
  },
  'planning-poker': {
    role: 'Designed and built end to end',
    overview:
      'Planning Poker lets a team estimate stories together in real time. Everyone votes privately, then the votes are revealed at once, so nobody gets anchored by the first number they see.',
    built: [
      'Room-based sessions with unique room IDs',
      'Synchronized voting, reveal and clear for everyone in the room',
      'Four card decks: Fibonacci, T-shirt sizes, Modified Fibonacci and Powers of 2',
      'A configurable voting timer to time-box each round',
      'Story management: add, edit and manage stories inside a room',
      'A responsive layout that works on desktop and mobile',
    ],
    highlights: [
      '**Monorepo** with shared types and constants between the client and server, so the socket events are typed on both sides',
      '**Socket.IO** for real-time updates, with an Express API alongside',
      'React, TypeScript, Vite and Tailwind on the front end',
      'In-memory storage by design, easy to swap for MongoDB',
    ],
    outcome: ['Open source, with the code on GitHub'],
  },
  'sri-lanka-bank-rates': {
    role: 'Designed and built end to end',
    overview:
      "Exchange rates in Sri Lanka differ from bank to bank, and checking each bank's site is slow. This site puts People's, Sampath, HNB, NDB and Seylan side by side for around 25 currencies, and highlights the best USD buying rate right now.",
    built: [
      'A rates table with a trend arrow per bank and currency',
      'A "best USD buying rate" banner',
      'A Charts tab with a zoomable history for each currency',
      'A "last updated" timestamp so you can trust what you see',
      'Python scrapers, one per bank, that run on a schedule',
    ],
    highlights: [
      '**No server:** a GitHub Actions workflow runs the scrapers every 30 minutes and commits the new rates to the repo, and the React site reads that data',
      'The commit history is the **historical data** behind the charts',
      'React, Vite, Chart.js and Tailwind on the front end',
    ],
    outcome: ['Fully automated and free to run'],
  },
  'bytebox-dev-tools': {
    role: 'Designed and built end to end',
    overview:
      'Bytebox is a collection of everyday developer utilities with a playful sticker-sheet design. Everything runs in the browser, so nothing you paste (tokens, JSON, queries) is uploaded anywhere.',
    built: [
      '**Format:** JSON formatter, SQL formatter (eight dialects), Markdown preview',
      '**Convert:** Base64, URL encoder, JSON and YAML, JSON to TypeScript, colour converter, number bases, timestamp, case converter',
      '**Generate:** UUID maker, password maker, hash maker, QR code maker, lorem ipsum',
      '**Inspect:** JWT reader, regex tester, text diff, cron explainer, URL parser, text counter',
      'Search and category filters over the "sticker sheet"',
      'A distinctive pixel-art and sticker visual identity',
    ],
    highlights: [
      '**Privacy by design:** all processing happens client-side, with no backend receiving user input',
      'Next.js and TypeScript, with a social-share image and search metadata',
    ],
    outcome: ['Live and free'],
  },
  'school-timetable': {
    role: 'Designed and built end to end',
    overview:
      'Building a school timetable by hand means juggling teachers, classes and rooms so nobody is double-booked. This app generates a clash-free timetable, then handles the work that follows during the year: daily relief, term tests and mid-year staff changes.',
    built: [
      '**Clash-free generation:** no teacher, class or room is double-booked, and an optimiser spreads subjects and balances each day',
      '**Daily relief:** mark who is absent and get fair cover suggestions, a relief sheet and slips',
      '**Print-ready sheets:** class, teacher, room and staff-room sheets as PDF or PNG',
      '**Term tests:** a paper grid by date and session, fair invigilation duties and clash checks',
      '**Mid-year changes:** when a teacher leaves or joins, the timetable changes as little as possible and affected people get notices',
      '**Three languages:** English, Sinhala and Tamil',
    ],
    highlights: [
      '**Private and offline:** no account and nothing uploaded. Files save as .ttb, the app is installable, and it can run from a pendrive',
      'Autosave with recovery of unsaved work after a crash or a closed tab',
      'Constraint solving and optimisation in the browser, built with React and Vite',
    ],
    outcome: ['Live and free'],
  },
  'tax-simplified': {
    built: [
      'Salary tax and APIT worked out from payslips or a T-10',
      'USD freelance income, taxed at no more than 15%',
      'Bank interest',
      'A clear answer on what you owe or get back',
    ],
    highlights: ['**Private by design:** figures are saved in your browser only and nothing is uploaded'],
  },
};

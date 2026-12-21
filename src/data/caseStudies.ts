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
  // Layered architecture, shown as its own section.
  architecture?: { label: string; nodes: string[] }[];
};

export const caseStudies: Record<string, CaseStudy> = {
  'cut-dry': {
    role: 'Software Engineer',
    period: 'Jan – Oct 2026 · Remote contract',
    overview:
      'Cut+Dry is a B2B e-commerce platform that connects foodservice distributors, restaurants and manufacturers for online ordering, invoicing and payments. I worked on the core platform.',
    roleNote: 'Software Engineer on the core platform, focused on backend architecture and API design.',
    built: [
      'Re-architected core application workflows inside a PHP modular monolith so the structure is simpler and easier to change',
      'Refactored backend API contracts to cut tech debt and improve performance and maintainability',
      'Worked across the GraphQL layer (Apollo) and the React front end where the contracts meet the UI',
      'Gave customers production support on the Java Spring Boot integration service, resolving issues across different integration patterns',
      "Shipped through the team's CircleCI pipelines to AWS",
    ],
    highlights: [
      'Built with AI coding agents (Claude, Cursor) for around 90% of development, which shortened development cycles',
      'Reduced tech debt by reshaping module boundaries and API contracts, not by rewriting from scratch',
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
    period: '2022 – 2024',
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
  'payslip-ledger': {
    overview:
      'Payslip Ledger tracks Sri Lankan salary income from payslips, by year of assessment (April to March) or calendar year, across several employers, including ones paid in a foreign currency.',
    built: [
      'Overview of take-home pay, gross, APIT and EPF, with a month by month chart',
      'Payslip PDF import, read on the device, with a field map saved per employer',
      'Employer currency history, so a change of salary currency never alters past months',
      'Central Bank of Sri Lanka daily and monthly average rates for 19 currencies, refreshed by a scheduled workflow',
      'JSON backup and restore',
    ],
    highlights: [
      '**Private by design:** data stays in the browser (IndexedDB) and nothing is uploaded; name and EPF number on a payslip are never stored',
    ],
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
  'qr-registration-system': {
    period: 'RealHack 2018',
    overview:
      'RealHack 2018 needed a fast way to register around 60 participants and hand out lunch, dinner and breakfast without anyone being missed or served twice. This system turns every badge into a QR code: organisers scan it with a phone, and a big screen at the venue greets the participant and shows live totals.',
    built: [
      '**Android scanner app** (Java, ZXing): pick a mode (Check, Register, Lunch, Dinner or Breakfast), scan a badge, and the result goes straight to the server. The server address is set in the app, so it works on any local network',
      '**Real-time server** (Node.js, Express, Socket.IO, MySQL): validates the badge ID, records the check-in and pushes the result to every screen instantly',
      "**Venue display:** a welcome card with the participant's photo, team and university, plus their T-shirt size, food preference, a star for team leaders and icons for meals already taken. Scans queue up and play one by one with sounds, and invalid QR codes flash an error",
      '**Live counters** for registrations, lunch, dinner and breakfast against the total',
      '**Admin dashboard** (PHP): edit teams and members, fix any check-in by hand, see T-shirt size and food preference totals, read the activity log, and reset for a new event',
    ],
    highlights: [
      '**Rules on the server:** no meal before registration, no second registration and no second meal; every refusal is logged',
      '**Badge IDs encode the team and member** (team 1 to 15, member 1 to 4), so a fake or mistyped QR is rejected before it reaches the database',
      '**One event stream for every device:** phones send scans over Socket.IO and every display updates at the same moment',
    ],
  },
  'faculty-information-system': {
    period: '2018 · University of Kelaniya',
    overview:
      'Faculty Information System is a student management system for a university faculty, built for the SENG 21253 course module of the BSc (Hons) in Software Engineering at the University of Kelaniya. It has two sides: a portal where students see their own records, and an admin area where staff keep those records up to date.',
    built: [
      '**Student portal:** sign in with a student number to see your profile, results by semester, the course syllabus and a help page of FAQs',
      '**Results with GPA:** each semester shows its subjects, credits and grades, with a semester GPA and a cumulative GPA',
      '**Syllabus search:** find subjects and their course content within your course',
      '**Staff admin area:** a dashboard with totals, and screens to add, change and delete courses, subjects, students and FAQs',
      '**Student records:** student number, course, academic year, Z-score, contact details and university email',
    ],
    highlights: [
      '**GPA worked out from the data:** grades are weighted by subject credits, per semester and overall',
      '**Ajax** loads results and subject searches without reloading the page',
      '**Separate student and staff sign-ins**, with a session check on every protected page',
      'PHP and MySQL, with jQuery and Font Awesome on the front end',
    ],
  },
  praimfaya: {
    period: '2021 · University project',
    overview:
      'Praimfaya is a single-player adventure game for PC, built in the Unity game engine as a university project. It is an unofficial, fan-made game based on "The 100" TV show and book series. The video shows gameplay from the first version.',
    built: [
      'A playable first version of a single-player adventure, shown in the gameplay video',
      'A cinematic main menu with Continue, New Game, Campaign, Settings and Exit',
      'Keyboard shortcuts shown on screen for moving between menu pages',
    ],
  },
  gringotts: {
    period: 'Oct 2026 – ongoing',
    overview:
      'Gringotts Wizarding Bank is an ongoing learning project for fintech microservice patterns: a wizard bank built the way a real bank would build it. Wizarding money is non-decimal (29 Knuts to a Sickle, 17 Sickles to a Galleon), which makes it a good test of careful money handling. The plan covers customers and KYC, accounts, a double-entry ledger, transfers, currency exchange, vaults, fraud detection and notifications, each as its own service.',
    roleNote:
      'Phase 0 (foundations) is done: shared libraries, local infrastructure and CI. The services arrive phase by phase, starting with the wizard registry.',
    built: [
      '**Money type:** exact Galleon, Sickle, Knut and GBP arithmetic, stored as whole minor units and never floating point',
      '**Shared web layer:** correlation IDs and RFC 9457 problem+json errors, auto-configured for every service',
      '**Transactional outbox** writer with its Flyway migration, ready for Debezium to stream events to Kafka',
      '**Test kit:** Testcontainers definitions and ArchUnit rules that enforce a hexagonal layout in every service',
      '**Local platform** in Docker Compose: PostgreSQL 17 (a database per service), Kafka 4 with Schema Registry, Debezium, Redis, Keycloak, Mailpit and the Grafana observability stack',
      '**Gradle monorepo** with convention plugins and a version catalog, CI on GitHub Actions, and Conventional Commits enforced by a hook',
    ],
    highlights: [
      '**Double-entry, append-only ledger** as the only source of truth for balances; corrections are reversing entries, never updates',
      '**No distributed transactions:** transfers run as sagas with explicit compensation, and every write takes an Idempotency-Key',
      '**Events through a transactional outbox** and Debezium CDC, so a database write and its event can never disagree',
      '**Database per service** and contract-first OpenAPI APIs',
      'Each choice is recorded as an Architecture Decision Record in the repo',
    ],
  },
  devrate: {
    role: 'Final-year research, supervised by Eng. Tiroshan Madhushanka',
    period: 'Sep 2020 – 2021 · University of Kelaniya',
    overview:
      'Picking the right developer for a task usually comes down to who people remember, not evidence. My research, "Recommend Developers based on Experience", asked whether the quality of the code a developer has committed can drive those recommendations. It grew out of a problem I met during my internship, scaled up to a final-year research project.',
    roleNote:
      'I wrote the literature review, set up the cloud environment and built the data collection tool. The recommendation model itself, planned with collaborative filtering and matrix factorisation in TensorFlow, did not get past the planning stage.',
    built: [
      '**Literature review of 25 papers** on developer recommendation, developer expertise and code quality (including the SQALE technical-debt method)',
      '**QUAL Check, a data generation tool** in Python and Jupyter: takes a repository’s commit history, checks out every commit in order and runs a SonarQube scan on each, so quality metrics can be traced back to the developer who made the change',
      '**Commit dates replayed:** the machine clock is set to each commit’s date before scanning, so SonarQube’s history lines up with the real project timeline',
      '**Cloud setup on Google Cloud:** a SonarQube VM, a utility VM running the tool and a BigQuery dataset for the results',
      'A long-running job with progress and time estimates, which can stop and resume at any commit',
    ],
    highlights: [
      'One test run scored **728 commits** of an open-source project (a year of history on its main branch), skipping dependency-bump commits',
      'Thesis written in LaTeX on Overleaf, organised chapter by chapter',
    ],
    architecture: [
      { label: 'Source', nodes: ['Git repository', 'Commit list'] },
      { label: 'Analysis', nodes: ['QUAL Check (Python)', 'SonarQube scanner'] },
      { label: 'Storage', nodes: ['SonarQube server', 'BigQuery'] },
      { label: 'Planned', nodes: ['Recommendation model (TensorFlow)'] },
    ],
  },
  'se-gpa-calculator': {
    role: 'Designed and built end to end',
    period: '2018 · First year at university',
    overview:
      'A simple GPA calculator for the BSc (Hons) in Software Engineering at the University of Kelaniya, built in my first year with what I knew at the time. Students pick their grades and see their GPA and degree class straight away, instead of working it out by hand.',
    built: [
      '**Every subject in the degree**, grouped by year and semester, with a grade picker for each',
      '**GPA per semester, per year and overall**, recalculated as soon as a grade changes',
      '**Degree class guidance:** tells you whether you are on track for a First Class, Second Upper, Second Lower or a General Degree',
      '**Credits table** and a breakdown of results and credits across grades',
      '**Saves in the browser**, with download and upload of your results as a file, and a reset',
    ],
    highlights: [
      "**Credits read from the course code:** the last digit of a code like SENG 11213 is the subject's credit value, so adding a subject is one line",
      '**Reusable by design:** another course can fork the repo, edit one file of subjects and publish its own calculator on GitHub Pages',
      'AngularJS and Materialize CSS, fully static with no backend',
    ],
    outcome: [
      'Still live at gpa.nuwan.dev',
      '14 stars and 12 forks on GitHub',
    ],
  },
  'interview-notebook': {
    role: 'Designed and built end to end',
    period: 'Nov 2026 – ongoing',
    overview:
      'Interview Notebook is a static site of interview prep notes, styled like a ruled notebook. Each lesson covers one topic, from Java collections and concurrency to Spring, microservices, Kubernetes, AWS and security, and explains it with animations you can replay, plain-English tooltips and interview questions with sample answers.',
    built: [
      '**110 lessons** in a nested topic tree, written in Markdown with tables, code, sticky-note callouts and Mermaid diagrams',
      '**170+ animated labs** that step through how a system works, with play, pause, step, scrub and speed controls',
      '**2,000+ interview questions** with sample answers, filterable by level: basic, intermediate, deep and coding',
      '**Glossary tooltips:** 1,600+ terms, so every non-obvious word explains itself on hover, focus or tap',
      '**Search** across lessons, questions and terms (/ or Ctrl+K), and a quiz per lesson',
      '**Share links** for every lesson, section, question and glossary term',
    ],
    highlights: [
      '**A real HashMap simulation:** hashing, bucket index, chaining, treeify and resize, recorded frame by frame and replayed',
      '**Read aloud** with the browser speech API, highlighting each word as it is spoken and scrolling along',
      '**Accessible by default:** resizable text that scales the ruled lines too, keyboard shortcuts, visible focus and no autoplay under reduced motion',
      '**Adding a lesson is one Markdown file;** cross-links to lessons not written yet show as "coming soon" instead of breaking',
      'Hash routing so deep links work on GitHub Pages, deployed by GitHub Actions on every push',
    ],
  },
};

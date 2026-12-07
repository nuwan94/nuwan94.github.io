import type { TechIconName } from '@/components/site/tech-icons';

// Interactive architecture diagrams, keyed by project slug. Layers run top to
// bottom; `links` joins nodes both ways, so selecting one lights up what it
// talks to. Everything here comes from the project write-ups or from the
// owner's own answers; keep notes short and factual.
export type ArchNode = {
  id: string;
  label: string;
  note: string;
  tech?: TechIconName[];
  links?: string[];
};
export type ArchLayer = { label: string; nodes: ArchNode[] };
export type Diagram = { summary: string; layers: ArchLayer[] };

const monolithModules = ['orders', 'catalog', 'invoicing', 'payments', 'notifications'];

export const architectures: Record<string, Diagram> = {
  'swms-modernization': {
    summary:
      'A legacy Oracle Forms warehouse system replaced area by area with Spring Boot services and React front ends, while it kept running.',
    layers: [
      {
        label: 'People',
        nodes: [
          {
            id: 'ops',
            label: 'Warehouse operators',
            note: 'Thousands of users across 200+ large warehouses worldwide.',
            links: ['react'],
          },
        ],
      },
      {
        label: 'Front ends',
        nodes: [
          {
            id: 'react',
            label: 'React + Redux apps',
            tech: ['react', 'redux', 'typescript', 'jest'],
            note: 'Responsive front ends built while the legacy system was still running, including labor management features.',
            links: ['ops', 'coreui', 'bff'],
          },
          {
            id: 'coreui',
            label: 'SWMS Core UI',
            tech: ['antdesign', 'react'],
            note: 'A shared component library on Ant Design with a custom theme, an editable data table and advanced search. It cut front-end development time by over 80%.',
            links: ['react'],
          },
        ],
      },
      {
        label: 'Backend · Spring Boot',
        nodes: [
          {
            id: 'bff',
            label: 'Backend-for-Frontend',
            tech: ['springBoot'],
            note: 'A Spring Boot layer that aggregates data from multiple core services for the front ends.',
            links: ['react', 'services', 'users'],
          },
          {
            id: 'services',
            label: 'Core services',
            tech: ['java', 'springBoot', 'hibernate'],
            note: 'REST APIs, JPA and scheduled jobs, structured with Onion Architecture. Later upgraded from Spring Boot 2 to 3, with Java 17.',
            links: ['bff', 'oracle', 'pg', 'aws', 'datadog'],
          },
          {
            id: 'users',
            label: 'User management',
            tech: ['nodejs'],
            note: 'An isolated Node.js project that handles user management across multiple databases.',
            links: ['bff'],
          },
        ],
      },
      {
        label: 'Integration',
        nodes: [
          {
            id: 'erp',
            label: 'ERP',
            note: 'The source of data that has to reach the warehouse database.',
            links: ['mq'],
          },
          {
            id: 'mq',
            label: 'IBM MQ',
            tech: ['ibmmq'],
            note: 'Messaging that syncs data from the ERP to the warehouse database.',
            links: ['erp', 'oracle'],
          },
        ],
      },
      {
        label: 'Data',
        nodes: [
          {
            id: 'oracle',
            label: 'Oracle (core)',
            tech: ['oracle', 'plsql'],
            note: 'The core warehouse database. SWMS started life on Oracle Forms, and PL/SQL is still part of the stack.',
            links: ['services', 'mq'],
          },
          {
            id: 'pg',
            label: 'PostgreSQL (supporting data)',
            tech: ['postgresql'],
            note: 'Supporting data. Query tuning took heavy tasks on PostgreSQL and Oracle from minutes to under 30 seconds.',
            links: ['services'],
          },
        ],
      },
      {
        label: 'Platform',
        nodes: [
          {
            id: 'aws',
            label: 'AWS',
            tech: ['aws'],
            note: 'ECS, S3, DynamoDB and RDS. The infrastructure was tuned for scalability, cost and availability.',
            links: ['services', 'ci'],
          },
          {
            id: 'ci',
            label: 'Jenkins + Terraform',
            tech: ['jenkins', 'terraform'],
            note: 'Build and deployment pipelines, with the AWS infrastructure defined in Terraform. Deployment errors fell by 90% and release cycles got 50% shorter.',
            links: ['aws'],
          },
          {
            id: 'datadog',
            label: 'Datadog',
            tech: ['datadog'],
            note: 'Real User Monitoring on the front ends and distributed tracing across the services.',
            links: ['react', 'services'],
          },
        ],
      },
    ],
  },

  'cut-dry': {
    summary:
      'A PHP modular monolith: one deployable with clear module boundaries, a GraphQL layer in front of it and a React front end on top.',
    layers: [
      {
        label: 'People',
        nodes: [
          {
            id: 'customers',
            label: 'Restaurants, distributors, manufacturers',
            note: 'The B2B customers who order, invoice and pay on the platform.',
            links: ['react'],
          },
        ],
      },
      {
        label: 'Client',
        nodes: [
          {
            id: 'react',
            label: 'React front end',
            tech: ['react', 'jest'],
            note: 'The web application, talking to the backend through GraphQL.',
            links: ['customers', 'graphql'],
          },
          {
            id: 'graphql',
            label: 'GraphQL (Apollo)',
            tech: ['graphql', 'apollographql'],
            note: 'The layer where the API contracts meet the UI.',
            links: ['react', 'orders', 'catalog', 'invoicing', 'payments'],
          },
        ],
      },
      {
        label: 'Modular monolith · one deployable',
        nodes: [
          {
            id: 'orders',
            label: 'Orders',
            tech: ['php'],
            note: 'Online ordering. A module with its own boundaries inside a single deployable, so structure can change without a rewrite.',
            links: ['graphql', 'rest', 'sftp', 'webhooks', 'aws'],
          },
          {
            id: 'catalog',
            label: 'Catalog',
            tech: ['php'],
            note: 'Product catalogs, one of the monolith modules.',
            links: ['graphql', 'rest', 'sftp', 'webhooks', 'aws'],
          },
          {
            id: 'invoicing',
            label: 'Invoicing',
            tech: ['php'],
            note: 'Invoices and billing, one of the monolith modules.',
            links: ['graphql', 'rest', 'sftp', 'webhooks', 'aws'],
          },
          {
            id: 'payments',
            label: 'Payments',
            tech: ['php'],
            note: 'Payment processing, one of the monolith modules.',
            links: ['graphql', 'rest', 'sftp', 'webhooks', 'aws'],
          },
          {
            id: 'notifications',
            label: 'Notifications',
            tech: ['php'],
            note: 'Notifications, one of the monolith modules.',
            links: ['rest', 'sftp', 'webhooks', 'aws'],
          },
        ],
      },
      {
        label: 'Customer integrations · Spring Boot (Java)',
        nodes: [
          {
            id: 'rest',
            tech: ['java', 'springBoot'],
            label: 'REST / API',
            note: 'Customer systems connecting over HTTP APIs. I gave customers production support across these integration patterns.',
            links: monolithModules,
          },
          {
            id: 'sftp',
            tech: ['java', 'springBoot'],
            label: 'File transfer (SFTP / CSV)',
            note: 'Customers exchanging data as files. Part of the production support across integration patterns.',
            links: monolithModules,
          },
          {
            id: 'webhooks',
            tech: ['java', 'springBoot'],
            label: 'Webhooks',
            note: 'Event callbacks pushed to customer systems. Part of the production support across integration patterns.',
            links: monolithModules,
          },
        ],
      },
      {
        label: 'Delivery',
        nodes: [
          {
            id: 'circleci',
            label: 'CircleCI',
            tech: ['circleci'],
            note: "The team's pipelines that build, test and ship the application.",
            links: ['aws'],
          },
          {
            id: 'aws',
            label: 'AWS',
            tech: ['aws'],
            note: 'Where the platform runs.',
            links: ['circleci', ...monolithModules],
          },
        ],
      },
    ],
  },

  'thalkote-villas': {
    summary:
      'One Next.js app in TypeScript with three areas, a public site, a booking engine and a private admin, on a shared PostgreSQL database.',
    layers: [
      {
        label: 'People',
        nodes: [
          {
            id: 'guests',
            label: 'Guests',
            note: 'People browsing the resort and booking a stay.',
            links: ['site', 'booking'],
          },
          { id: 'staff', label: 'Staff', note: 'The team running the property day to day.', links: ['admin'] },
        ],
      },
      {
        label: 'One Next.js app · TypeScript',
        nodes: [
          {
            id: 'site',
            label: 'Public website',
            tech: ['nextjs', 'typescript', 'tailwindcss'],
            note: 'About, accommodations, experiences, offers and contact pages, with an early-access enquiry flow and structured data for search engines.',
            links: ['guests', 'booking'],
          },
          {
            id: 'booking',
            label: 'Booking engine',
            tech: ['nextjs', 'typescript'],
            note: 'Room types, rate plans, date and guest search, and checkout.',
            links: ['guests', 'site', 'pg'],
          },
          {
            id: 'admin',
            label: 'Admin system',
            tech: ['nextjs', 'typescript'],
            note: 'Private property management: a dashboard with occupancy, check-ins and check-outs, a booking calendar and reservations.',
            links: ['staff', 'pg'],
          },
        ],
      },
      {
        label: 'Data',
        nodes: [
          {
            id: 'pg',
            label: 'PostgreSQL',
            tech: ['postgresql'],
            note: 'Bookings and rates, shared by the booking engine and the admin system.',
            links: ['booking', 'admin'],
          },
        ],
      },
    ],
  },

  gringotts: {
    summary:
      'A learning project in fintech microservice patterns. The design is set out here; the services arrive phase by phase, starting with the wizard registry.',
    layers: [
      {
        label: 'Edge',
        nodes: [
          {
            id: 'gateway',
            label: 'API gateway',
            note: 'The entry point to the services.',
            links: ['keycloak', 'registry', 'accounts', 'ledger', 'transfers', 'exchange', 'vaults'],
          },
          {
            id: 'keycloak',
            label: 'Keycloak (OIDC)',
            note: 'The identity provider. Callers authenticate with OpenID Connect tokens before they reach the services.',
            links: ['gateway'],
          },
        ],
      },
      {
        label: 'Services · database per service',
        nodes: [
          {
            id: 'registry',
            label: 'Wizard registry',
            tech: ['java', 'springBoot'],
            note: 'The first service to arrive, covering customers and KYC.',
            links: ['gateway'],
          },
          {
            id: 'accounts',
            label: 'Accounts',
            tech: ['java', 'springBoot'],
            note: 'Customer accounts. Contract-first OpenAPI APIs and a hexagonal layout, enforced by ArchUnit rules.',
            links: ['gateway'],
          },
          {
            id: 'ledger',
            label: 'Ledger',
            tech: ['java', 'springBoot', 'postgresql'],
            note: 'Double-entry and append-only, the only source of truth for balances. Corrections are reversing entries, never updates.',
            links: ['gateway', 'transfers', 'outbox'],
          },
          {
            id: 'transfers',
            label: 'Transfers',
            tech: ['java', 'springBoot'],
            note: 'No distributed transactions: transfers run as sagas with explicit compensation, and every write takes an Idempotency-Key.',
            links: ['gateway', 'ledger', 'outbox'],
          },
          {
            id: 'exchange',
            label: 'Exchange',
            tech: ['java', 'springBoot'],
            note: 'Currency exchange. Money is exact Galleon, Sickle, Knut and GBP arithmetic held as whole minor units, never floating point.',
            links: ['gateway'],
          },
          {
            id: 'vaults',
            label: 'Vaults',
            tech: ['java', 'springBoot'],
            note: 'The vaults service, planned in a later phase.',
            links: ['gateway'],
          },
        ],
      },
      {
        label: 'Events',
        nodes: [
          {
            id: 'outbox',
            label: 'Transactional outbox',
            tech: ['postgresql'],
            note: 'The event is written in the same transaction as the data, so a database write and its event can never disagree.',
            links: ['ledger', 'transfers', 'debezium'],
          },
          {
            id: 'debezium',
            label: 'Debezium (CDC)',
            note: 'Streams the outbox rows to Kafka.',
            links: ['outbox', 'kafka'],
          },
          {
            id: 'kafka',
            label: 'Kafka',
            tech: ['apacheKafka'],
            note: 'The event backbone, with a Schema Registry for event contracts.',
            links: ['debezium', 'fraud', 'notifications'],
          },
        ],
      },
      {
        label: 'Consumers',
        nodes: [
          { id: 'fraud', label: 'Fraud detection', note: 'Reacts to events from the services.', links: ['kafka'] },
          {
            id: 'notifications',
            label: 'Notifications',
            note: 'Sends messages in response to events.',
            links: ['kafka'],
          },
        ],
      },
      {
        label: 'Platform',
        nodes: [
          {
            id: 'k8s',
            label: 'Kubernetes',
            tech: ['kubernetes'],
            note: 'The runtime the services are designed to deploy to.',
            links: ['gitops', 'gateway'],
          },
          {
            id: 'gitops',
            label: 'GitOps',
            tech: ['github'],
            note: 'Deployments driven from Git. Every architecture choice is also recorded as an Architecture Decision Record in the repo.',
            links: ['k8s'],
          },
        ],
      },
    ],
  },
};

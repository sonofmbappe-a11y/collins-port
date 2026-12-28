import { Article, Project, SiteProfile } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_workspace_editorial_1797624656638.jpg';
export const HERO_ART_PORTRAIT = '/src/assets/images/collins_hero_composition_1797627003242.jpg';

export const DEFAULT_PROFILE: SiteProfile = {
  fullName: 'Collins Bawa',
  headline: 'Building resilient web software and studying how systems break.',
  tagline:
    'Computer Science student specializing in Cyber Security and full-stack web development. Focused on secure architecture, network analysis, and clean, fast interfaces.',
  bio: 'I am Collins Bawa, an undergraduate Computer Science student specializing in Cyber Security alongside full-stack web engineering. My academic coursework and independent lab projects sit at the intersection of offensive security awareness and practical software craftsmanship.\n\nOn the security side, I spend time analyzing network traffic, auditing authentication flows, hardening web APIs against OWASP Top 10 flaws, and practicing defensive configuration in isolated lab environments. On the development side, I design and build structured, accessible web applications using React, TypeScript, Node.js, and Firebase.\n\nI care about readable code, honest typography, and software that feels calm and dependable to use—never bloated or needlessly complicated.',
  university: 'BSc (Hons) Computer Science — Cyber Security Track',
  degree: 'Undergraduate Student',
  availability: 'Open to internships, freelance web builds, and security collaborations',
  email: 'cbawa83@gmail.com',
  githubUrl: 'https://github.com',
  linkedinUrl: 'https://linkedin.com',
  location: 'Available remotely worldwide',
  portraitUrl: '/src/assets/images/collins_bawa_portrait_1797626264266.jpg',
};

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'netscope-packet-analyzer',
    title: 'NetScope Packet Inspector',
    slug: 'netscope-packet-inspector',
    category: 'Cyber Security',
    year: '2026',
    role: 'Creator & Security Developer',
    summary:
      'A lightweight packet capture viewer and protocol anomaly inspector for classroom labs and home network troubleshooting.',
    challenge:
      'Full packet analyzers like Wireshark are powerful but dense when students only need to trace HTTP/DNS patterns, spot repeated failed handshakes, or export clean summaries for lab reports.',
    solution:
      'Built a Python parser that processes `.pcap` files into structured JSON summaries, paired with a React interface offering protocol filtering, timeline inspection, and clean CSV export.',
    outcomes: [
      'Parses TCP, UDP, DNS, and TLS ClientHello metadata cleanly into filterable tables',
      'Flags suspicious port-sweep bursts and repeated SYN retries within captured intervals',
      'Designed as a focused study aid for computer networks and intrusion analysis labs',
    ],
    techStack: ['Python', 'Scapy', 'FastAPI', 'React', 'TypeScript'],
    imageUrl: '/src/assets/images/project_packet_inspector_1797624656909.jpg',
    githubUrl: '',
    liveUrl: '',
    featured: true,
    order: 1,
  },
  {
    id: 'keyguard-auth-lab',
    title: 'KeyGuard Auth Sandbox',
    slug: 'keyguard-auth-sandbox',
    category: 'Web Development',
    year: '2026',
    role: 'Full-Stack Developer',
    summary:
      'An interactive reference implementation demonstrating secure session handling, TOTP multi-factor flows, and JWT misconfiguration defense.',
    challenge:
      'Many student web apps treat authentication as a checkbox, overlooking cookie flags, algorithm confusion, CSRF checks, and overly permissive database rules.',
    solution:
      'Created a clean TypeScript and Express sandbox pairing real WebAuthn/TOTP patterns with hardened HTTP headers, strict input validation, and Firestore security rules walkthroughs.',
    outcomes: [
      'Demonstrates SameSite cookies, CSP headers, rate limiting, and explicit algorithm pinning',
      'Includes side-by-side vulnerable vs. remediated request examples for learning',
      'Structured as a reusable starter template for future full-stack web projects',
    ],
    techStack: ['TypeScript', 'React', 'Express', 'Firebase Auth', 'Firestore'],
    imageUrl: '/src/assets/images/project_auth_vault_1797624656747.jpg',
    githubUrl: '',
    liveUrl: '',
    featured: true,
    order: 2,
  },
  {
    id: 'campusgrid-resource-portal',
    title: 'CampusGrid Editorial Portal',
    slug: 'campusgrid-editorial-portal',
    category: 'Web Development',
    year: '2025',
    role: 'Frontend & Systems Developer',
    summary:
      'A fast, accessible publishing and resource index designed for university study groups to share notes, past lab guides, and reading lists.',
    challenge:
      'Shared class links and lab write-ups were scattered across chat threads, making exam revision slow and leaving outdated PDFs mixed with current notes.',
    solution:
      'Designed an editorial web application with clear subject indexing, instant client-side filtering, keyboard-friendly navigation, and strict role-based moderation rules.',
    outcomes: [
      'Clean responsive layout built on semantic HTML and zero heavy UI bloat',
      'Role-gated moderation workflow keeping student submissions organized',
      'Deployed on static free-tier hosting for reliable zero-cost uptime',
    ],
    techStack: ['React', 'Vite', 'Tailwind CSS', 'TypeScript', 'Vercel'],
    imageUrl: '/src/assets/images/project_web_platform_1797624657204.jpg',
    githubUrl: '',
    liveUrl: '',
    featured: true,
    order: 3,
  },
  {
    id: 'portaudit-cli',
    title: 'PortAudit Network Utility',
    slug: 'portaudit-network-utility',
    category: 'Systems',
    year: '2025',
    role: 'Author',
    summary:
      'A concise command-line utility for auditing open services, checking TLS certificate expiration dates, and exporting structured lab inventories.',
    challenge:
      'Checking local virtual machines during lab exercises required chaining several flags across separate CLI tools just to generate a readable snapshot.',
    solution:
      'Engineered a concurrent scanner for authorized lab subnets that captures banner headers, evaluates certificate validity windows, and outputs Markdown or JSON reports.',
    outcomes: [
      'Concurrent socket checks keep small lab subnet sweeps under a few seconds',
      'Produces deterministic JSON and plain Markdown reports ready for lab documentation',
      'Explicit scope prompts reinforce responsible, authorized testing habits',
    ],
    techStack: ['Python', 'AsyncIO', 'OpenSSL', 'Linux'],
    imageUrl: '/src/assets/images/project_vuln_scanner_1797624658111.jpg',
    githubUrl: '',
    liveUrl: '',
    featured: false,
    order: 4,
  },
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'hardening-react-express-owasp',
    title: 'Hardening React and Express Applications Against Common OWASP Risks',
    category: 'Web Development',
    dateLabel: 'March 2026',
    readTime: '6 min read',
    summary:
      'Practical security controls every web developer should apply before shipping: input validation, content security policies, safe state handling, and least-privilege rules.',
    paragraphs: [
      'Building a clean interface is only half the engineering work. Any web application exposed to the internet immediately inherits a predictable baseline of automated probes, malformed payloads, and credential-stuffing traffic. Addressing the most common OWASP Top 10 issues early keeps projects maintainable instead of turning security into an emergency patch later.',
      'Start at the boundaries. Validate and bound every field both in the browser for clear user feedback and on the backend or database rules for real enforcement. Treat client-side checks purely as ergonomics—never as security gates. Reject unexpected extra properties on writes and cap string lengths so oversized payloads cannot degrade performance or rack up database costs.',
      'Next, pay close attention to rendering and browser headers. React escapes text bindings by default, which eliminates many classic XSS vectors, but dynamic links (`javascript:` URLs) and raw HTML injection still slip through reviews. Pair careful code hygiene with a strict Content Security Policy, `Referrer-Policy`, and `SameSite` attributes on any session cookies.',
      'Finally, adopt least privilege everywhere. Public pages should never expose private contact submissions or admin controls. Keeping administrative routes behind verified authentication and explicit database rules ensures that even if a frontend route is discovered by anyone, no unauthorized data can be read or modified.',
    ],
    imageUrl: '/src/assets/images/project_auth_vault_1797624656747.jpg',
    published: true,
    order: 1,
  },
  {
    id: 'reading-tcp-handshakes-dns',
    title: 'Reading Packet Captures: TCP Handshakes, Retransmissions, and DNS Basics',
    category: 'Cyber Security',
    dateLabel: 'February 2026',
    readTime: '7 min read',
    summary:
      'A clear field guide to interpreting everyday network traffic inside controlled lab captures without drowning in packet noise.',
    paragraphs: [
      'Opening a raw packet capture for the first time feels overwhelming because thousands of background frames scroll by every second. The fastest way to build intuition is to ignore everything except two foundational flows: DNS resolution and the TCP three-way handshake.',
      'Before a browser opens a connection, a DNS query translates a domain name into an IP address. Watching for repeated unresolved queries, unexpectedly short TTL values, or high-entropy subdomain names teaches you what normal resolution looks like versus anomalous lookups or misconfigured services.',
      'Once an IP address is known, TCP establishes state through SYN, SYN-ACK, and ACK packets. In healthy traffic, round-trip times stay consistent and streams close cleanly with FIN or RST frames. Spikes in unanswered SYN packets often point to either a firewall dropping probes, a downed service, or a port scan sweeping across closed ports.',
      'Practicing these fundamentals on your own local VMs builds sharper instincts than memorizing tool flags. When you know how protocols behave on the wire, anomalies stand out naturally.',
    ],
    imageUrl: '/src/assets/images/project_packet_inspector_1797624656909.jpg',
    published: true,
    order: 2,
  },
  {
    id: 'least-privilege-firestore-rules',
    title: 'Designing Least-Privilege Firestore Security Rules for Serverless Apps',
    category: 'Research Notes',
    dateLabel: 'January 2026',
    readTime: '5 min read',
    summary:
      'Why serverless applications hosted on static tiers still need rigorous schema validation, PII separation, and default-deny access policies.',
    paragraphs: [
      'Static frontends paired with Firebase Spark and Vercel Hobby make it effortless to launch portfolio sites, trackers, and small web tools without managing servers. The common pitfall is leaving Firestore in permissive test mode because the frontend itself hides admin buttons.',
      'Hiding a link or route is convenience, not access control. Anyone can inspect the public JavaScript bundle and issue requests directly against the Firestore endpoint. Security lives strictly inside `firestore.rules` starting with a global default-deny block.',
      'In a personal portfolio with a public contact form, write access to `/inquiries` should allow creation only when the payload matches every required field, uses a valid email format, respects maximum string lengths, enforces `status == "unread"`, and sets `createdAt == request.time`. Read, update, and delete permissions stay strictly limited to the verified administrator account.',
      'Separating public portfolio content from private contact records gives you the best of both worlds: zero friction for visitors browsing your work, and solid protection for private messages.',
    ],
    imageUrl: '/src/assets/images/editorial_security_artwork_1797627001598.jpg',
    published: true,
    order: 3,
  },
];

export const SKILL_GROUPS = [
  {
    title: 'Cyber Security',
    items: [
      'Network Analysis & Packet Inspection',
      'Web Application Security (OWASP Top 10)',
      'Authentication & Access Control Design',
      'Linux Administration & Hardening',
      'Vulnerability Assessment Fundamentals',
      'Responsible Lab Testing & Reporting',
    ],
  },
  {
    title: 'Web Development',
    items: [
      'React & TypeScript',
      'HTML5, Semantic Markup & Accessibility',
      'Tailwind CSS & Responsive Grid Systems',
      'Node.js & Express REST APIs',
      'Firebase Auth & Firestore Security Rules',
      'Git, GitHub & Vercel Deployment',
    ],
  },
  {
    title: 'Computer Science Foundations',
    items: [
      'Data Structures & Algorithms',
      'Computer Networks & TCP/IP',
      'Operating Systems & Processes',
      'Python Scripting & Automation',
      'Relational & Document Data Modeling',
      'Technical Writing & Documentation',
    ],
  },
];

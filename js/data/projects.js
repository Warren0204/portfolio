/* Project spotlight case study and compact bento cards. Display order matches
   array order. All strings stay sentence case; CSS applies uppercase labels. */

const DATACAMP_NOTEBOOK_URL =
  'https://www.datacamp.com/datalab/w/c51273ae-41ff-47f6-b2ad-df3bc716c6a8';

export const projects = Object.freeze([
  Object.freeze({
    id: 'transprafund',
    tag: 'Capstone project',
    period: '2025 to 2026',
    title: 'TranspiraFund',
    badge: Object.freeze({ text: 'Validated · Cebu City DEPW', tone: 'ok' }),
    team: 'Team of four',
    teamNote:
      'Ran the team from a Google Sheets task board: Apps Script assigned tasks and an HTML confirm button logged each acknowledgement.',
    roles: Object.freeze(['Project Manager', 'Full Stack Web Developer', 'QA Tester']),

    spotlightSummary:
      'Cross-platform infrastructure monitoring system giving Cebu City DEPW one audited workflow from project creation through geotagged field proof to AI-assisted review.',

    summary:
      'A cross-platform monitoring system, web and mobile, giving a city engineering department one place to track barangay infrastructure projects from creation through field submission to review, with AI assisted milestone planning and photo verification.',

    problem:
      'City funded barangay level infrastructure projects in Cebu City were monitored through fragmented manual methods: group chats, verbal updates, and paper reports. The Construction Services Division had no centralized digital system for tracking field progress, validating proof of work, or maintaining an audit trail during the post award implementation phase.',

    impact:
      'A centralized monitoring pipeline that takes a project from creation through field submission to review in one place, replacing group chats and paper reports with an audit trail and real time notifications across both surfaces.',

    status:
      'Completed and validated with the Construction Services Division under the Cebu City Department of Engineering and Public Works, against the monitoring workflows that office actually follows.',

    surfaces: Object.freeze([
      Object.freeze({
        id: 'web',
        tabLabel: 'Web',
        stackLabel: 'React · Firebase',
        logoLabel: 'React',
        label: 'Web dashboard',
        caption: 'For the Head of the Construction Services Division',
        /* Optional { src, alt, width, height } WebP screenshot for live preview stage. */
        previewImage: null,
        items: Object.freeze([
          'Project creation and engineer assignment',
          'Centralized monitoring of every active project',
          'AI photo verification review with inline verdicts',
          'Compliance document review',
          'Dual lane audit trail and real time notifications',
        ]),
      }),
      Object.freeze({
        id: 'mobile',
        tabLabel: 'Mobile',
        stackLabel: 'React Native · TS',
        logoLabel: 'TypeScript',
        label: 'Mobile app',
        caption: 'React Native and TypeScript app for assigned Project Engineers in the field',
        previewImage: null,
        items: Object.freeze([
          'Geotagged proof of work capture',
          'AI assisted milestone planning',
          'Progress submission from the field',
          'Notice to Proceed compliance uploads',
        ]),
      }),
      Object.freeze({
        id: 'ai-layer',
        tabLabel: 'AI layer',
        stackLabel: 'Claude API',
        logoLabel: 'Claude Code',
        label: 'AI layer',
        caption: 'Milestone planning and photo verification under both surfaces',
        previewImage: null,
        items: Object.freeze([
          'Milestone generation and title validation on Claude Haiku 4.5, structured through forced tool use and server side validation',
          'Vision based proof of work verification on Claude Sonnet, triggered automatically on upload',
          'Retrieval based milestone selection over a 20 project SME validated corpus',
        ]),
      }),
      Object.freeze({
        id: 'foundation',
        tabLabel: 'Shared foundation',
        stackLabel: 'Node.js · Cloud',
        logoLabel: 'Firebase',
        label: 'Shared foundation',
        caption: 'Shared foundation under both surfaces',
        previewImage: null,
        items: Object.freeze([
          'Multi tenant architecture with a four tier role hierarchy and tenant isolation through custom claims plus Firestore and Storage rules',
          'Tamper evident server side image stamping with geotag and timestamp burn in',
        ]),
      }),
    ]),

    stackGroups: Object.freeze([
      Object.freeze({
        label: 'Web dashboard',
        items: Object.freeze([
          'React',
          'Vite',
          'JavaScript',
          'Tailwind CSS',
          'React Router',
          'Firebase Hosting',
        ]),
      }),
      Object.freeze({
        label: 'Mobile app (Android)',
        items: Object.freeze([
          'React Native (bare)',
          'TypeScript',
          'React Navigation',
          'Reanimated',
          'Firebase App Distribution',
        ]),
      }),
      Object.freeze({
        label: 'Backend',
        items: Object.freeze([
          'Cloud Functions (Node.js)',
          'Firebase Authentication',
          'Cloud Firestore',
          'Cloud Storage',
          'Nodemailer (OTP email)',
          'Nominatim (reverse geocoding)',
        ]),
      }),
      Object.freeze({
        label: 'AI',
        items: Object.freeze([
          'Claude API',
          'Claude Haiku (milestones, classification)',
          'Claude Sonnet (photo verification)',
        ]),
      }),
      Object.freeze({
        label: 'Tools',
        items: Object.freeze(['Git and GitHub', 'Claude Code', 'Figma', 'Draw.io']),
      }),
    ]),
  }),

  Object.freeze({
    id: 'msp-servicedesk-analytics',
    kind: 'compact',
    tag: 'Data analytics project',
    title: 'MSP Service Desk Analytics',
    visual: Object.freeze({
      kind: 'telemetry',
      eyebrow: 'Event log to ticket model',
      metrics: Object.freeze([
        Object.freeze({ value: '141,712', label: 'Event log rows' }),
        Object.freeze({ value: '24,918', label: 'Support tickets' }),
      ]),
      compression: Object.freeze({
        sourceLabel: 'Raw event log',
        sourceValue: '141,712',
        targetLabel: '1 row per ticket',
        targetValue: '24,918',
        ratioPercent: 17.6,
      }),
      finding: 'SLA attainment falls at every handover between teams',
    }),
    summary:
      'Interactive dashboard on 24,918 support tickets from a real ServiceNow instance, built for a non-technical service delivery audience. Collapsed a 141,712-row event log to one row per ticket, validated the data before charting, and found that SLA attainment falls at every handover between teams. Includes a scope control that separates automated closures from human-handled work.',
    context: 'Independent work on the UCI incident management event log, licensed CC BY 4.0.',
    tags: Object.freeze(['Python', 'pandas', 'Plotly', 'Streamlit']),
    links: Object.freeze([
      Object.freeze({
        label: 'Open dashboard',
        href: 'https://msp-servicedesk-analytics.streamlit.app',
        external: true,
      }),
    ]),
    status: Object.freeze({ text: 'Live', tone: 'accent' }),
  }),

  Object.freeze({
    id: 'students-mental-health',
    kind: 'compact',
    tag: 'Guided project',
    title: "Analyzing Students' Mental Health",
    visual: Object.freeze({
      kind: 'editorial',
      eyebrow: 'PostgreSQL survey study',
      figure: '286',
      figureLabel: 'Survey records audited',
      question: 'Testing international student depression risk and length-of-stay effects.',
      steps: Object.freeze([
        'Data-quality audit',
        'Missing-value check',
        'Severity & connectedness banding',
        'Stress comparison',
      ]),
    }),
    summary:
      'PostgreSQL analysis of a 286-record mental health survey from a Japanese international university, testing whether international students show higher depression risk and whether length of stay is a factor. Completed the DataCamp guided project deliverable, then extended it with a data-quality audit, a missing-value investigation, severity and connectedness banding, and a stress comparison.',
    context: 'SQL coursework, from the Associate Data Engineer in SQL track.',
    tags: Object.freeze(['SQL', 'PostgreSQL', 'DataCamp DataLab']),
    links: Object.freeze([
      Object.freeze({ label: 'Open notebook', href: DATACAMP_NOTEBOOK_URL, external: true }),
    ]),
    status: Object.freeze({ text: 'Completed', tone: 'ok' }),
  }),
]);

export const projectsCopy = Object.freeze({
  eyebrow: 'Projects',
  heading: 'Projects',
  lead: 'Case studies from operational problem through shipped software, and who validated them.',
  architectureEyebrow: '4-surface architecture',
  previewTabsLabel: 'TranspiraFund architecture surfaces',
  inspectSurfacePrefix: 'Inspect ',
  inspectSurfaceSuffix: ' in case study',
  exploreCaseStudy: 'Explore case study',
  closeCaseStudyAria: 'Close TranspiraFund case study',
  eyebrows: Object.freeze({
    problem: 'The problem',
    solution: 'Our solution',
    built: 'What we built',
    surfaces: 'Project surfaces',
    stack: 'Built with',
    status: 'Status',
    role: 'My role',
  }),
});

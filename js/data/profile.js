/* Identity, contact details, and user-facing copy for the shell, Home, and
   Contact sections. All strings are sentence case in data; CSS handles
   uppercase label styling. Zero em dashes. */

export const profile = Object.freeze({
  name: 'Warren Villagonzalo Gallardo',
  shortName: 'Warren Gallardo',
  role: 'Business Systems, Automation & Data Solutions',
  email: 'warrengallardo0204@gmail.com',

  availability: Object.freeze({
    status: 'Available',
    response: 'Replies within a day',
    window: 'GMT+8',
    /* Header pill copy and accessible name. shortAria contains short verbatim
       to satisfy WCAG 2.5.3 Label in Name. */
    short: 'Available · GMT+8',
    shortAria: 'Available · GMT+8, go to contact',
  }),

  headline: Object.freeze({
    lead: 'Turning operational friction into ',
    tail: 'reliable systems.',
  }),

  summary:
    'AI-native builder in Cebu City shipping business automation, structured reporting, and practical software built to last in live operations.',

  heroStats: Object.freeze([
    Object.freeze({
      value: '9',
      label: 'Cloud flows',
      detail: 'Scheduled, self-maintaining, in production',
    }),
    Object.freeze({
      value: '3',
      label: 'Systems shipped',
      detail: 'Built, documented, handed over',
    }),
    Object.freeze({
      value: '1',
      label: 'Project validated',
      detail: 'TranspiraFund, with its sponsor user',
    }),
  ]),

  portrait: Object.freeze({
    src: '/assets/img/portrait.webp',
    alt: 'Warren Gallardo',
    width: 400,
    height: 400,
    location: 'Cebu City, PH',
    figureLabel: 'Portrait of Warren Gallardo',
  }),

  cv: Object.freeze({
    href: '/assets/docs/Warren_Gallardo_CV.pdf',
    downloadName: 'Warren_Gallardo_CV.pdf',
    viewerTitle: 'Warren Gallardo, CV',
    viewerDownload: 'Download PDF',
    viewerCloseAria: 'Close CV viewer',
    pageAspectRatio: '1819 / 2573',
    pageSizes: '(width >= 600px) min(888px, calc(100vw - 80px)), calc(100vw - 32px)',
    pages: Object.freeze([
      Object.freeze({
        src: '/assets/img/cv/cv-page-1.webp',
        srcset: '/assets/img/cv/cv-page-1-800.webp 800w, /assets/img/cv/cv-page-1.webp 1819w',
        alt: 'CV page 1 of 2',
      }),
      Object.freeze({
        src: '/assets/img/cv/cv-page-2.webp',
        srcset: '/assets/img/cv/cv-page-2-800.webp 800w, /assets/img/cv/cv-page-2.webp 1819w',
        alt: 'CV page 2 of 2',
      }),
    ]),
  }),

  ctas: Object.freeze({
    viewProjects: 'View projects',
    viewCv: 'View CV',
  }),

  contact: Object.freeze({
    index: '04',
    eyebrow: 'Contact',
    heading: 'Let’s talk',
    body: 'I am open to roles across Microsoft Power Platform and automation development, data analytics and engineering, and IT project coordination. Whether you are hiring for a remote, hybrid, or onsite team, or want to talk through a system or workflow you are trying to improve, feel free to reach out.',
    routesEyebrow: 'Or reach me directly',
    routes: Object.freeze([
      Object.freeze({
        id: 'email',
        icon: 'email',
        label: 'Email',
        value: 'warrengallardo0204@gmail.com',
        href: 'mailto:warrengallardo0204@gmail.com',
      }),
      Object.freeze({
        id: 'linkedin',
        icon: 'linkedin',
        label: 'LinkedIn',
        value: 'warren-gallardo',
        href: 'https://www.linkedin.com/in/warren-gallardo/',
        external: true,
      }),
      Object.freeze({
        id: 'github',
        icon: 'github',
        label: 'GitHub',
        value: 'Warren0204',
        href: 'https://github.com/Warren0204',
        external: true,
      }),
      Object.freeze({
        id: 'phone',
        icon: 'message',
        label: 'Phone',
        value: '+63 968 725 6022',
        note: 'Text me here. I arrange calls by email first.',
      }),
    ]),
  }),

  contactForm: Object.freeze({
    eyebrow: 'Send a message',
    heading: 'Tell me what you are hiring for',
    lead: 'I read every message.',

    fields: Object.freeze({
      name: Object.freeze({
        label: 'Your name',
        autocomplete: 'name',
        required: 'Enter your name so I know who I am replying to.',
      }),
      email: Object.freeze({
        label: 'Email address',
        type: 'email',
        autocomplete: 'email',
        hint: 'I will only use this to reply.',
        required: 'Enter your email address so I can reply.',
        invalid: 'That does not look like an email address. Check for a typo.',
      }),
      message: Object.freeze({
        label: 'Message',
        autocomplete: 'off',
        rows: 5,
        required: 'Add a short message so I know what you need.',
      }),
    }),

    submit: 'Send message',
    submitting: 'Sending…',
    successTitle: 'Message sent',
    successBody: 'Thanks. I have it and will reply within a day.',
    successAgain: 'Send another message',
    errorTitle: 'That did not send',
    errorBody: 'Something went wrong on the way out. Try again, or email me directly at',
    offlineBody:
      'You appear to be offline. Reconnect and try again. Nothing you typed has been lost.',
    invalidSummary: 'Check the highlighted fields, then send again.',
    captchaRequired: 'Please confirm you are human before sending.',
    honeypotLabel: 'Leave this field empty',
  }),

  contactBooking: Object.freeze({
    calLink: 'warren-gallardo/interview',
    durations: Object.freeze([15, 30, 45, 60]),
    defaultDuration: 15,
    tabs: Object.freeze({ message: 'Send a message', book: 'Book a call' }),
    tabsAria: 'Contact mode',
    eyebrow: 'Book a call',
    heading: 'Schedule a call',
    durationLabel: 'Meeting length',
    specPlatformsLabel: 'Platforms',
    platformsNote:
      'Google Meet, Zoom, or Cal Video. Using Microsoft Teams? Select "Somewhere else" in Location to paste your link.',
    longSessionNote:
      'For 45m or 60m sessions, select Google Meet, Cal Video, or "Somewhere else" for your Microsoft Teams or corporate Zoom link.',
    specSchedulingLabel: 'Timezone & confirmation',
    approvalNote:
      'Times convert automatically to your local timezone. Requests require email verification and confirmation.',
    ctaPrefix: 'Choose a ',
    ctaSuffix: 'm time slot',
    dialogTitle: 'Schedule a call',
    dialogHint: 'Microsoft Teams? Choose "Somewhere else" in Location.',
    dialogCloseAria: 'Close booking scheduler',
    loadingLabel: 'Loading available slots...',
    fallbackTitle: 'Booking calendar blocked by browser or network',
    fallbackBody:
      'Open the scheduling page directly to pick a 15m to 60m slot and confirm your meeting platform.',
    openDirectLabel: 'Open booking page',
    directBaseUrl: 'https://cal.com/',
  }),

  themeToggleLabel: 'Switch between dark and light mode',
  themeLabels: Object.freeze({ light: 'LIGHT', dark: 'DARK' }),
  homeLabel: 'Warren Gallardo, home',
});

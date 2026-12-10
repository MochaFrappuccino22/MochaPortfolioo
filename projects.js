// A project can have an optional repository or demo URL.
window.portfolioProjects = [
  {
    title: 'CrewSignal',
    category: 'NASA Space Apps Challenge · Manila',
    date: 'November 14–15, 2026',
    role: 'Quality Assurance & Bug Fixing',
    illustration: 'satellite',
    summary: 'My first project, built for the NASA Space Apps Challenge. CrewSignal is an app for logging and reviewing wellness readings on Android and Windows.',
    details: 'CrewSignal includes a demo profile with simulated readings. The Android and Windows apps also support local records and report exports.',
    tags: ['TypeScript', 'React Native', 'Tauri'],
    repository: 'https://github.com/silentshiro-g1thub/crewsignal-spaceapps',
    screenshots: [
      {
        src: 'assets/crewsignal/offline-check-ins.png',
        caption: 'Offline check-ins and trends',
        alt: 'CrewSignal demo slide showing recorded readings and a sleep trend available offline.',
        width: 1285,
        height: 720,
      },
      {
        src: 'assets/crewsignal/dashboard-and-check-in.png',
        caption: 'Dashboard and check-in form',
        alt: 'CrewSignal overview dashboard alongside a form for recording one of six check-in types.',
        width: 1280,
        height: 721,
      },
      {
        src: 'assets/crewsignal/trends-and-reports.png',
        caption: 'Trends, Health Explorer, and reports',
        alt: 'CrewSignal demo slide with a sleep trend chart, body map, report filters, and educational actions.',
        width: 1280,
        height: 720,
      },
    ],
    certificate: {
  title: 'Galactic Problem Solver',
  description: 'NASA Space Apps Challenge participation certificate',
  image: 'certificate_jeremae_2026__n_a_s_a__space__apps__challenge.png',
  alt: 'Galactic Problem Solver participation certificate',
},
  },
  {
    title: 'ApruBa',
    category: 'CCS Summit Hackathon',
    date: 'December 3, 2026',
    role: 'UI/UX Designer',
    illustration: 'planner',
    summary: 'A room availability and booking request system designed for Quezon City University.',
    details: 'Our CCS Summit hackathon project helps faculty check which rooms are free and send booking requests to the right approver. It also accounts for scheduled classes and maintenance when checking availability.',
    tags: ['PostgreSQL', 'Room Scheduling'],
    repository: 'https://github.com/silentshiro-g1thub/ApruBa',
  },
];

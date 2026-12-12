// Every project on the site. The card fields show on the home page; `caseStudy`
// fills each project's own page at #/work/<slug>.
export const projects = [
  {
    slug: 'do-you-even-log-bro',
    number: '01',
    type: 'Full-stack web',
    title: 'Do You Even Log Bro?',
    description: "A free workout tracker that turns your training into an RPG. Logged sets build your character's stats, earn gear, and power weekly fights and party raids with friends. It still works as a full tracker: routines, custom exercises, a social feed, offline saves and push notifications.",
    tags: ['Next.js', 'React', 'TypeScript', 'Firebase', 'Firebase Auth', 'Firestore', 'Tailwind CSS', 'PWA', 'Push Notifications', 'Playwright', 'Vitest'],
    link: 'https://doyouevenlogbro.vercel.app/',
    video: '/projects/logbro-demo.mp4',
    caseStudy: {
      summary: 'A workout tracker with an RPG built on top: every set you log trains your character.',
      sections: [
        {
          heading: 'The idea',
          body: [
            "Most workout trackers are spreadsheets with a nicer font. I wanted logging to feel rewarding on the days when the progress isn't visible yet, so I built a full tracker first, then layered a game on top of it.",
            'The rule I set for myself: logging comes first. Routines, the rest timer, history, PRs and the social feed all have to work exactly as they would without the game.',
          ],
        },
        {
          heading: 'What it does',
          list: [
            'Log workouts with sets, reps and weight, from saved routines or from scratch, with a rest timer and personal records.',
            'Every exercise maps to one of 17 sub-muscles, which roll up into six stats: Chest, Back, Shoulders, Arms, Legs and Core.',
            'Logged training earns coins, XP and gear, and powers weekly fights and party raids with friends.',
            'Follow friends, like and comment on workouts, and keep your account private with follow requests.',
            'Every workout has its own share link that works for anyone, signed in or not.',
            'Installs as an app on your phone, with push notifications.',
          ],
        },
        {
          heading: 'How it works',
          body: [
            "It's a Next.js app on Vercel with Firebase Auth and Firestore. Sign-in works with Google or with a plain username and password.",
          ],
          list: [
            { lead: 'Store facts, compute everything else.', text: 'The database keeps only raw facts: workouts, when each muscle was last trained, what was claimed. Stats, power and levels are computed from those facts and a config file, so rebalancing the game never needs a data migration.' },
            { lead: "The server grants every reward.", text: "Coins, XP and loot are only ever written by API routes using firebase-admin. Clients can't write game state, and each workout's claim is recorded so it can never pay out twice." },
            { lead: "It works with no signal.", text: "The workout in progress lives in the browser until you tap Finish, so a refresh or a closed tab never loses it, and Firestore's offline cache queues saves when the gym has no reception." },
            { lead: 'The database rules do real work.', text: 'Firestore security rules enforce unique usernames, private accounts and follow requests, and the once-a-week limit on changing your username.' },
          ],
        },
        {
          heading: 'Testing',
          body: [
            "All of the game's formulas are pure functions with Vitest unit tests. The security rules have their own test suite that runs against the Firestore emulator, and Playwright drives the app end to end in a real browser.",
          ],
        },
      ],
    },
  },
  {
    slug: 'talkretro',
    number: '02',
    type: 'Full-stack web',
    title: 'TalkRetro',
    description: 'A real-time chat app with a custom Windows XP-themed UI — DMs and group chats with replies, reactions, live presence, and typing indicators for 50+ test users.',
    tags: ['React', 'Socket.io', 'PostgreSQL'],
    link: 'https://talkretro.vercel.app/',
    image: '/projects/chatapp.png',
    video: '/projects/talkretro-demo.mp4',
    caseStudy: {
      summary: 'Real-time chat that looks and feels like a desktop from the early 2000s.',
      sections: [
        {
          heading: 'The idea',
          body: [
            'Chat apps all look the same now. TalkRetro takes the features people expect today and puts them in a custom Windows XP-style interface, with chats opening as windows on a desktop.',
          ],
        },
        {
          heading: 'What it does',
          list: [
            'Direct messages and group chats.',
            'Replies to specific messages and emoji reactions.',
            "Live presence, so you can see who's online, plus typing indicators.",
            'Sign in with Google, or join as a guest with just a nickname.',
          ],
        },
        {
          heading: 'How it works',
          body: [
            'The front end is React, with every window, title bar and button styled by hand to match the XP look. Messages travel over Socket.io, so new messages, reactions, presence and typing all show up instantly without refreshing. Conversations and messages are stored in PostgreSQL.',
            'I tested it with more than 50 test users chatting at once to make sure messages, presence and typing indicators kept up.',
          ],
        },
      ],
    },
  },
  {
    slug: 'materials-explorer',
    number: '03',
    type: 'Full-stack web',
    title: 'Materials Explorer',
    description: 'Search, filter, and compare 150,000+ DFT-computed crystalline solids from the Materials Project API — free, open, no login required.',
    tags: ['React', 'Materials Project API'],
    link: 'https://materialsdatabase.vercel.app/',
    image: '/projects/materials-db.png',
    video: '/projects/materials-db.mp4',
    caseStudy: {
      summary: 'A fast, free way to search the Materials Project database, with no setup and no login.',
      sections: [
        {
          heading: 'The idea',
          body: [
            "The Materials Project has computed properties for more than 150,000 crystalline materials, but getting at them usually means writing code against its API. I wanted a researcher or student to go from a formula to a full property breakdown in a few clicks.",
          ],
        },
        {
          heading: 'What it does',
          list: [
            'Search by element or formula across 150,000+ DFT-computed structures.',
            'Filter in real time by band gap, formation energy, site count and material type (metal, semiconductor or insulator).',
            'Open any material to see its symmetry, density, volume, stability and magnetism.',
            'Save favourites, which are kept in your browser for next time.',
            'Compare up to three materials side by side across every property.',
            'Export your filtered results as a CSV for your own analysis tools.',
          ],
        },
        {
          heading: 'How it works',
          body: [
            "It's a React app that talks to the Materials Project API through the app's own /api route, so visitors never need an API key or an account. Favourites live in local storage, so nothing about you is stored on a server.",
          ],
        },
      ],
    },
  },
  {
    slug: 'triboelectric-nanogenerator',
    number: '04',
    type: 'Hardware + energy',
    title: 'Triboelectric Nanogenerator',
    description: 'A MEMS-based triboelectric nanogenerator that harvests energy from airflow-induced motion at frequencies up to 10 Hz. It uses a contact-separation mechanism: two materials with opposite charge affinities repeatedly touch and pull apart, building up surface charge that drives current through an external load and generates peak voltages in the tens of volts. The aim is to turn everyday ambient airflow into usable power for small, self-powered sensors and electronics.',
    tags: ['MEMS', 'Energy Harvesting', 'Triboelectric Effect', 'Microfabrication', 'Self-Powered Sensors', 'Oscilloscope Testing'],
    graphic: 'tribo',
    caseStudy: {
      summary: 'A tiny generator that turns moving air into electricity for self-powered sensors.',
      sections: [
        {
          heading: 'The idea',
          body: [
            'Small sensors still need batteries, and batteries need replacing. Moving air is everywhere, so this project harvests it: a MEMS-scale device that converts airflow-induced motion into usable power for small, self-powered electronics.',
          ],
        },
        {
          heading: 'How it works',
          body: [
            'It uses the contact-separation mode of the triboelectric effect. Two materials with opposite charge affinities repeatedly touch and pull apart as the air moves them, building up surface charge. That charge drives current through an external load.',
          ],
          list: [
            'Works with airflow-induced motion at frequencies up to 10 Hz.',
            'Produces peak voltages in the tens of volts.',
            'Built with microfabrication techniques at MEMS scale.',
          ],
        },
        {
          heading: 'Testing',
          body: [
            "I measured the output on an oscilloscope across an external load to see how the voltage changed with the motion's frequency.",
          ],
        },
      ],
    },
  },
]

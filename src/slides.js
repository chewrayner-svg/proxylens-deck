// All slide copy lives here. Each slide pairs a text overlay with a 3D scene (see World.jsx).
// Keep it sparse: one headline, one idea, a few numbers. The speaker carries the rest.
// The 5-minute talk: Hook 1 min · Problem 1 min · Demo & features 2 min · Business 1 min.

export const sections = {
  hook: { label: 'Hook', minutes: 1 },
  problem: { label: 'Problem', minutes: 1 },
  demo: { label: 'Demo & features', minutes: 2 },
  business: { label: 'Business', minutes: 1 },
  backup: { label: 'Backup for Q&A', minutes: 0 },
}

export const slides = [
  // ───────── HOOK · 1 min ─────────
  {
    section: 'hook',
    scene: 'cover',
    layout: 'cover',
    title: 'ProxyLens',
    lede: 'Governance research for every investor.',
  },
  {
    section: 'hook',
    scene: 'svb',
    kicker: 'SVB · 2023',
    title: 'Eight months without a chief risk officer.',
    stats: [
      { value: '$209bn', label: 'bank', tone: 'white' },
      { value: '48 hours', label: 'to collapse', tone: 'red' },
    ],
  },
  {
    section: 'hook',
    scene: 'wework',
    kicker: 'WeWork · 2019',
    title: 'The red flags were in the filing.',
    stats: [
      { value: '20×', label: 'votes per CEO share', tone: 'white' },
      { value: '$47bn → $15bn', label: 'valuation', tone: 'red' },
    ],
  },

  // ───────── PROBLEM · 1 min ─────────
  {
    section: 'problem',
    scene: 'problem',
    kicker: 'The problem',
    title: 'Only big funds can afford to read the filings.',
    stats: [
      { value: '48%', label: 'of asset managers have no stewardship staff', tone: 'red' },
      { value: '96 pages', label: 'in one Tesla proxy', tone: 'white' },
    ],
  },

  // ───────── DEMO & FEATURES · 2 min ─────────
  {
    section: 'demo',
    scene: 'lens',
    kicker: 'Meet ProxyLens',
    title: 'The governance analyst you can’t afford to hire.',
    chips: ['Tesla', 'Apple', 'MINISO', 'Gymshark'],
  },
  {
    section: 'demo',
    scene: 'steps',
    kicker: 'The report',
    title: 'A grade and a vote, in minutes.',
    steps: [
      { n: '01', title: 'Fetch' },
      { n: '02', title: 'Analyse' },
      { n: '03', title: 'Verify' },
      { n: '04', title: 'Grade' },
    ],
    stats: [
      { value: '157s', label: 'Tesla, graded', tone: 'blue' },
      { value: '18 / 18', label: 'quotes verified', tone: 'blue' },
    ],
  },
  {
    section: 'demo',
    scene: 'agent',
    kicker: 'Red flags',
    title: 'Read three lines, not 96 pages.',
    quote: {
      text: '$2bn invested in xAI, a company the CEO controls.',
      cite: 'High risk · p.76 · verified ✓',
    },
  },
  {
    section: 'demo',
    scene: 'network',
    kicker: 'The map',
    title: 'See the hidden connections.',
    stats: [
      { value: '843', label: 'board links', tone: 'blue' },
      { value: '9', label: 'conflicts', tone: 'red' },
    ],
  },
  {
    section: 'demo',
    scene: 'lenses',
    kicker: 'The lens',
    title: 'Every investor, their own view.',
    tiers: [
      { name: 'Balanced', price: 'C' },
      { name: 'Strict', price: 'D', highlight: true },
      { name: 'Your own', price: '?' },
    ],
  },

  // ───────── BUSINESS · 1 min ─────────
  {
    section: 'business',
    scene: 'market',
    kicker: 'Market',
    title: 'A $400m market, built for the few.',
    market: [
      { tag: 'TAM', value: '$400m' },
      { tag: 'SAM', value: '$187m' },
      { tag: 'SOM', value: '$3.7m' },
    ],
  },
  {
    section: 'business',
    scene: 'pricing',
    kicker: 'Business model',
    title: 'A fraction of one analyst.',
    stats: [
      { value: '$24k', label: 'a year for ProxyLens', tone: 'blue' },
      { value: '$120k+', label: 'a year for an analyst', tone: 'strike' },
    ],
    gtm: ['Small funds', 'Family offices', 'Voting platforms'],
  },
  {
    section: 'business',
    scene: 'team',
    kicker: 'The team',
    title: 'Three Oxford students.',
    team: [
      { name: 'Rayner', photo: 'team/rayner.jpg', body: 'Economics & Management' },
      { name: 'Jianguo', photo: 'team/jianguo.jpg', body: 'Chemistry' },
      { name: 'Benwei', photo: 'team/benwei.jpg', body: 'PPE' },
    ],
  },
  {
    section: 'business',
    scene: 'finale',
    layout: 'cover',
    title: 'See the risk before it costs you.',
    note: 'proxylens.lovable.app',
  },

  // ───────── BACKUP · for Q&A ─────────
  {
    section: 'backup',
    scene: 'moutai',
    kicker: 'Backup · Chinese filings',
    title: 'Moutai pays to use its own name.',
    stats: [
      { value: '1.5%', label: 'of sales to its parent', tone: 'red' },
      { value: '7 / 7', label: 'Chinese quotes verified', tone: 'blue' },
    ],
  },
  {
    section: 'backup',
    scene: 'grid',
    kicker: 'Backup · Competition',
    title: 'Built for small investors.',
    table: {
      cols: ['Verified quotes', 'Custom policy', 'Private cos', 'Affordable'],
      rows: [
        ['ISS', '—', '✓', '—', '—'],
        ['Glass Lewis', '—', '✓', '—', '—'],
        ['AI chatbots', '—', 'Partial', '—', '✓'],
        ['ProxyLens', '✓', '✓', '✓', '✓'],
      ],
    },
  },
]

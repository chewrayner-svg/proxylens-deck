// All slide copy lives here. Each slide pairs a text overlay with a 3D scene (see World.jsx).
// Every slide should make sense on its own: a headline that states the point,
// one line of context, and only the numbers that prove it.
// Story: SMCI's risks were connected and public → WeWork too → only big funds can read filings →
// ProxyLens for small asset managers → features → competition → what's next → business → team → ask.

import fidelity from './assets/logos/fidelity.png'
import jpmorgan from './assets/logos/jpmorgan.png'
import oaf from './assets/logos/oaf.png'
import gic from './assets/logos/gic.png'
import ubs from './assets/logos/ubs.png'

export const slides = [
  // ───────── HOOK ─────────
  {
    scene: 'cover',
    layout: 'cover',
    title: 'ProxyLens',
    lede: 'See the governance risks hidden in a company’s filings, before you invest or vote.',
  },
  {
    scene: 'smciMap',
    kicker: 'Super Micro Computer · the connections',
    title: 'Every risk at Super Micro was connected, and on the public record.',
    lede: 'The CEO’s family ran two of its biggest suppliers. A former CFO came back as a consultant without the auditor being told.',
    legend: [
      { tone: 'red', label: 'Related-party link' },
      { tone: 'amber', label: 'Auditor or regulator' },
    ],
    stats: [
      { value: '$650m', label: 'of FY2025 purchases from two family-run suppliers', tone: 'red' },
    ],
  },
  {
    scene: 'smciPath',
    kicker: 'Super Micro Computer · what happened next',
    title: 'The map was visible in 2023. The blow-up came in 2024.',
    timeline: [
      { when: 'Mar 2024', what: 'Shares peak, up 290% in three months' },
      { when: '27 Aug', what: 'Hindenburg short report', tone: 'red' },
      { when: '28 Aug', what: 'Annual report delayed, −25% in a day', tone: 'red' },
      { when: 'Oct', what: 'Auditor EY resigns', tone: 'red' },
      { when: 'Nov', what: 'Trough: −78% from the peak', tone: 'red' },
      { when: 'Feb 2025', what: 'Late filings made' },
    ],
    note: 'No new fraud has been proven. This was a collapse in governance and in trust in the auditor.',
  },
  {
    scene: 'wework',
    kicker: 'WeWork · 2019',
    title: 'WeWork’s red flags were all in its IPO filing.',
    lede: 'The investors who read it walked away.',
    cards: [
      { title: '20 votes per share', body: 'The CEO kept control of the company.' },
      { title: 'Deals with the CEO', body: 'It rented his buildings and lent him money.' },
      { title: '$5.9m for “We”', body: 'Paid to the CEO for the trademark.' },
    ],
    stats: [{ value: '$47bn → ~$15bn', label: 'valuation after investors read the filing. The IPO was pulled.', tone: 'red' }],
  },

  // ───────── PROBLEM ─────────
  {
    scene: 'problem',
    kicker: 'The problem',
    title: 'Only big funds can afford to read the filings properly.',
    split: [
      { heading: 'Big funds', tone: 'blue', items: ['In-house stewardship teams', 'Proxy advisers like ISS and Glass Lewis'] },
      { heading: 'Everyone else', tone: 'white', items: ['Proxy statements run 70 to 460 pages', 'No one to read them, so they vote blind'] },
    ],
    stats: [{ value: '48%', label: 'of asset managers have no one working on stewardship', tone: 'red' }],
  },

  // ───────── PRODUCT ─────────
  {
    scene: 'lens',
    kicker: 'Meet ProxyLens',
    title: 'The governance analyst small asset managers can’t afford to hire.',
    lede: 'Type a company. ProxyLens reads its filings, maps who is connected to whom and flags the risks. Every claim links to the quote it came from.',
    chips: ['Tesla', 'Apple', 'MINISO', 'Gymshark (private)'],
  },
  {
    scene: 'network',
    kicker: 'Feature 1 · The connection map',
    title: 'See the hidden connections between boards.',
    lede: 'Every director is a dot, linked to every board they sit on. When the same people sit on both sides of a deal, the link lights up red.',
    quote: {
      text: 'Tesla invested $2bn in xAI, another company led by its CEO, and booked ~$430m of sales to it.',
      cite: 'Flagged as a conflict · Tesla proxy, p.76 · quote verified ✓',
    },
    stats: [
      { value: '843', label: 'board links, each backed by a quote', tone: 'blue' },
      { value: '9', label: 'potential conflicts flagged', tone: 'red' },
    ],
  },
  {
    scene: 'steps',
    kicker: 'Feature 2 · The report',
    title: 'One page: the grade, the biggest risks and the evidence.',
    flow: [
      { n: '01', title: 'Fetch', body: 'The latest filing from SEC or Companies House' },
      { n: '02', title: 'Analyse', body: 'Against a published governance policy' },
      { n: '03', title: 'Verify', body: 'Every quote checked word for word' },
      { n: '04', title: 'Grade', body: 'A to E, a quote behind every finding' },
    ],
    stats: [
      { value: '157s', label: 'to grade Tesla’s 96-page proxy', tone: 'blue' },
      { value: '18 / 18', label: 'quotes verified', tone: 'blue' },
    ],
  },
  {
    scene: 'lenses',
    kicker: 'Feature 3 · The lens',
    title: 'Every investor sees through their own lens.',
    lede: 'We talked to investors. Each weighs founder control, pay and board independence differently, so the grade follows their rules.',
    tiers: [
      { name: 'Balanced', price: 'C', body: 'Mainstream best practice' },
      { name: 'Strict', price: 'D', body: 'Tougher on pay and independence', highlight: true },
      { name: 'Your own', price: '?', body: 'Switch any rule on or off' },
    ],
    pull: {
      text: '“All investors should be able to pick from a range of voting policies to reflect their preferences.”',
      cite: 'Larry Fink, Chairman and CEO of BlackRock, 2022',
    },
  },
  {
    scene: 'grid',
    kicker: 'Competition',
    title: 'The only option built for small investors.',
    table: {
      cols: ['Verified quotes', 'Custom policy', 'Private companies', 'Affordable'],
      rows: [
        ['ISS', '—', '✓', '—', '—'],
        ['Glass Lewis', '—', '✓', '—', '—'],
        ['AI chatbots', '—', 'Partial', '—', '✓'],
        ['ProxyLens', '✓', '✓', '✓', '✓'],
      ],
    },
  },
  {
    scene: 'agent',
    kicker: 'What Super Micro teaches us',
    title: 'Right about the risk. No signal on timing.',
    lede: 'Avoiding Super Micro in January 2024 meant missing a 4× rally. Use the grade to size positions, not to short.',
    cards: [
      { title: 'Auditor changes', body: 'Form 8-K, Item 4.01' },
      { title: 'Late filings', body: 'NT 10-K notices' },
      { title: 'Short reports', body: 'Published allegations' },
    ],
    cardsLabel: 'Next: alert when these hit a company that already grades badly',
    note: 'One worked example so far. A real backtest needs similar companies whose flags never blew up.',
  },

  // ───────── BUSINESS ─────────
  {
    scene: 'market',
    kicker: 'Market',
    title: 'A $400m market that only serves the biggest funds.',
    market: [
      { tag: 'TAM', value: '~$400m', body: 'Global spend on proxy advice' },
      { tag: 'SAM', value: '~$187m', body: '7,800 smaller managers and family offices that vote' },
      { tag: 'SOM', value: '~$3.7m', body: '2% of them by year three' },
    ],
  },
  {
    scene: 'pricing',
    kicker: 'Business model',
    title: 'A fraction of the cost of one analyst.',
    tiers: [
      { name: 'Free', price: '$0', body: '10 searches a month' },
      { name: 'Pro', price: '$2k / mo', body: 'Small funds and family offices', highlight: true },
      { name: 'Private', price: 'Custom', body: 'Angels and VCs' },
    ],
    stats: [
      { value: '$24k', label: 'a year for Pro', tone: 'blue' },
      { value: '$120k+', label: 'a year for one analyst', tone: 'strike' },
    ],
  },
  {
    scene: 'gtm',
    kicker: 'Go-to-market',
    title: 'Earn trust by publishing, then turn readers into customers.',
    flow: [
      { n: '01', title: 'Opinion pieces', body: 'Governance columns in the press and on LinkedIn' },
      { n: '02', title: 'Company reports', body: 'Free reports on companies in the news' },
      { n: '03', title: 'Free tier', body: 'Readers try it themselves' },
      { n: '04', title: 'Pro', body: 'Small funds subscribe' },
    ],
    gtm: ['Then: voting platforms that pass votes through to clients'],
  },
  {
    scene: 'team',
    layout: 'wide',
    kicker: 'The team',
    title: 'Built by three Oxford students',
    team: [
      { name: 'Rayner', photo: 'team/rayner.jpg', lines: ['3rd year Economics and Management', 'Hertford College, Oxford'], logos: [{ src: fidelity, alt: 'Fidelity Investments' }, { src: oaf, alt: 'Oxford Alpha Fund' }, { src: jpmorgan, alt: 'J.P. Morgan' }] },
      { name: 'Jianguo', photo: 'team/jianguo.jpg', lines: ['4th year MChem', 'Oriel College, Oxford'], logos: [{ src: gic, alt: 'GIC' }, { src: oaf, alt: 'Oxford Alpha Fund' }] },
      { name: 'Benwei', photo: 'team/benwei.jpg', lines: ['PPE', 'St Peter’s College, Oxford'], logos: [{ src: ubs, alt: 'UBS' }, { src: oaf, alt: 'Oxford Alpha Fund' }] },
    ],
  },
  {
    scene: 'finale',
    layout: 'cover',
    title: 'See the risk before it costs you.',
    lede: 'We’re looking for pilot users from small funds and family offices.',
    note: 'proxylens.lovable.app',
  },

  // ───────── BACKUP (Q&A) ─────────
  {
    scene: 'orbitBackup',
    kicker: 'Backup · Red flags',
    title: 'Read three lines, not 96 pages.',
    lede: 'Each risk is ranked high, medium or low, with the page and quote it came from. An agent then chases each flag through the company’s other filings.',
    stats: [
      { value: '23s', label: 'to research Tesla’s flags', tone: 'blue' },
      { value: '4', label: 'verified findings', tone: 'blue' },
    ],
  },
  {
    scene: 'moutai',
    kicker: 'Backup · Works on Chinese filings',
    title: 'Moutai pays its parent to use its own name.',
    lede: '1.5% of branded sales goes to the state-owned parent for 106 trademarks. The chairman sits on both sides.',
    stats: [{ value: '7 / 7', label: 'Chinese quotes verified, with translations', tone: 'blue' }],
  },
]

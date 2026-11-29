// All slide copy lives here. Each slide pairs a text overlay with a 3D scene (see World.jsx).
// Every slide should make sense on its own: a headline that states the point,
// one line of context, and only the numbers that prove it.
// Story: governance failures hide in filings → only big funds can read them →
// ProxyLens reads them for you, starting with the hidden connections → business → team → ask.

export const slides = [
  // ───────── HOOK ─────────
  {
    scene: 'cover',
    layout: 'cover',
    title: 'ProxyLens',
    lede: 'See the governance risks hidden in a company’s filings, before you invest or vote.',
  },
  {
    scene: 'svb',
    kicker: 'Silicon Valley Bank · 2023',
    title: 'A $209bn bank went eight months without a chief risk officer.',
    lede: 'Its risk chief left in April 2022 and wasn’t replaced until January 2023. Two months later, the bank failed.',
    stats: [
      { value: '8 months', label: 'with no chief risk officer', tone: 'red' },
      { value: '48 hours', label: 'from first warning to collapse', tone: 'red' },
    ],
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
    title: 'The governance analyst you can’t afford to hire.',
    lede: 'Type a company. ProxyLens reads its filings, maps who is connected to whom, flags the risks and tells you how to vote. Every claim links to the quote it came from.',
    chips: ['Tesla', 'Apple', 'MINISO', 'Gymshark (private)'],
  },
  {
    scene: 'network',
    kicker: 'Key feature · The connection map',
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
    scene: 'agent',
    kicker: 'Feature 2 · Red flags',
    title: 'Read three lines, not 96 pages.',
    lede: 'Each risk is ranked high, medium or low, with the page and quote it came from. An agent then chases each flag through the company’s other filings.',
    stats: [
      { value: '23s', label: 'to research Tesla’s flags', tone: 'blue' },
      { value: '4', label: 'verified findings', tone: 'blue' },
    ],
  },
  {
    scene: 'steps',
    kicker: 'Feature 3 · The report',
    title: 'One page: the grade, the biggest risk, and how to vote.',
    steps: [
      { n: '01', title: 'Fetch', body: 'The latest filing, from SEC or Companies House' },
      { n: '02', title: 'Analyse', body: 'Against a published voting policy' },
      { n: '03', title: 'Verify', body: 'Every quote checked word for word' },
      { n: '04', title: 'Grade', body: 'A to E, with For or Against on each vote' },
    ],
    stats: [
      { value: '157s', label: 'to grade Tesla’s 96-page proxy', tone: 'blue' },
      { value: '18 / 18', label: 'quotes verified', tone: 'blue' },
    ],
  },
  {
    scene: 'lenses',
    kicker: 'Feature 4 · The lens',
    title: 'Every investor sees through their own lens.',
    lede: 'We talked to investors. Each weighs founder control, pay and board independence differently, so the grade follows their rules.',
    tiers: [
      { name: 'Balanced', price: 'C', body: 'Mainstream best practice' },
      { name: 'Strict', price: 'D', body: 'Tougher on pay and independence', highlight: true },
      { name: 'Your own', price: '?', body: 'Switch any rule on or off' },
    ],
    stats: [{ value: '2 → 3', label: 'Tesla votes to oppose under the Strict lens', tone: 'red' }],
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
    gtm: ['Free for students and journalists', 'Small funds', 'Voting platforms'],
  },
  {
    scene: 'team',
    kicker: 'The team',
    title: 'Built by three Oxford students.',
    team: [
      { name: 'Rayner', photo: 'team/rayner.jpg', body: 'Economics & Management, Hertford' },
      { name: 'Jianguo', photo: 'team/jianguo.jpg', body: 'Chemistry, Oriel' },
      { name: 'Benwei', photo: 'team/benwei.jpg', body: 'PPE, St Peter’s' },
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
    scene: 'moutai',
    kicker: 'Backup · Works on Chinese filings',
    title: 'Moutai pays its parent to use its own name.',
    lede: '1.5% of branded sales goes to the state-owned parent for 106 trademarks. The chairman sits on both sides.',
    stats: [{ value: '7 / 7', label: 'Chinese quotes verified, with translations', tone: 'blue' }],
  },
  {
    scene: 'grid',
    kicker: 'Backup · Competition',
    title: 'The only option built for small investors.',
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

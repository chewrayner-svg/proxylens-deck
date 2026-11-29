// All slide copy lives here. Each slide pairs a text overlay with a 3D scene (see World.jsx).
// Figures are sourced on the slide; anything that is our own assumption says so.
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
    kicker: 'Code the Change · Oxford',
    title: 'ProxyLens',
    lede: 'Institutional-grade governance research for independent investors.',
    note: 'Press → or Space to begin · F for full screen · T for timer',
  },
  {
    section: 'hook',
    scene: 'svb',
    kicker: 'March 2023',
    title: 'A $209bn bank went eight months without a chief risk officer.',
    lede: 'Silicon Valley Bank’s risk chief left in April 2022. No replacement was named until January 2023. Two months later the bank failed.',
    stats: [
      { value: '8 months', label: 'with no chief risk officer', tone: 'red' },
      { value: '18', label: 'risk committee meetings in 2022, up from 7, disclosed in the proxy', tone: 'white' },
      { value: '48 hours', label: 'from the first warning to collapse', tone: 'red' },
    ],
    callout: 'The Fed blamed management’s basic risk mistakes and the board’s weak oversight. It was in the filings.',
    source: 'Sources: Fortune (10 Mar 2023); Internal Auditor (Jun 2023); Federal Reserve OIG report via Davis Polk (Oct 2023).',
  },
  {
    section: 'hook',
    scene: 'wework',
    kicker: 'September 2019',
    title: 'The investors who read WeWork’s filing walked away.',
    lede: 'Its IPO prospectus laid out the red flags in plain sight.',
    cards: [
      { title: '20 votes per share', body: 'Founder stock that gave the CEO majority control.' },
      { title: 'Rent and loans to the CEO', body: 'The company leased buildings he owned and lent him money.' },
      { title: '$5.9m for a trademark', body: 'Paid to the CEO for the “We” name, later handed back.' },
    ],
    stats: [
      { value: '$47bn → ~$15bn', label: 'private valuation, talked down by public investors', tone: 'red' },
      { value: 'IPO pulled', label: 'a week after the CEO stepped down', tone: 'white' },
    ],
    source: 'Sources: Fortune (15 Aug 2019); Bloomberg (13 Sep 2019); Fox Business (30 Sep 2019).',
  },

  // ───────── PROBLEM · 1 min ─────────
  {
    section: 'problem',
    scene: 'problem',
    kicker: 'The problem',
    title: 'Only big funds can afford to read the filings properly.',
    split: [
      {
        heading: 'A few big funds',
        tone: 'blue',
        items: ['Stewardship teams and proxy advisers', 'ISS and Glass Lewis hold an estimated 90–97% of the market', 'A governance analyst costs $90k–$170k base'],
      },
      {
        heading: 'Everyone else',
        tone: 'white',
        items: ['Small funds, family offices, angels, VCs and individual investors', 'Proxy statements run 70–460 pages', 'They vote blind, or not at all'],
      },
    ],
    stats: [{ value: '48%', label: 'of asset managers have no one working on stewardship or engagement at all', tone: 'red' }],
    source: 'Sources: Georgetown proxy adviser paper (2026); Northern Trust and Capital Group posted pay ranges; SEC EDGAR page counts; Redington Sustainable Investment Survey 2024.',
  },

  // ───────── DEMO & FEATURES · 2 min ─────────
  {
    section: 'demo',
    scene: 'lens',
    kicker: 'Meet ProxyLens',
    title: 'The governance analyst you can’t afford to hire.',
    lede: 'Type any ticker. ProxyLens reads the filing for you, and verifies the line behind every claim.',
    chips: ['Tesla', 'Apple', 'MINISO', 'Pershing Square', 'Gymshark (private)'],
    note: 'Live demo: proxylens.lovable.app',
  },
  {
    section: 'demo',
    scene: 'steps',
    kicker: 'Feature 1 · The report',
    title: 'One page: the grade, the biggest risk, and how to vote.',
    steps: [
      { n: '01', title: 'Fetch', body: 'The latest filing from SEC EDGAR or Companies House.' },
      { n: '02', title: 'Analyse', body: 'Against a published voting policy.' },
      { n: '03', title: 'Verify', body: 'Every quote checked word for word.' },
      { n: '04', title: 'Grade', body: 'A to E, with For or Against on each vote.' },
    ],
    stats: [
      { value: '157s', label: 'to grade Tesla’s 96-page proxy', tone: 'blue' },
      { value: '18 / 18', label: 'quotes verified against the filing', tone: 'blue' },
      { value: '2 of 3', label: 'resolutions: vote Against', tone: 'red' },
    ],
    source: 'Source: ProxyLens live report on Tesla’s DEF 14A (filed 19 Oct 2026), Balanced lens.',
  },
  {
    section: 'demo',
    scene: 'agent',
    kicker: 'Feature 2 · Red flags',
    title: 'Read three lines, not 96 pages.',
    lede: 'Every finding is ranked high, medium or low, with the quote and page it came from. Our agent then chases each flag through the company’s other filings.',
    quote: {
      text: 'A $2bn investment in xAI, and ~$430.1m of 2025 Megapack revenue from xAI, disclosed as a related-person transaction.',
      cite: 'High · Tesla DEF 14A · p.76 · quote verified ✓',
    },
    stats: [
      { value: '12', label: 'research calls', tone: 'blue' },
      { value: '23s', label: 'live agent run on Tesla', tone: 'blue' },
      { value: '4', label: 'verified findings', tone: 'blue' },
    ],
    source: 'Source: ProxyLens agent run on Tesla’s latest DEF 14A. The agent gathers; ProxyLens’s fixed rules still do the grading.',
  },
  {
    section: 'demo',
    scene: 'network',
    kicker: 'Feature 3 · The map',
    title: 'See the hidden connections between boards.',
    lede: 'Every director is a dot, linked to everyone they share a board with. Conflicts light up red, and every link is backed by a quote.',
    stats: [
      { value: '843', label: 'board relationships verified by quote', tone: 'blue' },
      { value: '9', label: 'potential conflicts flagged', tone: 'red' },
      { value: '15', label: 'companies mapped, from Apple to MINISO', tone: 'blue' },
    ],
    source: 'Source: proxylens.lovable.app relationship map (843 of 1,182 relationship quotes verified).',
  },
  {
    section: 'demo',
    scene: 'lenses',
    kicker: 'Feature 4 · The lens',
    title: 'Every investor sees through their own lens.',
    lede: 'We talked to investors. Every one of them weighs governance differently: founder control, pay, board independence.',
    tiers: [
      { name: 'Balanced', price: 'Tesla: C 73', body: 'Mainstream best practice.' },
      { name: 'Strict stewardship', price: 'Tesla: D 66', body: 'Independent chair, shorter tenure, tougher on pay.', highlight: true },
      { name: 'Your own', price: 'Any rule', body: 'Every rule has an on/off switch, so votes follow your priorities.' },
    ],
    stats: [{ value: '2 → 3 of 3', label: 'Tesla resolutions to vote Against once you switch to Strict', tone: 'red' }],
    source: 'Source: ProxyLens live reports on Tesla’s DEF 14A under the Balanced and Strict stewardship lenses.',
  },

  // ───────── BUSINESS · 1 min ─────────
  {
    section: 'business',
    scene: 'market',
    kicker: 'Market',
    title: 'A $400m market the incumbents ignore.',
    market: [
      { tag: 'TAM', value: '~$400m', body: 'Global proxy advisory spend. ISS (over $280m revenue) and Glass Lewis ($50–75m) hold over 90%.' },
      { tag: 'SAM', value: '~$187m', body: 'About 7,800 small and mid-sized managers and family offices that vote proxies, at $24k a year.' },
      { tag: 'SOM', value: '~$3.7m', body: '2% of SAM by year 3: about 156 customers.' },
    ],
    source: 'Sources: Deutsche Börse (ISS, 2021); Similarweb (Glass Lewis, modelled); Georgetown (2026); SEC Form N-PX rule (8,147 13F filers); IAA 2026; FINTRX Q2 2026. Assumptions: 50% of family offices vote, 2% penetration, $24k price.',
  },
  {
    section: 'business',
    scene: 'pricing',
    kicker: 'Business model & go-to-market',
    title: 'A fraction of one analyst’s salary.',
    tiers: [
      { name: 'Free', price: '$0', body: 'Individual investors: 10 free searches a month' },
      { name: 'Pro', price: '~$2,000 / month', body: 'Small funds, wealth managers, family offices', highlight: true },
      { name: 'Private add-on', price: 'Custom', body: 'Angels and small VC / PE funds' },
    ],
    stats: [
      { value: '~$24k', label: 'a year for ProxyLens Pro', tone: 'blue' },
      { value: '$120k+', label: 'a year for one governance analyst', tone: 'strike' },
    ],
    gtm: ['Free for students and journalists', 'Small funds and family offices', 'Pass-through voting platforms'],
    source: 'Prices are our proposal; we’ll test them with the first pilot users.',
  },
  {
    section: 'business',
    scene: 'team',
    kicker: 'The team',
    title: 'Built by three Oxford students.',
    team: [
      { name: 'Rayner', body: '3rd year Economics and Management, Hertford College' },
      { name: 'Benwei', body: 'PPE, St Peter’s College' },
      { name: 'Jianguo', body: '4th year MChem, Oriel College' },
    ],
  },
  {
    section: 'business',
    scene: 'finale',
    layout: 'cover',
    kicker: 'The ask',
    title: 'See the risk before it costs you.',
    lede: 'Pilot users from small funds and family offices, and introductions to pass-through voting platforms.',
    note: 'proxylens.lovable.app',
  },

  // ───────── BACKUP · for Q&A ─────────
  {
    section: 'backup',
    scene: 'moutai',
    kicker: 'Backup · Works on Chinese filings too',
    title: 'Moutai doesn’t own the name “Moutai”.',
    lede: '1.5% of branded sales goes to its state-owned parent to license 106 trademarks (2027–29). The AGM pack gives no basis for the price.',
    cards: [
      { title: 'Same person on both sides', body: 'Chairman Chen Hua is also the parent’s legal representative.' },
      { title: 'Related shareholders abstained', body: 'To be fair to Moutai, they sat out the vote.' },
      { title: '3 of 7 directors independent', body: '43%, below ProxyLens’s two-thirds rule.' },
    ],
    stats: [{ value: '7 / 7', label: 'Chinese quotes verified word for word, with English translations', tone: 'blue' }],
    source: 'Source: Kweichow Moutai 2025 AGM pack (meeting 11 Jun 2026), analysed at proxylens.lovable.app.',
  },
  {
    section: 'backup',
    scene: 'grid',
    kicker: 'Backup · Competition',
    title: 'The only option built for small investors.',
    table: {
      cols: ['Verified citations', 'Open scoring', 'Custom policy', 'Private companies', 'Small-investor pricing', 'Chinese filings'],
      rows: [
        ['ISS', '—', 'Partial', '✓', '—', '—', '—'],
        ['Glass Lewis', '—', 'Partial', '✓', '—', '—', '—'],
        ['ESG ratings', '—', '—', '—', '—', '—', '—'],
        ['Retail voting apps', '—', '—', 'Partial', '—', '✓', '—'],
        ['General AI chatbots', '—', '—', 'Partial', '—', '✓', '—'],
        ['ProxyLens', '✓', '✓', '✓', '✓', '✓', '✓'],
      ],
    },
    source: 'Partial = limited (e.g. voting guidelines published, scoring undisclosed). Sources: Georgetown proxy adviser paper (2026); company websites.',
  },
]

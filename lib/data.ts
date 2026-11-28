// Sample dataset. Figures marked "call" were stated on the discovery call; the rest are illustrative.

export const BENCH = 0.135; // Amazon customer-initiated return rate, midpoint of 13-14% (call)
export const MATCH = 0.41; // share of orders matched to a creative (call: ~40% have a proper source)

export const REASONS = [
  'Smaller than expected',
  'Laptop doesn’t fit',
  'Colour differs from photos',
  'Ordered two, keeping one',
  'Changed mind',
  'Damaged or wrong item',
  'Unclear',
] as const;
export const GAP_REASONS = [0, 1, 2]; // indices that count as "expectation gap"

export type ColourKey = 'All' | 'Black' | 'Sage Green' | 'Dusty Rose';
export const COLOUR_KEYS: ColourKey[] = ['All', 'Black', 'Sage Green', 'Dusty Rose'];
export const COLOURS: Record<Exclude<ColourKey, 'All'>, { orders: number; rate: number; mix: number[] }> = {
  Black: { orders: 2900, rate: 0.19, mix: [29, 24, 3, 10, 10, 5, 19] },
  'Sage Green': { orders: 1150, rate: 0.33, mix: [24, 15, 30, 14, 8, 4, 5] },
  'Dusty Rose': { orders: 900, rate: 0.36, mix: [22, 12, 38, 12, 8, 4, 4] },
};

export type Leak = { name: string; ch: string; orders: number; rate: number; driver: string; to: 'returns' | 'actions'; colour?: ColourKey };
export const LEAKS: Leak[] = [
  { name: 'Commuter 28L · Sage Green', ch: 'Website', orders: 1150, rate: 0.33, driver: 'Colour, size', to: 'returns', colour: 'Sage Green' },
  { name: 'Commuter 28L · Dusty Rose', ch: 'Website', orders: 900, rate: 0.36, driver: 'Filtered reel', to: 'returns', colour: 'Dusty Rose' },
  { name: 'Commuter 28L', ch: 'Myntra', orders: 980, rate: 0.33, driver: 'Stale listing', to: 'actions' },
  { name: 'Commuter 28L · Black', ch: 'Website', orders: 2900, rate: 0.19, driver: 'Laptop-fit claim', to: 'returns', colour: 'Black' },
  { name: 'Voyager 40L', ch: 'Website', orders: 620, rate: 0.26, driver: 'No spec card', to: 'actions' },
];

export type Claim = { c: string; f: string; s: 'conflict' | 'review' | 'pass' | 'nospec' };
export type Creative = {
  id: string; name: string; fmt: string; prod: string;
  spend: number; roas: number; aov: number; r: number; // spend in lakh
  reasons: [string, number][]; claims: Claim[]; fix: string; key: string | null;
  visual?: 'laptop' | 'colour' | 'scale';
};
export const CREATIVES: Creative[] = [
  { id: 'A', name: 'Riya · What’s in my bag', fmt: 'UGC video', prod: 'Commuter 28L', spend: 4.2, roas: 5.0, aov: 1950, r: 0.33, visual: 'scale',
    reasons: [['Smaller than expected', 31], ['Laptop doesn’t fit', 18], ['Ordered two, keeping one', 12]],
    claims: [
      { c: 'Laptop, lunch box, bottle and jacket fit', f: 'Laptop in shot unconfirmed, likely 13″', s: 'review' },
      { c: 'Wide shot, petite creator', f: 'No size reference in frame', s: 'review' },
    ],
    fix: 'Caption the creator’s height and laptop size.', key: 're-riya' },
  { id: 'B', name: 'Carousel · Fits 16-inch laptops', fmt: 'Carousel', prod: 'Commuter 28L', spend: 3.1, roas: 4.5, aov: 1950, r: 0.38, visual: 'laptop',
    reasons: [['Laptop doesn’t fit', 41], ['Smaller than expected', 22], ['Ordered two, keeping one', 9]],
    claims: [
      { c: '“Fits up to 16-inch laptops”', f: 'Spec is 15.6″. A 16″ fits tightly.', s: 'conflict' },
      { c: 'MacBook shown going in', f: 'Model not stated', s: 'review' },
    ],
    fix: 'Change the overlay to “Fits laptops up to 15.6″”.', key: 'fix-16' },
  { id: 'C', name: 'Ananya · Dusty Rose, Goa sunset', fmt: 'Influencer reel', prod: 'Commuter 28L Dusty Rose', spend: 1.8, roas: 4.1, aov: 1950, r: 0.41, visual: 'colour',
    reasons: [['Colour differs from photos', 52], ['Smaller than expected', 14], ['Ordered two, keeping one', 12]],
    claims: [
      { c: 'Golden-hour light, filtered', f: 'Customers say it looks browner in person', s: 'conflict' },
      { c: 'Organic reel promoted as an ad', f: 'Never checked against the spec', s: 'review' },
    ],
    fix: 'Swap for a daylight cut, or label the lighting.', key: 're-ananya' },
  { id: 'D', name: 'Studio static · Commuter Black', fmt: 'Static', prod: 'Commuter 28L Black', spend: 2.6, roas: 3.4, aov: 1950, r: 0.17,
    reasons: [['Changed mind', 25], ['Ordered two, keeping one', 20], ['Smaller than expected', 16]],
    claims: [{ c: 'Studio shot, true colour', f: 'Matches website photography', s: 'pass' }], fix: 'No change needed.', key: null },
  { id: 'E', name: 'Studio video · v2 features', fmt: 'Video', prod: 'Commuter 28L', spend: 1.5, roas: 3.4, aov: 1950, r: 0.14,
    reasons: [['Changed mind', 27], ['Ordered two, keeping one', 22], ['Laptop doesn’t fit', 14]],
    claims: [{ c: 'Padded compartment, slimmer design', f: 'Matches the v2 spec', s: 'pass' }], fix: 'No change needed. Lower ROAS, but customers get what they saw.', key: null },
  { id: 'F', name: 'Lifestyle video · Voyager 40L', fmt: 'Video', prod: 'Voyager 40L', spend: 2.0, roas: 3.3, aov: 2600, r: 0.24,
    reasons: [['Smaller than expected', 28], ['Unclear', 24], ['Changed mind', 16]],
    claims: [{ c: 'Capacity and cabin-size claims', f: 'No spec card to check against', s: 'nospec' }], fix: 'Write the Voyager 40L spec card.', key: 'spec-voy' },
  { id: 'G', name: 'Parents · school bags', fmt: 'Retargeting', prod: 'School bags', spend: 1.1, roas: 3.6, aov: 1400, r: 0.06,
    reasons: [['Changed mind', 38], ['Damaged or wrong item', 20], ['Unclear', 18]],
    claims: [{ c: 'School bag claims', f: 'No conflicts. Mostly repeat buyers.', s: 'pass' }], fix: 'No change needed.', key: null },
];

export type ActionItem = { key: string; t: string; why: string; owner: string; metric: string; due: string; s: 'suggested' | 'assigned' | 'done' };
export const ACTIONS_SEED: ActionItem[] = [
  { key: 'fix-16', t: 'Correct the 16-inch overlay', why: 'Spec says 15.6″. Added in March, a month before returns rose.', owner: 'Sneha Kulkarni', metric: 'Laptop-fit returns', due: 'This week', s: 'suggested' },
  { key: 're-riya', t: 'Add size context to the Riya video', why: 'Best ROAS in the account. Tickets say “mine doesn’t fit like that”.', owner: 'Sneha Kulkarni', metric: 'Return rate, this ad', due: 'Next cycle', s: 'suggested' },
  { key: 're-ananya', t: 'Replace the Dusty Rose sunset reel', why: 'Colour mismatch is the top return reason after this ad.', owner: 'Sneha Kulkarni', metric: 'Colour returns', due: 'This week', s: 'suggested' },
  { key: 'myntra', t: 'Update the Myntra listing', why: 'Old sleeve photos and a 30 L title. Myntra returns 31%.', owner: 'Pooja Iyer', metric: 'Myntra return rate', due: 'Today', s: 'suggested' },
  { key: 'pdp', t: 'Add a size comparison to the product page', why: 'Amazon has one and returns 13–14%.', owner: 'Pooja Iyer', metric: 'Size-related returns', due: '2 weeks', s: 'suggested' },
  { key: 'utm', t: 'Tag every ad with its ID', why: 'Only ~40% of orders have a trusted source today.', owner: 'Sneha Kulkarni', metric: 'Orders matched to an ad', due: 'This week', s: 'suggested' },
  { key: 'reason', t: 'Replace the return dropdown', why: 'Over half of returns say “Didn’t like the product”.', owner: 'Pooja Iyer', metric: 'Returns with a real reason', due: '2 weeks', s: 'suggested' },
  { key: 'restock', t: 'Fast-track grade A restock', why: '300 units sat in reverse transit during a stock-out.', owner: 'Farhan Qureshi', metric: 'Days to sellable', due: '2 weeks', s: 'suggested' },
  { key: 'gate', t: 'Run the spec check in ad approval', why: 'Copy is approved on WhatsApp. Product never sees it.', owner: 'Sneha Kulkarni', metric: 'Ads checked pre-launch', due: '30 days', s: 'suggested' },
  { key: 'spec-voy', t: 'Write the Voyager 40L spec card', why: 'Nothing to check its ads against.', owner: 'Farhan Qureshi', metric: 'Voyager return rate', due: '2 weeks', s: 'suggested' },
  { key: 'policy', t: 'Test free exchange over free refund', why: 'Buy two, return one. Free returns began at Diwali, unmeasured.', owner: 'Aditya Menon', metric: 'Return rate vs conversion', due: 'Next sale', s: 'suggested' },
];

export const QUOTES: { t: string; tags: string[] }[] = [
  { t: 'It’s smaller than I expected', tags: ['size'] },
  { t: 'It looked bigger in the video', tags: ['size'] },
  { t: 'I saw the girl put her laptop and lunch box in. Mine doesn’t fit like that.', tags: ['size', 'laptop'] },
  { t: 'My laptop doesn’t fit properly', tags: ['laptop'] },
  { t: 'Sage Green is more grey than green', tags: ['Sage Green'] },
  { t: 'Dusty Rose looks more brown in person', tags: ['Dusty Rose'] },
];

export const CASES: { id: string; colour: ColourKey; ad: string; steps: [string, string][] }[] = [
  { id: 'BZ-48213', colour: 'Sage Green', ad: 'Riya video', steps: [
    ['Ad click', 'Meta · Riya, What’s in my bag'],
    ['Order', 'Shopify · Sage Green · prepaid · RIYA15'],
    ['Delivered', 'Shiprocket · 4 days'],
    ['Return raised', 'Dropdown: “Didn’t like the product”'],
    ['Ticket', 'Freshdesk: “Mine doesn’t fit like that”'],
    ['QC', 'Grade A · unused'],
    ['Tag', 'Expectation gap · size and scale'],
  ] },
  { id: 'BZ-47790', colour: 'Dusty Rose', ad: 'Ananya reel', steps: [
    ['Ad click', 'Meta · Ananya, Goa sunset'],
    ['Order', 'Shopify · Dusty Rose · COD · ANANYA15'],
    ['Delivered', 'Shiprocket · 5 days'],
    ['Return raised', 'Dropdown: “Other”'],
    ['Ticket', 'WhatsApp note: “Looks brown, not like the reel”'],
    ['QC', 'Grade A'],
    ['Tag', 'Expectation gap · colour'],
  ] },
  { id: 'BZ-47455', colour: 'Black', ad: 'Carousel', steps: [
    ['Ad click', 'Meta · Carousel, Fits 16-inch'],
    ['Order', 'Shopify · Black · prepaid'],
    ['Delivered', 'Shiprocket · 3 days'],
    ['Return raised', 'Dropdown: “Size issue”'],
    ['Ticket', 'Freshdesk: “My MacBook strains the zip”'],
    ['QC', 'Grade A'],
    ['Tag', 'Expectation gap · laptop fit'],
  ] },
];

export type Verdict = 'Likely' | 'Open' | 'Unlikely' | 'Partly' | 'Doubtful';
export const HYP: { h: string; v: Verdict; ev: string }[] = [
  { h: 'Ads and listings over-promise', v: 'Likely', ev: '75–80% grade A. Tickets cite size and colour. Amazon, with richer content, returns 13–14%.' },
  { h: 'Free returns invite bracketing', v: 'Open', ev: 'Same bag ordered in two colours in sales. Never split out after Diwali.' },
  { h: 'New vendor lowered quality', v: 'Unlikely', ev: 'Damage 4–5%. Stricter QC changed nothing.' },
  { h: 'COD customers drive returns', v: 'Partly', ev: 'RTO is about 6% of website orders. Returns are a separate 21–22%.' },
  { h: 'Myntra is simply high', v: 'Doubtful', ev: 'Listing still shows the old model.' },
];
export const TIMELINE = [
  { d: 'Last Diwali', t: 'Returns made free' },
  { d: 'Early year', t: 'Ludhiana vendor added' },
  { d: 'Feb', t: 'Commuter v2 launches', hot: true },
  { d: 'Mar', t: '“Fits 16-inch” copy', hot: true },
  { d: 'Apr', t: 'Returns up, ads scaled', hot: true },
];

export type Cell = ['ok' | 'bad' | 'na', string];
export const LISTING: { k: string; web: Cell; amz: Cell; myn: Cell }[] = [
  { k: 'Version and photos', web: ['ok', 'v2 studio'], amz: ['ok', 'Updated'], myn: ['bad', 'Old model'] },
  { k: 'Capacity in title', web: ['na', ''], amz: ['ok', '28 L'], myn: ['bad', '“30 litres”'] },
  { k: 'Laptop size claim', web: ['ok', '15.6″'], amz: ['na', ''], myn: ['na', ''] },
  { k: 'Size comparison image', web: ['bad', 'Missing'], amz: ['ok', 'Present'], myn: ['na', ''] },
  { k: 'Reviews and photos', web: ['na', ''], amz: ['ok', '2,400 reviews'], myn: ['na', ''] },
  { k: 'Size guide', web: ['bad', 'PDF'], amz: ['ok', 'In listing'], myn: ['na', ''] },
];
export const SPEC: [string, string][] = [
  ['Version', 'v2 · February'],
  ['Capacity', '28 L'],
  ['Laptop', 'Up to 15.6″'],
  ['Compartment', 'Padded, built in'],
  ['Colours', 'Black · Sage Green · Dusty Rose'],
  ['Approved claim', '“Fits laptops up to 15.6″”'],
];

export const PLAN_CATALOG = [
  {
    id: 'b1', kind: 'sprout', name: 'Sprout', level: 1, tier: 'Starter',
    tagline: 'The curious starter',
    blurb: 'Steady and curious. Learns the market a little every day.',
    color_a: '#2DF5B0', color_b: '#14B8E6', days: 200, total_pct: 5000, min_amount: 300, max_amount: 500000, sort: 1,
  },
  {
    id: 'b2', kind: 'radar', name: 'Radar', level: 2, tier: 'Advanced',
    tagline: 'The signal catcher',
    blurb: 'Sweeps the market for early signals before the crowd.',
    color_a: '#3B8CFF', color_b: '#19D9FF', days: 200, total_pct: 5400, min_amount: 800, max_amount: 500000, sort: 2,
  },
  {
    id: 'b3', kind: 'zippy', name: 'Zippy', level: 3, tier: 'Advanced',
    tagline: 'The quick courier',
    blurb: 'Light and fast. Delivers small wins, again and again.',
    color_a: '#FFCC26', color_b: '#FF8C26', days: 200, total_pct: 5800, min_amount: 1500, max_amount: 500000, sort: 3,
  },
  {
    id: 'b4', kind: 'forge', name: 'Forge', level: 4, tier: 'Advanced',
    tagline: 'The builder',
    blurb: 'Hard hat on. Builds your balance one solid layer at a time.',
    color_a: '#FF5A4D', color_b: '#FF9933', days: 200, total_pct: 6200, min_amount: 3000, max_amount: 500000, sort: 4,
  },
  {
    id: 'b5', kind: 'volt', name: 'Volt', level: 5, tier: 'Advanced',
    tagline: 'The fast thinker',
    blurb: 'Quick reflexes. Jumps on fast-moving e-commerce trends.',
    color_a: '#B58CFF', color_b: '#FF5CC8', days: 200, total_pct: 6600, min_amount: 5000, max_amount: 500000, sort: 5,
  },
  {
    id: 'b6', kind: 'nova', name: 'Nova', level: 6, tier: 'Premium',
    tagline: 'The navigator',
    blurb: 'Charts the long route and flies it with a cape on.',
    color_a: '#19BFC7', color_b: '#4073FF', days: 200, total_pct: 7000, min_amount: 8000, max_amount: 500000, sort: 6,
  },
  {
    id: 'b7', kind: 'titan', name: 'Titan', level: 7, tier: 'Premium',
    tagline: 'The heavy lifter',
    blurb: 'Slow, strong and patient. Built for the biggest payouts.',
    color_a: '#FFC445', color_b: '#FF7A3D', days: 200, total_pct: 7400, min_amount: 12000, max_amount: 500000, sort: 7,
  },
  {
    id: 'b8', kind: 'admiral', name: 'Admiral', level: 8, tier: 'Premium',
    tagline: 'The commander',
    blurb: 'Runs the whole fleet. The top of the robot ladder.',
    color_a: '#FF73B3', color_b: '#FFC74D', days: 200, total_pct: 8000, min_amount: 20000, max_amount: 500000, sort: 8,
  },
];

export const KINDS = PLAN_CATALOG.map((p) => p.kind);

export const ROBOT_META = {
  sprout: { name: 'Sprout', level: 1, tier: 'Starter', glow: '#7CFFE3', a: '#2DF5B0', b: '#14B8E6' },
  radar: { name: 'Radar', level: 2, tier: 'Advanced', glow: '#6CF3FF', a: '#3B8CFF', b: '#19D9FF' },
  zippy: { name: 'Zippy', level: 3, tier: 'Advanced', glow: '#FFD86B', a: '#FFCC26', b: '#FF8C26' },
  forge: { name: 'Forge', level: 4, tier: 'Advanced', glow: '#FFC56B', a: '#FF5A4D', b: '#FF9933' },
  volt: { name: 'Volt', level: 5, tier: 'Advanced', glow: '#8DF6FF', a: '#B58CFF', b: '#FF5CC8' },
  nova: { name: 'Nova', level: 6, tier: 'Premium', glow: '#9AFBFF', a: '#19BFC7', b: '#4073FF' },
  titan: { name: 'Titan', level: 7, tier: 'Premium', glow: '#FFD27A', a: '#FFC445', b: '#FF7A3D' },
  admiral: { name: 'Admiral', level: 8, tier: 'Premium', glow: '#FFB5D3', a: '#FF73B3', b: '#FFC74D' },
};

export const DEFAULT_SETTINGS = {
  min_deposit: 100,
  max_deposit: 50000,
  min_withdraw: 100,
  max_withdraw: 50000,
  withdraw_fee_pct: 0,
  withdraw_fee_flat: 0,
  referral_pct_l1: 8,
  referral_pct_l2: 3,
  referral_pct_l3: 1,
  welcome_bonus: 50,
  payout_maintenance: false,
  withdraw_locked_all: false,
  auto_approve_limit: 0,
  support_auto: true,
  checkin_rewards: [1, 2, 3, 5, 8, 12, 20],
  capsule_prizes: [
    { label: '₱1', amount: 1, weight: 26 },
    { label: '₱2', amount: 2, weight: 22 },
    { label: '₱5', amount: 5, weight: 20 },
    { label: '₱10', amount: 10, weight: 14 },
    { label: '₱20', amount: 20, weight: 9 },
    { label: '₱50', amount: 50, weight: 5 },
    { label: '₱100', amount: 100, weight: 3 },
    { label: '₱500', amount: 500, weight: 1 },
  ],
  referral_bonus_pct: 0,
  announcement: { enabled: true, text: 'Welcome to EmotradeX! Hire a robot and watch your fleet work every day.' },
  team_goals: {
    enabled: true,
    tiers: [
      { tier: 1, target: 5000, reward: 100 },
      { tier: 2, target: 20000, reward: 500 },
      { tier: 3, target: 50000, reward: 1500 },
      { tier: 4, target: 100000, reward: 4000 },
    ],
  },
};

export const PH_BANKS = [
  'BPI', 'BDO', 'MariBank', 'UnionBank', 'Metrobank', 'LANDBANK', 'Security Bank', 'RCBC',
  'China Bank', 'PNB', 'Tonik', 'CIMB', 'Maybank', 'EastWest', 'Citibank', 'HSBC',
  'Standard Chartered', 'Sterling Bank', 'Philippine Trust Company (Philtrust)', 'Asia United Bank (AUB)',
  'Rizal Commercial Banking Corporation', 'Development Bank of the Philippines (DBP)', 'Land Bank of the Philippines',
  'Bank of the Philippine Islands', 'Banco de Oro', 'Robinsons Bank', 'First Consolidated Bank', 'Bancolombia',
  'GoTyme Bank', 'Netbank', 'Overseas Filipino Bank', 'Al-Amanah Islamic Investment Bank', 'Bangko Kabayan',
  'Bataan Savings and Loan Bank', 'Cebuana Lhuillier Bank', 'Dumaguete Rural Bank', 'Enterprise Bank',
  'Equicom Savings Bank', 'Gateway Rural Bank', 'Guagua Rural Bank', 'KaRobert Bank', 'Laguna Prestige Banking',
  'Legazpi Savings Bank', 'Luzon Development Bank', 'Malasiqui Rural Bank', 'Mambulao Savings Bank',
  'Manila Teachers Savings and Loan Bank', 'Marcelino Rural Bank', 'Market Bank', 'Mindanao Bank',
  'Mount Pinatubo Bank', 'Nueva Ega Rural Bank', 'One Network Bank', 'Partner Rural Bank', 'Pampanga Rural Bank',
  'Pangasinan Bank', 'Producers Savings Bank', 'Quezon Capital Rural Bank', 'Queen City Development Bank',
  'Rural Bank of Angeles', 'Rural Bank of Bacolod', 'Rural Bank of Baguio', 'Rural Bank of Cebu', 'Rural Bank of Davao',
  'Sampaguita Savings Bank', 'San Pablo Development Bank', 'Sarangani Rural Bank', 'SBA Bank', 'Sun Savings Bank',
  'Tarlac Bank', 'UCPB Savings Bank', 'Valiant Bank', 'Vigan Savings Bank', 'Wealth Bank', 'World Partners Bank',
];

export function dailyPayout(principal, totalPct, days) {
  return Math.round((Number(principal) * Number(totalPct) / (Number(days) * 100)) * 100) / 100;
}

export function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

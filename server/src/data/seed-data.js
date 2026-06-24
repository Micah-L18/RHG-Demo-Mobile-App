// Canonical Whiskey Row demo data, lifted from the design prototype.
// Everything except the user and global perks is keyed by location.

export const LOCATIONS = [
  {
    id: 'scottsdale',
    city: 'Scottsdale',
    state: 'AZ',
    short: 'Old Town nightlife',
    tagline: 'Desert heat meets nightlife elite in the heart of Old Town.',
    has_dining: 1,
    // happy hour window (24h local), applied daily
    hh_start: '15:00',
    hh_end: '18:00',
  },
  {
    id: 'gilbert',
    city: 'Gilbert',
    state: 'AZ',
    short: 'Line dancing & weekends',
    tagline: 'Your hometown hangout for laid-back charm, line dancing & weekend fun.',
    has_dining: 1,
    hh_start: '16:00',
    hh_end: '19:00',
  },
  {
    id: 'nashville',
    city: 'Nashville',
    state: 'TN',
    short: 'Rooftop · VIP only',
    tagline: 'Country soul, rooftop views, and handcrafted cocktails.',
    has_dining: 0, // Nashville is VIP table service + private events only
    hh_start: '17:00',
    hh_end: '20:00',
  },
  {
    id: 'denver',
    city: 'Denver',
    state: 'CO',
    short: 'Mile-High country',
    tagline: 'Mountains by day and live country music by night.',
    has_dining: 1,
    hh_start: '15:00',
    hh_end: '18:00',
  },
];

// Base menu, seeded for every location. `hh` is the happy-hour price (null = not discounted).
export const MENU = {
  cocktails: [
    { id: 'oldfash', name: 'Old Fashioned', emoji: '🥃', desc: 'Bourbon, demerara, aromatic bitters, orange', price: 14, hh: 10 },
    { id: 'mule', name: 'Whiskey Row Mule', emoji: '🍺', desc: 'Bourbon, ginger beer, fresh lime', price: 13, hh: 9 },
    { id: 'peach', name: 'Peach Smash', emoji: '🍑', desc: 'Bourbon, muddled peach, mint', price: 12, hh: 8 },
    { id: 'tea', name: 'Spiked Sweet Tea', emoji: '🍹', desc: 'Sweet-tea vodka, lemon, mint', price: 11, hh: 7 },
    { id: 'paloma', name: 'Paloma del Rio', emoji: '🍸', desc: 'Blanco tequila, grapefruit, lime, salt', price: 12, hh: null },
  ],
  food: [
    { id: 'hotchk', name: 'Nashville Hot Chicken', emoji: '🍗', desc: 'Cayenne-fried thigh, pickles, white bread', price: 17, hh: null },
    { id: 'brisket', name: 'Brisket Sliders', emoji: '🥪', desc: 'Smoked brisket, slaw, bourbon BBQ · 3ct', price: 15, hh: null },
    { id: 'tots', name: 'Loaded Tots', emoji: '🥔', desc: 'Cheddar, bacon, scallion, ranch', price: 12, hh: null },
    { id: 'pimento', name: 'Pimento Cheese Dip', emoji: '🧀', desc: 'House pimento, grilled bread · veg', price: 10, hh: null },
  ],
  brunch: [
    { id: 'cw', name: 'Chicken & Waffles', emoji: '🧇', desc: 'Buttermilk waffle, hot honey, fried chicken', price: 16, hh: null },
    { id: 'tacos', name: 'Breakfast Tacos', emoji: '🌮', desc: 'Egg, chorizo, cotija, salsa roja · 3ct', price: 13, hh: null },
    { id: 'mimosa', name: 'Bottomless Mimosas', emoji: '🥂', desc: '90 minutes · brunch only', price: 20, hh: null },
  ],
};

export const EVENTS = [
  { id: 'e1', title: 'Live: The Dusty Boots Band', day: 'FRI JUN 26', time: '9:00 PM', desc: 'High-energy country covers & originals on the main stage. No cover before 8.', free: 0 },
  { id: 'e2', title: 'Line Dance Lessons', day: 'WED JUN 24', time: '7:00 PM', desc: "Beginner-friendly boot-scootin' lessons with the house instructors.", free: 1 },
  { id: 'e3', title: 'Boots & Bubbles Brunch', day: 'SUN JUN 28', time: '11:00 AM', desc: 'Bottomless mimosas, live acoustic sets, and Southern brunch.', free: 0 },
  { id: 'e4', title: 'Industry Night', day: 'MON JUN 29', time: '10:00 PM', desc: 'Service-industry love: discounted wells and late-night eats.', free: 1 },
];

// Riot Rewards (RHG eClub) — offers, invites, comms. No points system.
export const OFFERS = [
  { id: 'o1', name: 'Free Birthday Shot', icon: '🎂', detail: 'Your gift this month · valid through Mar 31' },
  { id: 'o2', name: '$5 Off Your Next Round', icon: '🥃', detail: 'Members-only · expires Jun 30' },
  { id: 'o3', name: '2-for-1 Happy Hour Cocktails', icon: '🍹', detail: 'Every Monday · show at the bar' },
  { id: 'o4', name: 'Skip-the-Line Friday', icon: '🎟️', detail: 'Front-of-line entry before 11 PM' },
];

export const INVITES = [
  { id: 'i1', name: 'Members Listening Party', icon: '🎸', when: 'Thu Jul 3 · 8 PM', detail: 'Hear the new record first — an intimate members-only set at Scottsdale.' },
  { id: 'i2', name: 'Summer Bottle Preview', icon: '🥂', when: 'Sat Jul 12 · 9 PM', detail: 'First look at the new VIP bottle menu with tastings on the house.' },
];

export const VIP_PACKAGES = [
  { id: 'v1', name: 'The Wrangler', minimum: 500, capacity: 6, perks: ['Reserved table for the night', '1 premium bottle of choice', 'Mixers & garnish service'] },
  { id: 'v2', name: 'Bentley Booth', minimum: 1200, capacity: 10, perks: ['Prime booth near the stage', '2 bottles + premium mixers', 'Dedicated VIP host & skip-line entry'] },
  { id: 'v3', name: 'The Headliner', minimum: 3000, capacity: 15, perks: ['Stage-side reserved section', '4 bottles + champagne toast', 'Private server & bottle parade'] },
];

// Seeded demo guest (matches the design's profile screen).
export const DEMO_USER = {
  name: 'Cody Reyes',
  email: 'cody.reyes@email.com',
  phone: '(480) 555-0117',
  birthday: '03-14',
  age_verified: 1,
  home_location: 'scottsdale',
  member_since: '2024',
  email_opt: 1,
  sms_opt: 1,
};

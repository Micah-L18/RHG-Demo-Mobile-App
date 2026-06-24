// Canonical Whiskey Row demo data, lifted from the design prototype.
// Everything except the user and global perks is keyed by location.

// Single-venue demo: Scottsdale only, so the app never offers a confusing
// location switch. (Other RHG venues were removed intentionally.)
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
];

// Base menu, seeded for every location. `hh` is the happy-hour price (null = not
// discounted). Items mirror the real Whiskey Row menus (signature & brewmaster
// cocktails, beer, wine, whiskey pours, the food menu, and Bentley's Brunch).
export const MENU = {
  cocktails: [
    // Signature cocktails
    { id: 'dierkslem', name: "Dierks' Lemonade", icon: 'highball', desc: 'Vodka, fresh-pressed lemonade, splash of soda', price: 13, hh: null },
    { id: 'backstagemarg', name: "Dierks' Backstage Marg", icon: 'cocktail', desc: 'Tequila, triple sec, fresh lime, agave', price: 14, hh: null },
    { id: 'row94cola', name: 'Row 94 & Cola', icon: 'rocks', desc: "Dierks' Row 94 bourbon & cola", price: 13, hh: null },
    { id: 'sameolfash', name: "Same Ol' Fashioned", icon: 'rocks', desc: 'Bourbon, demerara, aromatic bitters, orange', price: 14, hh: 10 },
    { id: 'mockingbird', name: 'Tequila Mockingbird', icon: 'cocktail', desc: 'Tequila, grapefruit, lime, agave', price: 14, hh: null },
    { id: 'beach', name: 'Somewhere on a Beach', icon: 'highball', desc: 'Rum, coconut, pineapple, lime', price: 13, hh: null },
    { id: 'backporch', name: 'Back Porch Cooler', icon: 'highball', desc: 'Frozen vodka cooler — sweet, tart & icy', price: 12, hh: 8 },
    // Brewmaster cocktails (beer-topped)
    { id: 'appleofeye', name: 'Apple of My Eye', icon: 'beer', desc: 'Crown Royal Regal Apple, fall apple purée, topped with Angry Orchard', price: 12, hh: 8 },
    { id: 'jimbo', name: 'J.I.M.B.O.', icon: 'cocktail', desc: 'Wheatley vodka, strawberry, lemon, topped with Blue Moon Belgian White', price: 12, hh: 8 },
  ],
  beer: [
    { id: 'theduke', name: 'The Duke — 32oz Pitcher', icon: 'beer', desc: 'Personal pitcher of domestic light', price: 10, hh: null },
    { id: 'domesticbottle', name: 'Domestic Bottle', icon: 'beer', desc: 'Bud Light, Coors Light, Miller Lite', price: 6, hh: 5 },
    { id: 'fourpeaks', name: 'Four Peaks Kilt Lifter', icon: 'beer', desc: 'Arizona local Scottish-style amber, draft', price: 8, hh: null },
    { id: 'hussblonde', name: 'Huss Scottsdale Blonde', icon: 'beer', desc: 'Arizona local blonde ale, draft', price: 8, hh: null },
    { id: 'corona', name: 'Corona Extra', icon: 'beer', desc: 'Mexican lager, bottle', price: 7, hh: null },
    { id: 'modelo', name: 'Modelo Especial', icon: 'can', desc: 'Mexican lager, can', price: 7, hh: null },
    { id: 'whiteclaw', name: 'White Claw', icon: 'can', desc: 'Hard seltzer — mango or black cherry', price: 7, hh: null },
    { id: 'nutrl', name: 'Nütrl Vodka Seltzer', icon: 'can', desc: 'Vodka seltzer — pineapple', price: 7, hh: null },
  ],
  wine: [
    { id: 'housewhite', name: 'House White', icon: 'wine', desc: 'Pinot Grigio, by the glass', price: 10, hh: 5 },
    { id: 'housered', name: 'House Red', icon: 'wine', desc: 'Cabernet, by the glass', price: 10, hh: 5 },
    { id: 'cabernet', name: 'Cabernet Sauvignon', icon: 'wine', desc: 'Full-bodied red, by the glass', price: 12, hh: null },
    { id: 'prosecco', name: 'Prosecco', icon: 'champagne', desc: 'Bubbles, by the glass', price: 11, hh: null },
  ],
  whiskey: [
    { id: 'row94neat', name: "Dierks' Row 94 Bourbon", icon: 'rocks', desc: "Dierks Bentley's signature bourbon — neat or rocks", price: 12, hh: null },
    { id: 'bulleitbourbon', name: 'Bulleit Bourbon', icon: 'rocks', desc: 'Kentucky straight bourbon', price: 11, hh: null },
    { id: 'woodford', name: 'Woodford Reserve', icon: 'rocks', desc: 'Premium small-batch bourbon', price: 13, hh: null },
    { id: 'bulleitrye', name: 'Bulleit Rye', icon: 'rocks', desc: 'American straight rye', price: 11, hh: null },
    { id: 'jameson', name: 'Jameson', icon: 'rocks', desc: 'Irish whiskey', price: 10, hh: null },
    { id: 'crownroyal', name: 'Crown Royal', icon: 'rocks', desc: 'Canadian whisky', price: 10, hh: null },
    { id: 'macallan12', name: 'Macallan 12', icon: 'rocks', desc: 'Single malt Scotch', price: 16, hh: null },
  ],
  food: [
    // Starters
    { id: 'spinartichoke', name: 'Spinach & Artichoke Dip', icon: 'cheese', desc: 'House cheese blend, spinach, artichoke, tortilla chips', price: 12, hh: 6 },
    { id: 'chilipotato', name: 'Chili Cheese Potato Skins', icon: 'bowl', desc: 'House chili, cheese, onion, slaw', price: 11, hh: 5.5 },
    { id: 'picklechips', name: 'Pickle Chips', icon: 'bowl', desc: 'Crispy panko pickle chips, ranch', price: 9, hh: 4.5 },
    { id: 'brisketnachos', name: 'Brisket Nachos', icon: 'bowl', desc: 'Smoked brisket, queso, jalapeño, pico', price: 15, hh: null },
    { id: 'mozzsticks', name: 'Garlic Twist Mozz Sticks', icon: 'cheese', desc: 'Hand-twisted mozzarella, marinara', price: 11, hh: null },
    { id: 'giantpretzel', name: 'Giant Pretzels', icon: 'pretzel', desc: 'Bavarian pretzels, beer cheese', price: 10, hh: 5 },
    // Wings
    { id: 'wingsbonein', name: 'Wings — 10 Bone-In', icon: 'drumstick', desc: 'Choice of one sauce', price: 19, hh: null },
    { id: 'wingsboneless', name: 'Wings — 12 Boneless', icon: 'drumstick', desc: 'Choice of one sauce', price: 18, hh: null },
    // Smashed sliders (individually served)
    { id: 'slideramerican', name: 'American Smash Slider', icon: 'burger', desc: 'Griddled patty, American cheese, house aioli', price: 5, hh: 4 },
    { id: 'sliderjalapeno', name: 'Jalapeño Bacon Slider', icon: 'burger', desc: 'Angus beef, pepper jack, bacon, jalapeño aioli', price: 5, hh: 4 },
    { id: 'sliderwhiskey', name: 'Whiskey Slider', icon: 'burger', desc: 'Beef, whiskey BBQ, bacon, fried jalapeño', price: 5, hh: 4 },
    // Entrees
    { id: 'glazedsalmon', name: 'Glazed Salmon', icon: 'fish', desc: 'Sweet chili glaze, rice, seasonal veg', price: 22, hh: null },
    { id: 'friedsteak', name: 'Country Fried Steak', icon: 'steak', desc: 'Breaded steak, country gravy, mashed potatoes', price: 18, hh: null },
    { id: 'bbqplatter', name: 'BBQ Platter', icon: 'steak', desc: 'Brisket, pulled pork, cornbread & two sides', price: 21, hh: null },
    { id: 'fishchips', name: 'Fish & Chips', icon: 'fish', desc: 'Beer-battered cod, fries, tartar', price: 16, hh: null },
    { id: 'tenders', name: 'Chicken Tenders', icon: 'drumstick', desc: 'Buttermilk tenders, fries, choice of sauce', price: 14, hh: null },
    { id: 'macandcheese', name: 'Mac & Cheese', icon: 'cheese', desc: 'Creamy four-cheese, toasted crumbs', price: 12, hh: null },
    // Burgers, wraps & sandwiches
    { id: 'allamerican', name: 'All-American Burger', icon: 'burger', desc: 'Angus beef, American cheese, lettuce, tomato, onion', price: 16, hh: null },
    { id: 'whiskeyburger', name: 'Whiskey Burger', icon: 'burger', desc: 'Angus, whiskey BBQ, bacon, cheddar, onion ring', price: 17, hh: null },
    { id: 'doublesmash', name: 'Double Smash Burger', icon: 'burger', desc: 'Two smashed patties, American cheese, pickles, sauce', price: 16, hh: null },
    { id: 'brisketsando', name: '10-Hour Brisket Sandwich', icon: 'sandwich', desc: 'Slow-smoked brisket, slaw, pickles, brioche', price: 16, hh: null },
    { id: 'steakmelt', name: 'Tennessee Steak Melt', icon: 'sandwich', desc: 'Shaved ribeye, peppers, onion, provolone, sourdough', price: 16, hh: null },
    { id: 'hotchicksando', name: 'Nashville Hot Chicken Sandwich', icon: 'sandwich', desc: 'Cayenne-fried chicken, pickles, slaw, comeback sauce', price: 15, hh: null },
    { id: 'buffalowrap', name: 'Buffalo Chicken Wrap', icon: 'wrap', desc: 'Crispy chicken, buffalo, ranch, lettuce', price: 14, hh: null },
    // Greens
    { id: 'choppedchicken', name: 'Chopped Chicken Salad', icon: 'salad', desc: 'Grilled chicken, bacon, corn, cheddar, ranch', price: 14, hh: null },
    { id: 'creolecaesar', name: 'Creole Caesar', icon: 'salad', desc: 'Romaine, parmesan, Creole croutons, Caesar', price: 12, hh: null },
    // Sides
    { id: 'garlicfries', name: 'Garlic Fries', icon: 'fries', desc: 'Parmesan garlic fries', price: 7, hh: null },
    { id: 'batteredfries', name: 'Battered Fries', icon: 'fries', desc: 'Crispy battered fries', price: 7, hh: null },
    { id: 'sweetpotatofries', name: 'Sweet Potato Fries', icon: 'fries', desc: 'with comeback sauce', price: 7, hh: null },
    { id: 'onionrings', name: 'Onion Rings', icon: 'fries', desc: 'Beer-battered onion rings', price: 8, hh: null },
    { id: 'corncob', name: 'Corn on the Cob', icon: 'bowl', desc: 'Grilled, butter', price: 6, hh: null },
    { id: 'ranchsalad', name: 'Ranch Side Salad', icon: 'salad', desc: 'Greens, tomato, ranch', price: 8, hh: null },
    // Dessert
    { id: 'cheesecake', name: 'Raspberry Brûlée Cheesecake', icon: 'dessert', desc: 'Raspberry, brûléed top', price: 9, hh: null },
    { id: 'moussecake', name: 'Peanut Butter Mousse Cake', icon: 'dessert', desc: 'Chocolate cake, peanut butter mousse', price: 9, hh: null },
  ],
  brunch: [
    // Brunch cocktails
    { id: 'espressomartini', name: "Dierks' Espresso Martini", icon: 'coffee', desc: 'Vodka, espresso, coffee liqueur', price: 14, hh: null },
    { id: 'bentleysbloody', name: "Bentley's Bloody", icon: 'highball', desc: 'House bloody mary mix, vodka, all the fixings', price: 13, hh: null },
    { id: 'bootsbubbles', name: 'Boots & Bubbles', icon: 'champagne', desc: 'Prosecco, seasonal fruit purée', price: 12, hh: null },
    { id: 'bottomlessmimosas', name: 'Bottomless Mimosas', icon: 'champagne', desc: '90 minutes · brunch only', price: 30, hh: null },
    // Brunch entrees
    { id: 'recoveryburger', name: 'Recovery Burger', icon: 'burger', desc: 'Angus beef, fried egg, bacon, American cheese', price: 17, hh: null },
    { id: 'chknwaffles', name: 'Chicken & Waffles', icon: 'waffle', desc: 'Buttermilk waffle, fried chicken, hot honey', price: 16, hh: null },
    { id: 'breakfastburrito', name: 'Nashville Breakfast Burrito', icon: 'wrap', desc: 'Scrambled eggs, hot chicken, cheese, potatoes', price: 14, hh: null },
    { id: 'breakfastsando', name: 'Breakfast Sandwich', icon: 'sandwich', desc: 'Egg, cheese, choice of bacon or sausage', price: 12, hh: null },
    { id: 'whiskeyworks', name: 'Whiskey Works', icon: 'egg', desc: 'Two eggs, potatoes, choice of meat, toast', price: 14, hh: null },
    { id: 'frenchtoast', name: 'Double Stack French Toast', icon: 'toast', desc: 'Thick-cut brioche, syrup, powdered sugar', price: 13, hh: null },
  ],
};

// `image` is the flyer/poster URL shown on the event card (null → gradient placeholder).
// Independence Weekend uses the real flyer from the venue site; the recurring weekly
// flyers live on the ticketing widget's CDN — drop their URLs in as you collect them.
export const EVENTS = [
  { id: 'e1', title: 'Whiskey Wednesday', day: 'WED JUN 24', time: '8:00 PM', desc: "Happy Hour 4–7PM, then Whiskey Row's midweek party rolls 'til midnight.", free: 1, image: 'https://dvnhpu3ybfonu.cloudfront.net/0e5bfcdf-d346-4f4d-a0a9-1d1ef68f700c.png' },
  { id: 'e2', title: 'Live Music: Gone Country Thursdays', day: 'THU JUN 25', time: '9:00 PM', desc: "Scottsdale's favorite country party — live band at 7, party DJ from 10. Kitchen open 'til 1 AM.", free: 0, image: 'https://dvnhpu3ybfonu.cloudfront.net/3291de32-927e-4710-bc52-0ef6f0df42ad.png' },
  { id: 'e3', title: 'Whiskey Friday', day: 'FRI JUN 26', time: '8:30 PM', desc: 'Live music 6–9PM, then a high-energy DJ takes over 9PM–2AM. Bottle service & VIP available.', free: 0, image: 'https://dzbwcqs3bd4zb.cloudfront.net/868d4440-2168-4196-ab04-7d4894a088c8.png' },
  { id: 'e4', title: 'Whiskey Saturday', day: 'SAT JUN 27', time: '9:00 PM', desc: "Live music 6–9PM, then a high-energy DJ spins 'til close. Bottle service & VIP available.", free: 0, image: 'https://dzbwcqs3bd4zb.cloudfront.net/6430c6b0-30ea-4888-b4a0-dda575515d69.png' },
  { id: 'e5', title: 'Country Dance Sundays', day: 'SUN JUN 28', time: '2:00 PM', desc: "Scottsdale's best day for country music & dancing, hosted by DJ Dennis Anderson. 2PM–close.", free: 1, image: 'https://dvnhpu3ybfonu.cloudfront.net/cf939c9f-ae07-44d0-b83e-15ba758d807b.png' },
  { id: 'e6', title: 'Independence Weekend Party', day: 'SAT JUL 4', time: '9:00 PM', desc: 'Red-white-and-rowdy holiday weekend — live music, DJs, and bottle service all night.', free: 0, image: 'https://dierkswhiskeyrow.com/wp-content/uploads/RHG_INDEPENDENCE_DAY_2026_PARTY_HOPPER_PASS_070426_4_1080x1440.webp' },
];

// Riot Rewards (RHG eClub) — offers, invites, comms. No points system.
export const OFFERS = [
  { id: 'o1', name: 'Free Birthday Shot', icon: 'cake', detail: 'Your gift this month · valid through Mar 31' },
  { id: 'o2', name: '$5 Off Your Next Round', icon: 'rocks', detail: 'Members-only · expires Jun 30' },
  { id: 'o3', name: '2-for-1 Happy Hour Cocktails', icon: 'cocktail', detail: 'Every Monday · show at the bar' },
  { id: 'o4', name: 'Skip-the-Line Friday', icon: 'ticket', detail: 'Front-of-line entry before 11 PM' },
];

export const INVITES = [
  { id: 'i1', name: 'Members Listening Party', icon: 'music', when: 'Thu Jul 3 · 8 PM', detail: 'Hear the new record first — an intimate members-only set at Scottsdale.' },
  { id: 'i2', name: 'Summer Bottle Preview', icon: 'champagne', when: 'Sat Jul 12 · 9 PM', detail: 'First look at the new VIP bottle menu with tastings on the house.' },
];

// VIP bottle service — content mirrors the live venue page
// (dierkswhiskeyrow.com/scottsdale-az/vip-bottle-service). It's a single
// offering (tables from a $600 minimum), not tiered packages. The city-specific
// headline/intro are built per location in domain.getVipInfo.
export const VIP_CONTENT = {
  startingAt: 600,
  pricingNote:
    'The cost can vary depending on the night of the week, bottle selection, and group size. On average, tables start at $600 — making them ideal for groups of 4 or more guests.',
  includes: [
    'Reserved table in a prime spot',
    'Personalized table-side service',
    'Premium spirits, mixers, and garnishes',
    'Fun bottle presentations',
    'Skip-the-line entry',
  ],
  occasions: [
    'Birthday Parties',
    'Bachelor / Bachelorette Parties',
    'After Parties',
    'Anniversaries',
    'Graduations',
    'Just Because',
  ],
  booking: {
    phone: '480-382-1505',
    steps: ['Pick a date', 'Complete the form', 'Our VIP host will be in touch'],
  },
  note: 'Weekend availability is limited — we recommend booking in advance.',
};

// Seeded demo guest (matches the design's profile screen).
export const DEMO_USER = {
  name: 'Micah Lloyd',
  email: 'micah.lloyd@email.com',
  phone: '(480) 555-0117',
  birthday: '03-14',
  age_verified: 1,
  home_location: 'scottsdale',
  member_since: '2024',
  email_opt: 1,
  sms_opt: 1,
};

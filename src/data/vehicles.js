// =====================================================================
// vehicles.js
// Every vehicle on the site lives here. EDIT THIS FILE to change a name,
// description, spec, photo or price. No other code needs to change.
//
// IMPORTANT - READ BEFORE LAUNCH
//   * The vehicles listed are a PROPOSED line-up, not confirmed inventory.
//     Only keep vehicles the business really has (or plans to have).
//   * Prices are PLACEHOLDERS (Naira, per day). Replace with real rates.
//   * Specs are general and should be checked against the actual vehicles.
//   * Photos in /public/fleet are placeholders. Replace them with your own
//     fleet photos, or with licensed images (Unsplash, Pexels), before launch.
// =====================================================================

// The three divisions. The "id" matches the Car / Truck / Coastal Bus tabs.
export const DIVISIONS = [
  {
    id: 'car',
    label: 'Luxury Mobility',
    featured: 'lexus-lx-600', // the vehicle shown in the hero and fleet visual
    heroBlurb: 'Luxury SUVs and executive sedans, prepared to a higher standard.',
    fleetBlurb: 'Premium SUVs and executive sedans for personal, corporate and VIP travel.',
  },
  {
    id: 'truck',
    label: 'Commercial Mobility',
    featured: 'toyota-hilux',
    heroBlurb: 'Trucks and pickups for the working day, serviced and ready to load.',
    fleetBlurb: 'Capable, dependable trucks and pickups for logistics, operations and rugged journeys.',
  },
  {
    id: 'bus',
    label: 'Passenger Transport',
    featured: 'toyota-coaster',
    heroBlurb: 'Comfortable group transport for corporate shuttles, events and coastal journeys.',
    fleetBlurb: 'Minibuses and coaches for corporate shuttles, events and long-distance group travel.',
  },
];

// The vehicles. "category" must be one of the division ids above.
// "images" are in /public/fleet (the first one is the main photo).
// "pricePerDay" is in Naira.
export const VEHICLES = [
  // ---------- LUXURY MOBILITY ----------
  {
    id: 'lexus-lx-600',
    category: 'car',
    name: 'Lexus LX 600',
    type: 'Flagship luxury SUV',
    description:
      'The flagship Lexus SUV, with a hand-finished cabin and serious road presence. Our signature vehicle for executive arrivals, family journeys and long-distance comfort.',
    specs: [
      { label: 'Seats', value: '7' },
      { label: 'Class', value: 'Luxury SUV' },
      { label: 'Best for', value: 'Executive & family' },
      { label: 'Transmission', value: 'Automatic' },
    ],
    pricePerDay: 950000,
    images: ['/fleet/lexus-lx-600-1.webp', '/fleet/lexus-lx-600-2.webp'],
    has3D: true, // this is the vehicle with the full 3D model
  },
  {
    id: 'range-rover-autobiography',
    category: 'car',
    name: 'Range Rover Autobiography',
    type: 'Luxury SUV',
    description:
      'Commanding presence with a refined, quiet cabin. A strong choice for executive travel, formal arrivals and events.',
    specs: [
      { label: 'Seats', value: '5' },
      { label: 'Class', value: 'Luxury SUV' },
      { label: 'Best for', value: 'Executive arrivals' },
      { label: 'Transmission', value: 'Automatic' },
    ],
    pricePerDay: 1100000,
    images: ['/fleet/range-rover-autobiography-1.webp'],
  },
  {
    id: 'mercedes-benz-gls',
    category: 'car',
    name: 'Mercedes-Benz GLS',
    type: 'Premium full-size SUV',
    description:
      'Generous space in three rows without giving up comfort. A good alternative for executive and group travel.',
    specs: [
      { label: 'Seats', value: '7' },
      { label: 'Class', value: 'Full-size SUV' },
      { label: 'Best for', value: 'Executive & groups' },
      { label: 'Transmission', value: 'Automatic' },
    ],
    pricePerDay: 1050000,
    images: [
      '/fleet/mercedes-benz-gls-1.webp',
      '/fleet/mercedes-benz-gls-2.webp',
      '/fleet/mercedes-benz-gls-3.webp',
    ],
  },
  {
    id: 'mercedes-benz-s-class',
    category: 'car',
    name: 'Mercedes-Benz S-Class',
    type: 'Executive sedan',
    description:
      'The classic executive saloon: calm, composed and polished. Made for business executives, VIP transport and formal occasions.',
    specs: [
      { label: 'Seats', value: '5' },
      { label: 'Class', value: 'Executive sedan' },
      { label: 'Best for', value: 'VIP & formal events' },
      { label: 'Transmission', value: 'Automatic' },
    ],
    pricePerDay: 900000,
    images: ['/fleet/mercedes-benz-s-class-1.webp'],
  },
  {
    id: 'toyota-land-cruiser-300',
    category: 'car',
    name: 'Toyota Land Cruiser 300',
    type: 'Premium 4×4 SUV',
    description:
      'Premium comfort with genuine go-anywhere ability. A practical, reassuring option for longer journeys.',
    specs: [
      { label: 'Seats', value: '7' },
      { label: 'Class', value: 'Premium 4×4 SUV' },
      { label: 'Best for', value: 'Long journeys' },
      { label: 'Transmission', value: 'Automatic' },
    ],
    pricePerDay: 700000,
    images: ['/fleet/toyota-land-cruiser-300-1.webp'],
  },
  {
    id: 'bmw-7-series',
    category: 'car',
    name: 'BMW 7 Series',
    type: 'Executive sedan',
    description:
      'A bold, technology-rich executive sedan. Another premium option for business travel and special occasions.',
    specs: [
      { label: 'Seats', value: '5' },
      { label: 'Class', value: 'Executive sedan' },
      { label: 'Best for', value: 'Business travel' },
      { label: 'Transmission', value: 'Automatic' },
    ],
    pricePerDay: 800000,
    images: ['/fleet/bmw-7-series-1.webp'],
  },

  // ---------- COMMERCIAL MOBILITY ----------
  {
    id: 'toyota-hilux',
    category: 'truck',
    name: 'Toyota Hilux',
    type: 'Double-cab pickup',
    description:
      'A tough, dependable pickup for business operations, logistics and rugged journeys.',
    specs: [
      { label: 'Seats', value: '5' },
      { label: 'Class', value: 'Double-cab pickup' },
      { label: 'Best for', value: 'Operations & logistics' },
      { label: 'Drive', value: '4×4' },
    ],
    pricePerDay: 250000,
    images: ['/fleet/toyota-hilux-1.webp'],
    has3D: true, // the Hilux also has a full 3D model, so it gets the "Signature · 3D" tag
  },
  {
    id: 'ford-ranger',
    category: 'truck',
    name: 'Ford Ranger',
    type: 'Premium utility pickup',
    description:
      'A second pickup option with a distinct design, comfortable enough for the road and capable enough for the job.',
    specs: [
      { label: 'Seats', value: '5' },
      { label: 'Class', value: 'Utility pickup' },
      { label: 'Best for', value: 'Work & long trips' },
      { label: 'Drive', value: '4×4' },
    ],
    pricePerDay: 280000,
    images: ['/fleet/ford-ranger-1.webp', '/fleet/ford-ranger-2.webp'],
  },
  {
    id: 'mitsubishi-fuso-canter',
    category: 'truck',
    name: 'Mitsubishi Fuso Canter',
    type: 'Light-duty commercial truck',
    description: 'A practical flatbed truck for cargo, deliveries and everyday business transport.',
    specs: [
      { label: 'Seats', value: '3' },
      { label: 'Class', value: 'Light-duty truck' },
      { label: 'Best for', value: 'Cargo & deliveries' },
      { label: 'Body', value: 'Flatbed' },
    ],
    pricePerDay: 350000,
    images: ['/fleet/mitsubishi-fuso-canter-1.webp'],
  },
  {
    id: 'isuzu-npr-recovery',
    category: 'truck',
    name: 'Isuzu NPR Recovery Truck',
    type: 'Towing and recovery',
    description:
      'A dedicated flatbed recovery vehicle for breakdowns and vehicle transport, so the commercial fleet covers the whole job.',
    specs: [
      { label: 'Seats', value: '3' },
      { label: 'Class', value: 'Recovery truck' },
      { label: 'Best for', value: 'Towing & recovery' },
      { label: 'Body', value: 'Tilt flatbed' },
    ],
    pricePerDay: 420000,
    images: ['/fleet/isuzu-npr-recovery-1.webp'],
  },

  // ---------- PASSENGER TRANSPORT ----------
  {
    id: 'toyota-coaster',
    category: 'bus',
    name: 'Toyota Coaster',
    type: 'Executive minibus',
    description:
      'A comfortable minibus for corporate shuttles, group journeys and events.',
    specs: [
      { label: 'Seats', value: 'Up to 23' },
      { label: 'Class', value: 'Executive minibus' },
      { label: 'Best for', value: 'Corporate shuttles' },
    ],
    pricePerDay: 450000,
    images: ['/fleet/toyota-coaster-1.webp'],
  },
  {
    id: 'mercedes-benz-tourismo',
    category: 'bus',
    name: 'Mercedes-Benz Tourismo',
    type: 'Luxury passenger coach',
    description:
      'A full-size coach for larger groups and long-distance journeys, with room and comfort for the whole party.',
    specs: [
      { label: 'Seats', value: '50+' },
      { label: 'Class', value: 'Luxury coach' },
      { label: 'Best for', value: 'Long-distance groups' },
    ],
    pricePerDay: 850000,
    images: ['/fleet/mercedes-benz-tourismo-1.webp'],
  },
];

// ---------- Small helper functions ----------

// 950000 -> "₦950,000"
export function formatNaira(amount) {
  return '₦' + amount.toLocaleString('en-US');
}

// All the vehicles in one division
export function vehiclesIn(categoryId) {
  return VEHICLES.filter((v) => v.category === categoryId);
}

// One vehicle by its id
export function getVehicle(id) {
  return VEHICLES.find((v) => v.id === id);
}

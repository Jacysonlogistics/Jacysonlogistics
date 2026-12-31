export type PageId =
  | 'home'
  | 'logistics'
  | 'buy-cars'
  | 'sell-car'
  | 'move-cars'
  | 'auto-services'
  | 'about'
  | 'contact'
  | 'login'
  | 'register'
  | 'profile'
  | 'category'
  | 'product'
  | 'privacy-policy'
  | 'admin';

export const COMPANY = {
  name: 'Jacyson Logistics & Auto Services',
  shortName: 'Jacyson Logistics',
  tagline: 'We Move It Fast, Safe & Everywhere',
  owner: 'Oluwaseyi Emmanuel Olorunfemi',
  ownerRole: 'Founder & Chief Executive Officer',
  phoneDisplay: '08064212830',
  phoneIntl: '+2348064212830',
  whatsappNumber: '2348064212830',
  email: 'info@jacysonlogistics.com',
  logoPath: '/assets/aistudio/IMG-20261218-WA0005_11d941b7.jpg',
  headquarters: 'Lagos & Nationwide, Nigeria',
  hours: 'Mon – Sat: 8:00 AM – 6:30 PM (24/7 Dispatch Support)',
} as const;

export function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${COMPANY.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function getMailtoUrl(subject: string, body: string): string {
  return `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const TEL_LINK = `tel:${COMPANY.phoneIntl}`;

export interface NavItem {
  id: PageId;
  label: string;
  shortLabel: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home' },
  { id: 'logistics', label: 'Logistics & Delivery', shortLabel: 'Logistics' },
  { id: 'buy-cars', label: 'Buy Cars', shortLabel: 'Buy Cars' },
  { id: 'sell-car', label: 'Sell Your Car', shortLabel: 'Sell Car' },
  { id: 'move-cars', label: 'Move Cars', shortLabel: 'Move Cars' },
  { id: 'auto-services', label: 'Auto Services', shortLabel: 'Auto Services' },
  { id: 'about', label: 'About', shortLabel: 'About' },
  { id: 'contact', label: 'Contact', shortLabel: 'Contact' },
];

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara',
];

export interface CarListing {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  priceNgn: number;
  priceFormatted: string;
  location: string;
  condition: string;
  mileage: string;
  transmission: string;
  fuel: string;
  color: string;
  engine: string;
  image: string;
  summary: string;
  highlights: string[];
}

export const CAR_INVENTORY: CarListing[] = [
  {
    id: 'range-rover-velar-2023',
    name: 'Range Rover Velar R-Dynamic',
    brand: 'Range Rover',
    model: 'Velar R-Dynamic',
    year: 2023,
    priceNgn: 98500000,
    priceFormatted: '₦98,500,000',
    location: 'Victoria Island, Lagos',
    condition: 'Foreign Used',
    mileage: '14,200 km',
    transmission: 'Automatic',
    fuel: 'Petrol',
    color: 'Champagne Gold / Black Roof',
    engine: '3.0L P400 Mild-Hybrid',
    image: '/src/assets/images/car_range_rover_velar_1798127627895.jpg',
    summary: 'Flagship Range Rover Velar finished in Champagne Gold with contrast gloss black roof, panoramic glass canopy, and full duty paid.',
    highlights: ['Full Customs Duty Paid', 'Panoramic Roof', 'Meridian Surround Audio', '360° Camera Suite'],
  },
  {
    id: 'toyota-land-cruiser-prado-2022',
    name: 'Toyota Land Cruiser Prado TXL',
    brand: 'Toyota',
    model: 'Land Cruiser Prado TXL',
    year: 2022,
    priceNgn: 76000000,
    priceFormatted: '₦76,000,000',
    location: 'Lekki Phase 1, Lagos',
    condition: 'Foreign Used',
    mileage: '21,500 km',
    transmission: 'Automatic',
    fuel: 'Petrol',
    color: 'Obsidian Black',
    engine: '2.7L Inline-4 VVT-i',
    image: '/src/assets/images/car_land_cruiser_prado_1798127624199.jpg',
    summary: 'Commanding seven-seater Prado TXL built for Nigerian highways and executive comfort with full verified documentation.',
    highlights: ['7-Seater Leather Cabin', 'Keyless Push Start', 'Factory Fridge Box', 'Verified Customs Papers'],
  },
  {
    id: 'mercedes-benz-gle450-2021',
    name: 'Mercedes-Benz GLE 450 AMG',
    brand: 'Mercedes-Benz',
    model: 'GLE 450 AMG Line',
    year: 2021,
    priceNgn: 68500000,
    priceFormatted: '₦68,500,000',
    location: 'Maitama, Abuja',
    condition: 'Foreign Used',
    mileage: '28,400 km',
    transmission: '9G-Tronic Automatic',
    fuel: 'Petrol',
    color: 'Metallic Obsidian Black',
    engine: '3.0L Turbo EQ Boost',
    image: '/src/assets/images/car_mercedes_gle450_1798127627570.jpg',
    summary: 'Refined AMG Line SUV with dual widescreen cockpit, ambient cabin lighting, and complete pre-delivery mechanical inspection.',
    highlights: ['AMG Line Exterior', 'Dual 12.3" Displays', 'AirMatic Suspension', 'Pre-Inspected Engine'],
  },
  {
    id: 'lexus-rx350-fsport-2021',
    name: 'Lexus RX 350 F-Sport',
    brand: 'Lexus',
    model: 'RX 350 F-Sport',
    year: 2021,
    priceNgn: 46800000,
    priceFormatted: '₦46,800,000',
    location: 'Ikeja GRA, Lagos',
    condition: 'Foreign Used',
    mileage: '33,100 km',
    transmission: '8-Speed Automatic',
    fuel: 'Petrol',
    color: 'Pearl White',
    engine: '3.5L V6',
    image: '/src/assets/images/car_lexus_rx350_1798127625809.jpg',
    summary: 'Clean Pearl White RX 350 F-Sport known for dependability, strong resale value, and whisper-quiet highway refinement.',
    highlights: ['Blind Spot Monitor', 'Ventilated Leather Seats', 'Power Tailgate', 'Full Duty Cleared'],
  },
  {
    id: 'toyota-camry-xse-2020',
    name: 'Toyota Camry XSE',
    brand: 'Toyota',
    model: 'Camry XSE',
    year: 2020,
    priceNgn: 24500000,
    priceFormatted: '₦24,500,000',
    location: 'Bodija, Ibadan',
    condition: 'Foreign Used',
    mileage: '41,000 km',
    transmission: '8-Speed Automatic',
    fuel: 'Petrol',
    color: 'Silver Metallic',
    engine: '2.5L Dynamic Force',
    image: '/src/assets/images/car_toyota_camry_xse_1798127627868.jpg',
    summary: 'Sport-tuned executive sedan with sharp handling, fuel efficiency, and pristine interior finish ready for nationwide delivery.',
    highlights: ['Two-Tone Sport Trim', 'Apple CarPlay & Android Auto', 'Adaptive Cruise Control', 'Clean Title History'],
  },
  {
    id: 'honda-accord-touring-2019',
    name: 'Honda Accord Touring',
    brand: 'Honda',
    model: 'Accord Touring 2.0T',
    year: 2019,
    priceNgn: 19800000,
    priceFormatted: '₦19,800,000',
    location: 'Port Harcourt, Rivers',
    condition: 'Foreign Used',
    mileage: '49,200 km',
    transmission: '10-Speed Automatic',
    fuel: 'Petrol',
    color: 'Graphite Grey',
    engine: '2.0L Turbo VTEC',
    image: '/src/assets/images/car_honda_accord_touring_1798127626279.jpg',
    summary: 'Top-spec Touring sedan offering executive rear legroom, head-up display, and dependable turbocharged performance.',
    highlights: ['Head-Up Display', 'Wireless Phone Charger', 'Sunroof & Heated Seats', 'Verified Mileage'],
  },
];

export const HERO_FEATURE_IMAGE = '/src/assets/images/car_range_rover_velar_1798127627895.jpg';
export const LOGISTICS_FEATURE_IMAGE = '/src/assets/images/car_land_cruiser_prado_1798127624199.jpg';
export const MOVE_CARS_FEATURE_IMAGE = '/src/assets/images/car_mercedes_gle450_1798127627570.jpg';

export interface LogisticsService {
  index: string;
  title: string;
  summary: string;
  details: string[];
  waMessage: string;
}

export const LOGISTICS_SERVICES: LogisticsService[] = [
  {
    index: '01',
    title: 'Nationwide Delivery',
    summary: 'Door-to-door parcel, commercial goods, and priority dispatch connecting Lagos, Abuja, Port Harcourt, Kano, Ibadan, and all 36 states.',
    details: [
      'Same-day intra-city express pickup in major hubs',
      'Scheduled interstate routes with status updates',
      'Secure proof-of-delivery handoff at destination',
    ],
    waMessage: 'Hello Jacyson Logistics, I would like a quote for Nationwide Delivery.',
  },
  {
    index: '02',
    title: 'Haulage & Trucking',
    summary: 'Heavy-duty flatbed, box body, and containerized road haulage for manufacturers, distributors, construction projects, and bulk cargo.',
    details: [
      '10-ton to 40-ton vetted commercial trucks',
      'GPS-monitored interstate freight movement',
      'Dedicated fleet contracts for recurring shipments',
    ],
    waMessage: 'Hello Jacyson Logistics, I need a Haulage & Trucking quote.',
  },
  {
    index: '03',
    title: 'Clearing & Forwarding',
    summary: 'End-to-end customs brokerage and cargo release across Nigerian seaports and airfreight terminals without costly demurrage delays.',
    details: [
      'Apapa, Tin Can, Onne & airport clearance handling',
      'PAAR, duty assessment, and documentation review',
      'Direct haulage from port terminal to your warehouse',
    ],
    waMessage: 'Hello Jacyson Logistics, I need help with Clearing & Forwarding.',
  },
  {
    index: '04',
    title: 'Warehousing & Storage',
    summary: 'Clean, guarded short-term and long-term storage spaces with inventory intake tracking, pallet handling, and onward dispatch.',
    details: [
      '24-hour perimeter security and dry-bay storage',
      'Order staging, sorting, and bulk distribution',
      'Flexible weekly, monthly, and corporate plans',
    ],
    waMessage: 'Hello Jacyson Logistics, I want to inquire about Warehousing & Storage.',
  },
];

export interface AutoServiceItem {
  index: string;
  title: string;
  summary: string;
  deliverables: string[];
  turnaround: string;
  waMessage: string;
}

export const AUTO_SERVICES: AutoServiceItem[] = [
  {
    index: '01',
    title: 'Pre-Purchase Car Inspection',
    summary: 'Protect your money before buying any Tokunbo or Nigerian-used vehicle. Our technicians verify chassis, engine health, electronics, and customs authenticity.',
    deliverables: [
      'Computerized OBD-II diagnostic scan',
      'Accident, flood & repaint depth inspection',
      'Road test plus gearbox & suspension check',
      'Written condition report sent via WhatsApp',
    ],
    turnaround: 'Same-day report',
    waMessage: 'Hello Jacyson Auto Services, I would like to book a Pre-Purchase Car Inspection.',
  },
  {
    index: '02',
    title: 'Routine Servicing & Maintenance',
    summary: 'Factory-grade preventive servicing using genuine oils, OEM filters, and scheduled checks that keep your car dependable on Nigerian roads.',
    deliverables: [
      'Synthetic engine oil & filter change',
      'Brake pads, discs & fluid replacement',
      'Air conditioning regas & cooling system flush',
      'Wheel balancing, alignment & battery testing',
    ],
    turnaround: '2 – 4 hours',
    waMessage: 'Hello Jacyson Auto Services, I would like to book Routine Car Servicing.',
  },
  {
    index: '03',
    title: 'Mechanical & Body Repairs',
    summary: 'Accurate diagnostics and lasting repairs for engines, transmissions, suspension arms, electrical systems, and luxury body refinishing.',
    deliverables: [
      'Engine & automatic transmission rebuilding',
      'Suspension, shocks & steering rack overhaul',
      'Auto-electrical fault tracing & sensors',
      'Oven-baked panel beating & paint restoration',
    ],
    turnaround: 'Based on scope',
    waMessage: 'Hello Jacyson Auto Services, I need help with Car Repairs & Diagnostics.',
  },
  {
    index: '04',
    title: 'Vehicle Papers & Documentation',
    summary: 'Fast, authentic vehicle registration, renewals, and ownership documentation handled directly without queues or counterfeit paperwork.',
    deliverables: [
      'New vehicle registration & plate numbers',
      'Change of ownership & customs paper checks',
      'Vehicle license, roadworthiness & insurance renewal',
      'Hackney permits & interstate movement papers',
    ],
    turnaround: '24 – 72 hours',
    waMessage: 'Hello Jacyson Auto Services, I need assistance with Vehicle Papers & Documentation.',
  },
];

export const POPULAR_CAR_ROUTES = [
  { from: 'Lagos', to: 'Abuja', duration: '24 – 36 hrs', type: 'Carrier / Enclosed' },
  { from: 'Lagos', to: 'Port Harcourt', duration: '24 – 30 hrs', type: 'Carrier / Enclosed' },
  { from: 'Lagos', to: 'Benin City', duration: '8 – 12 hrs', type: 'Express Carrier' },
  { from: 'Abuja', to: 'Kano', duration: '8 – 10 hrs', type: 'Express Carrier' },
  { from: 'Lagos', to: 'Ibadan', duration: '3 – 5 hrs', type: 'Same-Day Flatbed' },
  { from: 'Abuja', to: 'Enugu', duration: '14 – 20 hrs', type: 'Carrier / Enclosed' },
];

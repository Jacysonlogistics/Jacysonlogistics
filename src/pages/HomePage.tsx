import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Phone,
  MessageCircle,
  Truck,
  Car,
  RefreshCw,
  Navigation,
  Wrench,
  ShieldCheck,
  Clock,
  MapPin,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  COMPANY,
  HERO_FEATURE_IMAGE,
  TEL_LINK,
  getWhatsAppUrl,
  type PageId,
} from '../data/jacyson';
import {
  supabase,
  formatPricePerDay,
  getSafeErrorMessage,
  type FleetCar,
} from '../lib/supabase';
import { BrandLogo } from '../components/BrandLogo';
import { VehicleImage } from '../components/VehicleImage';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

const PLATFORMS: {
  id: PageId;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  cta: string;
  icon: typeof Truck;
  span?: string;
}[] = [
  {
    id: 'logistics',
    index: '01',
    title: 'Logistics & Delivery',
    subtitle: 'Freight · Haulage · Clearing · Warehousing',
    description:
      'Fast interstate parcel delivery, heavy-duty road haulage, seaport clearing & forwarding, and secure storage across Nigeria.',
    cta: 'Open Logistics Desk',
    icon: Truck,
    span: 'lg:col-span-2',
  },
  {
    id: 'buy-cars',
    index: '02',
    title: 'Buy Cars',
    subtitle: 'Jacyson Auto Market',
    description:
      'Inspected Tokunbo and Nigerian-used vehicles with verified customs duty papers and direct WhatsApp negotiation.',
    cta: 'Browse Inventory',
    icon: Car,
  },
  {
    id: 'sell-car',
    index: '03',
    title: 'Sell Your Car',
    subtitle: 'Fast Valuation & Listing',
    description:
      'Submit your car details and photos directly to our buying desk for a quick offer or managed buyer placement.',
    cta: 'List Your Car',
    icon: RefreshCw,
  },
  {
    id: 'move-cars',
    index: '04',
    title: 'Move / Transport Cars',
    subtitle: 'Door-to-Door Carrier Network',
    description:
      'Insured flatbed and enclosed car carriers moving sedans, SUVs, and luxury vehicles safely between any two Nigerian cities.',
    cta: 'Book Car Transport',
    icon: Navigation,
  },
  {
    id: 'auto-services',
    index: '05',
    title: 'Auto Services',
    subtitle: 'Inspection · Repairs · Papers',
    description:
      'Pre-purchase diagnostics, routine servicing, engine & body repairs, and authentic vehicle documentation processing.',
    cta: 'View Auto Services',
    icon: Wrench,
  },
];

const WHY_CHOOSE = [
  {
    icon: ShieldCheck,
    title: 'Insured & Documented',
    description:
      'Every freight shipment and car carrier movement is properly documented with verified pickup, transit oversight, and proof of delivery.',
  },
  {
    icon: MapPin,
    title: 'All 36 States + FCT Covered',
    description:
      'Whether moving cargo from Apapa to Kano or shipping a luxury SUV from Lagos to Abuja or Port Harcourt, our routes reach everywhere.',
  },
  {
    icon: Clock,
    title: 'Direct Owner Oversight',
    description:
      'Led personally by Oluwaseyi Emmanuel Olorunfemi — direct communication via phone and WhatsApp with zero call-centre delays.',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [fleetCars, setFleetCars] = useState<FleetCar[]>([]);
  const [fleetLoading, setFleetLoading] = useState(true);
  const [fleetError, setFleetError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAvailableFleet() {
      setFleetLoading(true);
      setFleetError(null);
      try {
        const { data, error } = await supabase
          .from('cars')
          .select('id, name, plate_number, driver_name, driver_phone, price_per_day, image_url, status, created_at')
          .eq('status', 'Available')
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (active) {
          setFleetCars((data as FleetCar[]) ?? []);
        }
      } catch (err) {
        if (active) {
          setFleetError(getSafeErrorMessage(err));
        }
      } finally {
        if (active) {
          setFleetLoading(false);
        }
      }
    }

    loadAvailableFleet();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#0B0B0D] text-white overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <BrandLogo variant="hero" />

              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                  {COMPANY.name} · Nigeria
                </p>
                <h1 className="text-[clamp(2.4rem,4.4vw,3.9rem)] font-bold leading-[1.08] tracking-tight text-white">
                  We Move It Fast, Safe &amp; Everywhere
                </h1>
                <p className="text-base sm:text-lg text-white/75 leading-relaxed max-w-xl">
                  Your trusted partner for nationwide logistics, cargo haulage,
                  clearing &amp; forwarding, certified car sales, insured car
                  transport, and professional auto services.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={getWhatsAppUrl('Hello Jacyson Logistics & Auto Services, I would like to get started with a quote or service.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-button inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Us Now
                </a>
                <a
                  href={TEL_LINK}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/50 px-5 py-3.5 text-sm font-semibold text-white hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
                >
                  <Phone className="h-4 w-4" />
                  Call {COMPANY.phoneDisplay}
                </a>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/70">
                <span>Nationwide Delivery</span>
                <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                <span>Insured Car Carrier</span>
                <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                <span>Verified Auto Deals</span>
                <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                <span>Authentic Vehicle Papers</span>
              </div>
            </div>

            {/* Right Showcase Column */}
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#D4AF37]/25 min-h-[340px] lg:min-h-[480px]">
              <VehicleImage
                src={HERO_FEATURE_IMAGE}
                alt="Range Rover Velar showcase by Jacyson Logistics & Auto Services"
                className="h-full w-full object-cover object-center"
                fallbackTitle="Jacyson Luxury Auto & Logistics"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#D4AF37]">
                    Featured in Auto Market
                  </p>
                  <p className="font-display text-2xl font-semibold text-white mt-1">
                    2023 Range Rover Velar R-Dynamic
                  </p>
                  <p className="text-sm text-white/80 font-mono tabular-nums mt-0.5">
                    ₦98,500,000 · Victoria Island, Lagos
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('buy-cars')}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View All Cars
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Full-width Trust Strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#2B261B] rounded-xl overflow-hidden border border-[#2B261B]">
            <div className="bg-[#121216] p-5 sm:p-6">
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#D4AF37] tabular-nums">
                36 + FCT
              </p>
              <p className="text-xs sm:text-sm text-white/70 mt-1">
                Nigerian states served nationwide
              </p>
            </div>
            <div className="bg-[#121216] p-5 sm:p-6">
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#D4AF37] tabular-nums">
                5 Platforms
              </p>
              <p className="text-xs sm:text-sm text-white/70 mt-1">
                Freight, buy, sell, move &amp; service cars
              </p>
            </div>
            <div className="bg-[#121216] p-5 sm:p-6">
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#D4AF37] tabular-nums">
                100%
              </p>
              <p className="text-xs sm:text-sm text-white/70 mt-1">
                Verified documentation &amp; papers
              </p>
            </div>
            <div className="bg-[#121216] p-5 sm:p-6">
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#D4AF37] tabular-nums">
                08064212830
              </p>
              <p className="text-xs sm:text-sm text-white/70 mt-1">
                Direct Call &amp; WhatsApp dispatch line
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Platforms Directory */}
      <section className="bg-[#F7F5F0] text-[#0B0B0D] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80610B]">
              Dedicated Service Platforms
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2 text-[#0B0B0D]">
              One trusted brand. Five specialized platforms.
            </h2>
            <p className="text-base text-[#4A463E] mt-3 leading-relaxed">
              Every division at Jacyson Logistics &amp; Auto Services operates its
              own dedicated workflow and booking form so your request goes straight
              to the right team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PLATFORMS.map((platform) => {
              const Icon = platform.icon;
              return (
                <div
                  key={platform.id}
                  className={`group flex flex-col justify-between rounded-2xl bg-white p-7 border border-[#E5DFD2] hover:border-[#C9A227] transition-all duration-200 hover:-translate-y-0.5 ${
                    platform.span ?? ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="font-mono text-sm font-medium text-[#80610B] tabular-nums">
                        {platform.index}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B0B0D] text-[#D4AF37]">
                        <Icon className="h-5 w-5" strokeWidth={1.75} />
                      </div>
                    </div>
                    <p className="text-xs font-medium text-[#6B6559] mb-1">
                      {platform.subtitle}
                    </p>
                    <h3 className="text-2xl font-bold text-[#0B0B0D]">
                      {platform.title}
                    </h3>
                    <p className="text-sm text-[#4A463E] mt-3 leading-relaxed max-w-xl">
                      {platform.description}
                    </p>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#ECE7DC]">
                    <button
                      type="button"
                      onClick={() => onNavigate(platform.id)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B0B0D] group-hover:text-[#80610B] transition-colors cursor-pointer"
                    >
                      {platform.cta}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Vehicles Preview */}
      <section className="bg-white text-[#0B0B0D] py-16 lg:py-24 border-t border-[#E5DFD2]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80610B]">
                Jacyson Auto Market
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold mt-2">
                Featured Vehicles Ready for Delivery
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('buy-cars')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0B0B0D] px-5 py-3 text-sm font-semibold text-[#D4AF37] hover:bg-[#1E1E24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Buy Cars Platform
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {fleetLoading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E5DFD2] bg-[#FAF9F6] py-16 text-[#5A5448]">
              <Loader2 className="h-6 w-6 animate-spin text-[#80610B] mb-3" />
              <p className="text-sm font-medium">Loading available fleet vehicles...</p>
            </div>
          ) : fleetError ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-900"
            >
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Unable to load available fleet vehicles</p>
                <p className="text-red-800 mt-0.5">{fleetError}</p>
              </div>
            </div>
          ) : fleetCars.length === 0 ? (
            <div className="rounded-2xl border border-[#E5DFD2] bg-[#FAF9F6] p-12 text-center">
              <p className="text-lg font-bold text-[#0B0B0D]">
                No available fleet vehicles right now
              </p>
              <p className="text-sm text-[#5A5448] mt-1.5 max-w-md mx-auto">
                Check back shortly or message us on WhatsApp for upcoming arrivals and rentals.
              </p>
              <a
                href={getWhatsAppUrl('Hello Jacyson Logistics & Auto Services, please share currently available cars.')}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-button mt-5 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Ask on WhatsApp
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {fleetCars.map((car) => (
                <div
                  key={String(car.id)}
                  className="flex flex-col rounded-2xl overflow-hidden border border-[#E5DFD2] bg-[#FAF9F6]"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#141418]">
                    <VehicleImage
                      src={car.image_url ?? ''}
                      alt={car.name}
                      className="h-full w-full object-cover hover:scale-[1.03] transition-transform duration-300"
                      fallbackTitle={car.name}
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between p-5">
                    <div>
                      <p className="text-xs text-[#6B6559] font-medium">
                        {car.status} · <span className="font-mono">{car.plate_number}</span>
                      </p>
                      <h3 className="font-sans text-lg font-bold text-[#0B0B0D] mt-1">
                        {car.name}
                      </h3>
                      <p className="font-mono text-lg font-semibold text-[#80610B] tabular-nums mt-1">
                        {formatPricePerDay(car.price_per_day)}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#E5DFD2] flex items-center gap-2">
                      <a
                        href={getWhatsAppUrl(
                          `Hello Jacyson Auto Market, I am interested in the ${car.name} (${car.plate_number}) listed at ${formatPricePerDay(car.price_per_day)}. Please share availability and booking details.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B0B0D] px-4 py-2.5 text-xs font-semibold text-[#D4AF37] hover:bg-[#1E1E24] transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Book on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => onNavigate('buy-cars')}
                        className="rounded-lg border border-[#D5CFC2] px-3.5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-white transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Jacyson */}
      <section className="bg-[#0B0B0D] text-white py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
              Why Choose Jacyson
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2 text-white">
              Built on speed, verified trust, and direct accountability.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {WHY_CHOOSE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-[#141418] border border-[#2B261B] p-7 space-y-4"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#D4AF37]/15 text-[#D4AF37]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-white/75 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

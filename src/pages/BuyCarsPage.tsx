import { useMemo, useState } from 'react';
import { Search, MessageCircle, X, MapPin, Calendar, Gauge, Check, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { CAR_INVENTORY, getWhatsAppUrl, type CarListing, type PageId } from '../data/jacyson';
import { VehicleImage } from '../components/VehicleImage';

interface BuyCarsPageProps {
  onNavigate: (page: PageId) => void;
}

const BRANDS = ['All', ...Array.from(new Set(CAR_INVENTORY.map((c) => c.brand)))];

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-25', label: 'Under ₦25M', min: 0, max: 25000000 },
  { id: '25-50', label: '₦25M – ₦50M', min: 25000000, max: 50000000 },
  { id: '50-plus', label: '₦50M & Above', min: 50000000, max: Infinity },
];

export function BuyCarsPage({ onNavigate }: BuyCarsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedPrice, setSelectedPrice] = useState('all');
  const [activeCar, setActiveCar] = useState<CarListing | null>(null);

  const filteredCars = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === selectedPrice) ?? PRICE_RANGES[0];
    const query = searchQuery.trim().toLowerCase();

    return CAR_INVENTORY.filter((car) => {
      const matchesBrand = selectedBrand === 'All' || car.brand === selectedBrand;
      const matchesPrice = car.priceNgn >= range.min && car.priceNgn <= range.max;
      const matchesQuery =
        !query ||
        car.name.toLowerCase().includes(query) ||
        car.brand.toLowerCase().includes(query) ||
        car.location.toLowerCase().includes(query) ||
        String(car.year).includes(query);

      return matchesBrand && matchesPrice && matchesQuery;
    });
  }, [searchQuery, selectedBrand, selectedPrice]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedBrand('All');
    setSelectedPrice('all');
  };

  return (
    <div>
      {/* Dedicated Platform Masthead */}
      <section className="bg-[#0B0B0D] text-white border-b border-[#D4AF37]/30">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                Jacyson Auto Market · Buy Cars Platform
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight">
                Buy Inspected, Verified Vehicles
              </h1>
              <p className="text-base text-white/75 leading-relaxed">
                Every vehicle is mechanically inspected with verified customs papers
                and ready for nationwide carrier delivery to your doorstep.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('sell-car')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/50 px-5 py-2.5 text-xs font-semibold text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                Want to Sell a Car Instead?
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="bg-white border-b border-[#E5DFD2] sticky top-16 z-20 shadow-xs">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-[#6B6559] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by car name, brand, year, or city..."
                className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] pl-10 pr-9 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#7D776A] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#6B6559] hover:text-[#0B0B0D] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Price Filter Select */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#6B6559] shrink-0" />
              <select
                value={selectedPrice}
                onChange={(e) => setSelectedPrice(e.target.value)}
                aria-label="Filter by price range"
                className="rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
              >
                {PRICE_RANGES.map((range) => (
                  <option key={range.id} value={range.id}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:ml-auto text-xs font-medium text-[#5A5448] tabular-nums whitespace-nowrap">
              Showing {filteredCars.length} of {CAR_INVENTORY.length} vehicles
            </div>
          </div>

          {/* Interactive Brand Filter Controls */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {BRANDS.map((brand) => {
              const active = selectedBrand === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => setSelectedBrand(brand)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0B0B0D] text-[#D4AF37]'
                      : 'bg-[#F3F0E8] text-[#3A362E] hover:bg-[#E8E2D5]'
                  }`}
                >
                  {brand}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Listings Grid */}
      <section className="bg-[#F7F5F0] text-[#0B0B0D] py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          {filteredCars.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E5DFD2] p-12 text-center max-w-lg mx-auto">
              <h2 className="text-2xl font-bold text-[#0B0B0D]">No matching vehicles</h2>
              <p className="text-sm text-[#5A5448] mt-2">
                Try adjusting your search or price filter, or tell us the exact car you want on WhatsApp and we will source it for you.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg border border-[#0B0B0D] px-5 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
                <a
                  href={getWhatsAppUrl(
                    `Hello Jacyson Auto Market, I am looking to buy a car matching: "${searchQuery || selectedBrand}". Can you help source one?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-button inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
                >
                  <MessageCircle className="h-4 w-4" />
                  Request Car Sourcing
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {filteredCars.map((car) => (
                <article
                  key={car.id}
                  className="group flex flex-col rounded-2xl bg-white border border-[#E5DFD2] overflow-hidden hover:border-[#C9A227] transition-all duration-200 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setActiveCar(car)}
                    className="block w-full aspect-[4/3] overflow-hidden bg-[#141418] text-left cursor-pointer"
                    aria-label={`View specifications for ${car.year} ${car.name}`}
                  >
                    <VehicleImage
                      src={car.image}
                      alt={`${car.year} ${car.name}`}
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      fallbackTitle={car.name}
                    />
                  </button>

                  <div className="flex-1 flex flex-col justify-between p-5 sm:p-6">
                    <div>
                      <p className="text-xs font-medium text-[#6B6559]">
                        {car.brand} · {car.condition}
                      </p>
                      <h2 className="font-sans text-lg font-bold text-[#0B0B0D] mt-1">
                        {car.name}
                      </h2>
                      <p className="font-mono text-xl font-semibold text-[#80610B] tabular-nums mt-1.5">
                        {car.priceFormatted}
                      </p>

                      <div className="mt-4 pt-3 border-t border-[#EFECE4] grid grid-cols-2 gap-y-2 text-xs text-[#4A463E]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#80610B]" />
                          <span className="tabular-nums">{car.year}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Gauge className="h-3.5 w-3.5 text-[#80610B]" />
                          <span className="tabular-nums">{car.mileage}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 col-span-2">
                          <MapPin className="h-3.5 w-3.5 text-[#80610B] shrink-0" />
                          <span className="truncate">{car.location}</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#EFECE4] flex items-center gap-2.5">
                      <a
                        href={getWhatsAppUrl(
                          `Hello Jacyson Auto Market, I want to buy the ${car.year} ${car.name} listed at ${car.priceFormatted} located in ${car.location}. Please share availability, inspection schedule, and payment details.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F9D55] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#198246] transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Buy on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setActiveCar(car)}
                        className="rounded-lg border border-[#D5CFC2] px-3.5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Specs
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Custom Sourcing Callout */}
          <div className="mt-12 rounded-2xl bg-[#0B0B0D] text-white p-7 sm:p-9 border border-[#D4AF37]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                Custom Vehicle Sourcing
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mt-1.5">
                Looking for a specific make, year, or trim?
              </h3>
              <p className="text-sm text-white/75 mt-2 leading-relaxed">
                Send us your preferred brand, model, budget, and delivery city. We source
                clean verified units directly and deliver anywhere in Nigeria.
              </p>
            </div>
            <a
              href={getWhatsAppUrl('Hello Jacyson Auto Market, I want to request custom car sourcing. Here is the car and budget I have in mind:')}
              target="_blank"
              rel="noopener noreferrer"
              className="gold-button inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4" />
              Request on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Vehicle Specification Modal */}
      {activeCar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="car-detail-title"
        >
          <div className="relative w-full max-w-3xl rounded-2xl bg-white text-[#0B0B0D] overflow-hidden shadow-2xl border border-[#D4AF37]/30 max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setActiveCar(null)}
              aria-label="Close vehicle details"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#D4AF37] hover:text-[#0B0B0D] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="aspect-[16/9] bg-[#141418] overflow-hidden">
              <VehicleImage
                src={activeCar.image}
                alt={`${activeCar.year} ${activeCar.name}`}
                className="h-full w-full object-cover"
                fallbackTitle={activeCar.name}
              />
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#6B6559]">
                    {activeCar.year} · {activeCar.condition} · {activeCar.location}
                  </p>
                  <h2 id="car-detail-title" className="text-2xl sm:text-3xl font-bold text-[#0B0B0D] mt-1">
                    {activeCar.name}
                  </h2>
                </div>
                <p className="font-mono text-2xl font-bold text-[#80610B] tabular-nums">
                  {activeCar.priceFormatted}
                </p>
              </div>

              <p className="text-sm sm:text-base text-[#4A463E] leading-relaxed">
                {activeCar.summary}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#E5DFD2] text-sm">
                <div>
                  <p className="text-xs text-[#6B6559]">Mileage</p>
                  <p className="font-semibold text-[#0B0B0D] tabular-nums mt-0.5">{activeCar.mileage}</p>
                </div>
                <div>
                  <p className="text-xs text-[#6B6559]">Transmission</p>
                  <p className="font-semibold text-[#0B0B0D] mt-0.5">{activeCar.transmission}</p>
                </div>
                <div>
                  <p className="text-xs text-[#6B6559]">Engine</p>
                  <p className="font-semibold text-[#0B0B0D] mt-0.5">{activeCar.engine}</p>
                </div>
                <div>
                  <p className="text-xs text-[#6B6559]">Color</p>
                  <p className="font-semibold text-[#0B0B0D] mt-0.5">{activeCar.color}</p>
                </div>
              </div>

              <div>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#6B6559] mb-3">
                  Key Highlights
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeCar.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2 text-sm text-[#2D2A24]">
                      <Check className="h-4 w-4 text-[#80610B] shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={getWhatsAppUrl(
                    `Hello Jacyson Auto Market, I want to buy the ${activeCar.year} ${activeCar.name} listed at ${activeCar.priceFormatted} (${activeCar.location}). Please share inspection and purchase steps.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F9D55] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#198246] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  Buy on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCar(null);
                    onNavigate('move-cars');
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B0B0D] px-5 py-3.5 text-sm font-semibold text-[#D4AF37] hover:bg-[#1E1E24] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Arrange Car Delivery
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

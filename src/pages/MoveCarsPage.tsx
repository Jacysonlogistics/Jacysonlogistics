import { useState, type FormEvent } from 'react';
import {
  ShieldCheck,
  MapPin,
  Truck,
  MessageCircle,
  Phone,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import {
  COMPANY,
  MOVE_CARS_FEATURE_IMAGE,
  NIGERIAN_STATES,
  POPULAR_CAR_ROUTES,
  TEL_LINK,
  getWhatsAppUrl,
} from '../data/jacyson';
import { VehicleImage } from '../components/VehicleImage';

const CAR_TYPES = [
  'Sedan / Saloon',
  'SUV / Crossover',
  'Luxury / Sports Car',
  'Pickup Truck / Hilux',
  'Bus / Commercial Van',
  'Non-Running / Salvage Vehicle',
];

const CARRIER_MODES = [
  'Open Car Carrier (Standard Insured)',
  'Single Flatbed Towing (Express)',
  'Enclosed VIP Carrier (Maximum Protection)',
];

export function MoveCarsPage() {
  const [pickupState, setPickupState] = useState('Lagos');
  const [pickupCity, setPickupCity] = useState('');
  const [deliveryState, setDeliveryState] = useState('FCT - Abuja');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [carType, setCarType] = useState(CAR_TYPES[1]);
  const [carModel, setCarModel] = useState('');
  const [carrierMode, setCarrierMode] = useState(CARRIER_MODES[0]);
  const [moveDate, setMoveDate] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [bookingMsg, setBookingMsg] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !moveDate) {
      setError('Please enter your name, phone number, and preferred move date.');
      return;
    }
    setError('');

    const msg = [
      `Hello ${COMPANY.name} (Auto Carrier Platform),`,
      `I would like to book safe car transport across Nigeria:`,
      ``,
      `Pickup: ${pickupCity.trim() ? `${pickupCity.trim()}, ` : ''}${pickupState}`,
      `Delivery: ${deliveryCity.trim() ? `${deliveryCity.trim()}, ` : ''}${deliveryState}`,
      `Car Type: ${carType}`,
      carModel.trim() ? `Vehicle Model: ${carModel.trim()}` : null,
      `Carrier Option: ${carrierMode}`,
      `Preferred Date: ${moveDate}`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    setBookingMsg(msg);
  };

  return (
    <div>
      {/* Dedicated Platform Hero */}
      <section className="bg-[#0B0B0D] text-white border-b border-[#D4AF37]/30">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 lg:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                Jacyson Auto Carrier Network · Move Cars Platform
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight">
                Door-to-Door Car Transport Across Nigeria
              </h1>
              <p className="text-base sm:text-lg text-white/75 leading-relaxed max-w-2xl">
                Moving a newly purchased car, relocating between states, or shipping
                fleet vehicles? We pick up from your gate and deliver straight to the
                destination — safe, zero-mileage carrier transport, fully documented and
                insured.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#move-car-form"
                  className="gold-button inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold whitespace-nowrap"
                >
                  Book Car Transport
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={TEL_LINK}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-3.5 text-sm font-semibold text-white hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
                >
                  <Phone className="h-4 w-4" />
                  Call {COMPANY.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden border border-[#D4AF37]/25">
              <VehicleImage
                src={MOVE_CARS_FEATURE_IMAGE}
                alt="Luxury SUV protected by Jacyson Auto Carrier transport"
                className="h-full w-full object-cover"
                fallbackTitle="Jacyson Insured Car Carrier"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Safe & Insured Standards */}
      <section className="bg-[#141418] text-white border-b border-[#2B261B]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="h-6 w-6 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-sans text-base font-bold text-white">Insured Transit Coverage</h2>
              <p className="text-sm text-white/70 mt-1">
                Condition checklist recorded before loading and signed off upon safe delivery.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Truck className="h-6 w-6 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-sans text-base font-bold text-white">No Road Mileage Added</h2>
              <p className="text-sm text-white/70 mt-1">
                Hydraulic flatbed and enclosed carriers protect tyres, suspension, and paintwork.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <MapPin className="h-6 w-6 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-sans text-base font-bold text-white">True Door-to-Door Service</h2>
              <p className="text-sm text-white/70 mt-1">
                Pickup from ports, dealerships, or residences to any city across 36 states and FCT.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Form + Popular Routes */}
      <section id="move-car-form" className="bg-[#F7F5F0] text-[#0B0B0D] py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Booking Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-white border border-[#E5DFD2] p-6 sm:p-8 shadow-xs">
                {bookingMsg ? (
                  <div className="space-y-5">
                    <div className="flex items-start gap-3 rounded-xl bg-[#F7F5F0] p-4 border border-[#E5DFD2]">
                      <CheckCircle2 className="h-5 w-5 text-[#1F7A44] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-sans text-base font-bold text-[#0B0B0D]">
                          Car Transport Request Ready
                        </h3>
                        <p className="text-sm text-[#4A463E] mt-1">
                          Send this booking to WhatsApp {COMPANY.phoneDisplay} for immediate carrier pricing and pickup confirmation.
                        </p>
                      </div>
                    </div>

                    <pre className="whitespace-pre-wrap rounded-xl bg-[#0B0B0D] p-4 text-xs leading-relaxed text-white/90 font-mono">
                      {bookingMsg}
                    </pre>

                    <div className="flex flex-wrap gap-3">
                      <a
                        href={getWhatsAppUrl(bookingMsg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F9D55] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#198246] transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Confirm Booking on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setBookingMsg(null)}
                        className="rounded-lg border border-[#D5CFC2] px-5 py-3.5 text-sm font-medium text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer"
                      >
                        Edit Booking
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="border-b border-[#EFECE4] pb-4">
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#0B0B0D]">
                        Book Car Transport
                      </h2>
                      <p className="text-sm text-[#5A5448] mt-1">
                        Submit pickup and destination details to get your exact carrier quote on WhatsApp.
                      </p>
                    </div>

                    {error && (
                      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                        {error}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Pickup State
                        </label>
                        <select
                          value={pickupState}
                          onChange={(e) => setPickupState(e.target.value)}
                          className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        >
                          {NIGERIAN_STATES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Pickup City / Area
                        </label>
                        <input
                          type="text"
                          value={pickupCity}
                          onChange={(e) => setPickupCity(e.target.value)}
                          placeholder="e.g. Lekki, Apapa Port, Ikeja"
                          className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Delivery State
                        </label>
                        <select
                          value={deliveryState}
                          onChange={(e) => setDeliveryState(e.target.value)}
                          className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        >
                          {NIGERIAN_STATES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Delivery City / Area
                        </label>
                        <input
                          type="text"
                          value={deliveryCity}
                          onChange={(e) => setDeliveryCity(e.target.value)}
                          placeholder="e.g. Maitama, GRA Phase 2"
                          className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Car Type
                        </label>
                        <select
                          value={carType}
                          onChange={(e) => setCarType(e.target.value)}
                          className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        >
                          {CAR_TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Preferred Move Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={moveDate}
                          onChange={(e) => setMoveDate(e.target.value)}
                          className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] tabular-nums focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Car Make / Model (Optional)
                        </label>
                        <input
                          type="text"
                          value={carModel}
                          onChange={(e) => setCarModel(e.target.value)}
                          placeholder="e.g. 2021 Lexus RX 350"
                          className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Carrier Option
                        </label>
                        <select
                          value={carrierMode}
                          onChange={(e) => setCarrierMode(e.target.value)}
                          className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        >
                          {CARRIER_MODES.map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Your Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Phone / WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="e.g. 08064212830"
                          className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="gold-button w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg px-7 py-3.5 text-sm font-semibold cursor-pointer"
                    >
                      Submit Transport Request to WhatsApp
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Popular Corridors Table */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl bg-[#0B0B0D] text-white border border-[#D4AF37]/25 overflow-hidden">
                <div className="px-6 py-5 border-b border-white/10">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                    Frequent Corridors
                  </p>
                  <h3 className="text-2xl font-bold text-white mt-1">
                    Popular Car Transport Routes
                  </h3>
                </div>
                <div className="divide-y divide-white/10">
                  {POPULAR_CAR_ROUTES.map((route) => (
                    <div
                      key={`${route.from}-${route.to}`}
                      className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {route.from} → {route.to}
                        </p>
                        <p className="text-xs text-white/60 mt-0.5">{route.type}</p>
                      </div>
                      <span className="font-mono text-xs text-[#D4AF37] tabular-nums whitespace-nowrap">
                        {route.duration}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="px-6 py-4 bg-[#141418] border-t border-white/10">
                  <p className="text-xs text-white/65 leading-relaxed">
                    Need a different state or direct port pickup (Apapa / Tin Can)? Enter any Nigerian state in the form — we cover all 36 states plus FCT.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

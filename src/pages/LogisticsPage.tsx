import { useState, type FormEvent } from 'react';
import {
  Check,
  MessageCircle,
  Phone,
  ArrowRight,
  CheckCircle2,
  Truck,
} from 'lucide-react';
import {
  COMPANY,
  LOGISTICS_SERVICES,
  NIGERIAN_STATES,
  TEL_LINK,
  getWhatsAppUrl,
} from '../data/jacyson';

export function LogisticsPage() {
  const [serviceType, setServiceType] = useState(LOGISTICS_SERVICES[0].title);
  const [pickup, setPickup] = useState('Lagos');
  const [destination, setDestination] = useState('FCT - Abuja');
  const [cargoType, setCargoType] = useState('');
  const [weight, setWeight] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [quoteMsg, setQuoteMsg] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !cargoType.trim()) {
      setError('Please enter your name, phone number, and cargo description.');
      return;
    }
    setError('');
    const msg = [
      `Hello ${COMPANY.name} (Logistics & Delivery Desk),`,
      `I would like a quote for the following shipment:`,
      ``,
      `Service: ${serviceType}`,
      `Pickup State: ${pickup}`,
      `Delivery State: ${destination}`,
      `Cargo / Item: ${cargoType.trim()}`,
      weight.trim() ? `Est. Weight / Quantity: ${weight.trim()}` : null,
      `Name: ${fullName.trim()}`,
      `Phone: ${phone.trim()}`,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    setQuoteMsg(msg);
  };

  return (
    <div>
      {/* Platform Header */}
      <section className="bg-[#0B0B0D] text-white border-b border-[#D4AF37]/25">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                Jacyson Freight &amp; Delivery Platform
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-white">
                Logistics &amp; Delivery Across Nigeria
              </h1>
              <p className="text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed">
                From urgent interstate parcels to 40-ton industrial haulage,
                seaport clearing &amp; forwarding, and guarded warehousing — we
                handle every mile with care and speed.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <a
                href="#logistics-quote"
                className="gold-button inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold whitespace-nowrap"
              >
                <Truck className="h-4 w-4" />
                Request Quote
              </a>
              <a
                href={TEL_LINK}
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
              >
                <Phone className="h-4 w-4" />
                Call Dispatch
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="bg-[#F7F5F0] text-[#0B0B0D] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {LOGISTICS_SERVICES.map((service) => (
              <article
                key={service.index}
                className="flex flex-col justify-between rounded-2xl bg-white border border-[#E5DFD2] p-7 lg:p-8"
              >
                <div>
                  <p className="font-mono text-sm font-medium text-[#80610B] tabular-nums mb-3">
                    {service.index}. Service Division
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0B0B0D]">
                    {service.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#4A463E] mt-3 leading-relaxed">
                    {service.summary}
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {service.details.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2.5 text-sm text-[#2D2A24]"
                      >
                        <Check className="h-4 w-4 text-[#80610B] shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-5 border-t border-[#ECE7DC] flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setServiceType(service.title);
                      document.getElementById('logistics-quote')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="rounded-lg bg-[#0B0B0D] px-4 py-2.5 text-xs font-semibold text-[#D4AF37] hover:bg-[#1E1E24] transition-colors cursor-pointer"
                  >
                    Fill Quote Form
                  </button>
                  <a
                    href={getWhatsAppUrl(service.waMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#D5CFC2] px-4 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:border-[#0B0B0D] transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#1F9D55]" />
                    WhatsApp Inquiry
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated Logistics Quote Form */}
      <section id="logistics-quote" className="bg-white text-[#0B0B0D] py-16 lg:py-24 border-t border-[#E5DFD2]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80610B]">
                Logistics Quote Desk
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#0B0B0D]">
                Get a Freight or Delivery Quote
              </h2>
              <p className="text-base text-[#4A463E] leading-relaxed">
                Tell us what you are moving, where it is picking up, and where it
                needs to land. Our dispatch desk replies promptly on WhatsApp with
                pricing and pickup timing.
              </p>

              <div className="rounded-2xl bg-[#0B0B0D] text-white p-6 space-y-3 border border-[#D4AF37]/25">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                  Need Urgent Dispatch?
                </p>
                <p className="font-mono text-2xl font-semibold tabular-nums text-white">
                  {COMPANY.phoneDisplay}
                </p>
                <p className="text-sm text-white/70">{COMPANY.hours}</p>
                <a
                  href={TEL_LINK}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#D4AF37] hover:underline pt-1"
                >
                  <Phone className="h-4 w-4" />
                  Call Dispatch Directly
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#E5DFD2] bg-[#FAF9F6] p-6 sm:p-8">
                {quoteMsg ? (
                  <div className="space-y-5">
                    <div className="flex items-start gap-3 rounded-xl bg-white p-4 border border-[#E5DFD2]">
                      <CheckCircle2 className="h-5 w-5 text-[#1F7A44] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-sans font-semibold text-base text-[#0B0B0D]">
                          Logistics Quote Prepared
                        </h3>
                        <p className="text-sm text-[#4A463E] mt-1">
                          Send this message to WhatsApp {COMPANY.phoneDisplay} to receive
                          your delivery rate and pickup schedule.
                        </p>
                      </div>
                    </div>

                    <pre className="whitespace-pre-wrap rounded-xl bg-[#0B0B0D] p-4 text-xs leading-relaxed text-white/90 font-mono">
                      {quoteMsg}
                    </pre>

                    <div className="flex flex-wrap gap-3">
                      <a
                        href={getWhatsAppUrl(quoteMsg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F9D55] px-6 py-3 text-sm font-semibold text-white hover:bg-[#198246] transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Send Quote on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setQuoteMsg(null)}
                        className="rounded-lg border border-[#D5CFC2] bg-white px-5 py-3 text-sm font-medium text-[#0B0B0D] hover:bg-[#F2EFE7] transition-colors cursor-pointer"
                      >
                        Modify Request
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                        {error}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                        Logistics Service
                      </label>
                      <select
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        className="w-full rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                      >
                        {LOGISTICS_SERVICES.map((s) => (
                          <option key={s.index} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Pickup State
                        </label>
                        <select
                          value={pickup}
                          onChange={(e) => setPickup(e.target.value)}
                          className="w-full rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        >
                          {NIGERIAN_STATES.map((state) => (
                            <option key={state} value={state}>
                              {state}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Delivery State
                        </label>
                        <select
                          value={destination}
                          onChange={(e) => setDestination(e.target.value)}
                          className="w-full rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        >
                          {NIGERIAN_STATES.map((state) => (
                            <option key={state} value={state}>
                              {state}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Cargo / Goods Description *
                        </label>
                        <input
                          type="text"
                          required
                          value={cargoType}
                          onChange={(e) => setCargoType(e.target.value)}
                          placeholder="e.g. 20ft container, electronics, pallets"
                          className="w-full rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Estimated Weight / Quantity
                        </label>
                        <input
                          type="text"
                          value={weight}
                          onChange={(e) => setWeight(e.target.value)}
                          placeholder="e.g. 15 tons or 40 cartons"
                          className="w-full rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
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
                          className="w-full rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                        Special Handling Notes
                      </label>
                      <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Fragile cargo, target delivery date, or port terminal details..."
                        className="w-full rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="gold-button w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg px-7 py-3.5 text-sm font-semibold cursor-pointer"
                    >
                      Get Logistics Quote on WhatsApp
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

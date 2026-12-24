import { Check, MessageCircle, Phone } from 'lucide-react';
import { AUTO_SERVICES, COMPANY, TEL_LINK, getWhatsAppUrl } from '../data/jacyson';

export function AutoServicesPage() {
  return (
    <div>
      {/* Header */}
      <section className="bg-[#0B0B0D] text-white border-b border-[#D4AF37]/30">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
              Jacyson Auto Care &amp; Documentation
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight">
              Professional Auto Services &amp; Vehicle Papers
            </h1>
            <p className="text-base sm:text-lg text-white/75 leading-relaxed">
              From thorough pre-purchase inspections before you pay for a car, to
              routine servicing, engine repairs, and authentic vehicle registration
              and renewals handled without stress.
            </p>
          </div>
        </div>
      </section>

      {/* Services Cards */}
      <section className="bg-[#F7F5F0] text-[#0B0B0D] py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {AUTO_SERVICES.map((service) => (
              <article
                key={service.index}
                className="flex flex-col justify-between rounded-2xl bg-white border border-[#E5DFD2] p-7 lg:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="font-mono text-sm font-medium text-[#80610B] tabular-nums">
                      {service.index}. Auto Service
                    </span>
                    <span className="text-xs font-medium text-[#5A5448]">
                      Typical turnaround: {service.turnaround}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0B0B0D]">
                    {service.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#4A463E] mt-3 leading-relaxed">
                    {service.summary}
                  </p>

                  <ul className="mt-6 space-y-2.5">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#2D2A24]"
                      >
                        <Check className="h-4 w-4 text-[#80610B] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-5 border-t border-[#EFECE4] flex flex-wrap gap-3">
                  <a
                    href={getWhatsAppUrl(service.waMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1F9D55] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#198246] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Book on WhatsApp
                  </a>
                  <a
                    href={TEL_LINK}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#D5CFC2] px-4 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:border-[#0B0B0D] transition-colors whitespace-nowrap"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call Desk
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Direct Booking CTA */}
          <div className="mt-12 rounded-2xl bg-[#0B0B0D] text-white p-7 sm:p-9 border border-[#D4AF37]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                Need Papers or Urgent Inspection?
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mt-1.5">
                Speak directly with our auto desk today
              </h3>
              <p className="text-sm text-white/75 mt-2 leading-relaxed">
                Send your vehicle make, model, plate number, or inspection location to
                WhatsApp {COMPANY.phoneDisplay} for immediate pricing and turnaround time.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={getWhatsAppUrl('Hello Jacyson Auto Services, I need help booking car inspection, servicing, repairs, or vehicle papers.')}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-button inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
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
        </div>
      </section>
    </div>
  );
}

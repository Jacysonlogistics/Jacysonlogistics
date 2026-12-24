import { Phone, MessageCircle, Mail, ShieldCheck, Compass, Handshake } from 'lucide-react';
import { COMPANY, TEL_LINK, getWhatsAppUrl, type PageId } from '../data/jacyson';
import { BrandLogo } from '../components/BrandLogo';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: 'Integrity in Every Transaction',
    description:
      'Whether clearing a container, selling a family SUV, or renewing vehicle papers, we deal transparently with genuine documentation.',
  },
  {
    icon: Compass,
    title: 'Nationwide Execution',
    description:
      'Our logistics corridors and car carrier network connect major commercial hubs and emerging cities across all 36 states plus FCT.',
  },
  {
    icon: Handshake,
    title: 'Personal Accountability',
    description:
      'Clients deal directly with our leadership team by phone and WhatsApp — no anonymous ticket queues or shifting responsibility.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div>
      {/* Masthead */}
      <section className="bg-[#0B0B0D] text-white border-b border-[#D4AF37]/30">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                About {COMPANY.name}
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight">
                Driven by Trust. Built for Nigeria’s Roads &amp; Trade.
              </h1>
              <p className="text-base sm:text-lg text-white/75 leading-relaxed max-w-2xl">
                {COMPANY.name} brings freight logistics, car dealership services,
                insured vehicle transportation, and auto care under one dependable roof —
                guided by a simple promise: <em>{COMPANY.tagline}</em>.
              </p>
            </div>
            <div className="lg:col-span-5 flex lg:justify-end">
              <BrandLogo variant="about" />
            </div>
          </div>
        </div>
      </section>

      {/* Owner Profile & Story */}
      <section className="bg-white text-[#0B0B0D] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#0B0B0D] text-white p-8 border border-[#D4AF37]/35 space-y-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#A68216] text-[#0B0B0D] font-display text-2xl font-bold">
                  OO
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                    {COMPANY.ownerRole}
                  </p>
                  <h2 className="text-3xl font-bold text-white mt-1.5">
                    {COMPANY.owner}
                  </h2>
                </div>
                <p className="text-sm text-white/75 leading-relaxed">
                  Under the direct leadership of {COMPANY.owner}, {COMPANY.name} was
                  founded to eliminate the delays, hidden fees, and uncertainty people
                  often face when shipping goods, buying or selling vehicles, moving cars
                  interstate, or sorting authentic vehicle documents in Nigeria.
                </p>
                <div className="pt-4 border-t border-white/10 space-y-2.5 text-sm">
                  <a
                    href={TEL_LINK}
                    className="flex items-center gap-2.5 text-[#D4AF37] hover:underline font-mono tabular-nums"
                  >
                    <Phone className="h-4 w-4 shrink-0" />
                    {COMPANY.phoneDisplay}
                  </a>
                  <a
                    href={`mailto:${COMPANY.email}`}
                    className="flex items-center gap-2.5 text-white/85 hover:text-[#D4AF37] transition-colors break-all"
                  >
                    <Mail className="h-4 w-4 text-[#D4AF37] shrink-0" />
                    {COMPANY.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80610B]">
                  Our Story
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#0B0B0D] mt-2">
                  One reliable partner for freight and mobility
                </h2>
              </div>

              <div className="space-y-4 text-base text-[#3A362E] leading-relaxed">
                <p>
                  Too often, businesses and private car owners have to juggle separate
                  agents — one for port clearing, another for interstate haulage, a
                  different dealer for car purchases, and another office for paperwork.
                  Jacyson Logistics &amp; Auto Services unites all five workflows under one
                  accountable company.
                </p>
                <p>
                  Every division — from heavy-duty haulage and nationwide courier
                  dispatch to our Buy Cars market, Sell Your Car desk, insured Move Cars
                  carrier network, and Auto Services unit — operates with clear pricing,
                  direct WhatsApp communication, and verified documentation.
                </p>
              </div>

              <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-[#E5DFD2]">
                <div>
                  <p className="font-mono text-2xl font-bold text-[#80610B] tabular-nums">36 + FCT</p>
                  <p className="text-xs text-[#5A5448] mt-1">States covered nationwide</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#80610B] tabular-nums">5 Divisions</p>
                  <p className="text-xs text-[#5A5448] mt-1">Integrated service platforms</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#80610B] tabular-nums">Direct Line</p>
                  <p className="text-xs text-[#5A5448] mt-1">Owner-supervised support</p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={getWhatsAppUrl(`Hello ${COMPANY.owner} / ${COMPANY.name}, I would like to connect regarding your services.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-button inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  Connect on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="rounded-lg border border-[#0B0B0D] px-5 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#0B0B0D] hover:text-[#D4AF37] transition-colors cursor-pointer whitespace-nowrap"
                >
                  View Contact Page
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operating Principles */}
      <section className="bg-[#F7F5F0] text-[#0B0B0D] py-16 lg:py-20 border-t border-[#E5DFD2]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white border border-[#E5DFD2] p-7 space-y-4"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0B0B0D] text-[#D4AF37]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0B0B0D]">{item.title}</h3>
                  <p className="text-sm text-[#4A463E] leading-relaxed">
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

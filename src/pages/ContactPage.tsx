import { useState, type FormEvent } from 'react';
import { Phone, MessageCircle, Mail, Clock, MapPin, CheckCircle2, ArrowRight } from 'lucide-react';
import { COMPANY, TEL_LINK, getMailtoUrl, getWhatsAppUrl } from '../data/jacyson';

export function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [prepared, setPrepared] = useState<{ subject: string; body: string } | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError('Please enter your name, phone number, and message.');
      return;
    }
    setError('');
    const subject = `${topic} — ${name.trim()} (${COMPANY.name})`;
    const body = [
      `Hello ${COMPANY.name},`,
      ``,
      `Topic: ${topic}`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      ``,
      `Message:`,
      message.trim(),
    ].join('\n');
    setPrepared({ subject, body });
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-[#0B0B0D] text-white border-b border-[#D4AF37]/30">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
              Contact {COMPANY.name}
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight">
              Reach Our Team Directly
            </h1>
            <p className="text-base sm:text-lg text-white/75 leading-relaxed">
              Call, chat on WhatsApp, or email us directly for fast logistics quotes,
              vehicle inquiries, car transport bookings, or auto documentation.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Channels + Inquiry Form */}
      <section className="bg-[#F7F5F0] text-[#0B0B0D] py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* Call */}
            <a
              href={TEL_LINK}
              className="group rounded-2xl bg-white border border-[#E5DFD2] p-7 hover:border-[#C9A227] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0B0B0D] text-[#D4AF37] mb-5">
                  <Phone className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#80610B]">
                  Call Directly
                </p>
                <p className="font-mono text-2xl font-bold text-[#0B0B0D] tabular-nums mt-1">
                  {COMPANY.phoneDisplay}
                </p>
                <p className="text-sm text-[#5A5448] mt-2">
                  Tap to dial {COMPANY.phoneIntl} from your phone.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B0B0D] group-hover:text-[#80610B]">
                Call Now <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </a>

            {/* WhatsApp */}
            <a
              href={getWhatsAppUrl('Hello Jacyson Logistics & Auto Services, I am reaching out via your Contact page.')}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl bg-white border border-[#E5DFD2] p-7 hover:border-[#1F9D55] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#1F9D55] text-white mb-5">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1F7A44]">
                  WhatsApp Desk
                </p>
                <p className="font-mono text-2xl font-bold text-[#0B0B0D] tabular-nums mt-1">
                  {COMPANY.phoneDisplay}
                </p>
                <p className="text-sm text-[#5A5448] mt-2">
                  Fastest way to receive quotes, photos, and dispatch updates.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F7A44]">
                Chat on WhatsApp <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </a>

            {/* Email */}
            <a
              href={`mailto:${COMPANY.email}`}
              className="group rounded-2xl bg-white border border-[#E5DFD2] p-7 hover:border-[#C9A227] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0B0B0D] text-[#D4AF37] mb-5">
                  <Mail className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#80610B]">
                  Email Address
                </p>
                <p className="text-base sm:text-lg font-bold text-[#0B0B0D] mt-1 break-all sm:break-words leading-snug">
                  {COMPANY.email}
                </p>
                <p className="text-sm text-[#5A5448] mt-2">
                  Ideal for corporate contracts, haulage briefs, and car photos.
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B0B0D] group-hover:text-[#80610B]">
                Send Email <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 rounded-2xl bg-[#0B0B0D] text-white p-8 border border-[#D4AF37]/25 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                  Office &amp; Coverage
                </p>
                <h2 className="text-2xl font-bold text-white mt-1">
                  {COMPANY.name}
                </h2>
              </div>

              <div className="space-y-4 text-sm text-white/80">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#D4AF37] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-white">Coverage Area</p>
                    <p className="text-white/70 mt-0.5">{COMPANY.headquarters}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-[#D4AF37] shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-white">Operating Hours</p>
                    <p className="text-white/70 mt-0.5">{COMPANY.hours}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#D4AF37] shrink-0 mt-1" />
                  <div className="min-w-0">
                    <p className="font-semibold text-white">Official Email</p>
                    <a
                      href={`mailto:${COMPANY.email}`}
                      className="text-white/80 hover:text-[#D4AF37] transition-colors mt-0.5 inline-block break-all"
                    >
                      {COMPANY.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-xs text-white/60">Owner &amp; Principal Contact</p>
                <p className="text-base font-semibold text-[#D4AF37] mt-0.5">
                  {COMPANY.owner}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E5DFD2] p-6 sm:p-8">
              {prepared ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-3 rounded-xl bg-[#F7F5F0] p-4 border border-[#E5DFD2]">
                    <CheckCircle2 className="h-5 w-5 text-[#1F7A44] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-sans text-base font-bold text-[#0B0B0D]">
                        Message Ready to Send
                      </h3>
                      <p className="text-sm text-[#4A463E] mt-1">
                        Choose WhatsApp or Email below to send your message directly to our team.
                      </p>
                    </div>
                  </div>

                  <pre className="whitespace-pre-wrap rounded-xl bg-[#0B0B0D] p-4 text-xs leading-relaxed text-white/90 font-mono">
                    {prepared.body}
                  </pre>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={getWhatsAppUrl(prepared.body)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#1F9D55] px-5 py-3 text-sm font-semibold text-white hover:bg-[#198246] transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send on WhatsApp
                    </a>
                    <a
                      href={getMailtoUrl(prepared.subject, prepared.body)}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0B0B0D] px-5 py-3 text-sm font-semibold text-[#D4AF37] hover:bg-[#1E1E24] transition-colors"
                    >
                      <Mail className="h-4 w-4" />
                      Send via Email
                    </a>
                    <button
                      type="button"
                      onClick={() => setPrepared(null)}
                      className="rounded-lg border border-[#D5CFC2] px-4 py-3 text-sm font-medium text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="border-b border-[#EFECE4] pb-4">
                    <h2 className="text-2xl font-bold text-[#0B0B0D]">Send a Message</h2>
                    <p className="text-sm text-[#5A5448] mt-1">
                      Submit your inquiry to dispatch via WhatsApp or Email.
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
                        Full Name *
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

                  <div>
                    <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                      Topic
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Logistics & Delivery Quote">Logistics &amp; Delivery Quote</option>
                      <option value="Buying a Car">Buying a Car</option>
                      <option value="Selling My Car">Selling My Car</option>
                      <option value="Moving / Transporting a Car">Moving / Transporting a Car</option>
                      <option value="Auto Services / Vehicle Papers">Auto Services / Vehicle Papers</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                      Message *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help you today?"
                      className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="gold-button inline-flex items-center gap-2 rounded-lg px-7 py-3.5 text-sm font-semibold cursor-pointer"
                  >
                    Prepare Message
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

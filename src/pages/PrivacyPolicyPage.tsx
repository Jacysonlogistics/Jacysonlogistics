import { Mail, Phone, Globe, MessageCircle } from 'lucide-react';
import { COMPANY, TEL_LINK, getWhatsAppUrl } from '../data/jacyson';

export function PrivacyPolicyPage() {
  return (
    <div>
      {/* Masthead */}
      <section className="bg-[#0B0B0D] text-white border-b border-[#D4AF37]/30">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
              {COMPANY.name}
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold text-white leading-tight">
              Privacy Policy for Jacyson Logistics
            </h1>
            <p className="text-base sm:text-lg text-white/75 leading-relaxed">
              Jacyson Logistics respects your privacy. This policy explains how we collect and
              use information when you use our website and mobile app.
            </p>
          </div>
        </div>
      </section>

      {/* Policy Content */}
      <section className="bg-[#F7F5F0] text-[#0B0B0D] py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <article className="rounded-2xl bg-white border border-[#E5DFD2] p-6 sm:p-10 lg:p-12 space-y-8 shadow-xs">
            <section className="space-y-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B0B0D]">
                Information we collect
              </h2>
              <p className="text-sm sm:text-base text-[#3A362E] leading-relaxed">
                When you contact us, request a quote, book a service, buy or sell a car, or
                arrange delivery, we may collect your name, phone number, email address, pickup
                and delivery addresses, vehicle or cargo details, and other information you
                provide.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-[#EFECE4]">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B0B0D]">
                How we use information
              </h2>
              <p className="text-sm sm:text-base text-[#3A362E] leading-relaxed">
                We use your information to respond to enquiries, provide logistics, cargo,
                container, vehicle transport, car sales and auto services, arrange pickup and
                delivery, send service updates, and improve our services.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-[#EFECE4]">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B0B0D]">
                Sharing information
              </h2>
              <p className="text-sm sm:text-base text-[#3A362E] leading-relaxed">
                We may share necessary information with drivers, delivery partners, clearing
                agents, payment providers, and other service providers involved in completing
                your request. We do not sell your personal information.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-[#EFECE4]">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B0B0D]">
                WhatsApp and phone contact
              </h2>
              <p className="text-sm sm:text-base text-[#3A362E] leading-relaxed">
                If you contact us through WhatsApp or phone, your information will also be
                subject to the privacy policy of that service provider.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-[#EFECE4]">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B0B0D]">
                Data security
              </h2>
              <p className="text-sm sm:text-base text-[#3A362E] leading-relaxed">
                We take reasonable steps to protect your information from unauthorized access,
                loss, or misuse.
              </p>
            </section>

            <section className="space-y-2.5 pt-6 border-t border-[#EFECE4]">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B0B0D]">
                Your choices
              </h2>
              <p className="text-sm sm:text-base text-[#3A362E] leading-relaxed">
                You may contact us to request access to, correction of, or deletion of your
                personal information, subject to legal and business record requirements.
              </p>
            </section>

            <section className="space-y-4 pt-6 border-t border-[#EFECE4]">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B0B0D]">
                Contact us
              </h2>
              <div className="rounded-xl bg-[#FAF9F6] border border-[#E5DFD2] p-5 sm:p-6 space-y-3 text-sm sm:text-base text-[#3A362E]">
                <p className="font-bold text-[#0B0B0D] text-base sm:text-lg">
                  Jacyson Logistics
                </p>
                <div className="flex items-start gap-2.5 min-w-0">
                  <Globe className="h-4 w-4 text-[#80610B] shrink-0 mt-1" />
                  <p className="min-w-0 break-all sm:break-words">
                    Website:{' '}
                    <a
                      href="https://www.jacysonlogistics.com"
                      className="font-medium text-[#80610B] hover:underline"
                    >
                      https://www.jacysonlogistics.com
                    </a>
                  </p>
                </div>
                <div className="flex items-start gap-2.5 min-w-0">
                  <Mail className="h-4 w-4 text-[#80610B] shrink-0 mt-1" />
                  <p className="min-w-0 break-all sm:break-words">
                    Email:{' '}
                    <a
                      href={`mailto:${COMPANY.email}`}
                      className="font-medium text-[#80610B] hover:underline"
                    >
                      {COMPANY.email}
                    </a>
                  </p>
                </div>
                <div className="flex items-start gap-2.5 min-w-0">
                  <Phone className="h-4 w-4 text-[#80610B] shrink-0 mt-1" />
                  <p className="min-w-0">
                    Phone/WhatsApp:{' '}
                    <a
                      href={TEL_LINK}
                      className="font-mono font-semibold text-[#80610B] hover:underline tabular-nums"
                    >
                      {COMPANY.phoneDisplay}
                    </a>{' '}
                    <a
                      href={getWhatsAppUrl('Hello Jacyson Logistics, I have a question about your Privacy Policy.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-[#156C39] hover:underline whitespace-nowrap"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </p>
                </div>
              </div>
            </section>
          </article>
        </div>
      </section>
    </div>
  );
}

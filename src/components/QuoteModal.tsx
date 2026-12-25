import { useEffect, useState, type FormEvent } from 'react';
import { X, MessageCircle, Phone, CheckCircle2, ArrowRight } from 'lucide-react';
import { COMPANY, TEL_LINK, getWhatsAppUrl } from '../data/jacyson';
import { useCategories } from '../context/CategoriesContext';

interface QuoteModalProps {
  open: boolean;
  onClose: () => void;
  initialService?: string;
}

export function QuoteModal({ open, onClose, initialService }: QuoteModalProps) {
  const { activeCategories } = useCategories();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(initialService || '');
  const [route, setRoute] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialService) {
      setService(initialService);
    } else if (activeCategories.length > 0) {
      setService((prev) =>
        activeCategories.some((cat) => cat.name === prev) ? prev : activeCategories[0].name
      );
    }
  }, [open, initialService, activeCategories]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Please enter your name and phone number so we can prepare your quote.');
      return;
    }
    setError('');
    const message = [
      `Hello ${COMPANY.name}, I would like to request a quote.`,
      ``,
      `Service: ${service}`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      route.trim() ? `Route / Location: ${route.trim()}` : null,
      details.trim() ? `Details: ${details.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    setSubmittedMessage(message);
  };

  const resetAndClose = () => {
    setSubmittedMessage(null);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white text-[#0B0B0D] shadow-2xl border border-[#D4AF37]/30 overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0B0B0D] text-white border-b border-[#D4AF37]/30">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#D4AF37]">
              Direct Quote Desk
            </p>
            <h2 id="quote-modal-title" className="text-xl font-semibold mt-0.5 text-white">
              Get a Fast Quote
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close quote form"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-white/80 hover:text-[#D4AF37] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {submittedMessage ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3 rounded-xl bg-[#F7F5F0] p-4 border border-[#E5DFD2]">
                <CheckCircle2 className="h-5 w-5 text-[#1F7A44] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-sans text-base font-semibold text-[#0B0B0D]">
                    Your quote request is ready to send
                  </h3>
                  <p className="text-sm text-[#4A463E] mt-1">
                    Tap the WhatsApp button below to send these exact details to our team at{' '}
                    <span className="font-mono font-medium text-[#0B0B0D]">{COMPANY.phoneDisplay}</span>.
                  </p>
                </div>
              </div>

              <pre className="whitespace-pre-wrap rounded-xl bg-[#0B0B0D] p-4 text-xs leading-relaxed text-white/90 font-mono border border-[#2B261B]">
                {submittedMessage}
              </pre>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={getWhatsAppUrl(submittedMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F9D55] px-5 py-3 text-sm font-semibold text-white hover:bg-[#198246] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setSubmittedMessage(null)}
                  className="inline-flex items-center justify-center rounded-lg border border-[#D4CFC4] px-4 py-3 text-sm font-medium text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Edit Details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                  Category / Service Needed
                </label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                >
                  {activeCategories.length === 0 ? (
                    <option value="General Inquiry">General Inquiry</option>
                  ) : (
                    activeCategories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Adebayo Ogunleye"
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
                  Pickup & Delivery Location
                </label>
                <input
                  type="text"
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  placeholder="e.g. Lagos to Abuja"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                  Additional Details
                </label>
                <textarea
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Share cargo weight, vehicle model, preferred date, or service request..."
                  className="w-full rounded-lg border border-[#D5CFC2] bg-white px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25 resize-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="submit"
                  className="gold-button flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  Prepare WhatsApp Quote
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={TEL_LINK}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#0B0B0D] px-4 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#0B0B0D] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
                >
                  <Phone className="h-4 w-4" />
                  Call Now
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

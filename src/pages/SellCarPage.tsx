import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Upload,
  X,
  MessageCircle,
  Mail,
  CheckCircle2,
  Copy,
  Check,
  ArrowRight,
} from 'lucide-react';
import {
  COMPANY,
  NIGERIAN_STATES,
  getMailtoUrl,
  getWhatsAppUrl,
  type PageId,
} from '../data/jacyson';

interface SellCarPageProps {
  onNavigate: (page: PageId) => void;
}

interface PhotoPreview {
  name: string;
  url: string;
  sizeKb: number;
}

const CONDITIONS = [
  'Foreign Used (Tokunbo)',
  'Nigerian Used — Excellent',
  'Nigerian Used — Good',
  'Nigerian Used — Needs Minor Repair',
  'Brand New',
];

export function SellCarPage({ onNavigate }: SellCarPageProps) {
  const [sellerName, setSellerName] = useState('');
  const [phone, setPhone] = useState('');
  const [brandModel, setBrandModel] = useState('');
  const [year, setYear] = useState('2020');
  const [condition, setCondition] = useState(CONDITIONS[1]);
  const [location, setLocation] = useState('Lagos');
  const [askingPrice, setAskingPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [error, setError] = useState('');
  const [prepared, setPrepared] = useState<{ subject: string; body: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const next = files.slice(0, 8 - photos.length).map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
    }));
    setPhotos((prev) => [...prev, ...next]);
    e.target.value = '';
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!sellerName.trim() || !phone.trim() || !brandModel.trim() || !askingPrice.trim()) {
      setError('Please complete your name, phone number, car brand/model, and asking price.');
      return;
    }
    setError('');
    const photoNames = photos.length
      ? photos.map((p) => p.name).join(', ')
      : 'Will share photos in chat/email';

    const subject = `Car For Sale: ${year} ${brandModel.trim()} (${askingPrice.trim()}) — ${sellerName.trim()}`;
    const body = [
      `Hello ${COMPANY.name},`,
      `I would like to sell my car through your Sell Your Car platform.`,
      ``,
      `Seller Name: ${sellerName.trim()}`,
      `Phone / WhatsApp: ${phone.trim()}`,
      `Car Brand & Model: ${brandModel.trim()}`,
      `Year: ${year}`,
      `Condition: ${condition}`,
      `Location: ${location}`,
      `Asking Price: ${askingPrice.trim()}`,
      `Selected Photos (${photos.length}): ${photoNames}`,
      notes.trim() ? `Additional Details: ${notes.trim()}` : null,
      ``,
      `Please contact me with your valuation and next steps.`,
    ]
      .filter(Boolean)
      .join('\n');

    setPrepared({ subject, body });
  };

  const handleCopy = async () => {
    if (!prepared) return;
    try {
      await navigator.clipboard.writeText(prepared.body);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      {/* Separate Platform Header */}
      <section className="bg-[#0B0B0D] text-white border-b border-[#D4AF37]/30">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                Jacyson Car Selling Platform
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight">
                Sell Your Car Fast &amp; Safely
              </h1>
              <p className="text-base text-white/75 leading-relaxed">
                Submit your vehicle details and photos below to send directly to our
                buying desk on WhatsApp ({COMPANY.phoneDisplay}) and Email ({COMPANY.email}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('buy-cars')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/50 px-5 py-2.5 text-xs font-semibold text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
            >
              Browse Cars For Sale
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* 3-Step Strip */}
      <section className="bg-[#141418] text-white border-b border-[#2B261B]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1">
            <p className="font-mono text-xs text-[#D4AF37]">01. Submit Vehicle Details</p>
            <p className="text-sm text-white/80">
              Share your make, model, condition, asking price, and vehicle photos.
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-mono text-xs text-[#D4AF37]">02. Fair Valuation &amp; Inspection</p>
            <p className="text-sm text-white/80">
              Our desk reviews your car and responds on WhatsApp or email quickly.
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-mono text-xs text-[#D4AF37]">03. Direct Payment &amp; Pickup</p>
            <p className="text-sm text-white/80">
              Verified documentation, secure payment, and arranged pickup across Nigeria.
            </p>
          </div>
        </div>
      </section>

      {/* Selling Form Platform */}
      <section className="bg-[#F7F5F0] text-[#0B0B0D] py-12 lg:py-20">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-white border border-[#E5DFD2] p-6 sm:p-10 shadow-xs">
            {prepared ? (
              <div className="space-y-6">
                <div className="flex items-start gap-3 rounded-xl bg-[#F7F5F0] p-5 border border-[#E5DFD2]">
                  <CheckCircle2 className="h-6 w-6 text-[#1F7A44] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-sans text-xl font-bold text-[#0B0B0D]">
                      Car Listing Ready to Dispatch
                    </h2>
                    <p className="text-sm text-[#4A463E] mt-1 leading-relaxed">
                      Send your vehicle summary to both WhatsApp{' '}
                      <span className="font-mono font-semibold text-[#0B0B0D]">{COMPANY.phoneDisplay}</span>{' '}
                      and Email{' '}
                      <span className="font-semibold text-[#0B0B0D]">{COMPANY.email}</span>.
                      {photos.length > 0 && (
                        <> Please attach your {photos.length} selected photo{photos.length > 1 ? 's' : ''} inside the WhatsApp chat or email composer.</>
                      )}
                    </p>
                  </div>
                </div>

                {photos.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {photos.map((photo, idx) => (
                      <div key={photo.url} className="aspect-[4/3] rounded-lg overflow-hidden border border-[#E5DFD2]">
                        <img src={photo.url} alt={`Uploaded car photo ${idx + 1}`} className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}

                <pre className="whitespace-pre-wrap rounded-xl bg-[#0B0B0D] p-5 text-xs leading-relaxed text-white/90 font-mono">
                  {prepared.body}
                </pre>

                <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                  <a
                    href={getWhatsAppUrl(prepared.body)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F9D55] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#198246] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send to WhatsApp ({COMPANY.phoneDisplay})
                  </a>
                  <a
                    href={getMailtoUrl(prepared.subject, prepared.body)}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B0B0D] px-6 py-3.5 text-sm font-semibold text-[#D4AF37] hover:bg-[#1E1E24] transition-colors whitespace-nowrap"
                  >
                    <Mail className="h-4 w-4" />
                    Send via Email
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D5CFC2] px-5 py-3.5 text-sm font-medium text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copied ? <Check className="h-4 w-4 text-[#1F7A44]" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied' : 'Copy Details'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPrepared(null)}
                  className="text-sm font-semibold text-[#80610B] hover:underline cursor-pointer"
                >
                  Edit listing details
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="border-b border-[#EFECE4] pb-5">
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0B0B0D]">
                    Car Submission Form
                  </h2>
                  <p className="text-sm text-[#5A5448] mt-1">
                    Provide accurate details for a faster valuation and response.
                  </p>
                </div>

                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={sellerName}
                      onChange={(e) => setSellerName(e.target.value)}
                      placeholder="e.g. Chinedu Okafor"
                      className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 0803 123 4567"
                      className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                      Car Brand &amp; Model *
                    </label>
                    <input
                      type="text"
                      required
                      value={brandModel}
                      onChange={(e) => setBrandModel(e.target.value)}
                      placeholder="e.g. Toyota Highlander Limited"
                      className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                      Year
                    </label>
                    <input
                      type="number"
                      min={1990}
                      max={2027}
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] tabular-nums focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                      Condition
                    </label>
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    >
                      {CONDITIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                      Car Location (State)
                    </label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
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
                      Asking Price (₦) *
                    </label>
                    <input
                      type="text"
                      required
                      value={askingPrice}
                      onChange={(e) => setAskingPrice(e.target.value)}
                      placeholder="e.g. ₦18,500,000"
                      className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] tabular-nums focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>
                </div>

                {/* Photo Upload */}
                <div>
                  <label className="block text-xs font-semibold text-[#3A362E] mb-2">
                    Upload Car Photos (Up to 8 images)
                  </label>
                  <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#C9A227] bg-[#FBF9F2] px-6 py-7 text-center cursor-pointer hover:bg-[#F6F0DE] transition-colors">
                    <Upload className="h-6 w-6 text-[#80610B]" />
                    <span className="text-sm font-semibold text-[#0B0B0D]">
                      Click to select photos from your phone or computer
                    </span>
                    <span className="text-xs text-[#6B6559]">
                      Include front, back, side, interior, and dashboard views
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  {photos.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {photos.map((photo, index) => (
                        <div
                          key={photo.url}
                          className="relative group rounded-lg overflow-hidden border border-[#E5DFD2] bg-white"
                        >
                          <div className="aspect-[4/3]">
                            <img
                              src={photo.url}
                              alt={photo.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removePhoto(index)}
                            aria-label={`Remove ${photo.name}`}
                            className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white hover:bg-red-600 transition-colors cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                          <p className="px-2 py-1 text-[11px] text-[#5A5448] truncate">
                            {photo.name}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Mileage, custom duty status, first owner, service history, etc."
                    className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25 resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="submit"
                    className="gold-button flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold cursor-pointer"
                  >
                    Prepare Listing for WhatsApp &amp; Email
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-[#6B6559]">
                  Submitting prepares your formatted message for both WhatsApp ({COMPANY.phoneDisplay}) and Email ({COMPANY.email}).
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Phone,
  Loader2,
  ArrowLeft,
  ShieldAlert,
  LogOut,
  LogIn,
  Upload,
} from 'lucide-react';
import {
  supabase,
  CAR_STATUSES,
  formatPricePerDay,
  getSafeErrorMessage,
  isValidImageUrl,
  type CarStatus,
  type FleetCar,
  type FleetCarPayload,
} from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { type PageId } from '../data/jacyson';
import { VehicleImage } from '../components/VehicleImage';
import { AdminCategoriesSection } from '../components/AdminCategoriesSection';
import { AdminProductsSection } from '../components/AdminProductsSection';
import { compressAndUploadImage, formatFileSize } from '../lib/imageUpload';

interface AdminPageProps {
  onNavigate: (page: PageId) => void;
}

interface CarFormState {
  name: string;
  plate_number: string;
  driver_name: string;
  driver_phone: string;
  price_per_day: string;
  image_url: string;
  status: CarStatus;
}

const INITIAL_FORM: CarFormState = {
  name: '',
  plate_number: '',
  driver_name: '',
  driver_phone: '',
  price_per_day: '',
  image_url: '',
  status: 'Available',
};

const STATUS_FILTER_OPTIONS: ('All' | CarStatus)[] = [
  'All',
  'Available',
  'On Trip',
  'Maintenance',
];

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'Available':
      return 'text-[#156C39] bg-[#EAF7EF]';
    case 'On Trip':
      return 'text-[#80610B] bg-[#F8F1DA]';
    case 'Maintenance':
      return 'text-[#9B2C2C] bg-[#FDF0F0]';
    default:
      return 'text-[#4A463E] bg-[#EFECE4]';
  }
}

export function AdminPage({ onNavigate }: AdminPageProps) {
  const { session, authLoading, isAdmin, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'cars' | 'products' | 'categories'>('cars');
  const [loggingOut, setLoggingOut] = useState(false);

  const [cars, setCars] = useState<FleetCar[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [form, setForm] = useState<CarFormState>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | CarStatus>('All');

  const [deleteTarget, setDeleteTarget] = useState<FleetCar | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [uploadingCarImage, setUploadingCarImage] = useState(false);
  const [carUploadProgress, setCarUploadProgress] = useState(0);
  const [carUploadStage, setCarUploadStage] = useState('');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setFormError(null);
    setCarUploadProgress(0);
    setCarUploadStage('');
  };

  const handleCarImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setFormError(null);
    setNotice(null);
    setUploadingCarImage(true);
    setCarUploadProgress(10);
    setCarUploadStage('Compressing...');
    try {
      const result = await compressAndUploadImage(
        file,
        'product-images',
        form.name || 'fleet-car',
        {
          folder: 'fleet',
          fallbackBuckets: ['category-images'],
          onStage: (stage, pct) => {
            setCarUploadProgress(pct);
            setCarUploadStage(stage === 'compressing' ? 'Compressing...' : 'Uploading...');
          },
        }
      );

      setForm((prev) => ({ ...prev, image_url: result.publicUrl }));
      setCarUploadProgress(100);
      setCarUploadStage(
        `Uploaded (${formatFileSize(result.originalBytes)} → ${formatFileSize(result.compressedBytes)})`
      );
      setNotice(
        `Car picture compressed (${formatFileSize(result.originalBytes)} → ${formatFileSize(
          result.compressedBytes
        )}) and uploaded. Click ${editingId !== null ? 'Update Car' : 'Save Car'} to apply.`
      );
    } catch (err) {
      setCarUploadProgress(0);
      setCarUploadStage('');
      setFormError(
        `Picture upload failed: ${getSafeErrorMessage(err)}. You can also paste a direct Image URL.`
      );
    } finally {
      setUploadingCarImage(false);
    }
  };

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const trimmedEmail = loginEmail.trim();
    if (!trimmedEmail || !loginPassword) {
      setLoginError('Please enter both your email and password.');
      return;
    }

    setLoginSubmitting(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: loginPassword,
      });

      if (signInError) {
        setLoginError(signInError.message);
        return;
      }

      setLoginPassword('');
    } catch (err) {
      setLoginError(getSafeErrorMessage(err));
    } finally {
      setLoginSubmitting(false);
    }
  };

  const loadCars = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const { data, error } = await supabase
        .from('cars')
        .select('id, name, plate_number, driver_name, driver_phone, price_per_day, image_url, status, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }
      setCars((data as FleetCar[]) ?? []);
    } catch (err) {
      setFetchError(getSafeErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && session && isAdmin) {
      loadCars();
    } else if (!isAdmin) {
      setCars([]);
    }
  }, [authLoading, session, isAdmin, loadCars]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      setCars([]);
      setNotice(null);
      setFetchError(null);
      resetForm();
      setDeleteTarget(null);
      onNavigate('home');
    } finally {
      setLoggingOut(false);
    }
  };

  const stats = useMemo(() => {
    return cars.reduce(
      (acc, car) => {
        acc.total += 1;
        if (car.status === 'Available') acc.available += 1;
        else if (car.status === 'On Trip') acc.onTrip += 1;
        else if (car.status === 'Maintenance') acc.maintenance += 1;
        return acc;
      },
      { total: 0, available: 0, onTrip: 0, maintenance: 0 }
    );
  }, [cars]);

  const filteredCars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cars.filter((car) => {
      const matchesStatus = statusFilter === 'All' || car.status === statusFilter;
      const matchesQuery =
        !q ||
        (car.name ?? '').toLowerCase().includes(q) ||
        (car.plate_number ?? '').toLowerCase().includes(q) ||
        (car.driver_name ?? '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [cars, searchQuery, statusFilter]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const handleEditClick = (car: FleetCar) => {
    setEditingId(car.id);
    const validStatus: CarStatus = CAR_STATUSES.includes(car.status as CarStatus)
      ? (car.status as CarStatus)
      : 'Available';

    setForm({
      name: car.name ?? '',
      plate_number: car.plate_number ?? '',
      driver_name: car.driver_name ?? '',
      driver_phone: car.driver_phone ?? '',
      price_per_day: car.price_per_day != null ? String(car.price_per_day) : '',
      image_url: car.image_url ?? '',
      status: validStatus,
    });
    setFormError(null);
    setNotice(null);
    document.getElementById('car-form-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setNotice(null);

    const name = form.name.trim();
    const plateNumber = form.plate_number.trim().toUpperCase();
    const driverName = form.driver_name.trim();
    const driverPhone = form.driver_phone.trim();
    const rawPrice = form.price_per_day.replace(/[^\d.]/g, '');
    const pricePerDay = Number(rawPrice);
    const imageUrl = form.image_url.trim();

    if (!name || !plateNumber || !driverName || !driverPhone) {
      setFormError('Please fill in Car Name, Plate Number, Driver Name, and Driver Phone.');
      return;
    }

    if (!rawPrice || !Number.isFinite(pricePerDay) || pricePerDay < 0) {
      setFormError('Please enter a valid Price Per Day.');
      return;
    }

    if (imageUrl && !isValidImageUrl(imageUrl)) {
      setFormError('Image URL must start with https://, http://, or /');
      return;
    }

    const payload: FleetCarPayload = {
      name,
      plate_number: plateNumber,
      driver_name: driverName,
      driver_phone: driverPhone,
      price_per_day: pricePerDay,
      image_url: imageUrl || null,
      status: form.status,
    };

    setSubmitting(true);
    try {
      if (editingId !== null) {
        const { error } = await supabase
          .from('cars')
          .update(payload)
          .eq('id', editingId);

        if (error) throw error;
        showNotice(`Updated "${name}" (${plateNumber}) in Supabase.`);
      } else {
        const { error } = await supabase
          .from('cars')
          .insert([payload]);

        if (error) throw error;
        showNotice(`Added "${name}" (${plateNumber}) to Supabase.`);
      }

      resetForm();
      await loadCars();
    } catch (err) {
      setFormError(getSafeErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFetchError(null);
    setNotice(null);
    try {
      const { error } = await supabase
        .from('cars')
        .delete()
        .eq('id', deleteTarget.id);

      if (error) throw error;

      const deletedName = deleteTarget.name;
      if (editingId === deleteTarget.id) {
        resetForm();
      }
      setDeleteTarget(null);
      showNotice(`Deleted "${deletedName}" from Supabase.`);
      await loadCars();
    } catch (err) {
      setFetchError(getSafeErrorMessage(err));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[75vh] bg-[#F7F5F0] flex flex-col items-center justify-center px-4 text-[#4A463E]">
        <Loader2 className="h-7 w-7 animate-spin text-[#80610B] mb-3" />
        <p className="text-sm font-medium">Checking admin session...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-[82vh] bg-[#F7F5F0] flex items-center justify-center px-4 py-12 lg:py-16">
        <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DFD2] shadow-lg overflow-hidden">
          <div className="bg-[#0B0B0D] px-7 py-6 border-b border-[#D4AF37]/30 text-white">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] hover:underline cursor-pointer mb-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </button>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#D4AF37]/15 text-[#D4AF37] shrink-0">
                <LogIn className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Admin Login</h1>
                <p className="text-xs text-white/70 mt-0.5">
                  Sign in with your administrator account
                </p>
              </div>
            </div>
          </div>

          <div className="p-7 space-y-5">
            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
              >
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-login-email"
                  className="block text-xs font-semibold text-[#3A362E] mb-1.5"
                >
                  Email
                </label>
                <input
                  id="admin-login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="jacysonlogistics@gmail.com"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-login-password"
                  className="block text-xs font-semibold text-[#3A362E] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="admin-login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <button
                type="submit"
                disabled={loginSubmitting}
                className="gold-button w-full inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold cursor-pointer disabled:opacity-60 mt-1"
              >
                {loginSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {loginSubmitting ? 'Signing In...' : 'Sign In to Admin Dashboard'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[78vh] bg-[#F7F5F0] flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md rounded-2xl bg-white border border-[#E5DFD2] shadow-lg p-8 text-center space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#0B0B0D]">Access Denied</h1>
            <p className="text-sm text-[#5A5448] mt-2 leading-relaxed">
              Access denied. This account is not an admin.
            </p>
            <p className="text-xs text-[#6B6559] mt-2">
              Signed in as <span className="font-medium text-[#0B0B0D]">{session.user?.email}</span>
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-[#0B0B0D] px-5 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#0B0B0D] hover:text-[#D4AF37] transition-colors cursor-pointer disabled:opacity-60"
            >
              {loggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              Logout
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full sm:w-auto gold-button inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F5F0] min-h-screen text-[#0B0B0D]">
      {/* Masthead */}
      <section className="bg-[#0B0B0D] text-white border-b border-[#D4AF37]/30">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] hover:underline cursor-pointer mb-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Website
              </button>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">
                Admin Dashboard
              </h1>
              <p className="text-sm text-white/70">
                Signed in as <span className="text-white/95 font-medium">{session?.user?.email}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={loadCars}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/50 px-4 py-2.5 text-xs font-semibold text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh Fleet
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                {loggingOut ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <LogOut className="h-3.5 w-3.5" />
                )}
                Logout
              </button>
            </div>
          </div>

          {/* Stats Strip */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#2B261B] rounded-xl overflow-hidden border border-[#2B261B]">
            <div className="bg-[#141418] p-5">
              <p className="text-xs font-medium text-white/65">Total Cars</p>
              <p className="font-mono text-3xl font-semibold text-white tabular-nums mt-1">
                {loading ? '—' : stats.total}
              </p>
            </div>
            <div className="bg-[#141418] p-5">
              <p className="text-xs font-medium text-white/65">Available</p>
              <p className="font-mono text-3xl font-semibold text-[#5CD48D] tabular-nums mt-1">
                {loading ? '—' : stats.available}
              </p>
            </div>
            <div className="bg-[#141418] p-5">
              <p className="text-xs font-medium text-white/65">On Trip</p>
              <p className="font-mono text-3xl font-semibold text-[#D4AF37] tabular-nums mt-1">
                {loading ? '—' : stats.onTrip}
              </p>
            </div>
            <div className="bg-[#141418] p-5">
              <p className="text-xs font-medium text-white/65">Maintenance</p>
              <p className="font-mono text-3xl font-semibold text-[#F08C8C] tabular-nums mt-1">
                {loading ? '—' : stats.maintenance}
              </p>
            </div>
          </div>

          {/* Section Switcher Tabs */}
          <div className="mt-8 inline-flex items-center gap-1 rounded-lg bg-[#1A1A20] p-1 border border-[#2B261B]">
            <button
              type="button"
              onClick={() => setActiveTab('cars')}
              className={`rounded-md px-5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'cars'
                  ? 'bg-[#D4AF37] text-[#0B0B0D]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              Fleet Cars
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`rounded-md px-5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'products'
                  ? 'bg-[#D4AF37] text-[#0B0B0D]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`rounded-md px-5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'categories'
                  ? 'bg-[#D4AF37] text-[#0B0B0D]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              Categories
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-10 lg:py-12 space-y-8">
        {activeTab === 'categories' ? (
          <AdminCategoriesSection />
        ) : activeTab === 'products' ? (
          <AdminProductsSection />
        ) : (
        <>
        {notice && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#BFE6CE] bg-[#EAF7EF] px-4 py-3 text-sm font-medium text-[#156C39]"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="p-1 hover:opacity-75 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {fetchError && (
          <div
            role="alert"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Failed to load cars from Supabase</p>
                <p className="text-red-800 mt-0.5">{fetchError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadCars}
              className="inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Add / Edit Car Form */}
        <div
          id="car-form-panel"
          className="rounded-2xl bg-white border border-[#E5DFD2] p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-[#EFECE4]">
            <div>
              <h2 className="text-2xl font-bold text-[#0B0B0D]">
                {editingId !== null ? 'Edit Vehicle' : 'Add New Car'}
              </h2>
              <p className="text-xs sm:text-sm text-[#5A5448] mt-1">
                {editingId !== null
                  ? 'Update the vehicle record below and save changes directly to Supabase.'
                  : 'Fill in the details below to insert a new vehicle into the cars table.'}
              </p>
            </div>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CFC2] px-4 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer self-start sm:self-auto"
              >
                <X className="h-3.5 w-3.5" />
                Cancel Edit
              </button>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                  Car Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Toyota Prado TXL"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                  Plate Number *
                </label>
                <input
                  type="text"
                  required
                  value={form.plate_number}
                  onChange={(e) => setForm((prev) => ({ ...prev, plate_number: e.target.value }))}
                  placeholder="e.g. ABC-123-XY"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono uppercase text-[#0B0B0D] placeholder:text-[#8E887B] placeholder:normal-case placeholder:font-sans focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                  Status *
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, status: e.target.value as CarStatus }))
                  }
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                >
                  {CAR_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                  Driver Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.driver_name}
                  onChange={(e) => setForm((prev) => ({ ...prev, driver_name: e.target.value }))}
                  placeholder="e.g. Musa Ibrahim"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                  Driver Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={form.driver_phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, driver_phone: e.target.value }))}
                  placeholder="e.g. 08064212830"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono text-[#0B0B0D] placeholder:text-[#8E887B] placeholder:font-sans focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                  Price Per Day (₦) *
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={form.price_per_day}
                  onChange={(e) => setForm((prev) => ({ ...prev, price_per_day: e.target.value }))}
                  placeholder="e.g. 120000"
                  className="w-full rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B0B0D] placeholder:text-[#8E887B] placeholder:font-sans focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-[#3A362E] mb-1.5">
                    Car Picture (Upload or URL — Optional)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <label
                      className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 h-[42px] ${
                        uploadingCarImage
                          ? 'border-[#D5CFC2] bg-[#EFECE4] text-[#7A7468] cursor-not-allowed'
                          : 'border-[#C9A227] bg-[#FBF9F2] text-[#80610B] hover:bg-[#F3EBD1] cursor-pointer'
                      }`}
                    >
                      {uploadingCarImage ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      {uploadingCarImage ? 'Uploading...' : 'Upload Picture'}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingCarImage}
                        onChange={handleCarImageUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={form.image_url}
                      onChange={(e) => setForm((prev) => ({ ...prev, image_url: e.target.value }))}
                      placeholder="https://example.com/car-photo.jpg or upload picture"
                      className="flex-1 min-w-0 rounded-lg border border-[#D5CFC2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0B0B0D] placeholder:text-[#8E887B] focus:border-[#C9A227] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25"
                    />
                  </div>
                </div>
                {form.image_url.trim() && isValidImageUrl(form.image_url.trim()) && (
                  <div className="h-[42px] w-16 rounded-lg overflow-hidden border border-[#E5DFD2] bg-[#141418] shrink-0">
                    <VehicleImage
                      src={form.image_url.trim()}
                      alt="Preview"
                      className="h-full w-full object-cover"
                      fallbackTitle="Preview"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  disabled={submitting || uploadingCarImage}
                  className="gold-button inline-flex items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0 h-[42px]"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : editingId !== null ? (
                    <Pencil className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  {submitting
                    ? 'Saving...'
                    : editingId !== null
                    ? 'Update Car'
                    : 'Save Car'}
                </button>
              </div>
              <p className="text-[11px] text-[#6B6559]">
                Phone camera photos up to 25 MB are automatically resized &amp; compressed before upload.
              </p>
              {(uploadingCarImage || carUploadStage) && (
                <div className="max-w-md space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className={uploadingCarImage ? 'text-[#80610B]' : 'text-[#156C39]'}>
                      {carUploadStage}
                    </span>
                    <span className="font-mono tabular-nums text-[#80610B]">{carUploadProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#EFECE4] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        uploadingCarImage ? 'bg-[#D4AF37]' : 'bg-[#1F9D55]'
                      }`}
                      style={{ width: `${carUploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Fleet List & Filter Bar */}
        <div className="rounded-2xl bg-white border border-[#E5DFD2] overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-[#EFECE4] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-[#6B6559] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by car name, plate number, or driver..."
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

            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_FILTER_OPTIONS.map((option) => {
                const active = statusFilter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setStatusFilter(option)}
                    className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#0B0B0D] text-[#D4AF37]'
                        : 'bg-[#F3F0E8] text-[#3A362E] hover:bg-[#E8E2D5]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#5A5448]">
              <Loader2 className="h-6 w-6 animate-spin text-[#80610B] mb-3" />
              <p className="text-sm font-medium">Loading cars from Supabase...</p>
            </div>
          ) : filteredCars.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <h3 className="font-sans text-lg font-bold text-[#0B0B0D]">
                {cars.length === 0 ? 'No cars in the database yet' : 'No matching cars found'}
              </h3>
              <p className="text-sm text-[#5A5448] mt-1">
                {cars.length === 0
                  ? 'Use the Add New Car form above to save your first vehicle.'
                  : 'Try clearing your search term or switching the status filter.'}
              </p>
              {(searchQuery || statusFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('All');
                  }}
                  className="mt-4 rounded-lg border border-[#0B0B0D] px-4 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EFECE4] bg-[#FAF9F6] text-[12px] font-semibold text-[#5A5448]">
                      <th className="py-3.5 px-6">Vehicle</th>
                      <th className="py-3.5 px-4">Plate Number</th>
                      <th className="py-3.5 px-4">Driver</th>
                      <th className="py-3.5 px-4">Price / Day</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4] text-sm">
                    {filteredCars.map((car) => (
                      <tr key={String(car.id)} className="hover:bg-[#FAF9F6]/70 transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3.5">
                            <div className="h-12 w-16 rounded-lg overflow-hidden bg-[#141418] border border-[#E5DFD2] shrink-0">
                              <VehicleImage
                                src={car.image_url ?? ''}
                                alt={car.name}
                                className="h-full w-full object-cover"
                                fallbackTitle={car.name}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#0B0B0D] truncate">{car.name}</p>
                              <p className="text-xs text-[#6B6559] tabular-nums mt-0.5">
                                {car.created_at
                                  ? `Added ${new Date(car.created_at).toLocaleDateString('en-NG', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    })}`
                                  : 'Fleet Record'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-mono text-xs font-medium text-[#0B0B0D] whitespace-nowrap">
                          {car.plate_number}
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-medium text-[#0B0B0D]">{car.driver_name}</p>
                          <a
                            href={`tel:${car.driver_phone}`}
                            className="inline-flex items-center gap-1 text-xs font-mono text-[#5A5448] hover:text-[#80610B] mt-0.5"
                          >
                            <Phone className="h-3 w-3" />
                            {car.driver_phone}
                          </a>
                        </td>
                        <td className="py-4 px-4 font-mono text-sm font-semibold text-[#80610B] tabular-nums whitespace-nowrap">
                          {formatPricePerDay(car.price_per_day)}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClass(
                              car.status
                            )}`}
                          >
                            {car.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditClick(car)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5CFC2] px-3 py-1.5 text-xs font-semibold text-[#0B0B0D] hover:border-[#0B0B0D] transition-colors cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(car)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Cards */}
              <div className="lg:hidden divide-y divide-[#EFECE4]">
                {filteredCars.map((car) => (
                  <div key={String(car.id)} className="p-5 space-y-4">
                    <div className="flex items-start gap-3.5">
                      <div className="h-16 w-22 rounded-lg overflow-hidden bg-[#141418] border border-[#E5DFD2] shrink-0">
                        <VehicleImage
                          src={car.image_url ?? ''}
                          alt={car.name}
                          className="h-full w-full object-cover"
                          fallbackTitle={car.name}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-[#0B0B0D] leading-snug">{car.name}</p>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold shrink-0 ${getStatusBadgeClass(
                              car.status
                            )}`}
                          >
                            {car.status}
                          </span>
                        </div>
                        <p className="font-mono text-xs text-[#5A5448] mt-1">{car.plate_number}</p>
                        <p className="font-mono text-sm font-semibold text-[#80610B] tabular-nums mt-1">
                          {formatPricePerDay(car.price_per_day)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F2EFE8]">
                      <div className="text-xs">
                        <p className="font-semibold text-[#0B0B0D]">{car.driver_name}</p>
                        <a
                          href={`tel:${car.driver_phone}`}
                          className="font-mono text-[#5A5448] hover:text-[#80610B]"
                        >
                          {car.driver_phone}
                        </a>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditClick(car)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D5CFC2] px-3 py-2 text-xs font-semibold text-[#0B0B0D] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(car)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-car-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#E5DFD2] space-y-5">
            <div>
              <h3 id="delete-car-title" className="text-xl font-bold text-[#0B0B0D]">
                Delete Vehicle?
              </h3>
              <p className="text-sm text-[#4A463E] mt-2 leading-relaxed">
                This will permanently remove{' '}
                <strong className="text-[#0B0B0D]">{deleteTarget.name}</strong> (
                <span className="font-mono">{deleteTarget.plate_number}</span>) from the
                Supabase database.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#D5CFC2] px-4 py-2.5 text-sm font-medium text-[#0B0B0D] hover:bg-[#F7F5F0] transition-colors cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                {deleting ? 'Deleting...' : 'Delete Car'}
              </button>
            </div>
          </div>
        </div>
      )}
        </>
        )}
      </section>
    </div>
  );
}

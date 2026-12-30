import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react';
import {
  LayoutDashboard,
  Home,
  Info,
  Briefcase,
  Layers,
  MapPin,
  Inbox,
  Search,
  ShieldCheck,
  LogOut,
  Plus,
  Trash2,
  Save,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Images,
  Share2,
  HelpCircle,
  FileText,
  Users,
  Upload,
  Menu,
  ExternalLink,
  Mail,
  Send,
  Copy,
  RefreshCw,
} from 'lucide-react';
import {
  fetchAdminStatus,
  setupAdminPassword,
  loginAdmin,
  logoutAdmin,
  changeAdminPassword,
  setAdminToken,
  setUnauthorizedHandler,
  updateSiteSection,
  createService,
  updateService,
  deleteService,
  fetchInquiries,
  updateInquiryStatus,
  deleteInquiry,
  fetchEmailStatus,
  sendTestAdminEmail,
  resendInquiryEmail,
  uploadAdminImage,
} from '../../api.ts';
import { CatalogManager } from '../../components/admin/CatalogManager.tsx';
import { SlidersManager } from '../../components/admin/SlidersManager.tsx';
import { SocialManager } from '../../components/admin/SocialManager.tsx';
import { FaqManager } from '../../components/admin/FaqManager.tsx';
import { LegalManager } from '../../components/admin/LegalManager.tsx';
import { TeamManager } from '../../components/admin/TeamManager.tsx';
import { NavigationManager } from '../../components/admin/NavigationManager.tsx';
import type {
  SiteData,
  InquiryItem,
  InquiryStatus,
  ServiceItem,
  AdminStatusResponse,
  EmailConfigStatus,
} from '../../types.ts';
import type { AppRoute } from '../../components/Header.tsx';

type AdminTab =
  | 'overview'
  | 'sliders'
  | 'home'
  | 'faq'
  | 'about'
  | 'team'
  | 'services'
  | 'catalog'
  | 'contact'
  | 'social'
  | 'legal'
  | 'navigation'
  | 'inquiries'
  | 'seo'
  | 'security';

interface AdminPageProps {
  site: SiteData;
  onSiteUpdated: (site: SiteData) => void;
  onRefreshSite: () => Promise<void>;
  onNavigate: (path: AppRoute) => void;
}

export function AdminPage({
  site,
  onSiteUpdated,
  onRefreshSite,
  onNavigate,
}: AdminPageProps) {
  const [authStatus, setAuthStatus] = useState<AdminStatusResponse | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [emailStatus, setEmailStatus] = useState<EmailConfigStatus | null>(null);
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Editable draft states synced from site
  const [generalDraft, setGeneralDraft] = useState(site.general);
  const [homeDraft, setHomeDraft] = useState(site.home);
  const [aboutDraft, setAboutDraft] = useState(site.about);
  const [servicesDraft, setServicesDraft] = useState(site.services);
  const [contactDraft, setContactDraft] = useState(site.contact);
  const [seoDraft, setSeoDraft] = useState(site.seo);
  const [announcementDraft, setAnnouncementDraft] = useState(
    site.announcement ?? {
      enabled: true,
      text: '',
      linkText: '',
      linkUrl: '/categories?filter=new',
    },
  );
  const [newArrivalsDraft, setNewArrivalsDraft] = useState(
    site.newArrivals ?? {
      showSection: true,
      heading: 'New Arrivals & Featured Restocks',
      subheading: '',
    },
  );
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // New/Edit service inline editor
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [srvTitle, setSrvTitle] = useState('');
  const [srvNumber, setSrvNumber] = useState('');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvHighlight, setSrvHighlight] = useState('');
  const [srvDetailsText, setSrvDetailsText] = useState('');

  // Security password change
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    setGeneralDraft(site.general);
    setHomeDraft(site.home);
    setAboutDraft(site.about);
    setServicesDraft(site.services);
    setContactDraft(site.contact);
    setSeoDraft(site.seo);
    if (site.announcement) setAnnouncementDraft(site.announcement);
    if (site.newArrivals) setNewArrivalsDraft(site.newArrivals);
  }, [site]);

  const loadInquiries = async () => {
    try {
      const [list, mailCfg] = await Promise.all([
        fetchInquiries(),
        fetchEmailStatus().catch(() => null),
      ]);
      setInquiries(list);
      if (mailCfg) setEmailStatus(mailCfg);
    } catch {
      // ignore if signed out
    }
  };

  useEffect(() => {
    let active = true;
    fetchAdminStatus()
      .then((status) => {
        if (!active) return;
        setAuthStatus(status);
        if (status.authenticated) {
          void loadInquiries();
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({ configured: true, usingEnvPasscode: false, authenticated: false });
      })
      .finally(() => {
        if (active) setLoadingAuth(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setInquiries([]);
      setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : null));
      setAuthError('Your admin session has expired. Please sign in again.');
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.length < 10) {
      setAuthError('Please choose a strong password with at least 10 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await setupAdminPassword(passwordInput);
      setAdminToken(res.token);
      setAuthStatus({ configured: true, usingEnvPasscode: false, authenticated: true });
      setPasswordInput('');
      setConfirmPasswordInput('');
      void loadInquiries();
      showToast('Admin password created. You are now signed in.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await loginAdmin(passwordInput);
      setAdminToken(res.token);
      setAuthStatus((prev) => ({
        configured: true,
        usingEnvPasscode: prev?.usingEnvPasscode ?? false,
        authenticated: true,
      }));
      setPasswordInput('');
      void loadInquiries();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch {
      // clear local token anyway
    }
    setAdminToken(null);
    setInquiries([]);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : null));
  };

  const saveSection = async (
    section: 'general' | 'home' | 'about' | 'services' | 'contact' | 'seo' | 'announcement' | 'newArrivals',
    payload: unknown,
    label: string,
  ) => {
    setSaving(true);
    try {
      const updated = await updateSiteSection(section, payload);
      onSiteUpdated(updated);
      showToast(`${label} saved and published.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showToast('Please upload a PNG, JPEG, or WebP logo.', 'error');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      showToast('Logo image must be smaller than 2.5 MB.', 'error');
      return;
    }
    setUploadingLogo(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await uploadAdminImage(String(reader.result || ''));
        setGeneralDraft((prev) => ({ ...prev, logoUrl: res.url }));
        showToast('Logo uploaded. Click "Save Brand Settings" to publish.');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Logo upload failed.', 'error');
      } finally {
        setUploadingLogo(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const startNewService = () => {
    setEditingService({
      id: '__new__',
      number: String(site.services.items.length + 1).padStart(2, '0'),
      title: '',
      description: '',
      details: [],
    });
    setSrvNumber(String(site.services.items.length + 1).padStart(2, '0'));
    setSrvTitle('');
    setSrvDesc('');
    setSrvHighlight('');
    setSrvDetailsText('');
  };

  const startEditService = (srv: ServiceItem) => {
    setEditingService(srv);
    setSrvNumber(srv.number);
    setSrvTitle(srv.title);
    setSrvDesc(srv.description);
    setSrvHighlight(srv.highlight || '');
    setSrvDetailsText(srv.details.join('\n'));
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!srvTitle.trim()) {
      showToast('Service title is required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        number: srvNumber.trim(),
        title: srvTitle.trim(),
        description: srvDesc.trim(),
        highlight: srvHighlight.trim(),
        details: srvDetailsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };
      if (editingService && editingService.id !== '__new__') {
        await updateService(editingService.id, payload);
        showToast('Service updated.');
      } else {
        await createService(payload);
        showToast('Service added.');
      }
      setEditingService(null);
      await onRefreshSite();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save service.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      await deleteService(id);
      showToast('Service removed.');
      await onRefreshSite();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not remove service.', 'error');
    }
  };

  const handleInquiryStatus = async (id: string, status: InquiryStatus) => {
    try {
      await updateInquiryStatus(id, status);
      await loadInquiries();
      showToast(`Inquiry marked as ${status}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteInquiry(id);
      await loadInquiries();
      showToast('Inquiry deleted.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleSendTestEmail = async () => {
    setSendingTestEmail(true);
    try {
      const res = await sendTestAdminEmail();
      showToast(`Test email sent to ${res.recipient}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Test email failed.', 'error');
    } finally {
      setSendingTestEmail(false);
    }
  };

  const handleResendInquiry = async (id: string) => {
    setResendingId(id);
    try {
      const res = await resendInquiryEmail(id);
      await loadInquiries();
      showToast(`Formatted inquiry email sent to ${res.recipient}.`);
    } catch (err) {
      await loadInquiries();
      showToast(err instanceof Error ? err.message : 'Could not resend email.', 'error');
    } finally {
      setResendingId(null);
    }
  };

  const handleCopyInquiry = async (inq: InquiryItem) => {
    const formatted = [
      `${site.general.businessName} — Customer Inquiry (${inq.id})`,
      `Received: ${new Date(inq.createdAt).toLocaleString()}`,
      `Name: ${inq.name}`,
      `Business: ${inq.businessName || 'Not provided'}`,
      `Email: ${inq.email}`,
      `Phone: ${inq.phone || 'Not provided'}`,
      `Type: ${inq.inquiryType}`,
      `Product / SKU: ${inq.productRef || 'Not specified'}`,
      '',
      'Message:',
      inq.message,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(formatted);
      showToast('Formatted inquiry copied to clipboard.');
    } catch {
      showToast('Could not copy automatically.', 'error');
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPass.length < 10) {
      showToast('New password must be at least 10 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      await changeAdminPassword(currPass, newPass);
      setCurrPass('');
      setNewPass('');
      setAdminToken(null);
      setInquiries([]);
      setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : null));
      setAuthError('Password updated. All previous sessions were closed—please sign in with your new password.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update password.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f8fa]">
        <p className="text-sm text-slate-600">Loading management console...</p>
      </div>
    );
  }

  // First-run setup or Sign-in screen
  if (!authStatus?.authenticated) {
    const isSetup = authStatus && !authStatus.configured;
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f8fa] px-4 py-12">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0b2131]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </button>

          <img
            src={site.general.logoUrl || '/assets/aistudio/logo_with_bgc_a8d20d7d.png'}
            alt={site.general.businessName}
            className="h-9 w-auto object-contain"
          />

          <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#0b2131]">
            {isSetup ? 'Set Up Admin Password' : 'Admin Portal Sign In'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {isSetup
              ? 'First-time setup: create a strong password (10+ characters) to protect your K-Town Wholesale content manager. This setup locks permanently once saved.'
              : 'Enter your admin password to edit pages, categories, products, contact details, SEO settings, and view inquiries.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form
            onSubmit={isSetup ? handleSetup : handleLogin}
            className="mt-6 space-y-4"
          >
            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-800">
                {isSetup ? 'New Admin Password' : 'Admin Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0077e6] focus:outline-none"
              />
            </div>

            {isSetup && (
              <div>
                <label htmlFor="admin-password-confirm" className="block text-sm font-medium text-slate-800">
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0077e6] focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-lg bg-[#0b2131] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#133248] disabled:opacity-60"
            >
              {authBusy
                ? 'Please wait...'
                : isSetup
                  ? 'Create Admin Password & Continue'
                  : 'Sign In to Admin'}
            </button>
          </form>

          {isSetup && (
            <p className="mt-5 text-xs leading-relaxed text-slate-500">
              Tip: You can also configure the <span className="font-mono">ADMIN_PASSCODE</span> secret in your environment settings to override the saved password.
            </p>
          )}
        </div>
      </div>
    );
  }

  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'sliders', label: 'Home Sliders', icon: Images },
    { id: 'catalog', label: 'Categories & Products', icon: Layers },
    { id: 'inquiries', label: newInquiriesCount > 0 ? `Inquiries (${newInquiriesCount})` : 'Inquiries', icon: Inbox },
    { id: 'home', label: 'Home Page', icon: Home },
    { id: 'navigation', label: 'Menus & Footer', icon: Menu },
    { id: 'faq', label: 'FAQ Section', icon: HelpCircle },
    { id: 'about', label: 'About Us', icon: Info },
    { id: 'team', label: 'Team Page', icon: Users },
    { id: 'services', label: 'Services', icon: Briefcase },
    { id: 'contact', label: 'Contact & Map', icon: MapPin },
    { id: 'social', label: 'Social Media', icon: Share2 },
    { id: 'legal', label: 'Legal Policies', icon: FileText },
    { id: 'seo', label: 'Local SEO & Tips', icon: Search },
    { id: 'security', label: 'Security', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[#f6f8fa]">
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${
            toast.type === 'error'
              ? 'bg-red-700 text-white'
              : 'bg-[#0b2131] text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-[#38bdf8]" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <div className="rounded-2xl bg-[#0b2131] p-4 text-white">
              <div className="border-b border-white/10 px-2 pb-4">
                <p className="text-xs font-medium uppercase tracking-wider text-[#38bdf8]">
                  Content Manager
                </p>
                <p className="mt-1 text-base font-semibold">{site.general.businessName}</p>
              </div>
              <nav className="mt-3 flex flex-col space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[#0077e6] text-white'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="mt-4 space-y-1 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  View Website
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  Sign Out
                </button>
              </div>
            </div>
          </aside>

          {/* Main Admin Workspace */}
          <main className="min-w-0 lg:col-span-9">
            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-2xl font-bold text-[#0b2131]">Admin Overview</h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Manage all public page copy, wholesale departments, catalog items, store address/map pin, SEO tags, and customer inquiries.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'Categories', value: site.categories.length, tab: 'catalog' as AdminTab },
                    { label: 'Catalog Items', value: site.products.length, tab: 'catalog' as AdminTab },
                    { label: 'Services', value: site.services.items.length, tab: 'services' as AdminTab },
                    { label: 'New Inquiries', value: newInquiriesCount, tab: 'inquiries' as AdminTab },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => setActiveTab(stat.tab)}
                      className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-[#0077e6]"
                    >
                      <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                      <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#0b2131]">
                        {stat.value}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="text-base font-semibold text-[#0b2131]">Brand &amp; Header Settings</h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Business Name</label>
                      <input
                        type="text"
                        value={generalDraft.businessName}
                        onChange={(e) => setGeneralDraft({ ...generalDraft, businessName: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Logo URL or Upload</label>
                      <div className="mt-1 flex gap-2">
                        <input
                          type="text"
                          value={generalDraft.logoUrl}
                          onChange={(e) => setGeneralDraft({ ...generalDraft, logoUrl: e.target.value })}
                          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-[#f6f8fa] px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
                          <Upload className="h-3.5 w-3.5" />
                          {uploadingLogo ? '...' : 'Upload'}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={handleLogoUpload}
                          />
                        </label>
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700">In-Store Only Notice</label>
                      <input
                        type="text"
                        value={generalDraft.inStoreOnlyLabel}
                        onChange={(e) => setGeneralDraft({ ...generalDraft, inStoreOnlyLabel: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700">Footer 21+ Compliance Line</label>
                      <input
                        type="text"
                        value={generalDraft.ageNoticeText}
                        onChange={(e) => setGeneralDraft({ ...generalDraft, ageNoticeText: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="mt-5">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveSection('general', generalDraft, 'Brand settings')}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      Save Brand Settings
                    </button>
                  </div>
                </div>

                {/* Top Promo Announcement Bar Settings */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
                    <div>
                      <h2 className="text-base font-semibold text-[#0b2131]">Top Announcement Bar</h2>
                      <p className="text-xs text-slate-500">
                        Subtle promo strip above the header for specials, delivery thresholds, or hours updates.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0b2131]">
                      <input
                        type="checkbox"
                        checked={announcementDraft.enabled}
                        onChange={(e) =>
                          setAnnouncementDraft({ ...announcementDraft, enabled: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
                      />
                      Show Bar
                    </label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700">Announcement Text</label>
                      <input
                        type="text"
                        value={announcementDraft.text}
                        onChange={(e) =>
                          setAnnouncementDraft({ ...announcementDraft, text: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Link Text (Optional)</label>
                      <input
                        type="text"
                        value={announcementDraft.linkText}
                        onChange={(e) =>
                          setAnnouncementDraft({ ...announcementDraft, linkText: e.target.value })
                        }
                        placeholder="View New Arrivals"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Link Destination</label>
                      <input
                        type="text"
                        value={announcementDraft.linkUrl}
                        onChange={(e) =>
                          setAnnouncementDraft({ ...announcementDraft, linkUrl: e.target.value })
                        }
                        placeholder="/categories?filter=new"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveSection('announcement', announcementDraft, 'Announcement bar')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    Save Announcement Bar
                  </button>
                </div>
              </div>
            )}

            {/* CATALOG */}
            {activeTab === 'catalog' && (
              <div className="space-y-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#0b2131]">Categories &amp; Products</h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Add, edit, or delete wholesale departments and items. You can paste an image URL or upload PNG/JPEG/WebP photos directly.
                  </p>
                </div>
                <CatalogManager
                  categories={site.categories}
                  products={site.products}
                  onRefresh={onRefreshSite}
                  onToast={showToast}
                />
              </div>
            )}

            {/* SLIDERS */}
            {activeTab === 'sliders' && (
              <SlidersManager
                site={site}
                onSiteUpdated={onSiteUpdated}
                onToast={showToast}
              />
            )}

            {/* SOCIAL MEDIA */}
            {activeTab === 'social' && (
              <SocialManager
                site={site}
                onSiteUpdated={onSiteUpdated}
                onToast={showToast}
              />
            )}

            {activeTab === 'navigation' && (
              <NavigationManager
                site={site}
                onSiteUpdated={onSiteUpdated}
                onToast={showToast}
              />
            )}

            {/* FAQ SECTION */}
            {activeTab === 'faq' && (
              <FaqManager
                site={site}
                onSiteUpdated={onSiteUpdated}
                onToast={showToast}
              />
            )}

            {/* LEGAL POLICIES */}
            {activeTab === 'legal' && (
              <LegalManager
                site={site}
                onSiteUpdated={onSiteUpdated}
                onToast={showToast}
                onNavigate={onNavigate}
              />
            )}

            {/* TEAM PAGE */}
            {activeTab === 'team' && (
              <TeamManager
                site={site}
                onSiteUpdated={onSiteUpdated}
                onToast={showToast}
                onNavigate={onNavigate}
              />
            )}

            {/* HOME EDITOR */}
            {activeTab === 'home' && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <h1 className="text-xl font-bold text-[#0b2131]">Edit Home Page</h1>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveSection('home', homeDraft, 'Home page')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    Save Changes
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">Hero Kicker</label>
                    <input
                      type="text"
                      value={homeDraft.heroKicker}
                      onChange={(e) => setHomeDraft({ ...homeDraft, heroKicker: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">Hero Headline</label>
                    <input
                      type="text"
                      value={homeDraft.heroTitle}
                      onChange={(e) => setHomeDraft({ ...homeDraft, heroTitle: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">Hero Subtitle</label>
                    <textarea
                      rows={3}
                      value={homeDraft.heroSubtitle}
                      onChange={(e) => setHomeDraft({ ...homeDraft, heroSubtitle: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Primary Button Text</label>
                    <input
                      type="text"
                      value={homeDraft.primaryCtaText}
                      onChange={(e) => setHomeDraft({ ...homeDraft, primaryCtaText: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Secondary Button Text</label>
                    <input
                      type="text"
                      value={homeDraft.secondaryCtaText}
                      onChange={(e) => setHomeDraft({ ...homeDraft, secondaryCtaText: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Categories Section Heading</label>
                    <input
                      type="text"
                      value={homeDraft.featuredCategoriesHeading}
                      onChange={(e) => setHomeDraft({ ...homeDraft, featuredCategoriesHeading: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Why Choose Heading</label>
                    <input
                      type="text"
                      value={homeDraft.whyChooseHeading}
                      onChange={(e) => setHomeDraft({ ...homeDraft, whyChooseHeading: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">Bottom Call-to-Action Heading</label>
                    <input
                      type="text"
                      value={homeDraft.ctaHeading}
                      onChange={(e) => setHomeDraft({ ...homeDraft, ctaHeading: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">Bottom Call-to-Action Text</label>
                    <textarea
                      rows={2}
                      value={homeDraft.ctaSubheading}
                      onChange={(e) => setHomeDraft({ ...homeDraft, ctaSubheading: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* 4 Service Guarantee Highlights Editor */}
                <div className="border-t border-slate-200 pt-5">
                  <h2 className="text-sm font-semibold text-[#0b2131]">
                    Service Highlights Strip (4 Columns Below Hero)
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Edit the title and subtitle for each of the four guarantee items displayed on the Home page.
                  </p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {homeDraft.highlights.map((item, idx) => (
                      <div key={idx} className="rounded-lg border border-slate-200 bg-[#f6f8fa] p-4 space-y-2.5">
                        <p className="text-xs font-medium text-slate-500">Item {idx + 1}</p>
                        <div>
                          <label className="block text-xs font-medium text-slate-700">Title</label>
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) => {
                              const next = homeDraft.highlights.map((h, i) =>
                                i === idx ? { ...h, label: e.target.value } : h,
                              );
                              setHomeDraft({ ...homeDraft, highlights: next });
                            }}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700">Description</label>
                          <input
                            type="text"
                            value={item.detail}
                            onChange={(e) => {
                              const next = homeDraft.highlights.map((h, i) =>
                                i === idx ? { ...h, detail: e.target.value } : h,
                              );
                              setHomeDraft({ ...homeDraft, highlights: next });
                            }}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* New Arrivals Section Settings */}
                <div className="border-t border-slate-200 pt-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-sm font-semibold text-[#0b2131]">
                        New Arrivals Home Section
                      </h2>
                      <p className="text-xs text-slate-500">
                        Automatically shows items flagged as &ldquo;New&rdquo; in Categories &amp; Products.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0b2131]">
                      <input
                        type="checkbox"
                        checked={newArrivalsDraft.showSection}
                        onChange={(e) =>
                          setNewArrivalsDraft({ ...newArrivalsDraft, showSection: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
                      />
                      Show Section
                    </label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Heading</label>
                      <input
                        type="text"
                        value={newArrivalsDraft.heading}
                        onChange={(e) =>
                          setNewArrivalsDraft({ ...newArrivalsDraft, heading: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Subheading</label>
                      <input
                        type="text"
                        value={newArrivalsDraft.subheading}
                        onChange={(e) =>
                          setNewArrivalsDraft({ ...newArrivalsDraft, subheading: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveSection('newArrivals', newArrivalsDraft, 'New Arrivals section')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0b2131] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0077e6] disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save New Arrivals Settings
                  </button>
                </div>
              </div>
            )}

            {/* ABOUT EDITOR */}
            {activeTab === 'about' && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <h1 className="text-xl font-bold text-[#0b2131]">Edit About Us Page</h1>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveSection('about', aboutDraft, 'About Us page')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    Save Changes
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Page Headline</label>
                    <input
                      type="text"
                      value={aboutDraft.heroHeading}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, heroHeading: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Page Subheading</label>
                    <textarea
                      rows={2}
                      value={aboutDraft.heroSubheading}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, heroSubheading: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Story Title</label>
                    <input
                      type="text"
                      value={aboutDraft.storyTitle}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, storyTitle: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Story Paragraphs (one paragraph per blank-line block)
                    </label>
                    <textarea
                      rows={6}
                      value={aboutDraft.storyParagraphs.join('\n\n')}
                      onChange={(e) =>
                        setAboutDraft({
                          ...aboutDraft,
                          storyParagraphs: e.target.value
                            .split(/\n{2,}/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Mission Statement</label>
                      <textarea
                        rows={3}
                        value={aboutDraft.missionText}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, missionText: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Vision Statement</label>
                      <textarea
                        rows={3}
                        value={aboutDraft.visionText}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, visionText: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">21+ Compliance Policy</label>
                    <textarea
                      rows={3}
                      value={aboutDraft.complianceText}
                      onChange={(e) => setAboutDraft({ ...aboutDraft, complianceText: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">
                      Service Areas (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={aboutDraft.coverageAreas.join('\n')}
                      onChange={(e) =>
                        setAboutDraft({
                          ...aboutDraft,
                          coverageAreas: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SERVICES EDITOR */}
            {activeTab === 'services' && (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                    <h1 className="text-xl font-bold text-[#0b2131]">Services Page Header</h1>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveSection('services', servicesDraft, 'Services header')}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      Save Header
                    </button>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Headline</label>
                    <input
                      type="text"
                      value={servicesDraft.heroHeading}
                      onChange={(e) => setServicesDraft({ ...servicesDraft, heroHeading: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Subheading</label>
                    <textarea
                      rows={2}
                      value={servicesDraft.heroSubheading}
                      onChange={(e) => setServicesDraft({ ...servicesDraft, heroSubheading: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-[#0b2131]">Wholesale Services ({site.services.items.length})</h2>
                    <button
                      type="button"
                      onClick={startNewService}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b2131] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#133248]"
                    >
                      <Plus className="h-4 w-4" />
                      Add Service
                    </button>
                  </div>

                  {editingService && (
                    <form
                      onSubmit={handleSaveService}
                      className="rounded-xl border border-[#0077e6]/40 bg-[#f6f8fa] p-5 space-y-3"
                    >
                      <div className="grid gap-3 sm:grid-cols-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-700">Number</label>
                          <input
                            type="text"
                            value={srvNumber}
                            onChange={(e) => setSrvNumber(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-slate-700">Title *</label>
                          <input
                            type="text"
                            required
                            value={srvTitle}
                            onChange={(e) => setSrvTitle(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700">Label (optional)</label>
                          <input
                            type="text"
                            value={srvHighlight}
                            onChange={(e) => setSrvHighlight(e.target.value)}
                            placeholder="Core Service"
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700">Description</label>
                        <textarea
                          rows={2}
                          value={srvDesc}
                          onChange={(e) => setSrvDesc(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700">Bullet Points (one per line)</label>
                        <textarea
                          rows={3}
                          value={srvDetailsText}
                          onChange={(e) => setSrvDetailsText(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingService(null)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={saving}
                          className="rounded-lg bg-[#0077e6] px-4 py-1.5 text-xs font-semibold text-white"
                        >
                          Save Service
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="divide-y divide-slate-200">
                    {site.services.items.map((srv) => (
                      <div key={srv.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                        <div className="max-w-xl">
                          <p className="text-sm font-semibold text-[#0b2131]">
                            <span className="font-mono text-[#0077e6]">{srv.number}.</span> {srv.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">{srv.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditService(srv)}
                            className="rounded-md border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(srv.id)}
                            className="rounded-md px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* CONTACT & MAP EDITOR */}
            {activeTab === 'contact' && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <h1 className="text-xl font-bold text-[#0b2131]">Contact Details &amp; Map Location</h1>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveSection('contact', contactDraft, 'Contact & map settings')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    Save Location
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">Street Address</label>
                    <input
                      type="text"
                      value={contactDraft.streetAddress}
                      onChange={(e) => setContactDraft({ ...contactDraft, streetAddress: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">City</label>
                    <input
                      type="text"
                      value={contactDraft.city}
                      onChange={(e) => setContactDraft({ ...contactDraft, city: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">State</label>
                      <input
                        type="text"
                        value={contactDraft.state}
                        onChange={(e) => setContactDraft({ ...contactDraft, state: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">ZIP Code</label>
                      <input
                        type="text"
                        value={contactDraft.zipCode}
                        onChange={(e) => setContactDraft({ ...contactDraft, zipCode: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Map Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={contactDraft.latitude}
                      onChange={(e) => setContactDraft({ ...contactDraft, latitude: Number(e.target.value) })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Map Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={contactDraft.longitude}
                      onChange={(e) => setContactDraft({ ...contactDraft, longitude: Number(e.target.value) })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Primary Phone</label>
                    <input
                      type="text"
                      value={contactDraft.phone}
                      onChange={(e) => setContactDraft({ ...contactDraft, phone: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Secondary Phone</label>
                    <input
                      type="text"
                      value={contactDraft.secondaryPhone}
                      onChange={(e) => setContactDraft({ ...contactDraft, secondaryPhone: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Primary Email</label>
                    <input
                      type="email"
                      value={contactDraft.email}
                      onChange={(e) => setContactDraft({ ...contactDraft, email: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Orders / Sales Email</label>
                    <input
                      type="email"
                      value={contactDraft.salesEmail}
                      onChange={(e) => setContactDraft({ ...contactDraft, salesEmail: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">Google Maps Directions Link</label>
                    <input
                      type="text"
                      value={contactDraft.googleMapsUrl}
                      onChange={(e) => setContactDraft({ ...contactDraft, googleMapsUrl: e.target.value })}
                      placeholder="https://maps.google.com/..."
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Store Hours (format: Days | Hours, one row per line)
                    </label>
                    <textarea
                      rows={3}
                      value={contactDraft.hours.map((h) => `${h.days} | ${h.hours}`).join('\n')}
                      onChange={(e) =>
                        setContactDraft({
                          ...contactDraft,
                          hours: e.target.value
                            .split('\n')
                            .map((line) => {
                              const [days, ...rest] = line.split('|');
                              return { days: (days || '').trim(), hours: rest.join('|').trim() };
                            })
                            .filter((h) => h.days),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700">Pickup &amp; ID Note</label>
                    <textarea
                      rows={2}
                      value={contactDraft.pickupNote}
                      onChange={(e) => setContactDraft({ ...contactDraft, pickupNote: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* INQUIRIES INBOX */}
            {activeTab === 'inquiries' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-[#0b2131]">Customer Inquiries</h1>
                    <p className="mt-1 text-sm text-slate-600">
                      Every Contact page submission is saved here and formatted for email delivery to{' '}
                      <span className="font-semibold text-[#0b2131]">
                        {emailStatus?.recipient || site.contact.email || 'Ktownwhole1025@gmail.com'}
                      </span>
                      .
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={sendingTestEmail}
                    onClick={handleSendTestEmail}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b2131] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0077e6] disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {sendingTestEmail ? 'Sending Test...' : 'Send Test Email'}
                  </button>
                </div>

                {/* Email Delivery Status Banner */}
                <div
                  className={`rounded-xl border p-4 text-sm ${
                    emailStatus?.configured
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-amber-200 bg-amber-50 text-amber-950'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold">
                      <Mail className="h-4 w-4 shrink-0" />
                      <span>
                        {emailStatus?.configured
                          ? `Automatic Email Delivery Active → ${emailStatus.recipient}`
                          : `Automatic Email Setup Needed (${emailStatus?.recipient || 'Ktownwhole1025@gmail.com'})`}
                      </span>
                    </div>
                  </div>
                  {!emailStatus?.configured && (
                    <p className="mt-1.5 text-xs leading-relaxed text-amber-900">
                      Inquiries are already saved in this inbox. To also auto-send formatted emails to Gmail, add{' '}
                      <span className="font-mono font-semibold">SMTP_USER</span> (e.g.,{' '}
                      <span className="font-mono">Ktownwhole1025@gmail.com</span>) and{' '}
                      <span className="font-mono font-semibold">SMTP_PASS</span> (a Google App Password) in Settings → Secrets. Optionally set{' '}
                      <span className="font-mono">SMTP_HOST</span>, <span className="font-mono">SMTP_PORT</span>, and{' '}
                      <span className="font-mono">INQUIRY_TO_EMAIL</span>.
                    </p>
                  )}
                </div>

                {inquiries.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
                    <Inbox className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-3 text-sm font-medium text-[#0b2131]">No inquiries yet</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Messages sent via the Contact page will show up right here for follow-up.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <article
                        key={inq.id}
                        className="rounded-xl border border-slate-200 bg-white p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-[#0b2131]">
                                {inq.name}
                                {inq.businessName ? ` · ${inq.businessName}` : ''}
                              </p>
                              <span className="font-mono text-[11px] text-slate-500">
                                {inq.id}
                              </span>
                              {inq.emailStatus === 'sent' && (
                                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                                  Email Sent
                                </span>
                              )}
                              {inq.emailStatus === 'not_configured' && (
                                <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                                  Saved (SMTP Pending)
                                </span>
                              )}
                              {inq.emailStatus === 'failed' && (
                                <span className="rounded bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-800">
                                  Email Failed
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                              <a href={`mailto:${inq.email}`} className="hover:text-[#0077e6]">
                                {inq.email}
                              </a>
                              {inq.phone ? ` · ${inq.phone}` : ''}
                              {' · '}
                              {new Date(inq.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={inq.status}
                              onChange={(e) => handleInquiryStatus(inq.id, e.target.value as InquiryStatus)}
                              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="archived">Archived</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDeleteInquiry(inq.id)}
                              aria-label="Delete inquiry"
                              className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-3 text-xs font-medium text-[#0077e6]">
                          {inq.inquiryType}
                          {inq.productRef ? ` · Item: ${inq.productRef}` : ''}
                        </p>
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                          {inq.message}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                          <a
                            href={`mailto:${encodeURIComponent(inq.email)}?subject=${encodeURIComponent(`Re: ${inq.inquiryType} (${inq.id})`)}`}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#0077e6] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#005fc4]"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            Reply to Customer
                          </a>
                          <button
                            type="button"
                            disabled={resendingId === inq.id}
                            onClick={() => handleResendInquiry(inq.id)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                          >
                            <RefreshCw className={`h-3.5 w-3.5 ${resendingId === inq.id ? 'animate-spin' : ''}`} />
                            {resendingId === inq.id ? 'Sending...' : 'Send Email Copy'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyInquiry(inq)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            Copy Formatted
                          </button>
                        </div>
                        {inq.emailError && inq.emailStatus !== 'sent' && (
                          <p className="mt-2 text-xs text-slate-500">{inq.emailError}</p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* LOCAL SEO & GROWTH PLAYBOOK */}
            {activeTab === 'seo' && (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                    <h1 className="text-xl font-bold text-[#0b2131]">Local SEO Settings</h1>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveSection('seo', seoDraft, 'SEO settings')}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      Save SEO
                    </button>
                  </div>

                  {/* Live Google snippet preview */}
                  <div className="rounded-xl border border-slate-200 bg-[#f6f8fa] p-4">
                    <p className="text-xs font-medium text-slate-500">Search Result Preview</p>
                    <p className="mt-2 text-lg font-medium text-[#1a0dab]">
                      {seoDraft.metaTitle || site.general.businessName}
                    </p>
                    <p className="text-xs text-emerald-700">
                      ktownwholesale.com &middot; {site.contact.city}, {site.contact.state}
                    </p>
                    <p className="mt-1 max-w-2xl text-sm text-slate-600">
                      {seoDraft.metaDescription}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-slate-700">
                        Page Title ({seoDraft.metaTitle.length}/60 recommended)
                      </label>
                      <input
                        type="text"
                        value={seoDraft.metaTitle}
                        onChange={(e) => setSeoDraft({ ...seoDraft, metaTitle: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-slate-700">
                        Meta Description ({seoDraft.metaDescription.length}/160 recommended)
                      </label>
                      <textarea
                        rows={2}
                        value={seoDraft.metaDescription}
                        onChange={(e) => setSeoDraft({ ...seoDraft, metaDescription: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-slate-700">Target Local Keywords</label>
                      <input
                        type="text"
                        value={seoDraft.keywords}
                        onChange={(e) => setSeoDraft({ ...seoDraft, keywords: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Service Area (Schema.org)</label>
                      <input
                        type="text"
                        value={seoDraft.serviceArea}
                        onChange={(e) => setSeoDraft({ ...seoDraft, serviceArea: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Opening Hours (Schema format)</label>
                      <input
                        type="text"
                        value={seoDraft.openingHoursSchema}
                        onChange={(e) => setSeoDraft({ ...seoDraft, openingHoursSchema: e.target.value })}
                        placeholder="Mo-Fr 08:30-18:00, Sa 09:00-16:00"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Built-in marketing & suggested pages guide */}
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="text-lg font-bold text-[#0b2131]">
                    Suggested Pages &amp; Tennessee Marketing Checklist
                  </h2>
                  <div className="mt-4 grid gap-6 md:grid-cols-2 text-sm text-slate-600">
                    <div>
                      <h3 className="font-semibold text-[#0b2131]">High-Value Pages to Add Later</h3>
                      <ul className="mt-2 space-y-2 list-disc pl-5">
                        <li>New Arrivals / Monthly Warehouse Specials page</li>
                        <li>Brands We Carry directory (logo wall for search traffic)</li>
                        <li>Become a Retailer checklist &amp; downloadable TN resale form</li>
                        <li>FAQ page (hours, minimum purchase, accepted payment types, ID rules)</li>
                        <li>Wholesale Compliance &amp; 21+ Policy page</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#0b2131]">Local SEO &amp; In-Store Sales Boosters</h3>
                      <ul className="mt-2 space-y-2 list-disc pl-5">
                        <li>Claim and verify your Google Business Profile with exact NAP consistency</li>
                        <li>Upload real aisle, signage, and pallet photos to Google Maps weekly</li>
                        <li>Collect Google reviews from repeat Tennessee store owners</li>
                        <li>Run a monthly SMS / WhatsApp restock list for registered buyers</li>
                        <li>Print QR codes on invoices linking straight to /categories for pre-trip browsing</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECURITY */}
            {activeTab === 'security' && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 max-w-xl space-y-4">
                <h1 className="text-xl font-bold text-[#0b2131]">Admin Account Security</h1>
                {authStatus.usingEnvPasscode ? (
                  <p className="text-sm leading-relaxed text-slate-600">
                    Admin sign-in is currently managed by the <span className="font-mono">ADMIN_PASSCODE</span> environment secret. Update it in your hosting Secrets panel to change the passcode.
                  </p>
                ) : (
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700">Current Password</label>
                      <input
                        type="password"
                        required
                        value={currPass}
                        onChange={(e) => setCurrPass(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700">New Password (10+ characters)</label>
                      <input
                        type="password"
                        required
                        minLength={10}
                        autoComplete="new-password"
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-lg bg-[#0b2131] px-5 py-2 text-sm font-semibold text-white hover:bg-[#133248] disabled:opacity-60"
                    >
                      Update Password
                    </button>
                  </form>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState, type ChangeEvent } from 'react';
import {
  Plus,
  Trash2,
  Upload,
  Save,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  ExternalLink,
  User,
} from 'lucide-react';
import { updateSiteSection, uploadAdminImage } from '../../api.ts';
import type { SiteData, TeamConfig, TeamMember } from '../../types.ts';
import type { AppRoute } from '../Header.tsx';

interface TeamManagerProps {
  site: SiteData;
  onSiteUpdated: (site: SiteData) => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
  onNavigate: (path: AppRoute) => void;
}

const FALLBACK_TEAM: TeamConfig = {
  heroHeading: 'Meet the People Behind K-Town Wholesale',
  heroSubheading: '',
  founder: {
    showFounder: true,
    name: '',
    role: 'Owner & Founder',
    photoUrl: '',
    quote: '',
    bio: '',
  },
  showTeamSection: true,
  teamHeading: 'Our Warehouse & Sales Team',
  teamSubheading: '',
  members: [],
};

export function TeamManager({
  site,
  onSiteUpdated,
  onToast,
  onNavigate,
}: TeamManagerProps) {
  const [draft, setDraft] = useState<TeamConfig>(site.team ?? FALLBACK_TEAM);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  useEffect(() => {
    setDraft(site.team ?? FALLBACK_TEAM);
  }, [site.team]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await updateSiteSection('team', draft);
      onSiteUpdated(updated);
      onToast('Team page saved and published.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save team page.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = (
    e: ChangeEvent<HTMLInputElement>,
    key: string,
    onUrl: (url: string) => void,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      onToast('Please upload a PNG, JPEG, or WebP photo.', 'error');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      onToast('Photo must be smaller than 2.5 MB.', 'error');
      return;
    }
    setUploadingKey(key);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await uploadAdminImage(String(reader.result || ''));
        onUrl(res.url);
        onToast('Photo uploaded. Click "Save Team Page" to publish.');
      } catch (err) {
        onToast(err instanceof Error ? err.message : 'Photo upload failed.', 'error');
      } finally {
        setUploadingKey(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const addMember = () => {
    const member: TeamMember = {
      id: `tm-${Date.now()}`,
      name: 'New Team Member',
      role: 'Role / Position',
      bio: '',
      photoUrl: '',
      enabled: true,
    };
    setDraft((prev) => ({ ...prev, members: [...prev.members, member] }));
  };

  const updateMember = (id: string, patch: Partial<TeamMember>) => {
    setDraft((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const moveMember = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.members.length) return;
    const next = [...draft.members];
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft((prev) => ({ ...prev, members: next }));
  };

  const removeMember = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
    }));
  };

  return (
    <div className="space-y-8">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-[#0b2131]">Team Page Management</h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload your Owner / Founder portrait, add or remove team members, and manage names, roles, and visibility.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/team')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0b2131] hover:border-[#0077e6] hover:text-[#0077e6]"
          >
            View Live Team Page
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Team Page'}
          </button>
        </div>
      </div>

      {/* 1. Page Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#0b2131]">1. Team Page Header</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Page Headline</label>
            <input
              type="text"
              value={draft.heroHeading}
              onChange={(e) => setDraft({ ...draft, heroHeading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Page Subheading</label>
            <textarea
              rows={2}
              value={draft.heroSubheading}
              onChange={(e) => setDraft({ ...draft, heroSubheading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* 2. Owner / Founder Spotlight */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0b2131]">
              2. Owner / Founder Spotlight
            </h2>
            <p className="text-xs text-slate-500">
              Featured large portrait section at the top of the Team page (4:5 vertical portrait recommended).
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0b2131]">
            <input
              type="checkbox"
              checked={draft.founder.showFounder}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  founder: { ...draft.founder, showFounder: e.target.checked },
                })
              }
              className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
            />
            Show Founder Spotlight
          </label>
        </div>

        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-4 space-y-2.5">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#0b2131]">
              {draft.founder.photoUrl ? (
                <img
                  src={draft.founder.photoUrl}
                  alt={draft.founder.name || 'Founder'}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center px-4 text-center text-xs text-slate-300">
                  <User className="mb-2 h-10 w-10 text-[#38bdf8]" />
                  Upload Owner / Founder portrait
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0b2131] px-3 py-2 text-xs font-medium text-white hover:bg-[#143750]">
                <Upload className="h-3.5 w-3.5" />
                {uploadingKey === 'founder' ? 'Uploading...' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) =>
                    handlePhotoUpload(e, 'founder', (url) =>
                      setDraft((prev) => ({
                        ...prev,
                        founder: { ...prev.founder, photoUrl: url },
                      })),
                    )
                  }
                />
              </label>
              {draft.founder.photoUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      founder: { ...draft.founder, photoUrl: '' },
                    })
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:col-span-8 content-start">
            <div>
              <label className="block text-xs font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                value={draft.founder.name}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    founder: { ...draft.founder, name: e.target.value },
                  })
                }
                placeholder="e.g. John Patel"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Role / Title</label>
              <input
                type="text"
                value={draft.founder.role}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    founder: { ...draft.founder, role: e.target.value },
                  })
                }
                placeholder="Owner & Founder"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">
                Or Photo URL
              </label>
              <input
                type="text"
                value={draft.founder.photoUrl}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    founder: { ...draft.founder, photoUrl: e.target.value },
                  })
                }
                placeholder="https://... or /uploads/..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">
                Leadership Quote (Optional)
              </label>
              <textarea
                rows={2}
                value={draft.founder.quote}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    founder: { ...draft.founder, quote: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">Founder Bio</label>
              <textarea
                rows={4}
                value={draft.founder.bio}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    founder: { ...draft.founder, bio: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Team Members Grid */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0b2131]">
              3. Team Members ({draft.members.length})
            </h2>
            <p className="text-xs text-slate-500">
              Add, remove, reorder, or hide team members with their photo, name, role, and short bio.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0b2131]">
            <input
              type="checkbox"
              checked={draft.showTeamSection}
              onChange={(e) =>
                setDraft({ ...draft, showTeamSection: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-[#0077e6]"
            />
            Show Team Section
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Section Heading</label>
            <input
              type="text"
              value={draft.teamHeading}
              onChange={(e) => setDraft({ ...draft, teamHeading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Section Subheading</label>
            <input
              type="text"
              value={draft.teamSubheading}
              onChange={(e) => setDraft({ ...draft, teamSubheading: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-4">
          {draft.members.map((member, idx) => (
            <div
              key={member.id}
              className={`rounded-xl border p-4 space-y-3 ${
                member.enabled
                  ? 'border-slate-200 bg-[#f6f8fa]'
                  : 'border-dashed border-slate-300 bg-slate-50/70 opacity-75'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#0b2131]">
                  Member {idx + 1}: {member.name || 'Untitled'}{' '}
                  {!member.enabled ? '(Hidden)' : ''}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateMember(member.id, { enabled: !member.enabled })}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {member.enabled ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    {member.enabled ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveMember(idx, -1)}
                    aria-label="Move member up"
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === draft.members.length - 1}
                    onClick={() => moveMember(idx, 1)}
                    aria-label="Move member down"
                    className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMember(member.id)}
                    aria-label="Delete team member"
                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-12">
                <div className="md:col-span-3 space-y-2">
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-lg border border-slate-200 bg-[#0b2131]">
                    {member.photoUrl ? (
                      <img
                        src={member.photoUrl}
                        alt={member.name || 'Team member'}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center px-3 text-center text-[11px] text-slate-300">
                        <User className="mb-1.5 h-6 w-6 text-[#38bdf8]" />
                        No photo yet
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1.5">
                    <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingKey === member.id ? '...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) =>
                          handlePhotoUpload(e, member.id, (url) =>
                            updateMember(member.id, { photoUrl: url }),
                          )
                        }
                      />
                    </label>
                    {member.photoUrl && (
                      <button
                        type="button"
                        onClick={() => updateMember(member.id, { photoUrl: '' })}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 md:col-span-9 content-start">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Name</label>
                    <input
                      type="text"
                      value={member.name}
                      onChange={(e) => updateMember(member.id, { name: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Role / Title</label>
                    <input
                      type="text"
                      value={member.role}
                      onChange={(e) => updateMember(member.id, { role: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">Or Photo URL</label>
                    <input
                      type="text"
                      value={member.photoUrl}
                      onChange={(e) => updateMember(member.id, { photoUrl: e.target.value })}
                      placeholder="https://... or /uploads/..."
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">
                      Short Bio (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={member.bio}
                      onChange={(e) => updateMember(member.id, { bio: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addMember}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0b2131] hover:border-[#0077e6] hover:text-[#0077e6]"
        >
          <Plus className="h-4 w-4" />
          Add Team Member
        </button>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#005fc4] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Team Page'}
        </button>
      </div>
    </div>
  );
}

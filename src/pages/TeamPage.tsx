import { useState } from 'react';
import { ArrowRight, Mail, User } from 'lucide-react';
import type { SiteData } from '../types.ts';
import type { AppRoute } from '../components/Header.tsx';

interface TeamPageProps {
  site: SiteData;
  onNavigate: (path: AppRoute) => void;
}

function PortraitFrame({
  photoUrl,
  name,
  role,
  size = 'member',
}: {
  photoUrl: string;
  name: string;
  role: string;
  size?: 'founder' | 'member';
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(photoUrl && !failed);

  if (showImage) {
    return (
      <img
        src={photoUrl}
        alt={name ? `${name} — ${role}` : role}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-top"
      />
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#0b2131] px-6 text-center text-white">
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-[0.09]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`team-grid-${size}`}
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 36 0 L 0 0 0 36"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#team-grid-${size})`} />
      </svg>
      <div
        className={`relative z-10 flex items-center justify-center rounded-full border border-white/20 bg-white/10 ${
          size === 'founder' ? 'h-24 w-24' : 'h-16 w-16'
        }`}
      >
        <User
          className={size === 'founder' ? 'h-11 w-11 text-[#38bdf8]' : 'h-7 w-7 text-[#38bdf8]'}
          strokeWidth={1.6}
        />
      </div>
      <p
        className={`relative z-10 mt-4 font-display font-semibold text-white/95 ${
          size === 'founder' ? 'text-lg' : 'text-sm'
        }`}
      >
        {name || (size === 'founder' ? 'Owner & Founder' : 'Team Member')}
      </p>
      <p className="relative z-10 mt-1 text-xs text-slate-300">
        {role || (size === 'founder' ? 'Owner & Founder' : 'Team Member')}
      </p>
    </div>
  );
}

export function TeamPage({ site, onNavigate }: TeamPageProps) {
  const { team, contact, general } = site;

  if (!team) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#0b2131]">Our Team</h1>
        <p className="mt-2 text-sm text-slate-600">
          Team profiles are currently being updated. Please contact our Knoxville warehouse to reach us.
        </p>
      </div>
    );
  }

  const visibleMembers = team.members.filter((m) => m.enabled);

  return (
    <div className="bg-white">
      {/* Header band */}
      <section className="border-b border-slate-200 bg-[#f6f8fa] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-[#0077e6]">Leadership &amp; Team</p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-[#0b2131] sm:text-4xl">
            {team.heroHeading}
          </h1>
          {team.heroSubheading && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
              {team.heroSubheading}
            </p>
          )}
        </div>
      </section>

      {/* Owner & Founder large feature spotlight */}
      {team.founder.showFounder && (
        <section className="bg-white py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              {/* Large portrait */}
              <div className="lg:col-span-5">
                <div className="relative mx-auto max-w-md lg:max-w-none">
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-3 -right-3 hidden h-full w-full rounded-2xl bg-[#0077e6]/10 sm:block"
                  />
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#0b2131] shadow-sm">
                    <PortraitFrame
                      photoUrl={team.founder.photoUrl}
                      name={team.founder.name}
                      role={team.founder.role}
                      size="founder"
                    />
                  </div>
                </div>
              </div>

              {/* Founder details */}
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0077e6]">
                  {team.founder.role || 'Owner & Founder'}
                </p>
                <h2 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.1] tracking-tight text-[#0b2131]">
                  {team.founder.name || 'Owner & Founder'}
                </h2>
                <p className="mt-2 text-sm font-medium text-slate-500">
                  {general.businessName} <span aria-hidden="true">&middot;</span> {contact.city}, {contact.state}
                </p>

                {team.founder.quote && (
                  <blockquote className="mt-7 border-l-2 border-[#0077e6] pl-5 text-lg font-medium leading-relaxed text-[#0b2131]">
                    &ldquo;{team.founder.quote}&rdquo;
                  </blockquote>
                )}

                {team.founder.bio && (
                  <div className="mt-6 space-y-3 whitespace-pre-line text-base leading-relaxed text-slate-600">
                    {team.founder.bio}
                  </div>
                )}

                <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-6">
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0b2131] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0077e6]"
                  >
                    Connect With Our Team
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  {contact.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-[#0077e6]"
                    >
                      <Mail className="h-4 w-4 text-[#0077e6]" />
                      {contact.email}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Team Members Grid */}
      {team.showTeamSection && visibleMembers.length > 0 && (
        <section className="border-t border-slate-200 bg-[#f6f8fa] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#0077e6]">Our People</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0b2131]">
                {team.teamHeading}
              </h2>
              {team.teamSubheading && (
                <p className="mt-2.5 text-base leading-relaxed text-slate-600">
                  {team.teamSubheading}
                </p>
              )}
            </div>

            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {visibleMembers.map((member) => (
                <article
                  key={member.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0077e6]/40 hover:shadow-md"
                >
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#0b2131]">
                    <PortraitFrame
                      photoUrl={member.photoUrl}
                      name={member.name}
                      role={member.role}
                      size="member"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold tracking-tight text-[#0b2131]">
                      {member.name}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-[#0077e6]">
                      {member.role}
                    </p>
                    {member.bio && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {member.bio}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bottom CTA band */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0b2131] px-7 py-12 text-white sm:px-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Stop By Our {contact.city} Warehouse
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-slate-300">
                Meet our team in person, inspect wholesale inventory firsthand, and set up your licensed retailer account.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0077e6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#00a6fb]"
            >
              Visit &amp; Contact Us
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

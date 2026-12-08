import { Link } from 'react-router-dom';
import { Award, Building2, Compass, ShieldCheck } from 'lucide-react';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Verified Availability',
    description:
      'Every listing displayed on our public portal syncs directly with our live inventory database—never outdated or duplicated.',
  },
  {
    icon: Compass,
    title: 'Curated Residences & Commercial Assets',
    description:
      'From waterfront villas and urban penthouses to strategic commercial spaces, every property undergoes strict due diligence.',
  },
  {
    icon: Award,
    title: 'Dedicated Client Advisory',
    description:
      'Submit an enquiry in seconds and connect directly with an advisor for private tours, pricing transparency, and closing guidance.',
  },
];

export default function PublicAboutPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8 animate-fade-up">
      <div className="glass-panel rounded-3xl p-8 sm:p-12">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-sky-300">
          <Building2 className="h-3.5 w-3.5" />
          About EstatePulse
        </div>
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
          Modern Real Estate Advisory Built on Transparency
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
          EstatePulse connects discerning buyers and investors with premier residential and
          commercial properties. Our unified sales platform bridges live portfolio tracking with
          responsive personal guidance from initial enquiry through final closing.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PILLARS.map(({ icon: Icon, title, description }) => (
          <div key={title} className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-500/15 text-sky-300">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
          </div>
        ))}
      </div>

      <div className="glass-card flex flex-col items-start justify-between gap-4 rounded-3xl p-7 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-xl font-bold text-white">
            Ready to Explore Current Listings?
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Browse available homes, apartments, villas, and commercial properties today.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/listings"
            className="rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25"
          >
            Browse Properties
          </Link>
          <Link
            to="/contact"
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}

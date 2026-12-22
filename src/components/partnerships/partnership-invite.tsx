import { Link } from "@tanstack/react-router";
import { ArrowRight, Globe } from "lucide-react";

const AUDIENCES = [
  "Universities & business schools",
  "Training providers",
  "Professional & certification bodies",
  "Apprenticeships & employability",
  "Employers & L&D teams",
];

/** Homepage invitation that leads institutions to the partnerships page. */
export function PartnershipInvite() {
  return (
    <section aria-labelledby="partnership-invite-title" className="px-5 pb-20 sm:px-6 lg:px-10">
      <div className="mx-auto grid max-w-7xl gap-10 rounded-3xl bg-navy px-6 py-12 text-navy-foreground sm:px-10 sm:py-14 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16 lg:px-14">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-accent-orange">
            <Globe className="h-4 w-4" aria-hidden="true" /> Institutional partnerships · Worldwide
          </p>
          <h2 id="partnership-invite-title" className="mt-5 font-display text-[clamp(1.85rem,3.6vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.02em]">
            Partner with Atlas.
            <br />
            Build project-ready talent.
          </h2>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-navy-foreground/75">
            Give your learners a practical environment to apply project management knowledge and experience the
            realities of project delivery before entering the workplace.
          </p>
          <Link
            to="/partnerships"
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-accent-orange px-6 py-3 text-sm font-medium text-accent-orange-foreground transition-transform hover:-translate-y-0.5"
          >
            Explore partnerships
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="rounded-2xl border border-navy-foreground/15 bg-navy-foreground/5 p-6 sm:p-7">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-navy-foreground/60">Who we’re inviting</p>
          <ul className="mt-5 space-y-3.5">
            {AUDIENCES.map((audience) => (
              <li key={audience} className="grid grid-cols-[4px_minmax(0,1fr)] items-center gap-3.5 font-display text-base font-medium sm:text-lg">
                <span className="h-5 rounded-full bg-accent-orange" aria-hidden="true" />
                {audience}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

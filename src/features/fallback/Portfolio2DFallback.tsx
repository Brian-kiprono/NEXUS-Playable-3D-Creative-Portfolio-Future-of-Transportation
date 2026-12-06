import { ExternalLink } from 'lucide-react';
import {
  DEVELOPER_PROFILE,
  PORTFOLIO_PROJECTS,
  SKILL_CATEGORIES,
} from '@/src/data/portfolio';
import { TRANSPORTATION_VEHICLES, VEHICLE_PAINTS } from '@/src/data/vehicles';
import { useNexusStore } from '@/src/stores/useNexusStore';
import { sanitizeExternalUrl } from '@/src/utils/security';

interface Portfolio2DFallbackProps {
  webglSupported: boolean;
}

/**
 * Accessible semantic 2D portfolio and Transportation Exhibition overview.
 * Renders automatically if WebGL is unavailable or whenever the visitor selects 2D View.
 */
export function Portfolio2DFallback({ webglSupported }: Portfolio2DFallbackProps) {
  const setExperienceMode = useNexusStore((s) => s.setExperienceMode);
  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);
  const openProjectDetail = useNexusStore((s) => s.openProjectDetail);
  const selectVehicle = useNexusStore((s) => s.selectVehicle);
  const setComparisonOpen = useNexusStore((s) => s.setComparisonOpen);

  return (
    <main className="nexus-scroll h-[calc(100vh-3.5rem)] w-full overflow-y-auto bg-[#0A0D12] px-4 py-10 text-slate-200 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-14">
        {/* Hero */}
        <section className="border-b border-white/10 pb-10">
          <div className="text-xs font-medium text-amber-400">
            {webglSupported
              ? 'Accessible 2D Portfolio Overview'
              : 'WebGL Unavailable — Accessible 2D Portfolio Mode'}
          </div>
          <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
            {DEVELOPER_PROFILE.name} — {DEVELOPER_PROFILE.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            {DEVELOPER_PROFILE.tagline}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {webglSupported && (
              <>
                <button
                  type="button"
                  onClick={() => setExperienceMode('world')}
                  className="rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                >
                  Enter Playable 3D World
                </button>
                <button
                  type="button"
                  onClick={() => setExperienceMode('transportation')}
                  className="rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10"
                >
                  Launch 3D Transportation Configurator
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setOverlayMode('contact')}
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10"
            >
              Contact
            </button>
          </div>
        </section>

        {/* Projects */}
        <section aria-labelledby="fallback-projects-heading">
          <h2 id="fallback-projects-heading" className="font-display text-2xl font-bold text-white">
            Engineering Case Studies
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {PORTFOLIO_PROJECTS.map((project) => {
              const safeGit = sanitizeExternalUrl(project.githubUrl);
              return (
                <article
                  key={project.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#10151E] p-6"
                >
                  <div>
                    <div className="text-xs text-slate-400">
                      {project.kicker} · {project.year}
                    </div>
                    <h3 className="font-display mt-1 text-lg font-semibold text-white">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {project.description}
                    </p>
                    <div className="mt-3 text-xs text-amber-400">
                      {project.technologies.join(' · ')}
                    </div>
                  </div>
                  <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => openProjectDetail(project.id)}
                      className="text-xs font-semibold text-white hover:text-amber-400"
                    >
                      View Case Study
                    </button>
                    {safeGit && (
                      <a
                        href={safeGit}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                      >
                        <span>GitHub</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Future of Transportation */}
        <section aria-labelledby="fallback-mobility-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs text-amber-400">
                Illustrative Concept Studies · GLB Integration Ready
              </div>
              <h2 id="fallback-mobility-heading" className="font-display mt-1 text-2xl font-bold text-white">
                Future of Transportation Exhibition
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setComparisonOpen(true)}
              className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              Open Comparison Matrix
            </button>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TRANSPORTATION_VEHICLES.map((v) => {
              const paint =
                VEHICLE_PAINTS.find((p) => p.id === v.defaultPaintId) ?? VEHICLE_PAINTS[0];
              return (
                <article
                  key={v.id}
                  className="rounded-xl border border-white/10 bg-[#10151E] p-5"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{v.category}</span>
                    <span
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{ backgroundColor: paint.hex }}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display mt-2 text-base font-semibold text-white">
                    {v.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">{v.conceptBadgeLabel}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {v.description}
                  </p>
                  <div className="mt-3 border-t border-white/10 pt-3 font-mono-tabular text-[11px] text-slate-300">
                    {v.specifications.powertrain} · {v.specifications.maxSpeed ?? 'N/A'}
                  </div>
                  {webglSupported && (
                    <button
                      type="button"
                      onClick={() => {
                        selectVehicle(v.id);
                        setExperienceMode('transportation');
                      }}
                      className="mt-3 text-xs font-semibold text-amber-400 hover:underline"
                    >
                      Inspect &amp; Customize in 3D
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Skills */}
        <section aria-labelledby="fallback-skills-heading" className="pb-12">
          <h2 id="fallback-skills-heading" className="font-display text-2xl font-bold text-white">
            Technical Disciplines
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SKILL_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="rounded-xl border border-white/10 bg-[#10151E] p-5"
              >
                <div className="text-sm font-semibold" style={{ color: cat.accentHex }}>
                  {cat.title}
                </div>
                <p className="mt-1 text-xs text-slate-400">{cat.summary}</p>
                <div className="mt-3 text-xs text-slate-200">{cat.items.join(' · ')}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

import { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { PORTFOLIO_PROJECTS } from '@/src/data/portfolio';
import { useNexusStore } from '@/src/stores/useNexusStore';
import type { PortfolioProject } from '@/src/types';
import { sanitizeExternalUrl } from '@/src/utils/security';

function ProjectDiagramGraphic({ project }: { project: PortfolioProject }) {
  return (
    <div className="flex h-44 w-full items-center justify-center rounded-xl border border-white/10 bg-[#0A0E14] p-4">
      <svg
        viewBox="0 0 360 140"
        className="h-full w-full max-w-[320px]"
        role="img"
        aria-label={`${project.title} architectural diagram`}
      >
        <defs>
          <linearGradient id={`grad-${project.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={project.previewAccent} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1E293B" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <rect
          x="10"
          y="10"
          width="340"
          height="120"
          rx="10"
          fill={`url(#grad-${project.id})`}
          stroke={project.previewAccent}
          strokeOpacity="0.35"
        />
        {project.previewDiagram === 'spatial' && (
          <g stroke={project.previewAccent} strokeWidth="1.5" fill="none">
            <ellipse cx="180" cy="70" rx="110" ry="38" strokeOpacity="0.6" />
            <ellipse cx="180" cy="70" rx="68" ry="22" strokeDasharray="4 4" />
            <polygon points="180,30 220,70 180,110 140,70" fill={project.previewAccent} fillOpacity="0.16" />
          </g>
        )}
        {project.previewDiagram === 'telemetry' && (
          <g stroke={project.previewAccent} strokeWidth="1.5" fill="none">
            <polyline points="35,102 90,72 145,86 205,40 265,58 325,28" />
            <circle cx="205" cy="40" r="5" fill={project.previewAccent} />
            <circle cx="325" cy="28" r="4" fill={project.previewAccent} />
          </g>
        )}
        {project.previewDiagram === 'shader' && (
          <g stroke={project.previewAccent} strokeWidth="1.5" fill="none">
            <path d="M30 85 Q 100 30, 180 75 T 330 60" />
            <path d="M30 100 Q 100 45, 180 90 T 330 75" strokeOpacity="0.55" />
            <circle cx="180" cy="75" r="26" strokeOpacity="0.35" />
          </g>
        )}
        {project.previewDiagram === 'distributed' && (
          <g stroke={project.previewAccent} strokeWidth="1.5" fill="none">
            <rect x="44" y="50" width="64" height="40" rx="6" />
            <rect x="148" y="34" width="64" height="32" rx="6" />
            <rect x="148" y="78" width="64" height="32" rx="6" />
            <rect x="252" y="50" width="64" height="40" rx="6" />
            <line x1="108" y1="70" x2="148" y2="50" />
            <line x1="108" y1="70" x2="148" y2="94" />
            <line x1="212" y1="50" x2="252" y2="70" />
            <line x1="212" y1="94" x2="252" y2="70" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function ProjectsModal() {
  const overlayMode = useNexusStore((s) => s.overlayMode);
  const selectedProjectId = useNexusStore((s) => s.selectedProjectId);
  const setOverlayMode = useNexusStore((s) => s.setOverlayMode);
  const setExperienceMode = useNexusStore((s) => s.setExperienceMode);

  const [activeId, setActiveId] = useState<string>(PORTFOLIO_PROJECTS[0].id);

  useEffect(() => {
    if (selectedProjectId) {
      setActiveId(selectedProjectId);
    }
  }, [selectedProjectId]);

  if (overlayMode !== 'projects') return null;

  const project =
    PORTFOLIO_PROJECTS.find((p) => p.id === activeId) ?? PORTFOLIO_PROJECTS[0];

  const safeLiveUrl = sanitizeExternalUrl(project.liveUrl);
  const safeGitHubUrl = sanitizeExternalUrl(project.githubUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="projects-dialog-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="nexus-scroll max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0F141C] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="text-xs text-amber-400">Work Exhibition Hall</div>
            <h2 id="projects-dialog-title" className="font-display mt-1 text-2xl font-bold text-white">
              Featured Engineering Case Studies
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOverlayMode('none')}
            aria-label="Close Projects dialog"
            className="rounded-lg border border-white/15 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Project Selector Rail */}
          <div className="space-y-2 lg:col-span-4">
            {PORTFOLIO_PROJECTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                  item.id === project.id
                    ? 'border-amber-400 bg-amber-500/10'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                }`}
              >
                <div className="text-[11px] text-slate-400">
                  {item.kicker} · {item.year}
                </div>
                <div className="font-display mt-1 text-sm font-semibold text-white">
                  {item.title}
                </div>
              </button>
            ))}
          </div>

          {/* Selected Project Detail */}
          <div className="space-y-5 lg:col-span-8">
            <ProjectDiagramGraphic project={project} />

            <div>
              <div className="text-xs text-slate-400">
                {project.kicker} · {project.year}
              </div>
              <h3 className="font-display mt-1 text-xl font-bold text-white">
                {project.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {project.description}
              </p>
              <div className="mt-3 text-xs text-amber-300">
                {project.technologies.join(' · ')}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold text-white">Key Features</h4>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  {project.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-white">Technical Challenges</h4>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  {project.technicalChallenges.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
              {project.id === 'nexus-mobility-engine' && (
                <button
                  type="button"
                  onClick={() => setExperienceMode('transportation')}
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                >
                  Launch 3D Configurator
                </button>
              )}
              {safeLiveUrl && (
                <a
                  href={safeLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                >
                  <span>Live Demo</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {safeGitHubUrl && (
                <a
                  href={safeGitHubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10"
                >
                  <span>GitHub Repository</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

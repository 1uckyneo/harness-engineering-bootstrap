import { isValidElement, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Markdown from 'react-markdown';
import type { Components, ExtraProps } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Diagram, Locale, Section } from '../harness/wiki/types.ts';
import { parseSections } from '../harness/wiki/sections.ts';
import type {
  AcceptanceDimStatus,
  HumanAcceptanceStatus,
  LatestVerifySummary,
  PlanDesignBoard,
  PlanPackage,
  PlanValidationAsset
} from '../harness/core/plans-manager.ts';
import { decode, formatDate, planAssetUrl, planPreviewUrl, translate } from './reader-common.ts';
import { markdownFrontmatter } from './reader-markdown.tsx';
import { drawMermaid } from './reader-diagrams.tsx';
import { ArticleView, CodeSnippet } from './reader-article.tsx';

function statusBadgeLabel(status: PlanPackage['status'], locale: Locale): string {
  const zh = locale === 'zh-CN';
  const map: Record<PlanPackage['status'], [string, string]> = {
    draft: ['草稿', 'Draft'],
    'spec-review': ['待审 Spec', 'Spec Review'],
    'design-review': ['待审设计', 'Design Review'],
    'tasks-ready': ['任务就绪', 'Tasks Ready'],
    'in-progress': ['实施中', 'In Progress'],
    verified: ['已验证', 'Verified'],
    archived: ['已归档', 'Archived'],
  };
  return map[status]?.[zh ? 0 : 1] ?? status;
}

function dimPill(value: AcceptanceDimStatus | HumanAcceptanceStatus, locale: Locale) {
  if (value === 'na') {
    return <span className="ac-na" aria-label={locale === 'zh-CN' ? '不适用' : 'N/A'}>—</span>;
  }
  const zh = locale === 'zh-CN';
  const labels: Record<string, [string, string]> = {
    passed: ['通过', 'Passed'],
    approved: ['已验收', 'Approved'],
    failed: ['失败', 'Failed'],
    pending: ['待完成', 'Pending'],
  };
  return <span className="ac-pill" data-state={value}>{labels[value]?.[zh ? 0 : 1] ?? value}</span>;
}

function boardKindLabel(kind: PlanDesignBoard['kind'], locale: Locale): string {
  if (kind === 'open-artifact-board') return translate(locale, 'openArtifactCanvas');
  if (kind === 'in-place-ui') return translate(locale, 'inPlaceUi');
  return translate(locale, 'htmlPrototypes');
}

function stripFrontmatter(md: string | undefined): string {
  return (md ?? '').replace(markdownFrontmatter, '').trim();
}

function normalizePosix(value: string): string {
  const parts: string[] = [];
  for (const seg of value.replace(/\\/g, '/').split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') { if (parts.length) parts.pop(); }
    else parts.push(seg);
  }
  return parts.join('/');
}

function resolveRelativePath(fromFile: string, href: string): string {
  const clean = decode(href.split('#')[0].split('?')[0]);
  if (!clean) return fromFile;
  if (clean.startsWith('/')) return normalizePosix(clean.slice(1));
  const lastSlash = fromFile.lastIndexOf('/');
  const dir = lastSlash >= 0 ? fromFile.slice(0, lastSlash) : '';
  return normalizePosix(dir ? `${dir}/${clean}` : clean);
}

function parseSourceUri(href: string): { repoId: string; path: string; symbol?: string } | null {
  if (!href.startsWith('source://')) return null;
  const raw = decode(href.slice('source://'.length));
  const hashIdx = raw.indexOf('#');
  const pathSpec = hashIdx >= 0 ? raw.slice(0, hashIdx) : raw;
  const fragment = hashIdx >= 0 ? raw.slice(hashIdx + 1) : '';
  const symbol = fragment && !/^L\d+/i.test(fragment) ? fragment : undefined;
  const colonIdx = pathSpec.indexOf(':');
  if (colonIdx > 0 && !pathSpec.slice(0, colonIdx).includes('/')) {
    return { repoId: pathSpec.slice(0, colonIdx), path: pathSpec.slice(colonIdx + 1), symbol };
  }
  return { repoId: 'project', path: pathSpec, symbol };
}

function PlanMermaidBlock({ code, index, locale }: { code: string; index: number; locale: Locale }) {
  const canvas = useRef<HTMLDivElement>(null);
  const diagram = useMemo<Diagram>(() => ({
    id: `plan-mermaid-${index}`,
    title: translate(locale, 'diagram'),
    caption: '',
    code,
    sources: []
  }), [code, index, locale]);

  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    let active = true;
    void drawMermaid(target, diagram, locale).then(() => { if (!active) return; });
    return () => { active = false; };
  }, [diagram, locale]);

  return (
    <figure className="diagram plan-mermaid">
      <div className="diagram-canvas" ref={canvas}>{translate(locale, 'loading')}</div>
      <details><summary>{translate(locale, 'viewMermaid')}</summary><pre><code>{code}</code></pre></details>
    </figure>
  );
}

interface ReturnOrigin {
  tab: 'spec' | 'tasks' | 'validation';
  subSpecSlug: string | null;
  label: string;
}

function PlanMarkdownArticle({
  plan,
  markdown,
  filePath,
  docLabel,
  locale,
  showToc,
  onJumpToDesign,
  onNavigateDoc,
  onDirectSource,
  onOpenImage
}: {
  plan: PlanPackage;
  markdown: string;
  filePath: string;
  docLabel: string;
  locale: Locale;
  showToc?: boolean;
  onJumpToDesign: (boardId: string, originLabel: string) => void;
  onNavigateDoc: (target: { tab: 'spec' | 'tasks' | 'validation'; subSpecSlug?: string | null }) => void;
  onDirectSource: (repoId: string, path: string, symbol?: string) => void;
  onOpenImage: (src: string, alt: string) => void;
}) {
  const t = (key: string) => translate(locale, key);
  const body = useMemo(() => stripFrontmatter(markdown), [markdown]);
  const sections = useMemo<Section[]>(() => parseSections(body), [body]);
  const tocSections = useMemo(() => sections.filter((s) => s.level >= 2 && s.level <= 3), [sections]);
  const rootRef = useRef<HTMLDivElement>(null);

  const findBoardForResolved = (resolved: string): PlanDesignBoard | undefined => {
    return plan.designBoards.find((b) =>
      b.filePath === resolved
      || (b.canvasDir && (resolved === b.canvasDir || resolved.startsWith(`${b.canvasDir}/`) || resolved === `${b.canvasDir}/project/canvas.json`))
    );
  };

  const components = useMemo<Components>(() => {
    const sectionByTitle = new Map<string, string>();
    for (const sec of sections) sectionByTitle.set(sec.title.trim(), sec.id);

    const heading = (Tag: 'h1' | 'h2' | 'h3' | 'h4') => ({ children }: ExtraProps & { children?: ReactNode }) => {
      const text = typeof children === 'string' ? children.trim() : Array.isArray(children) ? children.map((c) => typeof c === 'string' ? c : '').join('').trim() : '';
      const id = sectionByTitle.get(text);
      return <Tag id={id} tabIndex={id ? -1 : undefined}>{children}</Tag>;
    };

    let mermaidCounter = 0;

    return {
      h1: heading('h1'),
      h2: heading('h2'),
      h3: heading('h3'),
      h4: heading('h4'),
      a: ({ href, children }) => {
        if (!href) return <>{children}</>;
        if (/^https?:\/\//i.test(href)) {
          return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
        }
        if (href.startsWith('source://')) {
          const parsed = parseSourceUri(href);
          if (parsed) {
            return (
              <a
                href={href}
                onClick={(event) => {
                  event.preventDefault();
                  onDirectSource(parsed.repoId, parsed.path, parsed.symbol);
                }}
              >
                {children}
              </a>
            );
          }
        }
        if (href.startsWith('#')) {
          const id = decode(href.slice(1));
          return (
            <a
              href={href}
              onClick={(event) => {
                event.preventDefault();
                rootRef.current?.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'start' });
              }}
            >
              {children}
            </a>
          );
        }
        const resolved = resolveRelativePath(filePath, href);
        const board = findBoardForResolved(resolved);
        if (board) {
          return (
            <a
              href={`#design:${board.id}`}
              className="plan-design-link"
              onClick={(event) => {
                event.preventDefault();
                onJumpToDesign(board.id, docLabel);
              }}
            >
              {children}
              <span className="plan-design-link-tag">{t('openDesignStage')}</span>
            </a>
          );
        }
        const subSpec = plan.subSpecs.find((s) => s.path === resolved);
        if (subSpec) {
          return (
            <a
              href={`#subspec:${subSpec.slug}`}
              onClick={(event) => {
                event.preventDefault();
                onNavigateDoc({ tab: 'spec', subSpecSlug: subSpec.slug });
              }}
            >
              {children}
            </a>
          );
        }
        if (plan.specPath && resolved === plan.specPath) {
          return (
            <a href="#spec" onClick={(event) => { event.preventDefault(); onNavigateDoc({ tab: 'spec', subSpecSlug: null }); }}>
              {children}
            </a>
          );
        }
        if (plan.tasksPath && resolved === plan.tasksPath) {
          return (
            <a href="#tasks" onClick={(event) => { event.preventDefault(); onNavigateDoc({ tab: 'tasks' }); }}>
              {children}
            </a>
          );
        }
        if (plan.validationPath && resolved === plan.validationPath) {
          return (
            <a href="#validation" onClick={(event) => { event.preventDefault(); onNavigateDoc({ tab: 'validation' }); }}>
              {children}
            </a>
          );
        }
        if (/\.(?:png|jpe?g|webp|svg)$/i.test(resolved)) {
          const assetSrc = planAssetUrl(plan, resolved);
          return (
            <a
              href={assetSrc}
              onClick={(event) => {
                event.preventDefault();
                onOpenImage(assetSrc, String(children ?? resolved));
              }}
            >
              {children}
            </a>
          );
        }
        return <a href={href}>{children}</a>;
      },
      img: ({ src, alt }) => {
        if (!src) return null;
        const resolved = /^https?:\/\//i.test(src) ? src : planAssetUrl(plan, resolveRelativePath(filePath, src));
        return (
          <button
            type="button"
            className="plan-inline-image-btn"
            onClick={() => onOpenImage(resolved, alt || '')}
            aria-label={alt || t('expand')}
          >
            <img src={resolved} alt={alt || ''} loading="lazy" />
          </button>
        );
      },
      pre: ({ children }) => {
        const child = Array.isArray(children) ? children[0] : children;
        if (isValidElement<{ className?: string; children?: ReactNode }>(child)) {
          const language = /(?:^|\s)language-([^\s]+)/.exec(child.props.className ?? '')?.[1] ?? 'text';
          const code = typeof child.props.children === 'string' ? child.props.children.replace(/\n$/, '') : undefined;
          if (code !== undefined) {
            if (language === 'mermaid') {
              return <PlanMermaidBlock code={code} index={++mermaidCounter} locale={locale} />;
            }
            if (language === 'lumine-view') {
              return (
                <ArticleView
                  value={code}
                  documentId={plan.id}
                  locale={locale}
                  onSource={(srcRef, symbol) => {
                    const parsed = parseSourceUri(srcRef.startsWith('source://') ? srcRef : `source://${srcRef}`);
                    if (parsed) onDirectSource(parsed.repoId, parsed.path, symbol ?? parsed.symbol);
                  }}
                  prose={(text) => <Markdown skipHtml remarkPlugins={[remarkGfm]}>{text}</Markdown>}
                />
              );
            }
            return <CodeSnippet code={code} language={language} locale={locale} />;
          }
        }
        return <pre>{children}</pre>;
      },
      table: ({ children }) => (
        <div className="table-scroll" tabIndex={0} role="region" aria-label={t('table')}>
          <table>{children}</table>
        </div>
      ),
    };
  }, [plan, filePath, docLabel, sections, locale, onJumpToDesign, onNavigateDoc, onDirectSource, onOpenImage]);

  return (
    <div className={showToc && tocSections.length > 0 ? 'plan-article-grid' : 'plan-article-single'} ref={rootRef}>
      <div className="prose plan-prose">
        <Markdown skipHtml remarkPlugins={[remarkGfm]} components={components}>{body}</Markdown>
      </div>
      {showToc && tocSections.length > 0 && (
        <aside className="plan-toc" aria-label={t('contents')}>
          <p className="contents-title">{t('contents')}</p>
          <nav>
            {tocSections.map((sec) => (
              <a
                key={sec.id}
                href={`#${encodeURIComponent(sec.id)}`}
                className={`toc-level-${Math.min(sec.level, 4)}`}
                onClick={(event) => {
                  event.preventDefault();
                  rootRef.current?.querySelector<HTMLElement>(`[id="${CSS.escape(sec.id)}"]`)?.scrollIntoView({ block: 'start' });
                }}
              >
                {sec.title}
              </a>
            ))}
          </nav>
        </aside>
      )}
    </div>
  );
}

function DesignPreviewPane({
  plan,
  selectedId,
  onSelectId,
  returnOrigin,
  onReturn,
  locale,
  onDirectSource
}: {
  plan: PlanPackage;
  selectedId: string;
  onSelectId: (id: string) => void;
  returnOrigin: ReturnOrigin | null;
  onReturn: () => void;
  locale: Locale;
  onDirectSource: (repoId: string, path: string, symbol?: string) => void;
}) {
  const t = (key: string) => translate(locale, key);
  const [viewport, setViewport] = useState<'100%' | '768px' | '390px'>('100%');
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    setFullscreen(false);
  }, [plan.id]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setFullscreen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  if (!plan.designBoards.length) {
    return <p className="status-panel">{t('planNoDesign')}</p>;
  }

  const active = plan.designBoards.find((b) => b.id === selectedId) ?? plan.designBoards[0];
  const previewSrc = active && active.kind !== 'in-place-ui' ? planPreviewUrl(plan.id, active) : '';

  return (
    <div className={`spec-design-workbench ${fullscreen ? 'is-fullscreen' : ''}`}>
      {returnOrigin && (
        <div className="plan-return-bar">
          <button type="button" className="plan-return-btn" onClick={onReturn}>
            ← {t('returnBack')} · {returnOrigin.label}
          </button>
        </div>
      )}

      <div className="spec-board-strip" role="tablist" aria-label={t('planTabDesign')}>
        {plan.designBoards.map((board) => (
          <button
            key={board.id}
            type="button"
            role="tab"
            className="spec-board-pill"
            aria-selected={board.id === active?.id}
            onClick={() => onSelectId(board.id)}
          >
            <strong>{board.label}</strong>
            <small>{boardKindLabel(board.kind, locale)}</small>
          </button>
        ))}
      </div>

      {active && active.kind === 'in-place-ui' ? (
        <div className="spec-inplace-card">
          <div className="spec-inplace-head">
            <span className="spec-kind-badge">{t('inPlaceUi')}</span>
            <h3>{active.label}</h3>
          </div>
          {active.note && <p>{active.note}</p>}
          {active.componentPath && <p className="spec-mono-line"><code>{active.componentPath}</code></p>}
          {active.routeUrl && <p className="spec-mono-line"><code>{active.routeUrl}</code></p>}
          {!!active.states?.length && (
            <div className="spec-states-row">
              {active.states.map((st) => <span key={st} className="spec-state-chip">{st}</span>)}
            </div>
          )}
          <div className="spec-inplace-actions">
            {active.routeUrl && <a className="primary" href={active.routeUrl} target="_blank" rel="noopener noreferrer">{t('openRoute')} ↗</a>}
            {active.componentPath && (
              <button type="button" onClick={() => onDirectSource('project', active.componentPath!)}>
                {t('componentSource')}
              </button>
            )}
          </div>
        </div>
      ) : active ? (
        <div className="spec-iframe-shell">
          <header className="spec-iframe-toolbar">
            <div className="spec-iframe-meta">
              <span className="spec-kind-badge">{boardKindLabel(active.kind, locale)}</span>
              <strong>{active.label}</strong>
              {active.filePath && <code>{active.filePath}</code>}
            </div>
            <div className="spec-iframe-controls">
              <div className="spec-viewport-group" role="group">
                <button type="button" aria-pressed={viewport === '100%'} onClick={() => setViewport('100%')}>{t('viewportDesktop')}</button>
                <button type="button" aria-pressed={viewport === '768px'} onClick={() => setViewport('768px')}>{t('viewportTablet')}</button>
                <button type="button" aria-pressed={viewport === '390px'} onClick={() => setViewport('390px')}>{t('viewportMobile')}</button>
              </div>
              <button type="button" onClick={() => setFullscreen((v) => !v)}>{t(fullscreen ? 'exitFullscreen' : 'fullscreen')}</button>
            </div>
          </header>
          <div className="spec-iframe-stage">
            {previewSrc ? (
              <iframe
                key={`${plan.id}:${active.id}`}
                title={active.label}
                sandbox="allow-scripts"
                referrerPolicy="no-referrer"
                src={previewSrc}
                style={{ width: viewport, height: fullscreen ? 'calc(100dvh - 140px)' : 640 }}
              />
            ) : (
              <p className="status-panel">{t('planNoDesign')}</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function EvidenceAssetItem({ plan, asset, locale }: { plan: PlanPackage; asset: PlanValidationAsset; locale: Locale }) {
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const onToggle = (event: React.SyntheticEvent<HTMLDetailsElement>) => {
    if (!event.currentTarget.open || text !== null || loading) return;
    setLoading(true);
    setError(false);
    const url = planAssetUrl(plan, asset.path);
    void fetch(url, { cache: 'no-store' })
      .then((res) => { if (!res.ok) throw new Error('HTTP'); return res.text(); })
      .then((content) => setText(content.slice(0, 60_000)))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  return (
    <details className="plan-evidence-item" onToggle={onToggle}>
      <summary>
        <code>{asset.name}</code>
        <span className="plan-evidence-path">{asset.path}</span>
      </summary>
      {loading && <p className="subtle-note">{translate(locale, 'loading')}</p>}
      {error && <p className="warning">{translate(locale, 'loadError')}</p>}
      {text !== null && <pre className="plan-evidence-pre"><code>{text}</code></pre>}
    </details>
  );
}

export function PlansView({
  plans,
  latestVerify,
  selectedSlug,
  locale,
  onSelectSlug,
  onDirectSource
}: {
  plans: PlanPackage[];
  latestVerify: LatestVerifySummary | null;
  selectedSlug?: string;
  locale: Locale;
  onSelectSlug: (slug: string) => void;
  onDirectSource: (repoId: string, path: string, symbol?: string) => void;
}) {
  const t = (key: string) => translate(locale, key);
  const [filter, setFilter] = useState<'active' | 'archived'>(() => {
    const requested = plans.find((p) => p.slug === selectedSlug || p.id === selectedSlug);
    if (requested?.archived) return 'archived';
    return plans.some((p) => !p.archived) ? 'active' : 'archived';
  });
  const [subTab, setSubTab] = useState<'spec' | 'design' | 'tasks' | 'validation'>('spec');
  const [activeSubSpec, setActiveSubSpec] = useState<string | null>(null);
  const [selectedBoardId, setSelectedBoardId] = useState<string>('');
  const [returnOrigin, setReturnOrigin] = useState<ReturnOrigin | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  const activePlans = useMemo(() => plans.filter((p) => !p.archived), [plans]);
  const archivedPlans = useMemo(() => plans.filter((p) => p.archived), [plans]);
  const visible = filter === 'active' ? activePlans : archivedPlans;

  const selected = useMemo(() => {
    if (selectedSlug) {
      const exact = plans.find((p) => p.slug === selectedSlug || p.id === selectedSlug);
      if (exact) return exact;
    }
    return visible[0] ?? plans[0] ?? null;
  }, [plans, visible, selectedSlug]);

  useEffect(() => {
    setSubTab('spec');
    setActiveSubSpec(null);
    setSelectedBoardId(selected?.designBoards[0]?.id ?? '');
    setReturnOrigin(null);
  }, [selected?.id]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setLightbox(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const jumpToDesign = (boardId: string, originLabel: string) => {
    const fromTab: ReturnOrigin['tab'] = subTab === 'design' ? 'spec' : subTab;
    setReturnOrigin({ tab: fromTab, subSpecSlug: activeSubSpec, label: originLabel });
    setSelectedBoardId(boardId);
    setSubTab('design');
  };

  const navigateDoc = (target: { tab: 'spec' | 'tasks' | 'validation'; subSpecSlug?: string | null }) => {
    setReturnOrigin(null);
    setSubTab(target.tab);
    if (target.tab === 'spec') setActiveSubSpec(target.subSpecSlug ?? null);
  };

  const currentSubSpecObj = selected?.subSpecs.find((s) => s.slug === activeSubSpec) ?? null;
  const activeSpecMarkdown = currentSubSpecObj ? currentSubSpecObj.markdown : (selected?.specMarkdown ?? '');
  const activeSpecPath = currentSubSpecObj ? currentSubSpecObj.path : (selected?.specPath ?? selected?.rootPath ?? '');
  const activeSpecLabel = currentSubSpecObj ? currentSubSpecObj.title : 'spec.md';

  const pendingHumanRows = selected && !selected.archived
    ? selected.acceptance.filter((row) => row.human === 'pending')
    : [];
  const imageAssets = selected?.validationAssets.filter((a) => a.kind === 'image') ?? [];
  const evidenceAssets = selected?.validationAssets.filter((a) => a.kind === 'evidence') ?? [];

  return (
    <div className="workbench-page specs-page">
      <header className="workbench-header">
        <div>
          <p className="eyebrow">{t('tabPlans')}</p>
          <h1>{t('plansTitle')}</h1>
          <p>{t('plansSubtitle')}</p>
        </div>
        <div className="segmented-toggle" role="group">
          <button type="button" aria-pressed={filter === 'active'} onClick={() => setFilter('active')}>
            {t('plansActive')} <span>({activePlans.length})</span>
          </button>
          <button type="button" aria-pressed={filter === 'archived'} onClick={() => setFilter('archived')}>
            {t('plansArchived')} <span>({archivedPlans.length})</span>
          </button>
        </div>
      </header>

      {!plans.length ? (
        <div className="status-panel"><p>{t('plansEmpty')}</p></div>
      ) : (
        <div className="specs-layout">
          <aside className="specs-list" aria-label={t('tabPlans')}>
            {!visible.length && <p className="subtle-note">{t('plansEmpty')}</p>}
            {visible.map((item) => {
              const isCurrent = selected?.id === item.id;
              const passedCount = item.acceptance.filter((a) => a.automated === 'passed' || a.human === 'approved').length;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="spec-list-card"
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => onSelectSlug(item.slug)}
                >
                  <div className="spec-list-head">
                    <strong>{item.title}</strong>
                    <span className="spec-status-pill" data-status={item.status}>{statusBadgeLabel(item.status, locale)}</span>
                  </div>
                  {item.summary && <p>{item.summary}</p>}
                  <div className="spec-list-meta">
                    {item.subSpecs.length > 0 && <span>{item.subSpecs.length} {locale === 'zh-CN' ? '个子规格' : 'sub-specs'}</span>}
                    <span>{item.designBoards.length} {locale === 'zh-CN' ? '个设计面' : 'boards'}</span>
                    {item.tasksSummary && <span>Tasks {item.tasksSummary.done}/{item.tasksSummary.total}</span>}
                    {!!item.acceptance.length && <span>AC {passedCount}/{item.acceptance.length}</span>}
                    <span>{formatDate(locale, item.updatedAt)}</span>
                  </div>
                </button>
              );
            })}
          </aside>

          {selected && (
            <section className="spec-detail">
              <header className="spec-detail-header">
                <div>
                  <div className="spec-detail-badges">
                    <span className="spec-status-pill" data-status={selected.status}>{statusBadgeLabel(selected.status, locale)}</span>
                    <code className="spec-root-path">{selected.rootPath}</code>
                  </div>
                  <h2>{selected.title}</h2>
                </div>
                <nav className="spec-subtabs" role="tablist">
                  <button type="button" role="tab" aria-selected={subTab === 'spec'} onClick={() => { setSubTab('spec'); setReturnOrigin(null); }}>
                    {t('planTabSpec')}
                    {selected.subSpecs.length > 0 && <span className="tab-count">{selected.subSpecs.length + 1}</span>}
                  </button>
                  <button type="button" role="tab" aria-selected={subTab === 'design'} onClick={() => setSubTab('design')}>
                    {t('planTabDesign')} {selected.designBoards.length > 0 && <span className="tab-count">{selected.designBoards.length}</span>}
                  </button>
                  <button type="button" role="tab" aria-selected={subTab === 'tasks'} onClick={() => { setSubTab('tasks'); setReturnOrigin(null); }}>
                    {t('planTabTasks')}
                    {selected.tasksSummary && <span className="tab-count">{selected.tasksSummary.done}/{selected.tasksSummary.total}</span>}
                  </button>
                  <button type="button" role="tab" aria-selected={subTab === 'validation'} onClick={() => { setSubTab('validation'); setReturnOrigin(null); }}>
                    {t('planTabValidation')} {selected.acceptance.length > 0 && <span className="tab-count">{selected.acceptance.length}</span>}
                  </button>
                </nav>
              </header>

              <div className="spec-detail-body">
                {subTab === 'spec' && (
                  <>
                    {selected.subSpecs.length > 0 && (
                      <div className="plan-subspec-strip" role="tablist" aria-label={t('planTabSpec')}>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeSubSpec === null}
                          onClick={() => setActiveSubSpec(null)}
                        >
                          {locale === 'zh-CN' ? '总览 spec.md' : 'Overview (spec.md)'}
                        </button>
                        {selected.subSpecs.map((sub) => (
                          <button
                            key={sub.slug}
                            type="button"
                            role="tab"
                            aria-selected={activeSubSpec === sub.slug}
                            onClick={() => setActiveSubSpec(sub.slug)}
                          >
                            {sub.title}
                          </button>
                        ))}
                      </div>
                    )}
                    {activeSpecMarkdown ? (
                      <PlanMarkdownArticle
                        plan={selected}
                        markdown={activeSpecMarkdown}
                        filePath={activeSpecPath}
                        docLabel={activeSpecLabel}
                        locale={locale}
                        showToc
                        onJumpToDesign={jumpToDesign}
                        onNavigateDoc={navigateDoc}
                        onDirectSource={onDirectSource}
                        onOpenImage={(src, alt) => setLightbox({ src, alt })}
                      />
                    ) : (
                      <p className="status-panel">{t('planNoSpec')}</p>
                    )}
                  </>
                )}

                {subTab === 'design' && (
                  <DesignPreviewPane
                    plan={selected}
                    selectedId={selectedBoardId}
                    onSelectId={setSelectedBoardId}
                    returnOrigin={returnOrigin}
                    onReturn={() => {
                      if (!returnOrigin) return;
                      setSubTab(returnOrigin.tab);
                      if (returnOrigin.tab === 'spec') setActiveSubSpec(returnOrigin.subSpecSlug);
                      setReturnOrigin(null);
                    }}
                    locale={locale}
                    onDirectSource={onDirectSource}
                  />
                )}

                {subTab === 'tasks' && (
                  selected.tasksMarkdown ? (
                    <>
                      {selected.tasksSummary && (
                        <div className="plan-tasks-progress">
                          <div className="plan-tasks-progress-head">
                            <strong>{t('tasksProgress')}</strong>
                            <span>{selected.tasksSummary.done} / {selected.tasksSummary.total} ({Math.round((selected.tasksSummary.done / selected.tasksSummary.total) * 100)}%)</span>
                          </div>
                          <div className="plan-tasks-bar" role="progressbar" aria-valuenow={selected.tasksSummary.done} aria-valuemax={selected.tasksSummary.total}>
                            <div style={{ width: `${Math.round((selected.tasksSummary.done / selected.tasksSummary.total) * 100)}%` }} />
                          </div>
                        </div>
                      )}
                      <PlanMarkdownArticle
                        plan={selected}
                        markdown={selected.tasksMarkdown}
                        filePath={selected.tasksPath ?? `${selected.rootPath}/tasks.md`}
                        docLabel="tasks.md"
                        locale={locale}
                        showToc
                        onJumpToDesign={jumpToDesign}
                        onNavigateDoc={navigateDoc}
                        onDirectSource={onDirectSource}
                        onOpenImage={(src, alt) => setLightbox({ src, alt })}
                      />
                    </>
                  ) : (
                    <p className="status-panel">{t('planNoTasks')}</p>
                  )
                )}

                {subTab === 'validation' && (
                  <div className="spec-validation-view">
                    {latestVerify && (
                      <details className="plan-verify-bar" data-ok={String(latestVerify.ok)}>
                        <summary>
                          <div className="plan-verify-summary">
                            <span className="ac-pill" data-state={latestVerify.ok ? 'passed' : 'failed'}>
                              {latestVerify.ok ? t('verifyPassed') : t('verifyFailed')}
                            </span>
                            <strong>{t('latestVerifyLabel')}</strong>
                            <span>
                              {latestVerify.checks.filter((c) => c.ok).length}/{latestVerify.checks.length} {t('verifyChecksCount')}
                            </span>
                            <small>{formatDate(locale, latestVerify.verifiedAt)}</small>
                          </div>
                        </summary>
                        <ul className="plan-verify-checks">
                          {latestVerify.checks.map((chk) => (
                            <li key={chk.name}>
                              <span className="ac-pill" data-state={chk.ok ? 'passed' : 'failed'}>{chk.ok ? 'OK' : 'FAIL'}</span>
                              <code>{chk.name}</code>
                              <span>{chk.summary}</span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}

                    {pendingHumanRows.length > 0 && (
                      <div className="plan-human-banner" role="status">
                        <strong>{t('humanPendingTitle')} ({pendingHumanRows.length})</strong>
                        <p>{t('humanPendingBody')}</p>
                      </div>
                    )}

                    {selected.acceptance.length > 0 ? (
                      <div className="table-scroll" tabIndex={0}>
                        <table className="ac-matrix-table">
                          <thead>
                            <tr>
                              <th scope="col">{t('acId')}</th>
                              <th scope="col">{t('acSummary')}</th>
                              <th scope="col">{t('acAutomated')}</th>
                              <th scope="col">{t('acRuntime')}</th>
                              <th scope="col">{t('acKnowledge')}</th>
                              <th scope="col">{t('acHuman')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selected.acceptance.map((row) => (
                              <tr key={row.acId}>
                                <td><code>{row.acId}</code></td>
                                <td>
                                  <strong>{row.title}</strong>
                                  {row.description && <p className="ac-desc">{row.description}</p>}
                                  {row.evidenceNote && <p className="ac-evidence">{row.evidenceNote}</p>}
                                </td>
                                <td>{dimPill(row.automated, locale)}</td>
                                <td>{dimPill(row.runtime, locale)}</td>
                                <td>{dimPill(row.knowledge, locale)}</td>
                                <td>{dimPill(row.human, locale)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="status-panel">{t('planNoValidation')}</p>
                    )}

                    {imageAssets.length > 0 && (
                      <section className="plan-assets-section">
                        <h3>{t('validationScreenshots')} ({imageAssets.length})</h3>
                        <div className="plan-screenshot-grid">
                          {imageAssets.map((asset) => {
                            const url = planAssetUrl(selected, asset.path);
                            return (
                              <button
                                key={asset.path}
                                type="button"
                                className="plan-screenshot-card"
                                onClick={() => setLightbox({ src: url, alt: asset.name })}
                              >
                                <img src={url} alt={asset.name} loading="lazy" />
                                <span>{asset.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    )}

                    {evidenceAssets.length > 0 && (
                      <section className="plan-assets-section">
                        <h3>{t('validationEvidenceFiles')} ({evidenceAssets.length})</h3>
                        <div className="plan-evidence-list">
                          {evidenceAssets.map((asset) => (
                            <EvidenceAssetItem key={asset.path} plan={selected} asset={asset} locale={locale} />
                          ))}
                        </div>
                      </section>
                    )}

                    {selected.validationMarkdown && (
                      <div className="spec-validation-notes">
                        <PlanMarkdownArticle
                          plan={selected}
                          markdown={selected.validationMarkdown}
                          filePath={selected.validationPath ?? `${selected.rootPath}/validation/README.md`}
                          docLabel="validation/README.md"
                          locale={locale}
                          onJumpToDesign={jumpToDesign}
                          onNavigateDoc={navigateDoc}
                          onDirectSource={onDirectSource}
                          onOpenImage={(src, alt) => setLightbox({ src, alt })}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {lightbox && (
        <div className="reader-overlay plan-lightbox-overlay" role="dialog" aria-modal="true" aria-label={lightbox.alt || t('validationScreenshots')} onClick={() => setLightbox(null)}>
          <div className="plan-lightbox-shell" onClick={(event) => event.stopPropagation()}>
            <header className="dialog-header">
              <h2>{lightbox.alt || t('validationScreenshots')}</h2>
              <button type="button" onClick={() => setLightbox(null)}>{t('close')}</button>
            </header>
            <div className="plan-lightbox-body">
              <img src={lightbox.src} alt={lightbox.alt} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Locale } from '../harness/wiki/types.ts';
import type { AcceptanceDimStatus, HumanAcceptanceStatus, SpecDesignBoard, SpecPackage } from '../harness/core/specs-manager.ts';
import { formatDate, specPreviewUrl, translate } from './reader-common.ts';
import { markdownFrontmatter } from './reader-markdown.tsx';

function statusBadgeLabel(status: SpecPackage['status'], locale: Locale): string {
  const zh = locale === 'zh-CN';
  const map: Record<SpecPackage['status'], [string, string]> = {
    draft: ['草稿', 'Draft'],
    'spec-review': ['待审 Spec', 'Spec Review'],
    'design-review': ['待审设计', 'Design Review'],
    'plan-ready': ['计划就绪', 'Plan Ready'],
    'in-progress': ['实施中', 'In Progress'],
    verified: ['已验证', 'Verified'],
    archived: ['已归档', 'Archived'],
  };
  return map[status]?.[zh ? 0 : 1] ?? status;
}

function dimPill(value: AcceptanceDimStatus | HumanAcceptanceStatus, locale: Locale) {
  const zh = locale === 'zh-CN';
  const labels: Record<string, [string, string]> = {
    passed: ['通过', 'Passed'],
    approved: ['已验收', 'Approved'],
    failed: ['失败', 'Failed'],
    pending: ['待完成', 'Pending'],
    na: ['不适用', 'N/A'],
  };
  return <span className="ac-pill" data-state={value}>{labels[value]?.[zh ? 0 : 1] ?? value}</span>;
}

function boardKindLabel(kind: SpecDesignBoard['kind'], locale: Locale): string {
  if (kind === 'open-artifact-board') return translate(locale, 'openArtifactCanvas');
  if (kind === 'in-place-ui') return translate(locale, 'inPlaceUi');
  return translate(locale, 'htmlPrototypes');
}

function stripFrontmatter(md: string | undefined): string {
  return (md ?? '').replace(markdownFrontmatter, '').trim();
}

function DesignPreviewPane({ spec, locale, onDirectSource }: {
  spec: SpecPackage; locale: Locale; onDirectSource: (repoId: string, path: string, symbol?: string) => void;
}) {
  const t = (key: string) => translate(locale, key);
  const [selectedId, setSelectedId] = useState(spec.designBoards[0]?.id ?? '');
  const [viewport, setViewport] = useState<'100%' | '768px' | '390px'>('100%');
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    setSelectedId(spec.designBoards[0]?.id ?? '');
    setFullscreen(false);
  }, [spec.id]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setFullscreen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  if (!spec.designBoards.length) {
    return <p className="status-panel">{t('specNoDesign')}</p>;
  }

  const active = spec.designBoards.find((b) => b.id === selectedId) ?? spec.designBoards[0];
  const previewSrc = active && active.kind !== 'in-place-ui' ? specPreviewUrl(spec.id, active) : '';

  return (
    <div className={`spec-design-workbench ${fullscreen ? 'is-fullscreen' : ''}`}>
      <div className="spec-board-strip" role="tablist" aria-label={t('specTabDesign')}>
        {spec.designBoards.map((board) => (
          <button
            key={board.id}
            type="button"
            role="tab"
            className="spec-board-pill"
            aria-selected={board.id === active?.id}
            onClick={() => setSelectedId(board.id)}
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
                key={`${spec.id}:${active.id}`}
                title={active.label}
                sandbox="allow-scripts"
                referrerPolicy="no-referrer"
                src={previewSrc}
                style={{ width: viewport, height: fullscreen ? 'calc(100dvh - 110px)' : 640 }}
              />
            ) : (
              <p className="status-panel">{t('specNoDesign')}</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function SpecsView({ specs, selectedSlug, locale, onSelectSlug, onDirectSource }: {
  specs: SpecPackage[]; selectedSlug?: string; locale: Locale;
  onSelectSlug: (slug: string) => void;
  onDirectSource: (repoId: string, path: string, symbol?: string) => void;
}) {
  const t = (key: string) => translate(locale, key);
  const [filter, setFilter] = useState<'active' | 'archived'>(() => {
    const requested = specs.find((s) => s.slug === selectedSlug || s.id === selectedSlug);
    if (requested?.archived) return 'archived';
    return specs.some((s) => !s.archived) ? 'active' : 'archived';
  });
  const [subTab, setSubTab] = useState<'spec' | 'design' | 'plan' | 'validation'>('spec');

  const activeSpecs = useMemo(() => specs.filter((s) => !s.archived), [specs]);
  const archivedSpecs = useMemo(() => specs.filter((s) => s.archived), [specs]);
  const visible = filter === 'active' ? activeSpecs : archivedSpecs;

  const selected = useMemo(() => {
    if (selectedSlug) {
      const exact = specs.find((s) => s.slug === selectedSlug || s.id === selectedSlug);
      if (exact) return exact;
    }
    return visible[0] ?? specs[0] ?? null;
  }, [specs, visible, selectedSlug]);

  useEffect(() => {
    setSubTab('spec');
  }, [selected?.id]);

  return (
    <div className="workbench-page specs-page">
      <header className="workbench-header">
        <div>
          <p className="eyebrow">{t('tabSpecs')}</p>
          <h1>{t('specsTitle')}</h1>
          <p>{t('specsSubtitle')}</p>
        </div>
        <div className="segmented-toggle" role="group">
          <button type="button" aria-pressed={filter === 'active'} onClick={() => setFilter('active')}>
            {t('specsActive')} <span>({activeSpecs.length})</span>
          </button>
          <button type="button" aria-pressed={filter === 'archived'} onClick={() => setFilter('archived')}>
            {t('specsArchived')} <span>({archivedSpecs.length})</span>
          </button>
        </div>
      </header>

      {!specs.length ? (
        <div className="status-panel"><p>{t('specsEmpty')}</p></div>
      ) : (
        <div className="specs-layout">
          <aside className="specs-list" aria-label={t('tabSpecs')}>
            {!visible.length && <p className="subtle-note">{t('specsEmpty')}</p>}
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
                    <span>{item.designBoards.length} {locale === 'zh-CN' ? '个设计面' : 'boards'}</span>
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
                  <button type="button" role="tab" aria-selected={subTab === 'spec'} onClick={() => setSubTab('spec')}>{t('specTabSpec')}</button>
                  <button type="button" role="tab" aria-selected={subTab === 'design'} onClick={() => setSubTab('design')}>
                    {t('specTabDesign')} {selected.designBoards.length > 0 && <span className="tab-count">{selected.designBoards.length}</span>}
                  </button>
                  <button type="button" role="tab" aria-selected={subTab === 'plan'} onClick={() => setSubTab('plan')}>{t('specTabPlan')}</button>
                  <button type="button" role="tab" aria-selected={subTab === 'validation'} onClick={() => setSubTab('validation')}>
                    {t('specTabValidation')} {selected.acceptance.length > 0 && <span className="tab-count">{selected.acceptance.length}</span>}
                  </button>
                </nav>
              </header>

              <div className="spec-detail-body">
                {subTab === 'spec' && (
                  <div className="prose spec-prose">
                    <Markdown skipHtml remarkPlugins={[remarkGfm]}>{stripFrontmatter(selected.specMarkdown)}</Markdown>
                  </div>
                )}

                {subTab === 'design' && (
                  <DesignPreviewPane spec={selected} locale={locale} onDirectSource={onDirectSource} />
                )}

                {subTab === 'plan' && (
                  selected.planMarkdown ? (
                    <div className="prose spec-prose">
                      <Markdown skipHtml remarkPlugins={[remarkGfm]}>{stripFrontmatter(selected.planMarkdown)}</Markdown>
                    </div>
                  ) : (
                    <p className="status-panel">{t('specNoPlan')}</p>
                  )
                )}

                {subTab === 'validation' && (
                  <div className="spec-validation-view">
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
                      <p className="status-panel">{t('specNoValidation')}</p>
                    )}
                    {selected.validationMarkdown && (
                      <div className="prose spec-prose spec-validation-notes">
                        <Markdown skipHtml remarkPlugins={[remarkGfm]}>{stripFrontmatter(selected.validationMarkdown)}</Markdown>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

import { Fragment } from 'react';
import type { Scene, SceneNode } from '../types';

const tone = (t?: string) => `tone-${t ?? 'peach'}`;

function NodeCard({ node, index }: { node: SceneNode; index?: number }) {
  return (
    <div className={`v-node ${tone(node.tone)}`}>
      {index !== undefined && <span className="v-node__num">{String(index + 1).padStart(2, '0')}</span>}
      <strong>{node.label}</strong>
      {node.sub && <small>{node.sub}</small>}
    </div>
  );
}

function Caption({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p className="v-caption">{children}</p>;
}

export function Visual({ scene, playing }: { scene: Scene; playing: boolean }) {
  const cls = `visual ${playing ? 'is-playing' : ''}`;

  switch (scene.kind) {
    case 'flow': {
      return (
        <div className={`${cls} visual-flow ${scene.vertical ? 'is-vertical' : ''}`}>
          {scene.packet && (
            <div className="v-packet" aria-hidden="true">
              <span>{scene.packet}</span>
            </div>
          )}
          <div className="v-flow-row">
            {scene.nodes.map((n, i) => (
              <Fragment key={`${n.label}-${i}`}>
                <NodeCard node={n} />
                {i < scene.nodes.length - 1 && (
                  <div className="v-link" aria-hidden="true">
                    <span />
                    <svg viewBox="0 0 12 12" width="12" height="12"><path d="M2 1.5 8.5 6 2 10.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                )}
              </Fragment>
            ))}
            {scene.loop && (
              <div className="v-loop" aria-hidden="true">
                <span>repeat</span>
              </div>
            )}
          </div>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'stack': {
      return (
        <div className={`${cls} visual-stack`}>
          <div className="v-stack">
            {scene.layers.map((l, i) => (
              <div key={`${l.label}-${i}`} className={`v-layer ${tone(l.tone)}`} style={{ width: `${100 - i * 5}%`, animationDelay: `${i * 80}ms` }}>
                <span className="v-layer__idx">{String(scene.layers.length - i).padStart(2, '0')}</span>
                <div>
                  <strong>{l.label}</strong>
                  {l.sub && <small>{l.sub}</small>}
                </div>
              </div>
            ))}
          </div>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'compare': {
      return (
        <div className={`${cls} visual-compare`}>
          <div className="v-compare">
            {[scene.left, scene.right].map((side, idx) => (
              <div key={side.title} className={`v-panel ${tone(side.tone ?? (idx === 0 ? 'peach' : 'sage'))}`}>
                <h4>{side.title}</h4>
                <ul>
                  {side.items.map((item, i) => (
                    <li key={i}><span className="v-tick" />{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'bars': {
      const max = Math.max(...scene.bars.map((b) => b.value), 1);
      return (
        <div className={`${cls} visual-bars`}>
          <div className="v-bars">
            {scene.bars.map((b, i) => (
              <div className="v-bar-row" key={`${b.label}-${i}`}>
                <span className="v-bar-label">{b.label}</span>
                <div className="v-bar-track">
                  <div className={`v-bar-fill ${tone(b.tone)}`} style={{ width: `${(b.value / max) * 100}%`, animationDelay: `${i * 90}ms` }} />
                </div>
                <span className="v-bar-value">{b.display ?? `${b.value}${scene.unit ?? ''}`}</span>
              </div>
            ))}
          </div>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'matrix': {
      const cols = scene.cols.length;
      return (
        <div className={`${cls} visual-matrix`}>
          <div className="v-matrix-wrap">
            {scene.yLabel && <span className="v-axis-label v-axis-label--y">{scene.yLabel}</span>}
            <div className="v-matrix" style={{ gridTemplateColumns: `minmax(56px, auto) repeat(${cols}, minmax(24px, 1fr))` }}>
              <span />
              {scene.cols.map((c, i) => <span className="v-matrix__head" key={`${c}-${i}`}>{c}</span>)}
              {scene.rows.map((r, ri) => (
                <Fragment key={`${r}-${ri}`}>
                  <span className="v-matrix__rowhead">{r}</span>
                  {scene.cols.map((_, ci) => {
                    const v = scene.cells[ri * cols + ci] ?? 0;
                    return (
                      <span
                        key={ci}
                        className="v-matrix__cell"
                        style={{
                          background: `color-mix(in srgb, var(--accent) ${Math.round(8 + v * 84)}%, var(--surface))`,
                          color: v > 0.58 ? '#fff8f2' : 'var(--ink-muted)',
                          animationDelay: `${(ri * cols + ci) * 16}ms`,
                        }}
                      >
                        {v === 0 ? '' : v.toFixed(1).replace(/\.0$/, '')}
                      </span>
                    );
                  })}
                </Fragment>
              ))}
            </div>
            {scene.xLabel && <span className="v-axis-label v-axis-label--x">{scene.xLabel}</span>}
            {scene.legend && (
              <div className="v-legend">
                <span>{scene.legend[0]}</span>
                <i />
                <span>{scene.legend[1]}</span>
              </div>
            )}
          </div>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'tokens': {
      return (
        <div className={`${cls} visual-tokens`}>
          <div className="v-tokens">
            {scene.tokens.map((t, i) => (
              <span key={`${t.text}-${i}`} className={`v-token ${tone(t.tone)}`} style={{ animationDelay: `${i * 55}ms` }}>
                {t.text}
                {t.note && <small>{t.note}</small>}
              </span>
            ))}
          </div>
          {scene.note && <p className="v-note">{scene.note}</p>}
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'timeline': {
      return (
        <div className={`${cls} visual-timeline`}>
          <div className={`v-timeline ${scene.items.length > 5 ? 'is-dense' : ''}`} style={{ gridTemplateColumns: scene.items.length > 5 ? `repeat(${scene.items.length}, minmax(0, 1fr))` : `repeat(${scene.items.length}, minmax(120px, 1fr))` }}>
            {scene.items.map((it, i) => (
              <div className={`v-time-item ${tone(it.tone)}`} key={`${it.label}-${i}`} style={{ animationDelay: `${i * 90}ms` }}>
                <span className="v-time-dot" />
                <strong>{it.label}</strong>
                {it.sub && <small>{it.sub}</small>}
              </div>
            ))}
          </div>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'roofline': {
      const x0 = 62;
      const x1 = 632;
      const y0 = 312;
      const y1 = 44;
      const topY = 92;
      const rx = x0 + scene.ridge * (x1 - x0);
      return (
        <div className={`${cls} visual-chart`}>
          <svg viewBox="0 0 680 370" className="v-svg-chart" role="img" aria-label="Roofline chart">
            {[0.25, 0.5, 0.75].map((g) => (
              <g key={g}>
                <line x1={x0} x2={x1} y1={y0 - g * (y0 - y1)} y2={y0 - g * (y0 - y1)} className="v-gridline" />
                <line x1={x0 + g * (x1 - x0)} x2={x0 + g * (x1 - x0)} y1={y0} y2={y1} className="v-gridline" />
              </g>
            ))}
            <line x1={x0} y1={y0} x2={x1} y2={y0} className="v-axis" />
            <line x1={x0} y1={y0} x2={x0} y2={y1} className="v-axis" />
            <line x1={x0} y1={y0} x2={rx} y2={topY} className="v-roof" />
            <line x1={rx} y1={topY} x2={x1} y2={topY} className="v-roof" />
            <line x1={rx} y1={y0} x2={rx} y2={topY} className="v-ridge" />
            <text x={rx} y={topY - 12} textAnchor="middle" className="v-chart-label">ridge · ops:byte</text>
            <text x={x1} y={y0 + 30} textAnchor="end" className="v-chart-axis">Arithmetic intensity →</text>
            <text x={x0 - 44} y={y1 + 6} className="v-chart-axis">Performance ↑</text>
            {scene.points.map((p, i) => {
              const px = x0 + p.x * (x1 - x0);
              const py = y0 - p.y * (y0 - y1);
              return (
                <g key={`${p.label}-${i}`} className="v-point" style={{ animationDelay: `${250 + i * 150}ms` }}>
                  <circle cx={px} cy={py} r="7" className={`v-dot ${tone(p.tone)}`} />
                  <text x={px} y={py - 14} textAnchor="middle" className="v-point-label">{p.label}</text>
                </g>
              );
            })}
          </svg>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'memory': {
      const total = scene.blocks.reduce((s, b) => s + (b.span ?? 1), 0);
      return (
        <div className={`${cls} visual-memory`}>
          {scene.total && <div className="v-memory-total"><span>{scene.total}</span></div>}
          <div className="v-memory">
            {scene.blocks.map((b, i) => (
              <div
                key={`${b.label}-${i}`}
                className={`v-mem-seg ${tone(b.tone)}`}
                style={{ flexGrow: b.span ?? 1, flexBasis: 0, animationDelay: `${i * 80}ms` }}
              >
                <strong>{b.label}</strong>
                {b.value && <small>{b.value}</small>}
              </div>
            ))}
          </div>
          <div className="v-memory-scale"><span>0</span><span style={{ flexGrow: total }} /><span>{scene.total ?? 'total memory'}</span></div>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'pillars': {
      const n = scene.satellites.length;
      const pos = scene.satellites.map((_, i) => {
        const a = (-90 + (i * 360) / n) * (Math.PI / 180);
        return { x: 50 + Math.cos(a) * 37, y: 50 + Math.sin(a) * 36 };
      });
      return (
        <div className={`${cls} visual-pillars`}>
          <div className="v-pillars">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {pos.map((p, i) => <line key={i} x1="50" y1="50" x2={p.x} y2={p.y} className="v-pillar-line" />)}
            </svg>
            <div className="v-pillar-center"><strong>{scene.center}</strong></div>
            {scene.satellites.map((s, i) => (
              <div key={`${s.label}-${i}`} className={`v-pillar-node ${tone(s.tone)}`} style={{ left: `${pos[i].x}%`, top: `${pos[i].y}%`, animationDelay: `${i * 90}ms` }}>
                <strong>{s.label}</strong>
                {s.sub && <small>{s.sub}</small>}
              </div>
            ))}
          </div>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'formula': {
      return (
        <div className={`${cls} visual-formula`}>
          <div className="v-formula__expr">{scene.expr}</div>
          <div className="v-formula__terms">
            {scene.terms.map((t, i) => (
              <div key={`${t.label}-${i}`} className={`v-formula__term ${tone(t.tone)}`} style={{ animationDelay: `${i * 90}ms` }}>
                <small>{t.label}</small>
                <strong>{t.value}</strong>
              </div>
            ))}
          </div>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'quadrant': {
      const x0 = 70;
      const y0 = 312;
      const x1 = 630;
      const y1 = 36;
      return (
        <div className={`${cls} visual-chart`}>
          <svg viewBox="0 0 680 370" className="v-svg-chart" role="img" aria-label="Tradeoff map">
            <line x1={(x0 + x1) / 2} x2={(x0 + x1) / 2} y1={y0} y2={y1} className="v-gridline" />
            <line x1={x0} x2={x1} y1={(y0 + y1) / 2} y2={(y0 + y1) / 2} className="v-gridline" />
            <line x1={x0} y1={y0} x2={x1} y2={y0} className="v-axis" />
            <line x1={x0} y1={y0} x2={x0} y2={y1} className="v-axis" />
            <text x={x1} y={y0 + 28} textAnchor="end" className="v-chart-axis">{scene.xLabel} →</text>
            <text x={x0 - 52} y={y1 + 8} className="v-chart-axis">{scene.yLabel} ↑</text>
            {scene.points.map((p, i) => {
              const px = x0 + p.x * (x1 - x0);
              const py = y0 - p.y * (y0 - y1);
              return (
                <g key={`${p.label}-${i}`} className="v-point" style={{ animationDelay: `${250 + i * 120}ms` }}>
                  <circle cx={px} cy={py} r="8" className={`v-dot ${tone(p.tone)}`} />
                  <text x={px} y={py - 15} textAnchor="middle" className="v-point-label">{p.label}</text>
                </g>
              );
            })}
          </svg>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    case 'stats': {
      return (
        <div className={`${cls} visual-stats`}>
          <div className={`v-stats v-stats--${Math.min(scene.stats.length, 4)}`}>
            {scene.stats.map((s, i) => (
              <div key={`${s.label}-${i}`} className={`v-stat ${tone(s.tone)}`} style={{ animationDelay: `${i * 100}ms` }}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
                {s.sub && <small>{s.sub}</small>}
              </div>
            ))}
          </div>
          <Caption>{scene.caption}</Caption>
        </div>
      );
    }

    default:
      return null;
  }
}

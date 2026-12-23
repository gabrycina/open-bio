// Charts for the panel, drawn from plain data (see Chart in ../types). Flat, black on white,
// with at most two colors from the palette. Every number a chart shows is also real text, so
// nothing depends on color, on hovering or on seeing the picture.
import { useId } from 'react'
import { HUE } from '../palette'
import type { Bars, Chart, Dots, Key, Ladder, Lines, Spans, Split } from '../types'

type Of<T> = { c: T }
const percent = (x: number) => `${100 * x}%`,
  plain = (n: number) => n.toLocaleString('en-US'),
  /** the color of entry `of`; a chart about one thing is black */
  tint = (key: Key[] | undefined, of = 0) => (key ? HUE[key[of][1]] : 'var(--accent)')

const Mark = ({ text }: { text: string }) => (
  <p className="mark">
    <s />
    {text}
  </p>
)

function BarRows({ c }: Of<Bars>) {
  const full = c.full ?? Math.max(...c.rows.flatMap((r) => [r.value, r.expect ?? 0]))
  return (
    <>
      <ul className="rows">
        {c.rows.map((r, k) => (
          <li key={k}>
            {r.group && <h3>{r.group}</h3>}
            <span>{r.name}</span> <b>{r.show ?? plain(r.value)}</b>
            <div aria-hidden="true">
              <i style={{ width: percent(r.value / full), background: tint(c.key, r.of) }} />
              {r.expect !== undefined && <s style={{ left: percent(r.expect / full) }} />}
            </div>
          </li>
        ))}
      </ul>
      {c.expected && <Mark text={c.expected} />}
    </>
  )
}

function SplitRows({ c }: Of<Split>) {
  return (
    <>
      <ul className="rows">
        {c.rows.map(({ name, parts }) => (
          <li key={name}>
            <span>{name}</span> <b>{parts.map(plain).join(' to ')}</b>
            <div aria-hidden="true">
              {parts.map((n, k) => (
                <i key={k} style={{ flex: n, background: tint(c.key, k) }} />
              ))}
              {c.mark && <s style={{ left: percent(c.mark.at) }} />}
            </div>
          </li>
        ))}
      </ul>
      {c.mark && <Mark text={c.mark.text} />}
    </>
  )
}

function SpanRows({ c }: Of<Spans>) {
  const [a, b] = c.scale,
    at = (x: number) => percent((x - a) / (b - a))
  return (
    <>
      <ul className="rows spans">
        {c.rows.map((r) => (
          <li key={r.name}>
            <span>{r.name}</span>{' '}
            <b>
              {r.from} to {r.to} {c.unit}
            </b>
            <div aria-hidden="true">
              <i style={{ left: at(r.from), right: `calc(100% - ${at(r.to)})` }} />
              <em style={{ left: at(r.from), background: tint(c.key, 0) }} />
              <em style={{ left: at(r.to), background: tint(c.key, 1) }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="ticks" aria-hidden="true">
        {c.ticks.map((t) => (
          <span key={t} style={{ left: at(t) }}>
            {t}
          </span>
        ))}
      </div>
    </>
  )
}

/** The pictures below are 340 units wide, about as wide as the panel, so text keeps its size. */
const W = 340

function Curves({ c }: Of<Lines>) {
  const H = 210,
    box = { left: c.ticks?.up ? 44 : 6, right: W - 14, top: 14, bottom: H - (c.ticks?.across ? 24 : 6) },
    x = (v: number) => box.left + ((v - c.across[0]) / (c.across[1] - c.across[0])) * (box.right - box.left),
    y = (v: number) => box.bottom - ((v - c.up[0]) / (c.up[1] - c.up[0])) * (box.bottom - box.top)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={c.says}>
      {c.ticks?.up?.map(([v, text]) => (
        <g key={text}>
          <line className="grid" x1={box.left} x2={box.right} y1={y(v)} y2={y(v)} />
          <text className="quiet" x={box.left - 8} y={y(v) + 4} textAnchor="end">
            {text}
          </text>
        </g>
      ))}
      {c.ticks?.across?.map(([v, text]) => (
        <text key={text} className="quiet" x={x(v)} y={H - 4} textAnchor="middle">
          {text}
        </text>
      ))}
      {c.lines.map((l, k) => (
        <polyline
          key={k}
          points={l.points.map(([u, v]) => `${x(u).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}
          stroke={tint(c.key, l.of)}
        />
      ))}
      {c.labels?.map(({ at, text, sub, d = [0, 0], dot }) => (
        <g key={text}>
          {dot && <circle cx={x(at[0])} cy={y(at[1])} r="4.5" />}
          <text x={x(at[0]) + d[0]} y={y(at[1]) + d[1]} textAnchor="middle">
            {text}
            {sub && (
              <tspan className="quiet" x={x(at[0]) + d[0]} dy="16">
                {sub}
              </tspan>
            )}
          </text>
        </g>
      ))}
    </svg>
  )
}

/** Moves labels down just enough that none covers the one above. */
export function spread(at: number[], gap: number) {
  let last = -Infinity
  return at.map((y) => (last = Math.max(y, last + gap)))
}
function Rungs({ c }: Of<Ladder>) {
  const f = c.log ? Math.log : (n: number) => n,
    [top, bottom] = c.scale.map(f),
    lanes = c.lanes ?? [],
    head = lanes.length ? 22 : 0,
    // several lanes are read band by band, so every band gets room for its line of text
    long = lanes.length ? 21 * (c.rows.length - 1) : 230,
    y = c.rows.map((r) => 12 + head + ((f(r.at) - top) / (bottom - top)) * long),
    text = spread(y, 21),
    H = Math.max(long + 24 + head, text.at(-1)! + 12),
    gel = c.as === 'gel',
    says = c.rows.map((r) => [r.show, r.name].filter(Boolean).join(' ')).join(', ')
  if (lanes.length)
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`From top to bottom: ${says}`}>
        {lanes.map(([name, tone], k) => (
          <g key={name}>
            <text x={34 + k * 46} y="14" textAnchor="middle" style={{ fill: HUE[tone] }}>
              {name}
            </text>
            <rect className="lane" x={14 + k * 46} y={head} width="40" height={long + 24} />
          </g>
        ))}
        {c.rows.map((r, k) => (
          <g key={r.show}>
            <rect
              x={18 + (r.lane ?? 0) * 46}
              y={y[k] - 2}
              width="32"
              height="4"
              style={{ fill: HUE[lanes[r.lane ?? 0][1]] }}
            />
            <text x="206" y={text[k] + 4.5}>
              {r.name}
              <tspan className="quiet" x="228">
                {r.show}
              </tspan>
            </text>
          </g>
        ))}
      </svg>
    )
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`From top to bottom: ${says}`}>
      <rect
        className={gel ? 'lane' : 'strip'}
        x={gel ? 40 : 58}
        y="4"
        width={gel ? 64 : 12}
        height={long + 16}
      />
      {c.rows.map((r, k) => (
        <g key={r.show}>
          <rect className="band" x={gel ? 46 : 54} y={y[k] - 1.5} width={gel ? 52 : 20} height="3" />
          <path d={`M${gel ? 110 : 80} ${y[k]}L128 ${text[k]}H136`} />
          <text x="142" y={text[k] + 4.5}>
            {r.show}
            {r.name && (
              <tspan className="quiet" dx="7">
                {r.name}
              </tspan>
            )}
          </text>
        </g>
      ))}
    </svg>
  )
}

function DotField({ c }: Of<Dots>) {
  const across = 45,
    step = W / across,
    all = c.counts[0] + c.counts[1],
    // spread evenly, as beads on a string, so both kinds are seen everywhere
    second = (i: number) => Math.floor(((i + 1) * c.counts[1]) / all) > Math.floor((i * c.counts[1]) / all)
  return (
    <svg
      viewBox={`0 0 ${W} ${Math.ceil(all / across) * step}`}
      role="img"
      aria-label={c.key.map(([name], k) => `${name}: ${plain(c.counts[k])}`).join(', ')}
    >
      {[0, 1].map((k) => (
        <path
          key={k}
          className="dots"
          stroke={tint(c.key, k)}
          strokeWidth={step * 0.74}
          d={Array.from({ length: all }, (_, i) =>
            +second(i) === k
              ? `M${(((i % across) + 0.5) * step).toFixed(1)} ${((Math.floor(i / across) + 0.5) * step).toFixed(1)}h0`
              : '',
          ).join('')}
        />
      ))}
    </svg>
  )
}

export function ChartView({ c }: Of<Chart>) {
  const id = useId(),
    key = 'key' in c ? c.key : undefined
  return (
    <figure className="board" aria-labelledby={id}>
      <figcaption id={id}>{c.title}</figcaption>
      {key && (
        <ul className="key">
          {key.map(([name, tone]) => (
            <li key={name}>
              <i style={{ background: HUE[tone] }} />
              {name}
            </li>
          ))}
        </ul>
      )}
      {c.form === 'bars' && <BarRows c={c} />}
      {c.form === 'split' && <SplitRows c={c} />}
      {c.form === 'spans' && <SpanRows c={c} />}
      {c.form === 'lines' && <Curves c={c} />}
      {c.form === 'ladder' && <Rungs c={c} />}
      {c.form === 'dots' && <DotField c={c} />}
      {c.foot && <p>{c.foot}</p>}
    </figure>
  )
}

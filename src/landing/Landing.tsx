// The front page. A cell comes apart as you scroll, and what was in it is on the map.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { counting } from '../analytics'
import { HUE } from '../atlas/palette'
import { checks, find, REPO, status, topics, type Hit } from '../atlas/ui/library'
import { pathOf } from '../atlas/ui/route'
import { placeById, places } from '../atlas/places'
import { viewById, views } from '../atlas/views'
import { Logo, NextIcon, SearchIcon, StarLineIcon } from '../ui/icons'
import { Link } from '../ui/Link'
import { go } from '../ui/router'
import { Dish } from './Dish'
import { CUTS, LOOPS } from './media'
import { People } from './People'
import './landing.css'

const files = import.meta.glob<string>('./media/*', { eager: true, query: '?url', import: 'default' }),
  media = (name: string) => files[`./media/${name}`]
const paintings = import.meta.glob<string>(
  '../atlas/painted/{ribosome,transfer-rna,proteasome,dna-ligase,retinoblastoma-protein,microtubule,ras,telomerase}.webp',
  { eager: true, query: '?url', import: 'default' },
)
const painted = (id: string) => paintings[`../atlas/painted/${id}.webp`]

const clamp = (v: number) => Math.min(1, Math.max(0, v)),
  mix = (a: number, b: number, t: number) => a + (b - a) * t,
  ease = (t: number) => t * t * (3 - 2 * t)
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Past the end and back again, like something with weight that settles. */
const settle = (t: number, back = 1.3) => 1 + (back + 1) * (t - 1) ** 3 + back * (t - 1) ** 2

/** Calls draw once now and again whenever the page is scrolled or resized. */
function useScroll(draw: () => void) {
  useEffect(() => {
    let asked = 0
    const ask = () => {
      asked ||= requestAnimationFrame(() => {
        asked = 0
        draw()
      })
    }
    draw()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    // pictures and the typeface move things when they arrive
    const settled = new ResizeObserver(ask)
    settled.observe(document.body)
    return () => {
      cancelAnimationFrame(asked)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
      settled.disconnect()
    }
    // eslint-disable-next-line
  }, [])
}

// ---- the search ------------------------------------------------------------------
const TRY = ['how a cell divides', 'CRISPR', 'how DNA is copied', 'antibody', 'hemoglobin', 'cancer']
const hrefOf = (h: Hit) =>
  h.type === 'view'
    ? pathOf.view(h.view)
    : h.type === 'place'
      ? pathOf.place(h.place.id)
      : pathOf.topic(h.topic.id)
const nameOf = (h: Hit) =>
  h.type === 'view'
    ? h.view.title
    : h.type === 'place'
      ? h.place.name
      : h.type === 'topic'
        ? h.topic.name
        : h.idea.text

function Search() {
  const [query, setQuery] = useState(''),
    [k, setK] = useState(0),
    [on, setOn] = useState(0),
    hits = query.trim() ? find(query, 4) : [],
    open = () => go(hits[on] ? hrefOf(hits[on]) : pathOf.home)
  useEffect(() => {
    if (query || calm()) return
    const t = setInterval(() => setK((v) => (v + 1) % TRY.length), 2600)
    return () => clearInterval(t)
  }, [query])
  return (
    <form
      className="find"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        open()
      }}
    >
      {!!query.trim() && (
        <ul id="front-hits" role="listbox">
          {hits.map((h, i) => (
            <li key={hrefOf(h)} role="option" id={`front-hit-${i}`} aria-selected={i === on}>
              <Link href={hrefOf(h)} tabIndex={-1} onPointerEnter={() => setOn(i)}>
                <b>{nameOf(h)}</b>
                {h.type === 'topic'
                  ? `Topic, ${h.topic.views.length} ideas`
                  : (h.why ??
                    (h.type === 'view'
                      ? h.view.caption
                      : h.type === 'place'
                        ? h.place.about
                        : 'Not drawn yet. You could be the one.'))}
              </Link>
            </li>
          ))}
          {!hits.length && <li className="none">Nothing yet. Press Enter to look around the map.</li>}
        </ul>
      )}
      <SearchIcon />
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setOn(0)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setQuery('')
          const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
          if (!step || !hits.length) return
          e.preventDefault()
          setOn((on + step + hits.length) % hits.length)
        }}
        role="combobox"
        aria-label="Search ideas and places"
        aria-expanded={!!hits.length}
        aria-controls="front-hits"
        aria-activedescendant={hits.length ? `front-hit-${on}` : undefined}
        placeholder={`Try “${TRY[k]}”`}
        autoComplete="off"
        enterKeyHint="go"
      />
      <button aria-label={query.trim() ? 'Search' : 'Open the map'}>
        <NextIcon />
      </button>
    </form>
  )
}
const StarButton = ({ primary }: { primary?: boolean }) => (
  <a className={`pill${primary ? ' primary' : ''}`} href={REPO} target="_blank" rel="noreferrer">
    <StarLineIcon />
    Star on GitHub
  </a>
)

// ---- the cell that comes apart -----------------------------------------------------
/** What bursts out of the cell: where it heads, in shares of the window, and how large it gets.
 *  Only things that a human cell really has inside. */
const BURST: [src: string, x: number, y: number, size: number, turn: number, at: number][] = [
  [painted('ribosome'), -0.62, -0.42, 0.36, -30, 0.02],
  [painted('dna-ligase'), 0.66, -0.48, 0.32, 24, 0.06],
  [painted('retinoblastoma-protein'), 0.7, 0.5, 0.34, 40, 0],
  [painted('telomerase'), -0.72, 0.34, 0.32, 50, 0.08],
  [painted('ras'), -0.24, -0.92, 0.24, 20, 0],
  [painted('proteasome'), 0.24, -0.95, 0.28, -26, 0.1],
  [painted('transfer-rna'), -0.36, 0.9, 0.24, -44, 0.04],
  [painted('microtubule'), 0.92, -0.04, 0.07, 28, 0.12],
  [media('mitochondrion.webp'), -0.94, -0.04, 0.4, -18, 0.1],
]
/** The two parts that leave the cell and settle further down the page, and from where they come
 *  in at first, in shares of the window. */
const PARTS = [
  ['nucleus', 0.5, -0.8],
  ['golgi', -0.75, 0.25],
] as const
/** Seconds since the page came in. It does so once, and only for somebody who starts at the top. */
let since = 0
const ENTRANCE = 1.9

function Hero() {
  const stage = useRef<HTMLElement>(null),
    word = useRef<HTMLHeadingElement>(null),
    cell = useRef<HTMLDivElement>(null),
    body = useRef<HTMLImageElement>(null),
    foot = useRef<HTMLDivElement>(null),
    burst = useRef<HTMLDivElement>(null),
    [enter] = useState(() => (since < ENTRANCE && scrollY < 40 ? 'enter' : ''))
  const draw = () => {
    const y = scrollY,
      H = innerHeight,
      W = innerWidth,
      p = calm() ? 0 : clamp(y / (stage.current!.offsetHeight - H)),
      box = cell.current!
    word.current!.style.transform = `scale(${1 + p * 0.25})`
    word.current!.style.opacity = String(1 - clamp((p - 0.1) / 0.26))
    foot.current!.style.opacity = String(1 - clamp(p / 0.14))
    foot.current!.style.visibility = p > 0.14 ? 'hidden' : ''
    // the camera goes in: the shell grows past the window and fades
    const grow = 1 + ease(clamp(p / 0.8)) * 2.1
    // on the way in it grows out of nothing and turns a little until it stands
    const born = settle(clamp((since - 0.1) / 1.05))
    body.current!.style.transform = `scale(${grow * born}) rotate(${(1 - born) * -70}deg)`
    body.current!.style.opacity = String(1 - ease(clamp((p - 0.16) / 0.42)))
    for (const [i, img] of [...burst.current!.children].entries()) {
      const [, dx, dy, , turn, late] = BURST[i],
        come = clamp((since - late * 2.5) / 0.95),
        // first they gather from outside the window, later they burst out again
        t = come < 1 ? 1 - ease(come) : clamp((p - 0.04 - late) / 0.82),
        far = 0.14 + t ** 1.4 * 1.02,
        s = mix(0.22, 1.25, t)
      ;(img as HTMLElement).style.transform =
        `translate(-50%, -50%) translate(${dx * far * W}px, ${dy * far * H}px) rotate(${turn * t}deg) scale(${s})`
      ;(img as HTMLElement).style.opacity = String(clamp(t / 0.08))
    }
    // the parts: from their spot in the cell to their spot on the page
    const at = box.getBoundingClientRect()
    for (const [id, x0, y0] of PARTS) {
      const slot = document.getElementById(`part-${id}`),
        img = slot?.querySelector('img')
      if (!slot || !img) continue
      const to = slot.getBoundingClientRect(),
        [bx, by, bw] = CUTS[`cell-${id}`].box!,
        // it has arrived when its place is well inside the window
        end = to.top + y + to.height / 2 - H * 0.62,
        t = calm() ? 1 : ease(clamp((y - H * 0.12) / (end - H * 0.12)))
      if (t >= 1) {
        img.style.transform = ''
        continue
      }
      const size = at.width * bw * (1 + (grow - 1) * 0.3),
        out = 1 - settle(clamp((since - (id === 'golgi' ? 0.62 : 0.5)) / 0.95), 0.45),
        fromX = at.left + at.width * (bx + bw / 2) + out * x0 * W,
        fromY = at.top + at.height * (by + bw / 2) + out * y0 * H,
        x = mix(fromX, to.left + to.width / 2, t),
        cy = mix(fromY, to.top + to.height / 2, t) - Math.sin(Math.PI * t) * H * 0.06,
        s = (mix(size, to.width, t) / to.width) * (1 + out * 0.9)
      img.style.transform = `translate(${x - to.left - to.width / 2}px, ${cy - to.top - to.height / 2}px) rotate(${Math.sin(Math.PI * t) * (id === 'golgi' ? -26 : 14) + out * 60}deg) scale(${s})`
    }
  }
  useScroll(draw)
  useEffect(() => {
    if (since >= ENTRANCE) return
    let frame = 0,
      last = 0,
      gone = false
    const end = () => {
      since = ENTRANCE
      draw()
    }
    if (calm() || scrollY > 40) return end()
    const tick = (now: number) => {
      // whoever scrolls already does not have to wait for it
      since += Math.min(0.05, (now - last) / 1000) * (scrollY > 10 ? 4 : 1)
      last = now
      draw()
      if (since < ENTRANCE) frame = requestAnimationFrame(tick)
    }
    // it starts when there is something to see
    const pictures = [body.current!, ...document.querySelectorAll<HTMLImageElement>('[id^="part-"] img')]
    void Promise.race([
      Promise.allSettled(pictures.map((img) => img.decode())),
      new Promise((done) => setTimeout(done, 2500)),
    ]).then(() => {
      if (gone) return
      frame = requestAnimationFrame((now) => {
        last = now
        tick(now)
      })
    })
    return () => {
      gone = true
      cancelAnimationFrame(frame)
      if (since) since = ENTRANCE
    }
    // eslint-disable-next-line
  }, [])
  // the cell leans a little toward the pointer
  useEffect(() => {
    if (calm() || !matchMedia('(hover: hover)').matches) return
    const lean = (e: PointerEvent) => {
      const x = e.clientX / innerWidth - 0.5,
        y = e.clientY / innerHeight - 0.5
      cell.current?.style.setProperty('translate', `${x * -14}px ${y * -10}px`)
      word.current?.style.setProperty('translate', `${x * 16}px 0`)
    }
    addEventListener('pointermove', lean, { passive: true })
    return () => removeEventListener('pointermove', lean)
  }, [])
  return (
    <>
      <section className="hero" ref={stage}>
        <div className="stage">
          <h1 ref={word} className={enter}>
            {['Open', 'Bio'].map((w, k) => (
              <span key={w} className="word" aria-label={w}>
                {[...w].map((l, i) => (
                  <i key={i} aria-hidden="true" style={{ '--k': k * 4 + i } as CSSProperties}>
                    {l}
                  </i>
                ))}
              </span>
            ))}
          </h1>
          <div className="cell" ref={cell}>
            <img
              ref={body}
              src={media('cell-body.webp')}
              alt="An animal cell, cut open: mitochondria, membranes and hundreds of small things around its nucleus"
              fetchPriority="high"
            />
          </div>
          <div className="burst" ref={burst} aria-hidden="true">
            {BURST.map(([src, , , size]) => (
              <img key={src} src={src} alt="" decoding="async" style={{ width: `${size * 100}vmin` }} />
            ))}
          </div>
        </div>
      </section>
      {/* on top of everything, or the nucleus would lie over what the search finds */}
      <div className={`foot ${enter}`} ref={foot}>
        <p>Zoom from a living cell down to its atoms.</p>
        <div>
          <Search />
          <StarButton />
        </div>
      </div>
    </>
  )
}

// ---- what is on the map --------------------------------------------------------------
type Shape = 'wide' | 'round' | 'cog' | 'tall' | ''
/** A tile that plays while it is on screen. */
function Play({ loop, shape = '', name, href }: { loop: string; shape?: Shape; name: string; href: string }) {
  const video = useRef<HTMLVideoElement>(null),
    { color } = LOOPS[loop]
  useEffect(() => {
    if (calm()) return
    const v = video.current!,
      watch = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return v.pause()
          if (!v.src) v.src = media(`${loop}.mp4`)
          void v.play().catch(() => {})
        },
        { rootMargin: '15% 0px' },
      )
    watch.observe(v)
    return () => watch.disconnect()
  }, [loop])
  return (
    <Tile className={shape} name={name} href={href}>
      <video
        ref={video}
        poster={media(`${loop}.webp`)}
        style={{ background: HUE[color] }}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
      />
    </Tile>
  )
}
const Tile = ({
  className = '',
  name,
  href,
  children,
  id,
}: {
  className?: string
  name: string
  href: string
  children: ReactNode
  id?: string
}) => (
  <li className={`tile ${className}`}>
    <Link href={href}>
      <i id={id}>{children}</i>
      <b>{name}</b>
    </Link>
  </li>
)
const Part = ({ id, src }: { id: string; src: string }) => (
  <Tile className="cut" id={`part-${id}`} name={placeById.get(id)!.name} href={pathOf.place(id)}>
    <img src={src} alt="" decoding="async" />
  </Tile>
)
const idea = (loop: string, name: string, shape?: Shape) => (
  <Play loop={loop} shape={shape} name={name} href={pathOf.view(viewById.get(LOOPS[loop].view!)!)} />
)
const IDEAS = topics.flatMap((t) => t.ideas).filter((i) => i.views.length).length
const Shelf = () => (
  <section className="shelf">
    <h2>All on one map</h2>
    <p>{IDEAS} ideas, from a whole cell to single atoms. Press one to fly there.</p>
    <ul>
      <Part id="golgi" src={media('cell-golgi.webp')} />
      <Part id="nucleus" src={media('cell-nucleus.webp')} />
      {idea('virus', 'A virus leaves a cell', 'cog')}
      {idea('motor', 'A motor that walks', 'wide')}
      {idea('synapse', 'One nerve cell calls the next')}
      {idea('mitosis', 'One cell becomes two', 'round')}
      {idea('ribosome', 'Building a protein')}
      {idea('ras', 'Ras, a switch for growth', 'cog')}
      <Play loop="dna" shape="round" name="DNA double helix" href={pathOf.place('dna')} />
      {idea('replication', 'Copying DNA', 'wide')}
      <Play loop="cas9" name="Cas9, the gene scissors" href="/idea/guide-finds-cas9-cuts" />
      {idea('embryo', 'Your first week', 'round')}
      {idea('swallow', 'The cell swallows')}
    </ul>
    <p className="on">
      <Link className="pill primary" href={pathOf.home}>
        Open the map
      </Link>
    </p>
  </section>
)

// ---- the count so far, on a strip of paper --------------------------------------------
const sources = new Set(
  [...views.flatMap((v) => v.claims.flatMap((c) => c.sources)), ...places.flatMap((p) => p.sources)].map(
    (s) => `${s.type} ${s.id}`.toLowerCase(),
  ),
)
const checked = checks.all.filter((c) => status.items[c.target].state === 'checked').length
const LINES: [string, ReactNode][] = [
  ['Topics', topics.length],
  ['Ideas', IDEAS],
  ['Ideas that move', views.filter((v) => v.story).length],
  ['Measured molecules', [...sources].filter((s) => s.startsWith('pdb')).length],
  ['Sources', sources.size],
  ['Facts to check', checks.all.length],
  ['Price', 0],
  ['Checked by an expert', checked],
]
/** One bar for each letter of a real piece of DNA: the twelve pairs of the helix on the map. */
const LETTERS = 'CGCGAATTCGCG'.repeat(3),
  BASE: Record<string, string> = { A: HUE.leaf, T: HUE.brick, G: HUE.honey, C: HUE.blue }

function Strip() {
  const slot = useRef<HTMLDivElement>(null),
    paper = useRef<HTMLDivElement>(null)
  useScroll(() => {
    const r = slot.current!.getBoundingClientRect(),
      t = calm() ? 1 : clamp((innerHeight * 0.92 - r.top) / (innerHeight * 0.56))
    // it comes out line by line, as from a printer
    paper.current!.style.transform = `translateY(${-(1 - Math.round(t * 24) / 24) * 100}%)`
  })
  return (
    <section className="count">
      <h2>The count so far</h2>
      <div className="slot" ref={slot}>
        <div className="paper" ref={paper}>
          <Logo />
          <dl>
            {LINES.map(([k, v]) => (
              <div key={k} className={k.startsWith('Checked') && !checked ? 'none' : ''}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p>
            Every fact links to the paper it came from. {checked ? 'Most still need' : 'None has had'} the
            eyes of an expert. Work in biology? That last line is yours.
          </p>
          <div className="bars" aria-hidden="true">
            {[...LETTERS].map((l, i) => (
              <i key={i} style={{ background: BASE[l] }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ---- the end: two motors that walk --------------------------------------------------------
/** One step of the motor, in nanometers from the point it glides along with: x forward, y up from
 *  the middle of the track. The feet take turns: one holds on while the other passes it. */
function stride(gone: number) {
  const n = Math.floor(gone / 8),
    t = gone / 8 - n,
    // the free foot leaves gently, hurries and lands gently
    on = t - Math.sin(2 * Math.PI * t) / 9,
    holds = [4 - 8 * t, TOP],
    swings = [16 * on - 4 - 8 * t, TOP + 4.2 * Math.sin(Math.PI * t) ** 2],
    feet = n % 2 ? [swings, holds] : [holds, swings]
  return { feet, neck: [(holds[0] + swings[0]) / 2, (holds[1] + swings[1]) / 2 + 5.6] }
}
const TOP = 15.8,
  LOAD = [-8, TOP + 41]
function Walk() {
  const track = useRef<HTMLDivElement>(null),
    motors = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let frame = 0,
      last = 0,
      gone = 0
    const tick = (now: number) => {
      const { width: W, height } = track.current!.getBoundingClientRect(),
        // the track is 30 nm high, so this is one nanometer on this screen
        nm = height / 30,
        round = W / nm + 60
      if (last) gone += Math.min(60, now - last) * 0.012
      last = now
      // two of them, half a way apart, so that one is always there
      ;[...motors.current!.children].forEach((el, i) => {
        const [footA, legA, stalk, load, legB, footB] = el.children as unknown as HTMLElement[],
          { feet, neck } = stride(gone + i * 5),
          x = ((gone + W / nm / 3 + (i * round) / 2) % round) - 30,
          put = (e: HTMLElement, [a, b]: number[], more = '') =>
            (e.style.transform = `translate(${(x + a) * nm}px, ${-b * nm}px) ${more}`),
          rod = (e: HTMLElement, a: number[], b: number[]) =>
            put(
              e,
              a,
              `rotate(${Math.atan2(b[0] - a[0], b[1] - a[1])}rad) scaleY(${Math.hypot(b[0] - a[0], b[1] - a[1])})`,
            )
        put(load, LOAD)
        rod(stalk, neck, [LOAD[0] + 3, LOAD[1] - 18])
        ;[legA, legB].forEach((leg, k) => rod(leg, [feet[k][0], feet[k][1] + 2], neck))
        ;[footA, footB].forEach((foot, k) => put(foot, feet[k], `rotate(${(feet[k][1] - TOP) * 0.07}rad)`))
      })
      if (!calm()) frame = requestAnimationFrame(tick)
    }
    const watch = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame)
      last = 0
      if (e.isIntersecting) frame = requestAnimationFrame(tick)
    })
    watch.observe(track.current!)
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div
      className="walk"
      role="img"
      aria-label="Two kinesin motor proteins walk along a track, each pulling its load"
    >
      <div className="track" ref={track} style={{ backgroundImage: `url(${media('track.webp')})` }} />
      <div ref={motors}>
        {[0, 1].map((i) => (
          <div className="motor" key={i}>
            <img src={media('foot-far.webp')} alt="" />
            <i />
            <i />
            <img className="load" src={media('load.webp')} alt="" />
            <i />
            <img src={media('foot-near.webp')} alt="" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function Landing() {
  // the bar leaves on the way down and is back on the way up
  const [bar, setBar] = useState(''),
    was = useRef(0)
  useScroll(() => {
    const y = Math.max(0, scrollY)
    if (y < innerHeight * 0.9) setBar('')
    else if (Math.abs(y - was.current) > 4) setBar(y > was.current ? 'away' : 'over')
    was.current = y
  })
  useEffect(() => {
    document.title = 'Open Bio: zoom from a living cell down to its atoms'
  }, [])
  return (
    <div className="landing">
      <header className={bar}>
        <Link href="/" aria-label="Open Bio" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>
          <Logo />
        </Link>
        <nav aria-label="Main">
          <a href="#join">Contribute</a>
          <Link className="pill primary" href={pathOf.home}>
            Open the map
          </Link>
        </nav>
      </header>
      <main>
        <Hero />
        <Shelf />
        <Dish />
        <Strip />
        <People star={<StarButton primary />} />
      </main>
      <Walk />
      <footer>
        <p>
          Open Bio is free, and its code and drawings are open for any use.
          {counting && ' Visits are counted without cookies.'}
        </p>
        <nav aria-label="More">
          <a href={REPO}>GitHub</a>
          <a href={`${REPO}/blob/main/CONTRIBUTING.md`}>How to contribute</a>
          <a href={`${REPO}/blob/main/BIO_REVIEW.md`}>How checking works</a>
          <a href={`${REPO}/blob/main/LICENSE`}>MIT license</a>
        </nav>
      </footer>
    </div>
  )
}

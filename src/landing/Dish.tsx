// A dish of molecules to play with. Each one opens on the map.
import { useEffect, useRef } from 'react'
import { go } from '../ui/router'

const pictures = import.meta.glob<string>(
  '../atlas/painted/{cas9,antibody,hemoglobin,green-fluorescent-protein,proteasome,her2,transfer-rna,cold-virus,ribosome}.webp',
  { eager: true, query: '?url', import: 'default' },
)
/** x, y and size as shares of the dish, whose middle is 0, 0 and whose rim is at 1. */
const THINGS: [id: string, name: string, href: string, x: number, y: number, size: number][] = [
  ['ribosome', 'Ribosome', '/place/ribosome', -0.02, 0.04, 0.35],
  ['cas9', 'Cas9', '/idea/guide-finds-cas9-cuts', 0.52, -0.3, 0.34],
  ['antibody', 'Antibody', '/idea/four-chains-variable-tips', -0.52, -0.34, 0.33],
  ['hemoglobin', 'Hemoglobin', '/idea/shapes-anyone-can-use', -0.56, 0.36, 0.3],
  ['cold-virus', 'Cold virus', '/place/cold-virus', 0.42, 0.52, 0.27],
  ['green-fluorescent-protein', 'Green fluorescent protein', '/idea/blue-in-green-out', 0.02, -0.66, 0.24],
  ['transfer-rna', 'Transfer RNA', '/idea/rna-folds', -0.06, 0.7, 0.23],
  ['her2', 'HER2 and trastuzumab', '/idea/an-antibody-against-her2', 0.76, 0.12, 0.22],
  ['proteasome', 'Proteasome', '/idea/tagged-and-taken-apart', -0.8, 0.02, 0.2],
]
interface Body {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  turn: number
  spin: number
}

export function Dish() {
  const dish = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = dish.current!,
      things = [...el.querySelectorAll<HTMLElement>('a')],
      bodies: Body[] = THINGS.map(([, , , x, y, size], i) => ({
        x,
        y,
        vx: 0,
        vy: 0,
        r: size,
        turn: ((i * 47) % 24) - 12,
        spin: 0,
      })),
      still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let R = el.offsetWidth / 2,
      frame = 0,
      last = 0,
      held: { k: number; dx: number; dy: number; x: number; y: number; far: number } | undefined
    const put = () =>
      bodies.forEach((b, i) => {
        things[i].style.transform =
          `translate(-50%, -50%) translate(${b.x * R}px, ${b.y * R}px) rotate(${b.turn}deg)`
        things[i].style.setProperty('--level', `${-b.turn}deg`)
      })
    const step = (dt: number, now: number) => {
      bodies.forEach((b, i) => {
        if (held?.k === i) {
          // it follows the hand, and keeps the speed of the hand when let go
          const vx = (held.x - b.x) / dt,
            vy = (held.y - b.y) / dt
          b.vx = b.vx * 0.6 + vx * 0.4
          b.vy = b.vy * 0.6 + vy * 0.4
          b.x = held.x
          b.y = held.y
        } else {
          // warm water: everything drifts a little
          if (!still) {
            b.vx += Math.sin(now / 2300 + i * 2.1) * 0.03 * dt
            b.vy += Math.cos(now / 2700 + i * 1.3) * 0.03 * dt
          }
          const drag = Math.exp(-dt * 1.7)
          b.vx *= drag
          b.vy *= drag
          b.x += b.vx * dt
          b.y += b.vy * dt
          b.spin = b.spin * drag + b.vx * dt * 30
          b.turn += b.spin * dt * 8
        }
        const d = Math.hypot(b.x, b.y),
          most = 0.95 - b.r * 0.72
        if (d > most) {
          const nx = b.x / d,
            ny = b.y / d,
            out = b.vx * nx + b.vy * ny
          b.x = nx * most
          b.y = ny * most
          if (out > 0) {
            b.vx -= 1.6 * out * nx
            b.vy -= 1.6 * out * ny
          }
        }
      })
      for (let i = 0; i < bodies.length; i++)
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i],
            b = bodies[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy) || 1e-6,
            deep = (a.r + b.r) * 0.72 - d
          if (deep <= 0) continue
          // soft, like things in water: they push each other off instead of clacking
          const push = deep * 26 * dt,
            nx = dx / d,
            ny = dy / d
          if (held?.k !== i) ((a.vx -= nx * push), (a.vy -= ny * push))
          if (held?.k !== j) ((b.vx += nx * push), (b.vy += ny * push))
        }
    }
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016)
      last = now
      step(dt, now)
      put()
      frame = requestAnimationFrame(tick)
    }
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      return [(e.clientX - r.left) / R - 1, (e.clientY - r.top) / R - 1]
    }
    const down = (e: PointerEvent) => {
      const k = things.indexOf((e.target as HTMLElement).closest('a')!)
      if (k < 0 || e.button) return
      const [x, y] = at(e),
        b = bodies[k]
      held = { k, dx: b.x - x, dy: b.y - y, x: b.x, y: b.y, far: 0 }
      things[k].setPointerCapture(e.pointerId)
      things[k].classList.add('held')
    }
    const move = (e: PointerEvent) => {
      if (!held) return
      const [x, y] = at(e)
      held.far += Math.hypot(x + held.dx - held.x, y + held.dy - held.y)
      held.x = x + held.dx
      held.y = y + held.dy
    }
    let threw = false
    const up = () => {
      if (!held) return
      things[held.k].classList.remove('held')
      threw = held.far > 0.03
      held = undefined
    }
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a')
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
      e.preventDefault()
      if (!threw) go(a.getAttribute('href')!)
      threw = false
    }
    const size = new ResizeObserver(() => {
        R = el.offsetWidth / 2
        put()
      }),
      seen = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(frame)
        last = performance.now()
        if (e.isIntersecting) frame = requestAnimationFrame(tick)
      })
    size.observe(el)
    seen.observe(el)
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('click', click)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      seen.disconnect()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('click', click)
    }
  }, [])
  return (
    <section className="play">
      <h2>Pick one up</h2>
      <p>
        Real molecules, in the shapes that scientists measured. Throw them around, or press one to open it.
      </p>
      <div className="dish" ref={dish}>
        {THINGS.map(([id, name, href, , , size]) => (
          <a key={id} href={href} draggable={false} style={{ width: `${size * 100}%` }}>
            <img src={pictures[`../atlas/painted/${id}.webp`]} alt="" draggable={false} loading="lazy" />
            <b>{name}</b>
          </a>
        ))}
      </div>
    </section>
  )
}

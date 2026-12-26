// The live map. Every frame it decides which places are worth drawing and in what detail,
// fetches what is missing, and draws them around the camera.
import * as THREE from 'three'
import type { Quaternion, Vector3 } from 'three'
import { V, clamp, smooth } from '../../engine/geometry'
import { HUE } from '../palette'
import { pathTo } from '../places'
import type { Level } from '../types'
import { viewById } from '../views'
import { makeAir } from './dress'
import type { Goal, Pin, Size, Tag } from './messages'
import { fetchPack, makeActor, packUrl, type Actor, type Pack } from './pack'
import { Screen } from './screen'
import {
  CUT,
  TAN,
  cameraFor,
  makeCut,
  makeFlight,
  pointIn,
  spotOf,
  spots,
  type Camera,
  type Flight,
  type Spot,
} from './space'

const MIN_HEIGHT = 7e-10,
  MAX_HEIGHT = 1.1e-3,
  FADE = 0.22, // seconds
  /** after the last movement: time for notes to settle and drifting things to slow down */
  REST = 0.7,
  AT_ONCE = 4 // downloads

interface Tile {
  level: Level
  state: 'none' | 'asked' | 'ready' | 'failed'
  group?: THREE.Group
  actors: Actor[]
  show: { value: number }
  /** small parts that arrive after the rest, if it has any */
  fine?: { state: 'none' | 'asked' | 'ready'; show: number }
  lastUsed: number
}
interface Site extends Spot {
  tiles: Tile[]
  group: THREE.Group
  /** radius on screen, in pixels */
  size: number
  /** centre relative to the camera's target, in camera distances */
  rel: Vector3
  /** distance from the camera, 1 is the target */
  away: number
  seen: boolean
  want: number
}
const X = V(1, 0, 0),
  Z = V(0, 0, 1)

export class Atlas {
  private scene = new THREE.Scene()
  private lens = new THREE.PerspectiveCamera(32, 1, 0.05, 9)
  private paper: Screen
  private air = makeAir()
  private sites = new Map<string, Site>()
  private cam: Camera = cameraFor('cell')
  /** where the hands are steering to; the camera follows smoothly */
  private aim: { c: Vector3; h: number } | null = null
  private flight: {
    path: Flight
    t: number
    to: Goal
    /** seconds it may still wait for the destination to load */
    wait: number
    /** somebody grabbed the map meanwhile: get there sooner */
    hurry: boolean
  } | null = null
  private goal: Goal = { place: 'cell' }
  /** the place the view is about; its parts follow the story */
  private stage = 'cell'
  /** the bench somebody zoomed out of: play brings it back */
  private left: Goal | null = null
  private pins: Pin[] = []
  private pointer: [number, number] | null = null
  private loading = 0
  private size: Size = { width: 1, height: 1, ratio: 1, left: 0, bottom: 0 }
  /** where the panels are going; `size` follows them smoothly */
  private cover = this.size
  /** how far the camera steps back so the subject fits the free part of the window */
  private fit = 1
  private span = 1.2
  story = 0
  playing = false
  private rewinding = false
  /** drives what drifts by itself, and stands still when the map rests */
  private clock = 0
  private age = 0
  /** seconds until the map rests */
  private awake = 0
  private fading = false
  over?: string
  /** somebody is going in, and has not stopped yet */
  private inward = false
  /** true from arrival until somebody turns, slides or zooms */
  private untouched = true

  constructor(
    private renderer: THREE.WebGLRenderer,
    private calm: boolean,
    /** called when something arrived that the resting map should show */
    private arrived: () => void = () => {},
    /** leaves the paper out, so the drawing can lie on something else */
    clear = false,
  ) {
    this.paper = new Screen(renderer, clear)
    for (const spot of spots.values()) {
      const group = new THREE.Group()
      group.matrixAutoUpdate = false
      this.scene.add(group)
      this.sites.set(spot.place.id, {
        ...spot,
        group,
        tiles: spot.place.levels.map((level) => ({
          level,
          state: 'none',
          actors: [],
          show: { value: 0 },
          fine: packUrl(level.pack + '-fine') ? { state: 'none', show: 0 } : undefined,
          lastUsed: 0,
        })),
        size: 0,
        rel: V(0, 0, 0),
        away: 1,
        seen: false,
        want: -1,
      })
    }
  }

  // ---- steering ---------------------------------------------------------------
  private room() {
    const { width, height, left, bottom } = this.cover
    return Math.max(height / (height - bottom), (this.span * height) / (width - left))
  }
  private wide(cam: Camera): Camera {
    this.span = cam.wide ?? 1.2
    this.fit = this.room()
    return { ...cam, h: cam.h * this.fit }
  }
  jump(goal: Goal) {
    this.cam = this.wide(cameraFor(goal.place, goal.shot))
    this.flight = this.aim = null
    this.untouched = true
    this.goal = goal
    this.enter(goal)
  }
  private route(goal: Goal) {
    const to = this.wide(cameraFor(goal.place, goal.shot)),
      from = { c: this.cam.c.clone(), h: this.cam.h, q: this.cam.q.clone() },
      { place } = this.sites.get(goal.place)!,
      // around a bench there is nothing to fly past
      empty = this.alone || (place.quiet && place.in === 'cell')
    this.flight = {
      path: empty && this.stage !== goal.place ? makeCut(from, to) : makeFlight(from, to),
      t: 0,
      to: goal,
      wait: 1.5,
      hurry: false,
    }
    this.aim = null
    this.inward = false
    this.untouched = true
    return to
  }
  /** To where the camera started from. What plays goes on, what stands still stays so. */
  back() {
    if (this.left) this.fly(this.left)
    else if (this.calm) this.jump({ ...this.goal, story: this.story })
    else this.route(this.goal)
  }
  fly(goal: Goal) {
    if (this.calm) return this.jump(goal)
    const to = this.route(goal)
    // fetch the destination first, so it is there on arrival
    const s = this.sites.get(goal.place)!
    for (const t of s.tiles) if (t.level.from <= (s.r / to.h) * this.size.height * 1.2) this.load(t, true)
    if (goal.place === this.stage) this.enter(goal)
    else this.goal = goal
  }
  /** Makes a place the subject: it follows the story, and quiet places step forward. */
  private enter(goal: Goal) {
    const changed = this.stage !== goal.place || this.goal.view !== goal.view
    this.goal = goal
    this.stage = goal.place
    this.left = null
    const view = goal.view ? viewById.get(goal.view) : undefined
    if (goal.story !== undefined) {
      this.playing = this.rewinding = false
      this.story = goal.story
    } else if (view?.story && !this.calm) {
      if (changed) this.story = this.sites.get(goal.place)!.place.rest ?? 0
      this.rewinding = this.story > 0
      this.playing = !this.rewinding
    } else {
      this.playing = this.rewinding = false
      this.story = this.sites.get(goal.place)!.place.rest ?? 0
    }
  }
  /** A quiet place is shown alone, but only from close by. From further away it is just a
   *  speck, so the world around it comes back. */
  private get alone() {
    const s = this.sites.get(this.stage)!
    return s.place.quiet && (s.r * this.fit) / this.cam.h > 0.2 ? this.stage : null
  }
  /** Zooming out of a bench dissolves into the middle of the place it belongs to. */
  private leave() {
    const goal = this.goal,
      place = this.sites.get(this.stage)!.place.in!,
      { c } = cameraFor(place)
    this.enter({ place })
    this.left = goal
    this.cam.c.copy(c)
    this.aim?.c.copy(c)
  }
  play() {
    if (this.left) return this.fly(this.left)
    this.rewinding = this.story > 0.995
    this.playing = !this.rewinding
  }
  pause() {
    this.playing = this.rewinding = false
  }
  tell(at: number) {
    this.pause()
    this.story = clamp(at)
  }
  setPins(pins: Pin[]) {
    this.pins = pins
  }
  /** The hands take over, but never in the middle of a flight: that would strand them nowhere. */
  private hands() {
    if (this.flight) {
      this.flight.hurry = true
      return
    }
    this.inward = false
    this.untouched = false
    this.aim ??= { c: this.cam.c.clone(), h: this.cam.h }
    return this.aim
  }
  orbit(x: number, y: number) {
    if (!this.hands()) return
    const up = V(0, 1, 0).applyQuaternion(this.sites.get(this.stage)!.q),
      tilt = Math.asin(clamp(V(0, 0, 1).applyQuaternion(this.cam.q).dot(up), -1, 1)),
      dy = clamp(tilt + y, -1.45, 1.45) - tilt
    this.cam.q
      .premultiply(new THREE.Quaternion().setFromAxisAngle(up, -x))
      .multiply(new THREE.Quaternion().setFromAxisAngle(X, -dy))
      .normalize()
  }
  pan(x: number, y: number) {
    const aim = this.hands()
    if (!aim) return
    aim.c.add(V(-x, y, 0).applyQuaternion(this.cam.q).multiplyScalar(this.cam.h))
  }
  /** `into`: a place inside this one to head for, instead of what is under the pointer */
  zoom(amount: number, x: number, y: number, into?: string) {
    const aim = this.hands()
    if (!aim) return
    const asked = into === undefined ? undefined : this.sites.get(into),
      hit = amount > 0 ? (asked?.seen ? asked : this.pick(x, y, 26)) : undefined,
      room = this.sites.get(this.around(aim.c))!,
      [px, py] = this.screen(x, y)
    let h = clamp(aim.h * Math.exp(-amount), MIN_HEIGHT, MAX_HEIGHT),
      p = aim.c.clone().add(V(px, py, 0).multiplyScalar(this.cam.h).applyQuaternion(this.cam.q)),
      pull = 0
    if (amount > 0) {
      // Going in always leads somewhere: to what is under the pointer or, the closer you
      // get, to the nearest thing worth seeing. Where nothing is smaller, it stops.
      const next = hit ?? this.nearestInside(room, px, py)
      if (hit) {
        p = hit.p.clone()
        pull = 0.35
      } else if (next) {
        pull = smooth(room.r * 1.1, room.r * 0.2, aim.h)
        p.lerp(next.p, pull)
      }
      // inside something with nothing smaller in it, stay with it
      const out = room.place.in && !next ? p.distanceTo(room.p) / (room.r * 0.7) : 0
      if (out > 1) p.sub(room.p).divideScalar(out).add(room.p)
      const near = next && next.p.distanceTo(aim.c) < next.r * 1.5
      // stay outside of solid things; a bench holds several, so there it may go closer
      const least = room.place.quiet ? 0.22 : 0.8
      // the button stops where the place is seen whole, a hand may go closer
      const stop = asked && next === asked ? cameraFor(asked.place.id).h * this.fit : 0
      h = Math.max(h, Math.min(aim.h, stop || (near ? next.r * 0.42 : room.r * (next ? 0.05 : least))))
      aim.c.lerp(p, 1 - (h / aim.h) ** (1 + 3 * pull))
    } else if (pathTo(this.goal.place).some((q) => q.id === 'cell')) {
      // Out ends at the whole cell, in the middle of the window.
      const all = cameraFor('cell'),
        most = all.h * this.fit * 1.25
      h = Math.max(aim.h, Math.min(h, most))
      aim.c.lerp(all.c, smooth(most * 0.25, most * 0.9, h))
    }
    aim.h = h
    this.inward = amount > 0
  }
  /** Between a thing and what is inside it lies a lot of nothing. Somebody who stops there on
   *  the way in is taken the rest of the way: this names where to. */
  bound(): string | undefined {
    if (!this.inward || this.aim || this.flight) return
    this.inward = false
    const room = this.sites.get(this.around(this.cam.c, this.cam.h / this.fit))!,
      next = this.nearestInside(room, 0, 0),
      H = this.size.height
    if (room.size > H * 3 && next?.seen && next.size > H * 0.012 && next.size < H * 0.3) return next.place.id
  }
  private nearestInside(room: Site, px: number, py: number) {
    let best: Site | undefined,
      least = Infinity
    if (room.place.quiet) return
    for (const s of this.sites.values()) {
      if (s.place.in !== room.place.id || s.place.quiet) continue
      const f = 1 / (2 * TAN * Math.max(0.2, s.away)),
        d = Math.hypot(s.rel.x * f - px, s.rel.y * f - py, s.rel.z)
      if (d < least) ((best = s), (least = d))
    }
    return best
  }
  point(x: number, y: number) {
    this.pointer = x < 0 ? null : [x, y]
  }
  /** Pointer position (0 to 1) to frame units around the middle of the free area. */
  private screen(x: number, y: number): [number, number] {
    const { width, height, left, bottom } = this.size
    return [((x - 0.5) * width - left / 2) / height, 0.5 - y - bottom / 2 / height]
  }
  at = (x: number, y: number) => this.pick(x, y, 14)?.place.id
  /** The smallest named place under the pointer. */
  private pick(x: number, y: number, slack = 0) {
    const [px, py] = this.screen(x, y),
      H = this.size.height
    let best: Site | undefined
    for (const s of this.sites.values()) {
      if (!s.seen || s.place.quiet || s.size < 3 || s.size > H * 0.62) continue
      const f = 1 / (2 * TAN * Math.max(0.2, s.away)),
        d = Math.hypot(s.rel.x * f - px, s.rel.y * f - py) * H
      if (d < Math.max(slack, s.size * 0.85) && (!best || s.size < best.size)) best = s
    }
    return best
  }

  // ---- loading ----------------------------------------------------------------
  private load(t: Tile, first = false) {
    if (t.state !== 'none' || (!first && this.loading >= AT_ONCE)) return
    t.state = 'asked'
    this.loading++
    fetchPack(t.level.pack)
      .then(async (pack) => {
        const group = new THREE.Group()
        t.actors = this.cast(pack, group, t.show)
        group.matrixAutoUpdate = false
        await this.renderer.compileAsync(group, this.lens, this.scene)
        t.group = group
        t.state = 'ready'
      })
      .catch(() => {
        t.state = 'failed'
        setTimeout(() => {
          t.state = 'none'
          this.arrived()
        }, 4000)
      })
      .finally(() => {
        this.loading--
        this.arrived()
      })
  }
  private cast(pack: Pack, group: THREE.Group, show: { value: number }) {
    const actors = pack.header.parts.map((part) => makeActor(pack, part, this.air, show))
    group.add(...actors.map((a) => a.mesh))
    return actors
  }
  private loadFine(t: Tile) {
    const fine = t.fine!,
      { group } = t
    if (fine.state !== 'none' || !group || this.loading >= AT_ONCE) return
    fine.state = 'asked'
    this.loading++
    fetchPack(t.level.pack + '-fine')
      .then(async (pack) => {
        const extra = new THREE.Group(),
          actors = this.cast(pack, extra, { value: 0 })
        await this.renderer.compileAsync(extra, this.lens, this.scene)
        if (t.group !== group) return // cleared away in the meantime
        group.add(...extra.children)
        t.actors.push(...actors)
        fine.state = 'ready'
      })
      .catch(() => {
        // it is only decoration: try again the next time the map moves
        fine.state = 'none'
      })
      .finally(() => {
        this.loading--
        this.arrived()
      })
  }
  warm(id: string) {
    const s = this.sites.get(id)!,
      h = cameraFor(id).h * this.fit
    for (const t of s.tiles) if (t.level.from <= (s.r / h) * this.size.height) this.load(t)
  }
  /** Frees detail nobody has looked at for a while. */
  private tidy() {
    for (const s of this.sites.values())
      s.tiles.forEach((t, i) => {
        if (!i || t.state !== 'ready' || t.show.value > 0 || this.age - t.lastUsed < 45) return
        t.actors.forEach((a) => {
          a.mesh.geometry.dispose()
          ;(a.mesh.material as THREE.Material).dispose()
        })
        t.actors = []
        t.group = undefined
        t.state = 'none'
        if (t.fine) t.fine = { state: 'none', show: 0 }
      })
  }

  // ---- one frame --------------------------------------------------------------
  /** share: how much of the full size is drawn, in each direction, while things move */
  resize(size: Size, share: number) {
    const first = this.size.width === 1,
      now = first || this.calm,
      was = this.fit
    this.cover = size
    this.size = now ? size : { ...size, left: this.size.left, bottom: this.size.bottom }
    this.fit = this.room()
    const by = this.fit / was
    if (!first && by !== 1) {
      if (now || this.flight) this.cam.h *= by
      else (this.aim ??= { c: this.cam.c.clone(), h: this.cam.h }).h *= by
    }
    const w = Math.max(2, Math.round(size.width * size.ratio)),
      h = Math.max(2, Math.round(size.height * size.ratio))
    this.paper.resize(w, h, share)
    this.lens.aspect = w / h
    this.center()
  }
  /** The subject sits in the middle of the part no panel covers. */
  private center() {
    const { left, bottom, width, height } = this.size
    this.lens.updateProjectionMatrix()
    this.lens.projectionMatrix.elements[8] = -left / width
    this.lens.projectionMatrix.elements[9] = -bottom / height
    this.lens.projectionMatrixInverse.copy(this.lens.projectionMatrix).invert()
  }
  /** Follows a panel that opens or closes. */
  private slide(dt: number) {
    const { size, cover } = this,
      k = 1 - Math.exp(-dt * 16)
    if (size.left === cover.left && size.bottom === cover.bottom) return
    for (const side of ['left', 'bottom'] as const) {
      size[side] += (cover[side] - size[side]) * k
      if (Math.abs(cover[side] - size[side]) < 0.3) size[side] = cover[side]
    }
    this.center()
    this.wake()
  }

  private move(dt: number) {
    if (this.flight) {
      const f = this.flight
      // the picture on screen stays until the next one is there
      const next = this.sites.get(f.to.place)!.tiles[0]
      if (f.t === 0 && f.wait > 0 && (next.state === 'asked' || next.state === 'none')) f.wait -= dt
      else f.t = Math.min(1, f.t + (dt / f.path.seconds) * (f.hurry ? 2.5 : 1))
      f.path.at(f.t, this.cam)
      if (f.t > CUT && this.stage !== f.to.place) {
        if (f.path.cut) this.paper.keep()
        this.enter(f.to)
      }
      if (f.t === 1) {
        this.flight = null
        if (this.goal !== f.to) this.enter(f.to)
      }
    } else if (this.aim) {
      const k = 1 - Math.exp(-dt * 16)
      this.cam.c.lerp(this.aim.c, k)
      this.cam.h *= (this.aim.h / this.cam.h) ** k
      if (
        Math.abs(Math.log(this.aim.h / this.cam.h)) < 1e-4 &&
        this.aim.c.distanceTo(this.cam.c) < this.cam.h * 1e-4
      )
        this.aim = null
    }
    if (!this.flight && !this.alone && this.sites.get(this.stage)!.place.quiet) this.leave()
    if (this.rewinding) {
      this.story -= dt / 0.7
      if (this.story <= 0) {
        this.story = 0
        this.rewinding = false
        this.playing = true
      }
    } else if (this.playing && !this.flight) {
      const seconds = viewById.get(this.goal.view ?? '')?.story?.seconds ?? 8
      this.story = Math.min(1, this.story + dt / seconds)
      if (this.story === 1) this.playing = false
    }
  }

  private place(dt: number) {
    const { c, h, q } = this.cam,
      D = h / (2 * TAN),
      back = q.clone().invert(),
      H = this.size.height,
      alone = this.alone,
      rate = dt / FADE
    let wanted = 0,
      have = 0
    this.fading = false
    for (const s of this.sites.values()) {
      s.rel.copy(s.p).sub(c).divideScalar(D).applyQuaternion(back)
      s.away = 1 - s.rel.z
      const r = s.r / D,
        near = Math.max(0.5, s.away),
        flat = (r / (2 * TAN)) * H // size if it stood where the camera looks
      s.size = flat / near
      const wide = Math.max(1, this.lens.aspect) * TAN * 1.25 * near + r,
        inside = Math.hypot(s.rel.x, s.rel.y) < wide && s.away + r > 0.3 && s.away - r < 3.1,
        allowed = s.place.quiet ? alone === s.place.id : !alone
      s.seen = allowed && inside && s.size > 1.2 && (s.r * this.fit) / h < (s.place.until ?? Infinity)
      s.want = -1
      s.tiles.forEach((t, i) => {
        if (s.seen && s.size >= t.level.from * (t.show.value > 0 ? 0.85 : 1)) s.want = i
      })
      if (s.want >= 0) {
        wanted++
        // the rough shape first, then the detail
        if (s.tiles[0].state === 'none') this.load(s.tiles[0])
        else this.load(s.tiles[s.want])
        if (s.tiles[s.want].state === 'ready') have++
      }
      let best = s.want
      while (best > 0 && s.tiles[best].state !== 'ready') best--
      const full = best >= 0 && s.tiles[best].show.value >= 1
      s.tiles.forEach((t, i) => {
        const on = i === best,
          was = t.show.value
        if (on) t.show.value = Math.min(1, t.show.value + rate)
        else if (full || best < 0) t.show.value = Math.max(0, t.show.value - rate)
        if (t.show.value !== was) this.fading = true
        if (on && t.fine) {
          wanted++
          if (t.fine.state === 'none') this.loadFine(t)
          else if (t.fine.state === 'ready') {
            have++
            if (t.fine.show < 1) {
              t.fine.show = Math.min(1, t.fine.show + rate)
              this.fading = true
            }
          }
        }
        const draw = !!t.group && t.show.value > 0
        if (t.group) {
          if (draw && t.group.parent !== s.group) s.group.add(t.group)
          else if (!draw && t.group.parent) s.group.remove(t.group)
        }
        if (draw) {
          t.lastUsed = this.age
          const story = s.place.id === this.stage ? this.story : (s.place.rest ?? 0)
          for (const a of t.actors) {
            a.tell(story)
            if (!a.part.look.fine) continue
            // from close by, a crowd of tiny things only hides what somebody came to see
            const clear = a.part.look.crowd ? smooth(0.78, 0.52, s.size / H) : 1
            a.uniforms.uShow.value = t.show.value * t.fine!.show * clear
            a.mesh.visible = clear > 0
          }
        }
      })
      s.group.visible = s.group.children.length > 0
      if (s.group.visible) {
        const k = s.place.unit / D
        s.group.matrix.compose(V(0, 0, 0).copy(s.p).sub(c).divideScalar(D), s.q, V(k, k, k))
        s.group.matrixWorldNeedsUpdate = true
      }
    }
    return wanted ? have / wanted : 1
  }

  private tags(): Tag[] {
    const out: Tag[] = [],
      v = V(0, 0, 0),
      D = this.cam.h / (2 * TAN),
      H = this.size.height
    const project = (p: Vector3) => {
      v.copy(p).sub(this.cam.c).divideScalar(D)
      const away = 1 - V(0, 0, 0).copy(v).applyQuaternion(this.cam.q.clone().invert()).z
      v.project(this.lens)
      return { x: v.x * 0.5 + 0.5, y: 0.5 - v.y * 0.5, away }
    }
    const view = this.goal.view && this.stage === this.goal.place ? viewById.get(this.goal.view) : undefined,
      arrived = this.flight ? smooth(0.82, 1, this.flight.t) : 1
    if (view)
      view.notes?.forEach((n, i) => {
        const s = this.sites.get(view.place)!,
          { x, y, away } = project(
            pointIn(s, n.to ? n.at.map((v, k) => v + (n.to![k] - v) * this.story) : n.at),
          ),
          [a, b] = n.when ?? [-1, 2],
          opacity =
            arrived *
            smooth(a - 0.03, a + 0.02, this.story) *
            smooth(b + 0.03, b - 0.02, this.story) *
            smooth(0.3, 0.5, away)
        if (opacity > 0.01)
          out.push({
            key: `${view.id}/${i}`,
            kind: 'note',
            text: n.text,
            sub: n.sub,
            tone: n.tone,
            x,
            y,
            dx: n.d?.[0] ?? 90,
            dy: n.d?.[1] ?? -40,
            opacity,
          })
      })
    // names of the parts, unless the idea on show brings its own notes
    for (const s of this.sites.values()) {
      if (!s.seen || !s.place.signs || (view?.notes && s.place.id === this.stage)) continue
      const fill = s.size / (H / this.fit),
        near = smooth(0.24, 0.36, fill) * smooth(2.2, 1.5, fill) * arrived
      if (near > 0.01)
        s.place.signs.forEach((g, i) => {
          const { x, y, away } = project(pointIn(s, g.at))
          out.push({
            key: `sign/${s.place.id}/${i}`,
            kind: 'sign',
            text: g.text,
            tone: g.tone && HUE[g.tone],
            x,
            y,
            dx: 0,
            dy: 0,
            opacity: near * smooth(1.6, 1.3, away) * smooth(0.3, 0.5, away),
          })
        })
    }
    for (const p of this.pins) {
      const { x, y } = project(pointIn(spotOf(p.place), p.at))
      if (p.place === this.stage)
        out.push({
          key: 'pin/' + p.id,
          kind: 'pin',
          text: p.text,
          on: p.on,
          x,
          y,
          dx: 0,
          dy: 0,
          opacity: arrived,
        })
    }
    for (const s of this.sites.values()) {
      if (!s.seen || s.place.quiet || s.place.label === false || !s.place.in) continue
      if (s.place.id === this.stage && s.size > H * 0.16) continue
      // no name over a thing that is still on its way
      if (s.tiles[0]?.state === 'asked') continue
      const parent = this.sites.get(s.place.in)!.size,
        { x, y, away } = project(s.place.label ? pointIn(s, s.place.label) : s.p),
        opacity =
          smooth(60, 120, parent) *
          smooth(7500, 4200, parent) *
          smooth(H * 0.6, H * 0.42, s.size) *
          smooth(1.75, 1.3, away) *
          smooth(0.45, 0.6, away)
      if (opacity > 0.02 && x > 0 && x < 1 && y > 0 && y < 1)
        out.push({
          key: s.place.id,
          kind: 'place',
          text: s.place.name,
          tone: s.place.tone && HUE[s.place.tone],
          inside: !!s.place.label,
          x,
          y,
          dx: 0,
          dy: 0,
          opacity,
          size: s.size,
        })
    }
    return out
  }
  /** The innermost place around a point. */
  private around(p: Vector3, widest = 0) {
    let best = 'world',
      r = Infinity
    if (!this.flight && this.sites.get(this.stage)!.place.quiet) return this.stage
    for (const s of this.sites.values())
      if (!s.place.quiet && s.r < r && s.p.distanceTo(p) < s.r * 1.15 && widest < s.r * 5) {
        best = s.place.id
        r = s.r
      }
    return best
  }

  /** Something is about to change: draw until it has. */
  wake() {
    this.awake = REST
  }
  /** Draws the next moment. Once nothing changes any more, `rest` says that this picture stands. */
  frame(dt: number) {
    this.age += dt
    if (!this.calm) this.clock += dt * Math.max(0, this.awake / REST)
    this.air.uTime.value = this.clock
    this.slide(dt)
    this.move(dt)
    const loaded = this.place(dt)
    if (Math.floor(this.age / 5) !== Math.floor((this.age - dt) / 5)) this.tidy()
    if (this.flight || this.aim || this.playing || this.rewinding || this.fading) this.wake()
    else this.awake -= dt
    const rest = this.awake <= 0
    this.lens.quaternion.copy(this.cam.q)
    this.lens.position.copy(Z).applyQuaternion(this.cam.q)
    this.lens.updateMatrixWorld()
    this.paper.draw(this.scene, this.lens, !rest, dt)
    return { ...this.report(), loaded, rest }
  }
  report() {
    this.over = this.pointer ? this.pick(...this.pointer)?.place.id : undefined
    return {
      tags: this.tags(),
      height: this.cam.h,
      here: this.around(this.cam.c, this.cam.h / this.fit),
      flying: !!this.flight,
      view: this.goal.view,
      story: this.story,
      playing: this.playing || this.rewinding,
      over: this.over,
      still: this.still(),
      touched: !this.untouched,
    }
  }
  /** The ready-made picture that shows exactly this, if the camera stands where it was taken. */
  private still() {
    const { place, view, shot, story } = this.goal,
      rest = this.sites.get(place)!.place.rest ?? 0,
      own = view && viewById.get(view)?.shot
    if (!this.untouched || this.flight || this.playing || this.rewinding || this.left) return
    if (Math.abs((story ?? this.story) - rest) > 0.01 || Math.abs(this.story - rest) > 0.01) return
    if (shot && JSON.stringify(shot) !== JSON.stringify(own)) return
    // an idea without a camera of its own shares the picture of its place
    return { id: own ? view : place, fit: this.fit }
  }
  /** Everything needed for the first picture. */
  async open(goal: Goal) {
    this.jump(goal)
    const need = pathTo(goal.place).flatMap((p) =>
      p.id === goal.place ? this.sites.get(p.id)!.tiles.slice(0, 1) : [],
    )
    need.forEach((t) => this.load(t, true))
    while (need.some((t) => t.state === 'asked')) await new Promise((r) => setTimeout(r, 8))
    if (need.some((t) => t.state === 'failed'))
      throw new Error('The first picture could not be loaded. Check your connection.')
    need.forEach((t) => (t.show.value = 1))
  }
  /** Turns q into something the address bar can hold, and back. */
  where(): { c: number[]; h: number; q: Quaternion } {
    return { c: this.cam.c.toArray(), h: this.cam.h, q: this.cam.q }
  }
}

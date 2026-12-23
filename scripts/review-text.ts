import type { ReviewItem, Verdict } from '../src/content/citations.ts'

/** Reads a review, either from the GitHub form ("### Name") or from copied text ("Name: ..."). */
export function parseReview(text: string) {
  const field = (label: string) =>
    (text.match(new RegExp(`^### ${label}\\s*\\n+([^\\n]+)`, 'm')) ??
      text.match(new RegExp(`^${label}: *(.+)$`, 'm')))?.[1].trim() ?? ''
  const items: ReviewItem[] = [
    ...text.matchAll(
      /^((?:claim|scale|view|place):[a-z0-9-]+) (correct|wrong|not_my_field) ([0-9a-f]{14})(?: (.+))?$/gm,
    ),
  ].map(([, target, verdict, hash, note]) => ({
    target,
    hash,
    verdict: verdict as Verdict,
    ...(note && { note: note.trim() }),
  }))
  return {
    scene: field('Scene'),
    name: field('Name'),
    role: field('Role'),
    field: field('Field'),
    link: field('Public link'),
    items,
  }
}

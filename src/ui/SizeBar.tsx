import { rulerPosition } from '../engine/units'

/** A lesson's size range on the shared ruler, from one metre on the left to one ångström. */
export function SizeBar({ range }: { range: [number, number] }) {
  const [a, b] = range.map(rulerPosition)
  return (
    <span className="sizebar" aria-hidden="true">
      <span style={{ left: `${a * 100}%`, right: `${(1 - b) * 100}%` }} />
    </span>
  )
}

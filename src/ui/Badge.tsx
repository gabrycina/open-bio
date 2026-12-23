import type { SceneStatus } from '../content/citations'
import { CheckIcon } from './icons'

export function Badge({ status }: { status: SceneStatus }) {
  const text = {
    draft: 'Community draft',
    partly: `${status.checked} of ${status.total} facts checked`,
    checked: 'Expert checked',
  }[status.badge]
  return (
    <span className={`badge ${status.disputed ? 'disputed' : status.badge}`}>
      {status.badge !== 'draft' && !status.disputed && <CheckIcon />}
      {text}
      {!!status.disputed && `, ${status.disputed} disputed`}
    </span>
  )
}

import { describe, expect, test, vi } from 'vitest'
import { goalOf, pathOf, subjectOf } from '../src/atlas/ui/route'
import { views } from '../src/atlas/views'

// Reading an address does not need the browser's history.
vi.mock('../src/ui/router', () => ({ go: vi.fn() }))

const view = views.find((view) => view.id === 'one-cell-becomes-two')!,
  still = views.find((view) => !view.story)!

describe('shared story moments', () => {
  test.each([0, 0.6, 1])('a link at %s restores the story instead of playing it', (moment) => {
    const subject = subjectOf(pathOf.view(view, moment))
    expect(subject).toEqual({ type: 'view', view, moment })
    expect(goalOf(subject)?.story).toBe(moment)
  })

  test('old idea ids still lead to the specified moment, with or without review mode', () => {
    expect(goalOf(subjectOf('/idea/one-cell-becomes-two?review&at=0.6'))?.story).toBe(0.6)
    expect(goalOf(subjectOf('/idea/one-cell-becomes-two?at=0.6&review'))?.story).toBe(0.6)
  })

  test.each(['', '?at=', '?at=%20', '?at=oops', '?at=Infinity', '?at=-0.1', '?at=1.1'])(
    'an absent or invalid moment (%s) leaves the usual story behaviour',
    (search) => {
      expect(goalOf(subjectOf(pathOf.view(view) + search))?.story).toBeUndefined()
    },
  )

  test('places and still ideas do not acquire a story', () => {
    expect(goalOf(subjectOf(pathOf.place(view.place) + '?at=0.6'))?.story).toBeUndefined()
    expect(goalOf(subjectOf(pathOf.view(still) + '?at=0.6'))?.story).toBeUndefined()
  })
})

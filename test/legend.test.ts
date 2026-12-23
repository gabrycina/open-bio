import { describe, expect, test } from 'vitest'
import { HUE } from '../src/atlas/palette'
import { placeById } from '../src/atlas/places'
import { ELEMENT_SWATCHES, PLACE_LEGENDS, legendFor } from '../src/atlas/ui/legend'

const DASHES = /—|--/

describe('molecular color key', () => {
  test('every legend entry maps to an existing place with valid palette tones', () => {
    for (const [id, swatches] of Object.entries(PLACE_LEGENDS)) {
      const place = placeById.get(id)
      expect(place, `unknown place ${id}`).toBeDefined()
      expect(swatches.length, id).toBeGreaterThan(0)
      for (const s of swatches) {
        expect(HUE, `${id}: ${s.tone}`).toHaveProperty(s.tone)
        expect(s.name, id).not.toMatch(DASHES)
      }
      expect(legendFor(place)).toEqual({ title: 'Color key', swatches })
    }
  })

  test('non-PDB places have no molecular color key', () => {
    expect(legendFor(placeById.get('cell'))).toBeUndefined()
    expect(legendFor(placeById.get('nucleus'))).toBeUndefined()
    expect(legendFor(undefined)).toBeUndefined()
  })

  test('CPK element swatches use valid palette tones', () => {
    for (const s of ELEMENT_SWATCHES) {
      expect(HUE).toHaveProperty(s.tone)
      expect(s.name).not.toMatch(DASHES)
    }
  })
})

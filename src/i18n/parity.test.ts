import { describe, expect, it } from 'vitest'
import rw from './rw.json'
import en from './en.json'
import { checkParity } from './parity'

describe('i18n files', () => {
  it('rw.json and en.json have the same keys and gaps', () => {
    expect(checkParity(rw, en)).toEqual([])
  })

  it('both files have the same number of entries', () => {
    expect(Object.keys(rw).length).toBeGreaterThan(0)
    expect(Object.keys(rw).length).toBe(Object.keys(en).length)
  })

  it('catches a missing key, a missing gap and an empty value', () => {
    expect(checkParity({ a: 'Hello {name}' }, { a: 'Hello' })).toEqual([
      'Gaps differ for "a": rw {name} vs en {}',
    ])
    expect(checkParity({ a: 'x', b: 'y' }, { a: 'x' })).toEqual(['Missing in en.json: "b"'])
    expect(checkParity({ a: 'x' }, { a: '' })).toEqual(['en.json: "a" is empty'])
  })
})

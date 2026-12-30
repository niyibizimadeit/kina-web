export type FlatMessages = Record<string, string>

const GAP = /\{([a-zA-Z0-9_]+)\}/g

function gaps(text: string): string[] {
  return [...new Set([...text.matchAll(GAP)].map((m) => m[1] ?? ''))].sort()
}

function hasStrayBrace(text: string): boolean {
  return /[{}]/.test(text.replace(GAP, ''))
}

/** Returns a list of problems; empty means rw and en match. */
export function checkParity(rw: FlatMessages, en: FlatMessages): string[] {
  const problems: string[] = []
  const rwKeys = Object.keys(rw)
  const enKeys = Object.keys(en)
  const rwSet = new Set(rwKeys)
  const enSet = new Set(enKeys)

  for (const key of rwKeys) {
    if (!enSet.has(key)) problems.push(`Missing in en.json: "${key}"`)
  }
  for (const key of enKeys) {
    if (!rwSet.has(key)) problems.push(`Missing in rw.json: "${key}"`)
  }

  for (const key of rwKeys) {
    if (!enSet.has(key)) continue
    for (const [name, table] of [
      ['rw', rw],
      ['en', en],
    ] as const) {
      const value = table[key] ?? ''
      if (value.trim() === '') problems.push(`${name}.json: "${key}" is empty`)
      else if (hasStrayBrace(value)) problems.push(`${name}.json: "${key}" has a stray brace`)
    }
    const a = gaps(rw[key] ?? '')
    const b = gaps(en[key] ?? '')
    if (a.join(',') !== b.join(',')) {
      problems.push(`Gaps differ for "${key}": rw {${a.join(',')}} vs en {${b.join(',')}}`)
    }
  }
  return problems
}

// Turns the console's English into Chinese at draw time, so no identifier in the plugin changes.
import { DICT } from './dict'
import type { Kit } from '../views/common'

// `suffix` marks the holes glued to a word ("agent{}"): they stand for an English plural, which Chinese drops.
type Pattern = { anchor: string; re: RegExp; zh: string; letters: number; suffix: boolean[]; seconds: boolean[] }

const LEAD = /^(?:\(\w\)\s|\d{1,2}[.:]\s|[A-Za-z]:\s|ℹ|[^\p{L}\p{N}"'$/{（“「《【])*/u
const TAIL = /(?:[^\p{L}\p{N}.!?…"'%)}>/）。！？”」》】：；])*$/u
const SPLIT = /( ?[░▒▓═─]{2,} ?| · | — | \| | │ | → | \.{3,} ?|\s{2,}|: | ℹ | ⚠ )/

const peel = (text: string): [string, string, string] => {
  const lead = LEAD.exec(text)?.[0] ?? ''
  const rest = text.slice(lead.length)
  const tail = TAIL.exec(rest)?.[0] ?? ''

  return [lead, rest.slice(0, rest.length - tail.length), tail]
}

const exact = new Map<string, string>()
const patterns: Pattern[] = []

for (const [english, chinese] of DICT) {
  const [, key] = peel(english)
  const [, zh] = peel(chinese)

  if (key === '' || zh === '') continue

  if (!key.includes('{}')) {
    exact.set(key.toLowerCase(), zh)
    continue
  }

  const literals = key.toLowerCase().split('{}')
  const anchor = literals.reduce((a, b) => (b.length > a.length ? b : a), '')

  // A pattern that is nearly all holes would match anything.
  const letters = literals.join('').replace(/[^a-z]/g, '').length

  if (letters < 3) continue

  const parts = key.split('{}')
  const suffix = parts.slice(1).map((after, i) => /[a-z]$/i.test(parts[i] ?? '') && !/^[a-z]/i.test(after))
  const escaped = parts.map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const source = escaped.reduce((all, part, i) => `${all}${suffix[i - 1] === true ? '((?:ies|es|s|y)?|[^a-z].*?)' : '(.*?)'}${part}`)

  const seconds = parts.slice(1).map(after => /^s(?![a-z])/i.test(after))

  patterns.push({ anchor, re: new RegExp(`^${source}$`, 'is'), zh, letters, suffix, seconds })
}

patterns.sort((a, b) => b.re.source.length - a.re.source.length)

const whole = (core: string, depth: number): string | null => {
  const found = exact.get(core.toLowerCase())

  if (found !== undefined) return found

  const cut = clipped(core)

  if (cut !== null) return cut

  const lower = core.toLowerCase()

  for (const pattern of patterns) {
    if (!lower.includes(pattern.anchor)) continue

    const hit = pattern.re.exec(core)

    if (hit === null) continue
    // A short template ("find {}") must not swallow a sentence.
    if (pattern.letters < 12 && hit.slice(1).some(v => v.split(/\s+/).length > 6)) continue

    const values = hit.slice(1).map(v => v ?? '')
    const plural = pattern.suffix.findIndex((is, i) => is && /^(?:ies|es|s|y)$/i.test(values[i] ?? ''))

    // "{} entr{}" is a count: "memory entries" is not one.
    if (plural > 0 && !/[\d?]/.test(values[plural - 1] ?? '')) continue
    if (pattern.letters < 12 && pattern.suffix.some((is, i) => is && i > 0 && !/[\d?]/.test(values[i - 1] ?? ''))) continue
    if (plural === 0 && pattern.letters < 12) continue

    // A hole that starts with a separator swallowed the next item of a "a · b" row.
    if (values.some(v => /^\s*[·|│]/.test(v))) continue
    // "{}s" counts seconds: "after 30000ms" is not it.
    if (pattern.seconds.some((is, i) => is && !/[\d?…]$/.test(values[i] ?? ''))) continue

    let i = 0

    return pattern.zh.replace(/\{(\d?)\}/g, (_, n: string) => {
      const at = n === '' ? i++ : Number(n) - 1
      const value = values[at] ?? ''

      if (pattern.suffix[at] === true && /^(?:ies|es|s|y)$/i.test(value)) return ''

      return depth > 1 ? value : piece(value, depth + 1)
    })
  }

  return null
}

const piece = (text: string, depth: number): string => {
  if (!/[A-Za-z]{2}/.test(text)) return text

  // "LABEL ....... what it does": translate the two sides and keep the second column where it was.
  const row = /^(.*?) (\.{2,})( .*|)$/s.exec(text)

  if (row !== null) {
    const [, label = '', dots = '', about = ''] = row
    const name = piece(label, depth + 1)

    return `${name} ${'.'.repeat(Math.max(2, dots.length + cells(label) - cells(name)))}${about === '' ? '' : ` ${piece(about.slice(1), depth + 1)}`}`
  }

  const [lead, core, tail] = peel(text)
  const found = whole(core, depth)

  if (found !== null) return lead + found + tail
  if (depth > 2) return text

  const parts = text.split(SPLIT)

  return parts.length === 1 ? text : parts.map((part, i) => (i % 2 === 1 ? part : piece(part, depth + 1))).join('')
}

/** A view clips a long line before drawing it: find the sentence it was cut from, and clip the Chinese to the same room. */
const clipped = (core: string): string | null => {
  if (!core.endsWith('…')) return null

  const prefix = core.slice(0, -1).trimEnd().toLowerCase()

  if (prefix.length < 12) return null

  for (const [key, chinese] of exact) {
    if (!key.startsWith(prefix)) continue

    let out = ''
    for (const ch of chinese) {
      if (cells(out + ch) > cells(core) - 1) return `${out}…`
      out += ch
    }

    return out
  }

  return null
}

/** Terminal cells a string takes: a CJK or full-width character takes two. */
const cells = (text: string): number => [...text].reduce((n, ch) => n + (/[⺀-鿿＀-｠　-〿]/.test(ch) ? 2 : 1), 0)

const cache = new Map<string, string>()

export function zh(text: string): string {
  const seen = cache.get(text)

  if (seen !== undefined) return seen

  let out = piece(text, 0)

  // A banner padded to the row's width keeps that width.
  if (out !== text && /\s{3,}$/.test(text)) out = out.trimEnd() + ' '.repeat(Math.max(1, cells(text) - cells(out.trimEnd())))

  if (cache.size > 4000) cache.clear()
  cache.set(text, out)

  return out
}

export const zhLines = (text: string): string => text.split('\n').map(zh).join('\n')

const value = (v: unknown): unknown => (typeof v === 'string' ? zh(v) : Array.isArray(v) ? v.map(value) : v)

const translated = <F>(draw: F, names: readonly string[]): F => {
  const call = draw as unknown as (props: Record<string, unknown>) => unknown

  return ((props: Record<string, unknown>) => {
    const next = { ...props }

    for (const name of names) if (next[name] !== undefined) next[name] = value(next[name])

    return call(next)
  }) as unknown as F
}

export function withZh<K extends Pick<Kit, 'Text' | 'Button'> & Partial<Pick<Kit, 'Input'>>>(kit: K): K {
  return {
    ...kit,
    Text: translated(kit.Text, ['children']),
    Button: translated(kit.Button, ['label']),
    ...(kit.Input !== undefined && { Input: translated(kit.Input, ['label', 'placeholder', 'submitLabel']) }),
  }
}

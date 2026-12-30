import { describe, expect, it } from 'vitest'
import {
  ADMIN_COOKIE,
  adminCookie,
  signAdminSession,
  validateQuestionContent,
  verifyAdminKey,
  verifyAdminSession,
  type QuestionContent,
} from './admin'

const VALID: QuestionContent = {
  theme: 'rwanda_geography',
  difficulty: 'easy',
  textEn: 'What is the capital city of Rwanda?',
  textRw: "Ni uwuhe mujyi mukurwu w'u Rwanda?",
  optionsEn: ['Kigali', 'Huye', 'Musanze', 'Rubavu'],
  optionsRw: ['Kigali', 'Huye', 'Musanze', 'Rubavu'],
  answer: 0,
  sourceUrl: 'https://en.wikipedia.org/wiki/Kigali',
}

describe('admin auth', () => {
  it('checks the key', async () => {
    expect(await verifyAdminKey('secret-key', 'secret-key')).toBe(true)
    expect(await verifyAdminKey('secret-key', 'other-key')).toBe(false)
    expect(await verifyAdminKey('', 'secret-key')).toBe(false)
    expect(await verifyAdminKey('anything', '')).toBe(false)
  })

  it('signs and verifies a session token; tampering or expiry fails', async () => {
    const now = 1_000_000
    const expires = now + 60_000
    const token = await signAdminSession(expires, 'key-a')
    expect(await verifyAdminSession(token, 'key-a', now)).toBe(true)
    expect(await verifyAdminSession(`${expires + 1}.x`, 'key-a', now)).toBe(false)
    expect(await verifyAdminSession(token, 'key-b', now)).toBe(false)
    expect(await verifyAdminSession(token, 'key-a', expires + 1)).toBe(false)
    expect(await verifyAdminSession(null, 'key-a', now)).toBe(false)
    const [exp, sig] = token.split('.')
    expect(await verifyAdminSession(`${exp}.${sig}tampered`, 'key-a', now)).toBe(false)
  })

  it('sets an HttpOnly cookie, Secure only over https', () => {
    const local = adminCookie('tok', 'http://localhost:5173/api/admin/login', 100)
    expect(local).toBe(`${ADMIN_COOKIE}=tok; Path=/; HttpOnly; Max-Age=100; SameSite=Lax`)
    const live = adminCookie('tok', 'https://kina-web.princeuncoded.workers.dev/api/admin/login', 100)
    expect(live).toContain('; Secure')
  })
})

describe('validateQuestionContent', () => {
  it('accepts a complete question', () => {
    expect(validateQuestionContent(VALID)).toEqual([])
  })

  it('rejects missing text, wrong option count, bad answer and bad source', () => {
    expect(validateQuestionContent({ ...VALID, textRw: '  ' })).toContain('Kinyarwanda text is required')
    expect(validateQuestionContent({ ...VALID, textEn: '' })).toContain('English text is required')
    expect(validateQuestionContent({ ...VALID, optionsEn: ['a', 'b', 'c'] })).toContain(
      'English needs exactly 4 options',
    )
    expect(validateQuestionContent({ ...VALID, optionsRw: ['a', 'b', '', 'd'] })).toContain(
      'Kinyarwanda options must not be empty',
    )
    expect(validateQuestionContent({ ...VALID, answer: 4 })).toContain('answer must be 0 to 3')
    expect(validateQuestionContent({ ...VALID, answer: 1.5 })).toContain('answer must be 0 to 3')
    expect(validateQuestionContent({ ...VALID, sourceUrl: 'http://example.com' })).toContain(
      'source must be an https link',
    )
    expect(validateQuestionContent({ ...VALID, difficulty: 'expert' })).toContain(
      'difficulty must be easy, medium or hard',
    )
  })
})

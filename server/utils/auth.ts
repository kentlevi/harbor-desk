import { createHmac, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'

export type UserRole = 'ADMIN' | 'OPERATOR' | 'VIEWER'

export interface SessionUser {
  id: number
  username: string
  role: UserRole
}

const COOKIE_NAME = 'auth_token'

const encodeBase64Url = (value: string) =>
  Buffer.from(value, 'utf-8').toString('base64url')

const decodeBase64Url = (value: string) =>
  Buffer.from(value, 'base64url').toString('utf-8')

const getSecret = (event: H3Event) => useRuntimeConfig(event).authSecret as string

const sign = (payload: string, secret: string) =>
  createHmac('sha256', secret).update(payload).digest('base64url')

export const createSessionToken = (event: H3Event, session: SessionUser) => {
  const payload = encodeBase64Url(JSON.stringify(session))
  const signature = sign(payload, getSecret(event))
  return `${payload}.${signature}`
}

export const readSessionUser = (event: H3Event): SessionUser | null => {
  const token = getCookie(event, COOKIE_NAME)
  if (!token) return null

  const [payload, signature] = token.split('.')
  if (!payload || !signature) return null

  const expectedSignature = sign(payload, getSecret(event))
  const provided = Buffer.from(signature)
  const expected = Buffer.from(expectedSignature)

  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return null
  }

  try {
    const session = JSON.parse(decodeBase64Url(payload)) as SessionUser
    if (!session?.id || !session?.username || !session?.role) {
      return null
    }
    return session
  } catch {
    return null
  }
}

export const setSessionCookie = (event: H3Event, session: SessionUser) => {
  setCookie(event, COOKIE_NAME, createSessionToken(event, session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24,
    path: '/',
    sameSite: 'strict',
  })
}

export const clearSessionCookie = (event: H3Event) => {
  setCookie(event, COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: -1,
    path: '/',
    sameSite: 'strict',
  })
}

export const requireUser = (event: H3Event) => {
  const user = ((event.context as any).user as SessionUser | undefined) ?? readSessionUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  ;(event.context as any).user = user
  return user
}

export const requireRole = (event: H3Event, allowedRoles: UserRole[]) => {
  const user = requireUser(event)
  if (!allowedRoles.includes(user.role)) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
  return user
}

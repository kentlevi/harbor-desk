import { readSessionUser } from '../utils/auth'

const PUBLIC_API_PATHS = new Set([
  '/api/auth/login',
  '/api/auth/logout',
  '/api/health',
])

export default defineEventHandler((event) => {
  if (!event.path.startsWith('/api')) {
    return
  }

  if (PUBLIC_API_PATHS.has(event.path)) {
    return
  }

  const user = readSessionUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  ;(event.context as any).user = user
})

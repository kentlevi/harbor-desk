import prisma from '../../utils/prisma'
import bcrypt from 'bcryptjs'
import { setSessionCookie } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.username || !body.password) {
    throw createError({ statusCode: 400, statusMessage: 'Username and password are required' })
  }

  // Find user by username using Prisma
  // We use type assertion any to bypass TS complaints if the Client hasn't fully regenerated
  const user = await (prisma as any).user.findUnique({
    where: { username: body.username }
  })

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  const isValid = await bcrypt.compare(body.password, user.passwordHash)

  if (!isValid) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  const sessionData = { id: user.id, username: user.username, role: user.role }
  setSessionCookie(event, sessionData)

  return { success: true, user: { id: user.id, username: user.username, role: user.role } }
})

import prisma from '../../utils/prisma'
import { requireRole } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])
  const body = await readBody(event)

  if (!body || !body.name || !body.status) {
    throw createError({ 
      statusCode: 400, 
      statusMessage: 'INVALID_PAYLOAD: Provide { name, status }' 
    })
  }

  const updated = await (prisma as any).room.update({
    where: { name: body.name },
    data: { status: body.status }
  })

  return updated
})

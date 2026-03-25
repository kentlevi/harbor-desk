import prisma from '../../utils/prisma'
import { requireRole } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])
  const rawName = event.context.params?.name
  const body = await readBody(event)

  if (!rawName || !body || !body.status) {
    throw createError({ 
      statusCode: 400, 
      statusMessage: `INVALID_PAYLOAD: NAME=${rawName} PARAM_KEYS=${Object.keys(event.context.params || {})} STATUS=${body?.status}` 
    })
  }

  const name = decodeURIComponent(rawName)

  const updated = await (prisma as any).room.update({
    where: { name },
    data: { status: body.status }
  })

  return updated
})

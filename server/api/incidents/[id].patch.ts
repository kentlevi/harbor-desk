import prisma from '../../utils/prisma'
import { requireRole } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'MISSING_ID' })
  }

  const updated = await (prisma as any).incident.update({
    where: { id },
    data: {
      status: body.status,
      severity: body.severity
    }
  })

  return updated
})

import prisma from '../../utils/prisma'
import { requireRole } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])
  const body = await readBody(event)
  
  if (!body.roomName || !body.description) {
    throw createError({ statusCode: 400, statusMessage: 'INVALID_INCIDENT_DATA' })
  }

  const incident = await (prisma as any).incident.create({
    data: {
      roomName: body.roomName,
      description: body.description,
      severity: body.severity || 'MEDIUM',
      status: 'OPEN'
    }
  })

  return incident
})

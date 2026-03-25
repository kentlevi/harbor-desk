import prisma from '../../utils/prisma'
import { requireRole } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])
  const idStr = event.context.params?.id
  const id = idStr ? Number(idStr) : null
  const body = await readBody(event)
  
  if (!id || isNaN(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid ID' })
  }

  const updated = await prisma.room.update({
    where: { id },
    data: { status: body.status }
  })
  
  return updated
})

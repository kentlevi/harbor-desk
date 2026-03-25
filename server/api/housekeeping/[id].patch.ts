import prisma from '../../utils/prisma'
import { requireRole } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  const data: any = {}
  if (body.status) data.status = body.status
  if (body.assignedTo !== undefined) data.assignedTo = body.assignedTo
  if (body.notes !== undefined) data.notes = body.notes
  if (body.status === 'COMPLETED') data.completedAt = new Date()

  return await (prisma as any).housekeepingTask.update({
    where: { id },
    data
  })
})

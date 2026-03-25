import prisma from '../../utils/prisma'
import { requireRole } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])
  const body = await readBody(event)
  return await (prisma as any).housekeepingTask.create({
    data: {
      roomName: body.roomName,
      taskType: body.taskType || 'TURNOVER',
      priority: body.priority || 'NORMAL',
      assignedTo: body.assignedTo || null,
      notes: body.notes || null
    }
  })
})

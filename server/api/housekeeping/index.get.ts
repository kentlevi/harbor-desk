import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const status = query.status as string
  const priority = query.priority as string

  const where: any = {}
  if (status && status !== 'ALL') where.status = status
  if (priority && priority !== 'ALL') where.priority = priority

  return await (prisma as any).housekeepingTask.findMany({
    where,
    orderBy: [
      { priority: 'desc' },
      { createdAt: 'asc' }
    ]
  })
})

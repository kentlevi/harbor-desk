import prisma from '../utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const propertyId = query.propertyId as string

  const where = propertyId ? { propertyId } : {}
  return await (prisma as any).room.findMany({ where })
})

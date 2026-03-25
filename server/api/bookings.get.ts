import prisma from '../utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const propertyId = query.propertyId as string

  const where = propertyId ? { room: { propertyId } } : {}
  return await (prisma as any).booking.findMany({ 
    where,
    include: { guest: true }
  })
})

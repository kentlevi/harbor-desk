import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const search = (query.search as string) || ''
  const tier = query.tier as string

  const where: any = {}
  if (search) {
    where.name = { contains: search }
  }
  if (tier && tier !== 'ALL') {
    where.loyaltyTier = tier
  }

  return await (prisma as any).guest.findMany({
    where,
    include: { bookings: true },
    orderBy: { visits: 'desc' }
  })
})

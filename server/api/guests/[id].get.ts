import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  return await (prisma as any).guest.findUnique({
    where: { id },
    include: { bookings: { include: { room: true }, orderBy: { startTime: 'desc' } } }
  })
})

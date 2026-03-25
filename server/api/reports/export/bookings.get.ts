import prisma from '../../../utils/prisma'
import { requireRole } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])

  const query = getQuery(event)
  const propertyId = query.propertyId as string | undefined

  if (!propertyId) {
    throw createError({ statusCode: 400, statusMessage: 'propertyId is required' })
  }

  const bookings = await (prisma as any).booking.findMany({
    where: { room: { propertyId } },
    include: { guest: true }
  })

  let csv = 'ID,Room,Guest,Start,End,Status,Total\n'
  bookings.forEach((b: any) => {
    const details = JSON.parse(b.details || '{}')
    const total = details.pricing?.total || 0
    csv += `${b.id},${b.roomNumber},${b.guest?.name || 'N/A'},${b.startTime},${b.endTime},${b.status},${total}\n`
  })

  setResponseHeader(event, 'Content-Type', 'text/csv')
  setResponseHeader(event, 'Content-Disposition', `attachment; filename="bookings_${propertyId}_export.csv"`)
  
  return csv
})

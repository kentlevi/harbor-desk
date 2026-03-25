import prisma from '../../utils/prisma'
import { requireRole } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR', 'VIEWER'])

  const query = getQuery(event)
  const propertyId = query.propertyId as string | undefined

  if (!propertyId) {
    throw createError({ statusCode: 400, statusMessage: 'propertyId is required' })
  }

  const where = { room: { propertyId } }
  const bookings = await (prisma as any).booking.findMany({ where })
  const inventory = await (prisma as any).room.findMany({ where: { propertyId } })
  const incidents = await (prisma as any).incident.findMany({ where })

  // Calculate Revenue
  const totalRevenue = bookings.reduce((sum: number, b: any) => {
    const details = JSON.parse(b.details || '{}')
    return sum + (details.pricing?.total || 0)
  }, 0)

  // Calculate ADR (Average Daily Rate)
  const totalNights = bookings.length // Simplified for now
  const adr = totalNights > 0 ? totalRevenue / totalNights : 0

  // Calculate RevPAR (Revenue Per Available Room)
  // Assuming 30 day window for simple RevPAR
  const totalRooms = inventory.length
  const revpar = totalRooms > 0 ? totalRevenue / (totalRooms * 30) : 0

  // Asset Health
  const activeIncidents = incidents.filter((i: any) => i.status !== 'RESOLVED').length
  const criticalFailureRate = incidents.filter((i: any) => i.severity === 'CRITICAL').length

  return {
    totalRevenue,
    adr,
    revpar,
    activeIncidents,
    criticalFailureRate,
    totalBookings: bookings.length,
    totalGuests: await (prisma as any).guest.count({
      where: {
        bookings: {
          some: {
            room: {
              propertyId
            }
          }
        }
      }
    })
  }
})

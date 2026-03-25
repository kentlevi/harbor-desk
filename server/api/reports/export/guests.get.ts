import prisma from '../../../utils/prisma'
import { requireRole } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])

  const query = getQuery(event)
  const propertyId = query.propertyId as string | undefined

  if (!propertyId) {
    throw createError({ statusCode: 400, statusMessage: 'propertyId is required' })
  }

  const guests = await (prisma as any).guest.findMany({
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

  let csv = 'ID,Name,Nationality,ID_Number,Visits,VIP\n'
  guests.forEach((g: any) => {
    csv += `${g.id},"${g.name}",${g.nationality || ''},${g.idNumber || ''},${g.visits},${g.isVIP}\n`
  })

  setResponseHeader(event, 'Content-Type', 'text/csv')
  setResponseHeader(event, 'Content-Disposition', `attachment; filename="guests_${propertyId}_export.csv"`)
  
  return csv
})

import prisma from '../../../utils/prisma'
import { requireRole } from '../../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])

  const query = getQuery(event)
  const propertyId = query.propertyId as string | undefined

  if (!propertyId) {
    throw createError({ statusCode: 400, statusMessage: 'propertyId is required' })
  }

  const incidents = await (prisma as any).incident.findMany({
    where: { room: { propertyId } }
  })

  let csv = 'ID,Room,Description,Severity,Status,Date\n'
  incidents.forEach((i: any) => {
    csv += `${i.id},${i.roomName},"${i.description.replace(/"/g, '""')}",${i.severity},${i.status},${i.reportedAt}\n`
  })

  setResponseHeader(event, 'Content-Type', 'text/csv')
  setResponseHeader(event, 'Content-Disposition', `attachment; filename="incidents_${propertyId}_export.csv"`)
  
  return csv
})

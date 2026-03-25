import prisma from '../utils/prisma'
import { requireRole } from '../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])

  const body = await readBody(event)
  const start = new Date(body.startTime)
  const end = new Date(body.endTime)

  const BUFFER_MS = 15 * 60 * 1000

  // Strictly enforce temporal conflict rules with buffer server-side
  const existing = await prisma.booking.findMany({
    where: { roomNumber: body.roomNumber }
  })

  const newStartBuff = start.getTime()
  const newEndBuff = end.getTime()

  for (const b of existing) {
    const exStart = b.startTime.getTime()
    const exEnd = b.endTime.getTime()
    if (newStartBuff < (exEnd + BUFFER_MS) && (newEndBuff + BUFFER_MS) > exStart) {
      throw createError({
        statusCode: 409,
        statusMessage: 'COLLISION_DETECTED: TURNOVER_BUFFER_VIOLATED'
      })
    }
  }

  // Find or Create Guest entity
  let guestRecord = null

  if (body.details && body.details.name) {
    guestRecord = await prisma.guest.findUnique({
      where: { name: body.details.name }
    })

    if (guestRecord) {
      guestRecord = await prisma.guest.update({
        where: { id: guestRecord.id },
        data: { visits: guestRecord.visits + 1 }
      })
    } else {
      guestRecord = await prisma.guest.create({
        data: {
          name: body.details.name,
          nationality: body.details.nationality || null,
          idType: body.details.idType || null,
          idNumber: body.details.idNumber || null,
          visits: 1
        }
      })
    }
  }

  const booking = await prisma.booking.create({
    data: {
      roomNumber: body.roomNumber,
      startTime: start,
      endTime: end,
      status: body.status || 'CONFIRMED',
      details: body.details ? JSON.stringify(body.details) : null,
      guestId: guestRecord?.id || null
    }
  })

  return {
    ...booking,
    details: booking.details ? JSON.parse(booking.details) : undefined
  }
})

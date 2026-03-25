import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const id = event.context.params?.id
  
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Booking ID is required' })
  }

  const booking = await prisma.booking.findUnique({
    where: { id }
  })

  if (!booking) {
    throw createError({ statusCode: 404, statusMessage: 'Booking not found' })
  }

  return booking
})

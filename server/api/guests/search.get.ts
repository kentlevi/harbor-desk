import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const search = query.q as string

  if (!search || search.length < 2) return []

  const guests = await prisma.guest.findMany({
    where: {
      name: {
        contains: search
      }
    },
    take: 5
  })
  
  return guests
})

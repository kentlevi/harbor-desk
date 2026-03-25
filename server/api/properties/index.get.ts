import prisma from '../../utils/prisma'

export default defineEventHandler(async () => {
  return await (prisma as any).property.findMany()
})

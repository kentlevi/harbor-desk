import prisma from '../../utils/prisma'
import { requireRole } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  return await (prisma as any).guest.update({
    where: { id },
    data: {
      loyaltyTier: body.loyaltyTier,
      notes: body.notes,
      isVIP: body.isVIP
    }
  })
})

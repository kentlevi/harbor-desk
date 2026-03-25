import prisma from '../utils/prisma'
import bcrypt from 'bcryptjs'

export default defineNitroPlugin(async () => {
  try {
    const roomCount = await prisma.room.count()
    if (roomCount === 0) {
      console.log('Seeding initial rooms...')
      await prisma.room.createMany({
        data: [
          { name: 'Room 101', type: 'Deluxe', baseRate: 5000, status: 'Clean' },
          { name: 'Room 102', type: 'Standard', baseRate: 3500, status: 'Dirty' },
          { name: 'Room 103', type: 'Suite', baseRate: 8500, status: 'Cleaning' },
          { name: 'Room 104', type: 'Standard', baseRate: 3500, status: 'Clean' }
        ]
      })
      console.log('Rooms seeded successfully.')
    }

    console.log('Verifying System Integrities and Staff Accounts...')
    const staff = [
      {
        username: process.env.SEED_ADMIN_USERNAME,
        role: 'ADMIN',
        pass: process.env.SEED_ADMIN_PASSWORD
      },
      {
        username: process.env.SEED_OPERATOR_USERNAME,
        role: 'OPERATOR',
        pass: process.env.SEED_OPERATOR_PASSWORD
      },
      {
        username: process.env.SEED_VIEWER_USERNAME,
        role: 'VIEWER',
        pass: process.env.SEED_VIEWER_PASSWORD
      }
    ].filter((member): member is { username: string, role: string, pass: string } =>
      Boolean(member.username && member.pass)
    )

    if (staff.length === 0) {
      console.warn('No seed users configured. Set SEED_* env vars to provision local demo accounts.')
    }

    for (const member of staff) {
      const exists = await (prisma as any).user.findUnique({ where: { username: member.username } })
      if (!exists) {
        const hash = await bcrypt.hash(member.pass, 10)
        await (prisma as any).user.create({
          data: {
            username: member.username,
            passwordHash: hash,
            role: member.role
          }
        })
        console.log(`Staff provisioned successfully: ${member.username} [${member.role}]`)
      }
    }
  } catch (err) {
    console.error('Error seeding database:', err)
  }
})

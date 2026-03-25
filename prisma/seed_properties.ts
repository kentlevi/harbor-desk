import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  console.log('--- Aegis Property Migration Initiated ---')

  // 1. Create Sectors
  const s7g = await prisma.property.upsert({
    where: { code: 'S7G' },
    update: {},
    create: {
      name: 'Sector 7G',
      code: 'S7G',
      city: 'Manila'
    }
  })

  const s3b = await prisma.property.upsert({
    where: { code: 'S3B' },
    update: {},
    create: {
      name: 'Sector 3B',
      code: 'S3B',
      city: 'Cebu'
    }
  })

  const s1a = await prisma.property.upsert({
    where: { code: 'S1A' },
    update: {},
    create: {
      name: 'Sector 1A',
      code: 'S1A',
      city: 'Davao'
    }
  })

  console.log(`Sectors Created/Verified: ${s7g.code}, ${s3b.code}, ${s1a.code}`)

  // 2. Map Existing Rooms to S7G
  const result = await (prisma as any).room.updateMany({
    where: { propertyId: null },
    data: { propertyId: s7g.id }
  })

  console.log(`Assets Remapped to Manila HQ: ${result.count}`)
  console.log('--- Migration Sequence Complete ---')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

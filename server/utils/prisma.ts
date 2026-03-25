import { PrismaClient } from '@prisma/client'
import path from 'node:path'

const resolveDatabaseUrl = () => {
  const rawUrl = process.env.DATABASE_URL
  if (!rawUrl || !rawUrl.startsWith('file:')) {
    return rawUrl
  }

  const filePath = rawUrl.slice('file:'.length)

  // Prisma resolves SQLite URLs relative to its generated client location.
  // Convert relative file URLs to absolute paths so dev and built runtimes
  // both open the intended database file from the workspace.
  if (filePath.startsWith('/')) {
    return rawUrl
  }

  const normalizedPath = decodeURIComponent(filePath).replace(/\//g, path.sep)
  const absolutePath = path.resolve(process.cwd(), normalizedPath).replace(/\\/g, '/')
  return `file:${absolutePath}`
}

const prisma = new PrismaClient({
  datasourceUrl: resolveDatabaseUrl(),
})

export default prisma

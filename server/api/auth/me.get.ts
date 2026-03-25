import { requireUser } from '../../utils/auth'

export default defineEventHandler((event) => {
  return { user: requireUser(event) }
})

import { getResponse, detectIssue } from '../../utils/knowledge'
import prisma from '../../utils/prisma'
import { requireRole } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, ['ADMIN', 'OPERATOR'])
  const body = await readBody(event)
  const { propertyCode, message, roomName } = body

  const response = getResponse(propertyCode, message)
  const isIssue = detectIssue(message)
  let actionTaken = "NONE"

  if (isIssue) {
    // Proactive Incident Creation
    await (prisma as any).incident.create({
      data: {
        roomName: roomName || "UNKNOWN",
        description: `AI_AUTO_GEN: ${message}`,
        severity: "MEDIUM",
        status: "OPEN"
      }
    })
    actionTaken = "INCIDENT_CREATED"
  }

  // Log interaction for the operator (In a real app, this would be a Model)
  // For now, we return it to the UI which will add it to a local/global log state
  return {
    response,
    actionTaken,
    isIssue
  }
})

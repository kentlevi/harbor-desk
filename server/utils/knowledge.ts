export const SectorKnowledge = {
  S7G: {
    wifi: "AEGIS_UP_LINK_7G / Key: tactical_access_2026",
    checkout: "12:00 PM (Standard) / Late checkout available until 2:00 PM upon request.",
    amenities: ["Rooftop Helipad", "Tactical Gym", "Safe-House Lounge"],
    emergency: "Ext. 911 (Command Center)"
  },
  S3B: {
    wifi: "S3B_SECURE_NODE / Key: cebu_command_alpha",
    checkout: "11:00 AM (Early Priority)",
    amenities: ["Pool Deck", "Marine Intelligence Hub"],
    emergency: "Ext. 888 (Local Guard)"
  },
  S1A: {
    wifi: "DAVAO_UPLINK / Key: eagle_eye_primary",
    checkout: "12:00 PM",
    amenities: ["Sky Lounge", "Deep-Storage Vaults"],
    emergency: "Ext. 777 (Sector HQ)"
  }
}

export const detectIssue = (text: string) => {
  const triggers = ["broken", "leaking", "not working", "faulty", "error", "problem", "smell", "dark", "hot", "cold", "dirty"]
  return triggers.some(t => text.toLowerCase().includes(t))
}

export const getResponse = (propertyCode: string, query: string) => {
  const knowledge = SectorKnowledge[propertyCode as keyof typeof SectorKnowledge]
  const q = query.toLowerCase()

  if (q.includes("wifi") || q.includes("internet")) return `WIFI_CREDENTIALS: ${knowledge.wifi}`
  if (q.includes("checkout")) return `PROTOCOLS: ${knowledge.checkout}`
  if (q.includes("amenities") || q.includes("features")) return `AMENITIES_GRID: ${knowledge.amenities.join(", ")}`
  if (q.includes("emergency") || q.includes("help")) return `EMERGENCY_CONTACT: ${knowledge.emergency}`
  
  return "INSUFFICIENT_DATA. Query forward to Command Center for human intervention."
}

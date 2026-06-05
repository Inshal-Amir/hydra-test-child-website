import { createHmac, randomUUID } from "node:crypto"

const secret = process.env.HYDRA_WEBHOOK_SECRET ?? "test-webhook-secret-min-32-characters-here-aaaa"
const baseUrl = process.env.SITE_URL ?? "http://localhost:3005"
const path = "/api/admin/health"
const method = "GET"
const timestamp = Math.floor(Date.now() / 1000).toString()
const bodyHash = "" // GET has no body
const payload = `${timestamp}.${method}.${path}.${bodyHash}`
const signature = createHmac("sha256", secret).update(payload).digest("hex")

const response = await fetch(`${baseUrl}${path}`, {
  headers: {
    "X-Request-Id": randomUUID(),
    "X-Request-Timestamp": timestamp,
    "X-Request-Signature": signature,
  },
})

console.log("Status:", response.status)
console.log("Body:", await response.json())

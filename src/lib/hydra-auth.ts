import { createHmac, timingSafeEqual } from "node:crypto"
import type { NextRequest } from "next/server"

const REPLAY_WINDOW_SECONDS = 300 // 5 minutes

export type AuthResult =
  | { valid: true }
  | { valid: false; error: string; status: number }

/**
 * Verify HMAC-SHA256 signature on incoming Hydra request.
 *
 * Hydra signs requests with: HMAC(secret, `${timestamp}.${method}.${path}.${bodyHash}`)
 *
 * We must:
 * 1. Extract X-Request-Timestamp, X-Request-Signature, X-Request-Id headers
 * 2. Reject if timestamp is older than 5 min (replay attack prevention)
 * 3. Compute expected signature and compare with timing-safe equality
 */
export async function verifyHydraSignature(
  request: NextRequest,
  body: unknown,
): Promise<AuthResult> {
  const webhookSecret = process.env.HYDRA_WEBHOOK_SECRET
  if (!webhookSecret) {
    return { valid: false, error: "Server misconfigured: HYDRA_WEBHOOK_SECRET not set", status: 500 }
  }

  const timestamp = request.headers.get("X-Request-Timestamp")
  const signature = request.headers.get("X-Request-Signature")
  const requestId = request.headers.get("X-Request-Id")

  if (!timestamp || !signature || !requestId) {
    return {
      valid: false,
      error: "Missing required headers: X-Request-Timestamp, X-Request-Signature, X-Request-Id",
      status: 401,
    }
  }

  // Replay attack prevention
  const timestampNum = Number.parseInt(timestamp, 10)
  if (Number.isNaN(timestampNum)) {
    return { valid: false, error: "Invalid timestamp format", status: 401 }
  }

  const nowSec = Math.floor(Date.now() / 1000)
  if (Math.abs(nowSec - timestampNum) > REPLAY_WINDOW_SECONDS) {
    return { valid: false, error: "Request timestamp outside replay window (5 min)", status: 401 }
  }

  // Compute expected signature
  const method = request.method.toUpperCase()
  const url = new URL(request.url)
  const path = url.pathname

  const bodyHash = body
    ? createHmac("sha256", "body-hash").update(JSON.stringify(body)).digest("hex").slice(0, 16)
    : ""
  const payload = `${timestamp}.${method}.${path}.${bodyHash}`
  const expectedSignature = createHmac("sha256", webhookSecret).update(payload).digest("hex")

  // Timing-safe comparison
  const sigBuf = Buffer.from(signature, "hex")
  const expectedBuf = Buffer.from(expectedSignature, "hex")
  if (sigBuf.length !== expectedBuf.length) {
    return { valid: false, error: "Invalid signature", status: 401 }
  }

  if (!timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, error: "Invalid signature", status: 401 }
  }

  return { valid: true }
}

/**
 * Wrapper helper — verifies signature and returns standardized error response if invalid.
 */
export async function withHydraAuth(
  request: NextRequest,
  body: unknown,
): Promise<{ ok: true } | { ok: false; response: Response }> {
  const result = await verifyHydraSignature(request, body)
  if (result.valid) return { ok: true }

  return {
    ok: false,
    response: Response.json(
      {
        error: result.error,
        code: "AUTH_FAILED",
        requestId: request.headers.get("X-Request-Id") ?? null,
      },
      { status: result.status },
    ),
  }
}

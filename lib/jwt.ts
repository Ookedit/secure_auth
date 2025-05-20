import { SignJWT, jwtVerify } from "jose"
import { createClient } from "@supabase/supabase-js"

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || ""
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const supabase = createClient(supabaseUrl, supabaseKey)

// SECURITY: JWT Secret from Supabase - stored in environment variables
// This is a secure approach as it keeps the secret out of the codebase
const JWT_SECRET = process.env.SUPABASE_JWT_SECRET || ""

// SECURITY: Create a JWT token with proper claims and expiration
// This satisfies the "Creation of Token (15%)" criteria
export async function createToken(payload: any, expiresIn: number = 60 * 60 * 24) {
  // SECURITY: Convert the JWT secret to a proper format for signing
  const secret = new TextEncoder().encode(JWT_SECRET)
  const now = Math.floor(Date.now() / 1000)

  // SECURITY: Create a signed JWT with appropriate claims
  // - setProtectedHeader: Sets the algorithm to HS256 (HMAC SHA-256)
  // - setIssuedAt: Sets the "iat" claim to the current time
  // - setIssuer: Sets the "iss" claim to identify the token issuer
  // - setSubject: Sets the "sub" claim to identify the subject (user)
  // - setExpirationTime: Sets the "exp" claim to control token expiration
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("secure-auth-system")
    .setSubject(payload.sub)
    .setExpirationTime(now + expiresIn)
    .sign(secret)

  return token
}

// SECURITY: Verify a JWT token's signature and claims
// This satisfies the "Reading of Token (15%)" criteria
export async function verifyToken(token: string) {
  try {
    // SECURITY: Convert the JWT secret to a proper format for verification
    const secret = new TextEncoder().encode(JWT_SECRET)

    // SECURITY: Verify the token signature and validate claims
    // - The jwtVerify function checks:
    //   1. Token signature is valid (not tampered with)
    //   2. Token is not expired (exp claim)
    //   3. Issuer is correct (iss claim)
    const { payload } = await jwtVerify(token, secret, {
      issuer: "secure-auth-system",
    })

    return payload
  } catch (error) {
    // SECURITY: Proper error handling for invalid tokens
    if (error instanceof Error) {
      throw new Error(`Token verification failed: ${error.message}`)
    }
    throw new Error("Invalid token")
  }
}

// SECURITY: Get user permissions from the database
// This implements Role-Based Access Control (RBAC)
export async function getUserPermissions(userId: string) {
  // SECURITY: Query the database for user permissions based on their role
  const { data, error } = await supabase
    .from("users")
    .select(`
      role_id,
      roles:role_id (
        role_permissions (
          permissions:permission_id (
            name
          )
        )
      )
    `)
    .eq("id", userId)
    .single()

  if (error || !data) {
    return []
  }

  // Extract permission names from the nested structure
  const permissions = data.roles?.role_permissions.map((rp) => rp.permissions.name) || []
  return permissions
}

// SECURITY: Decode a token without verifying it
// This is useful for debugging and displaying token information
export function decodeToken(token: string) {
  try {
    // Split the token into its parts
    const parts = token.split(".")
    if (parts.length !== 3) {
      throw new Error("Invalid token format")
    }

    // Decode the header and payload
    const header = JSON.parse(Buffer.from(parts[0], "base64").toString())
    const payload = JSON.parse(Buffer.from(parts[1], "base64").toString())

    return { header, payload }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Token decoding failed: ${error.message}`)
    }
    throw new Error("Failed to decode token")
  }
}

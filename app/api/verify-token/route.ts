import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { prisma } from "@/lib/prisma"

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const supabase = createClient(supabaseUrl, supabaseKey)

export async function POST(req: Request) {
  try {
    const { token } = await req.json()

    if (!token) {
      return NextResponse.json({ valid: false, error: "No token provided" }, { status: 400 })
    }

    // Step 1: Decode the token to get basic information (without verification)
    let decodedToken
    try {
      // This just decodes the payload without verifying the signature
      const parts = token.split(".")
      if (parts.length !== 3) {
        return NextResponse.json({ valid: false, error: "Invalid token format" }, { status: 400 })
      }

      const payload = parts[1]
      const decoded = Buffer.from(payload, "base64").toString()
      decodedToken = JSON.parse(decoded)
    } catch (error) {
      return NextResponse.json({ valid: false, error: "Invalid token format: Cannot decode" }, { status: 400 })
    }

    // Step 2: Check token expiration
    const now = Math.floor(Date.now() / 1000)
    if (decodedToken.exp && decodedToken.exp < now) {
      return NextResponse.json(
        {
          valid: false,
          error: "Token has expired",
          details: {
            expired: true,
            expiresAt: new Date(decodedToken.exp * 1000).toISOString(),
            now: new Date().toISOString(),
          },
        },
        { status: 400 },
      )
    }

    // Step 3: Verify with Supabase
    const { data, error } = await supabase.auth.getUser(token)

    if (error || !data.user) {
      return NextResponse.json(
        {
          valid: false,
          error: "Invalid token signature or issuer",
          details: {
            supabaseError: error?.message || "Unknown error",
          },
        },
        { status: 400 },
      )
    }

    // Step 4: Check if token exists in our database
    const session = await prisma.session.findFirst({
      where: {
        token: token,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        user: true,
      },
    })

    if (!session) {
      return NextResponse.json(
        {
          valid: false,
          error: "Token not found in active sessions",
          details: {
            validSignature: true,
            validUser: true,
            activeSession: false,
          },
        },
        { status: 400 },
      )
    }

    // Token is valid
    if (!session.user) {
      return NextResponse.json(
        {
          valid: false,
          error: "Session user not found",
          details: {
            validSignature: true,
            validUser: false,
            activeSession: true,
          },
        },
        { status: 400 },
      )
    }
    return NextResponse.json({
      valid: true,
      details: {
        userId: session.user.id,
        email: session.user.email,
        issuedAt: session.createdAt,
        expiresAt: session.expiresAt,
        tokenType: decodedToken.typ || "Unknown",
      },
    })
  } catch (error) {
    console.error("Token verification error:", error)
    return NextResponse.json({ valid: false, error: "Internal server error during verification" }, { status: 500 })
  }
}

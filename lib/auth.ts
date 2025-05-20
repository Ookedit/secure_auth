"use server"
import { cookies } from "next/headers"
import { prisma } from "./prisma"
import { createClient } from "@supabase/supabase-js"

// Initialize Supabase client

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  permissions: string[]
}

export interface Session {
  user: User
  token: string
  issuedAt: number
  expiresAt: number
  issuer: string
}

// Get the current session from the cookies
export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies()
  const accessToken = cookieStore.get("sb-access-token")?.value
  const refreshToken = cookieStore.get("sb-refresh-token")?.value

  if (!accessToken) {
    return null
  }

  try {
    // Verify the Supabase session
    const { data: sessionData, error } = await supabase.auth.getSession()

    if (error || !sessionData.session) {
      // If the access token is invalid but we have a refresh token, try to refresh
      if (refreshToken) {
        const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession({
          refresh_token: refreshToken,
        })

        if (refreshError || !refreshData.session) {
          console.error("Failed to refresh token:", refreshError)
          return null
        }

        // Update cookies with new tokens
        cookieStore.set({
          name: "sb-access-token",
          value: refreshData.session.access_token,
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24, // 1 day
        })

        cookieStore.set({
          name: "sb-refresh-token",
          value: refreshData.session.refresh_token,
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 30, // 30 days
        })
      } else {
        return null
      }
    }

    // Check if session exists in our database
    const dbSession = await prisma.session.findFirst({
      where: {
        token: accessToken,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        user: {
          include: {
            role: true,
          },
        },
      },
    })

    if (!dbSession || !dbSession.user) {
      // Session not found in our database
      return null
    }

    // Get user permissions
    const userPermissions = await getUserPermissions(dbSession.user)

    return {
      user: {
        id: dbSession.user.id,
        email: dbSession.user.email,
        firstName: dbSession.user.firstName,
        lastName: dbSession.user.lastName,
        role: dbSession.user.role?.name || "GUEST",
        permissions: userPermissions,
      },
      token: accessToken,
      issuedAt: Math.floor(dbSession.createdAt?.getTime() || Date.now() / 1000),
      expiresAt: Math.floor(dbSession.expiresAt.getTime() / 1000),
      issuer: "secure-auth-system",
    }
  } catch (error) {
    console.error("Failed to verify session:", error)
    return null
  }
}

// Get user permissions
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getUserPermissions(user: any): Promise<string[]> {
  if (!user.roleId) {
    return []
  }

  const roleWithPermissions = await prisma.role.findUnique({
    where: {
      id: user.roleId,
    },
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  })

  if (!roleWithPermissions) {
    return []
  }

  return roleWithPermissions.permissions.map((rp) => rp.permission.name)
}

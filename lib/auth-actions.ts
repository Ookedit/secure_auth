"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { prisma } from "./prisma"
import { createClient } from "@supabase/supabase-js"
import { headers } from "next/headers"

// Initialize Supabase client for server actions
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

interface RegisterData {
  firstName: string
  lastName: string
  email: string
  password: string
}

interface LoginData {
  email: string
  password: string
}

// Register a new user using Supabase Auth
export async function registerUser(data: RegisterData) {
  // Check if user already exists in our database
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  })

  if (existingUser) {
    throw new Error("User with this email already exists")
  }

  // Register the user with Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        first_name: data.firstName,
        last_name: data.lastName,
      },
    },
  })

  if (authError) {
    console.error("Supabase Auth error:", authError)
    throw new Error(authError.message)
  }

  const supabaseUserId = authData.user?.id

  if (!supabaseUserId) {
    throw new Error("Failed to create user account")
  }

  // Get the default USER role
  const userRole = await prisma.role.findUnique({
    where: { name: "USER" },
  })

  if (!userRole) {
    throw new Error("Default user role not found")
  }

  // Create the user in our database with the Supabase user ID
  await prisma.user.create({
    data: {
      id: supabaseUserId, // Use Supabase user ID
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      password: "", // No need to store password, Supabase handles it
      roleId: userRole.id,
    },
  })

  return { success: true }
}

// Login a user with Supabase Auth
export async function loginUser(data: LoginData) {
  const headersList = await headers()
  const ipAddress = headersList.get("x-forwarded-for") || "unknown"
  const userAgent = headersList.get("user-agent") || "unknown"

  // Sign in with Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: data.email,
    password: data.password,
  })

  if (authError) {
    // Supabase already handles rate limiting internally
    throw new Error(authError.message)
  }

  const supabaseUser = authData.user
  const session = authData.session

  if (!supabaseUser || !session) {
    throw new Error("Authentication failed")
  }

  // Find or create user in our database
  const user = await prisma.user.findUnique({
    where: { email: data.email },
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
    },
  })

  if (!user) {
    // Create user profile if they exist in Supabase but not in our DB
    // This is a fallback and should rarely happen
    const userRole = await prisma.role.findUnique({
      where: { name: "USER" },
    })

    if (!userRole) {
      throw new Error("Default user role not found")
    }

    await prisma.user.create({
      data: {
        id: supabaseUser.id,
        email: supabaseUser.email || data.email,
        firstName: supabaseUser.user_metadata.first_name || "",
        lastName: supabaseUser.user_metadata.last_name || "",
        password: "",
        roleId: userRole.id,
      },
    })
  }

  // Create a session record in our database
  await prisma.session.create({
    data: {
      userId: user ? user.id : supabaseUser.id,
      token: session.access_token,
      expiresAt: new Date(session.expires_at ? session.expires_at * 1000 : Date.now() + 24 * 60 * 60 * 1000),
      ipAddress,
      userAgent,
    },
  })

  // Set the Supabase token in cookies
  const cookieStore = await cookies()

  cookieStore.set({
    name: "sb-access-token",
    value: session.access_token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // 1 day
  })

  cookieStore.set({
    name: "sb-refresh-token",
    value: session.refresh_token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  })

  return { success: true }
}

// Logout a user
export async function logoutUser() {
  const { error } = await supabase.auth.signOut()

  if (error) {
    console.error("Error signing out with Supabase:", error)
  }

  // Clear cookies even if there was an error with Supabase
  const cookieStore = await cookies()
  cookieStore.delete("sb-access-token")
  cookieStore.delete("sb-refresh-token")

  // Optional: Mark the session as ended in our database
  // This would require getting the current session token from the cookie first
  const accessToken = cookieStore.get("sb-access-token")?.value
  if (accessToken) {
    await prisma.session.updateMany({
      where: {
        token: accessToken,
      },
      data: {
      },
    })
  }

  redirect("/login")
}

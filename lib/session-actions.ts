"use server"

import { prisma } from "./prisma"
import { revalidatePath } from "next/cache"
import { getSession } from "./auth"
import { redirect } from "next/navigation"

// Get all sessions for a user
export async function getUserSessions(userId: string) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  // Check if user is requesting their own sessions or has permission to view others
  if (session.user.id !== userId && !session.user.permissions.includes("manage:users")) {
    throw new Error("Unauthorized")
  }

  return prisma.session.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
  })
}

// Revoke a specific session
export async function revokeSession(sessionId: string) {
  const currentSession = await getSession()

  if (!currentSession) {
    redirect("/login")
  }

  // Get the session to revoke
  const sessionToRevoke = await prisma.session.findUnique({
    where: { id: sessionId },
  })

  if (!sessionToRevoke) {
    throw new Error("Session not found")
  }

  // Check if user is revoking their own session or has permission to manage users
  if (currentSession.user.id !== sessionToRevoke.userId && !currentSession.user.permissions.includes("manage:users")) {
    throw new Error("Unauthorized")
  }

  // Delete the session
  await prisma.session.delete({
    where: { id: sessionId },
  })

  revalidatePath(`/profile/${sessionToRevoke.userId}/sessions`)

  return { success: true }
}

// Revoke all sessions for a user except the current one
export async function revokeAllSessions(userId: string, currentSessionToken?: string) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  // Check if user is revoking their own sessions or has permission to manage users
  if (session.user.id !== userId && !session.user.permissions.includes("manage:users")) {
    throw new Error("Unauthorized")
  }

  // Delete all sessions except the current one
  await prisma.session.deleteMany({
    where: {
      userId,
      ...(currentSessionToken ? { token: { not: currentSessionToken } } : {}),
    },
  })

  revalidatePath(`/profile/${userId}/sessions`)

  return { success: true }
}

// Get active sessions count
export async function getActiveSessionsCount() {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("manage:users")) {
    throw new Error("Unauthorized")
  }

  return prisma.session.count({
    where: {
      expiresAt: {
        gt: new Date(),
      },
    },
  })
}

// Get failed login attempts statistics
export async function getFailedLoginStats() {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("manage:users")) {
    throw new Error("Unauthorized")
  }

  // Get counts for different time periods
  const now = new Date()
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  const [dailyCount, weeklyCount, blockedCount] = await Promise.all([
    prisma.failedLoginAttempt.count({
      where: {
        attemptedAt: {
          gte: oneDayAgo,
        },
      },
    }),
    prisma.failedLoginAttempt.count({
      where: {
        attemptedAt: {
          gte: oneWeekAgo,
        },
      },
    }),
    prisma.failedLoginAttempt.count({
      where: {
        isBlocked: true,
        blockedUntil: {
          gt: now,
        },
      },
    }),
  ])

  return {
    dailyCount,
    weeklyCount,
    blockedCount,
  }
}


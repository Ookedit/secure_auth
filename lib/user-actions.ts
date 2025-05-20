"use server"

import { prisma } from "./prisma"
import { hash } from "bcrypt"
import { revalidatePath } from "next/cache"
import { getSession } from "./auth"
import { redirect } from "next/navigation"
import { uploadFile, getFileUrl } from "./storage"

// Get all users (admin only)
export async function getUsers() {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("manage:users")) {
    throw new Error("Unauthorized")
  }

  const users = await prisma.user.findMany({
    include: {
      role: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  return users.map((user) => ({
    ...user,
    password: undefined, // Don't expose password hash
  }))
}

// Get a single user
export async function getUser(id: string) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  // Check if user is requesting their own profile or has permission to view others
  if (session.user.id !== id && !session.user.permissions.includes("read:any_profile")) {
    throw new Error("Unauthorized")
  }

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      role: true,
    },
  })

  if (!user) {
    throw new Error("User not found")
  }

  return {
    ...user,
    password: undefined, // Don't expose password hash
  }
}

// Create a new user (admin only)
export async function createUser(data: {
  email: string
  password: string
  firstName: string
  lastName: string
  roleId: number
}) {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("manage:users")) {
    throw new Error("Unauthorized")
  }

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  })

  if (existingUser) {
    throw new Error("User with this email already exists")
  }

  // Hash the password
  const hashedPassword = await hash(data.password, 10)

  // Create the user
  const user = await prisma.user.create({
    data: {
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      password: hashedPassword,
      roleId: data.roleId,
    },
  })

  revalidatePath("/admin/users")

  return {
    ...user,
    password: undefined,
  }
}

// Update a user
export async function updateUser(
  id: string,
  data: {
    firstName?: string
    lastName?: string
    email?: string
    roleId?: number
    password?: string
  },
) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  // Check if user is updating their own profile or has permission to update others
  if (session.user.id !== id && !session.user.permissions.includes("update:any_profile")) {
    throw new Error("Unauthorized")
  }

  // If changing role, check if user has permission
  if (data.roleId && !session.user.permissions.includes("manage:users")) {
    throw new Error("Unauthorized to change user role")
  }

  // Prepare update data
  const updateData: any = {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    roleId: data.roleId,
  }

  // If password is provided, hash it
  if (data.password) {
    updateData.password = await hash(data.password, 10)
  }

  // Remove undefined values
  Object.keys(updateData).forEach((key) => {
    if (updateData[key] === undefined) {
      delete updateData[key]
    }
  })

  // Update the user
  const user = await prisma.user.update({
    where: { id },
    data: updateData,
  })

  revalidatePath(`/profile/${id}`)
  revalidatePath("/admin/users")

  return {
    ...user,
    password: undefined,
  }
}

// Delete a user
export async function deleteUser(id: string) {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("delete:any_profile")) {
    throw new Error("Unauthorized")
  }

  // Delete the user
  await prisma.user.delete({
    where: { id },
  })

  revalidatePath("/admin/users")

  return { success: true }
}

// Upload user avatar
export async function uploadAvatar(userId: string, file: File) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  // Check if user is updating their own profile or has permission to update others
  if (session.user.id !== userId && !session.user.permissions.includes("update:any_profile")) {
    throw new Error("Unauthorized")
  }

  // Generate a unique filename
  const fileExt = file.name.split(".").pop()
  const fileName = `${userId}-${Date.now()}.${fileExt}`
  const filePath = `avatars/${fileName}`

  // Upload to Supabase Storage
  await uploadFile("profiles", filePath, file)

  // Get the public URL
  const avatarUrl = getFileUrl("profiles", filePath)

  // Update user profile with avatar URL
  await prisma.user.update({
    where: { id: userId },
    data: {
      avatarUrl: avatarUrl,
    },
  })

  revalidatePath(`/profile/${userId}`)

  return { avatarUrl }
}


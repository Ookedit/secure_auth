"use server"

import { prisma } from "./prisma"
import { revalidatePath } from "next/cache"
import { getSession } from "./auth"

// Get all roles
export async function getRoles() {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("manage:roles")) {
    throw new Error("Unauthorized")
  }

  return prisma.role.findMany({
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  })
}

// Get a single role
export async function getRole(id: number) {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("manage:roles")) {
    throw new Error("Unauthorized")
  }

  return prisma.role.findUnique({
    where: { id },
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  })
}

// Create a new role
export async function createRole(data: {
  name: string
  description?: string
  permissionIds: number[]
}) {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("manage:roles")) {
    throw new Error("Unauthorized")
  }

  // Create the role
  const role = await prisma.role.create({
    data: {
      name: data.name,
      description: data.description,
      permissions: {
        create: data.permissionIds.map((permissionId) => ({
          permission: {
            connect: {
              id: permissionId,
            },
          },
        })),
      },
    },
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  })

  revalidatePath("/admin/roles")

  return role
}

// Update a role
export async function updateRole(
  id: number,
  data: {
    name?: string
    description?: string
    permissionIds?: number[]
  },
) {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("manage:roles")) {
    throw new Error("Unauthorized")
  }

  // Prepare update data
  const updateData: any = {
    name: data.name,
    description: data.description,
  }

  // Remove undefined values
  Object.keys(updateData).forEach((key) => {
    if (updateData[key] === undefined) {
      delete updateData[key]
    }
  })

  // Start a transaction
  const role = await prisma.$transaction(async (tx) => {
    // Update role basic info
    const updatedRole = await tx.role.update({
      where: { id },
      data: updateData,
    })

    // If permission IDs are provided, update permissions
    if (data.permissionIds) {
      // Delete existing permissions
      await tx.rolePermission.deleteMany({
        where: {
          roleId: id,
        },
      })

      // Add new permissions
      await Promise.all(
        data.permissionIds.map((permissionId) =>
          tx.rolePermission.create({
            data: {
              roleId: id,
              permissionId,
            },
          }),
        ),
      )
    }

    // Return the updated role with permissions
    return tx.role.findUnique({
      where: { id },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
    })
  })

  revalidatePath("/admin/roles")

  return role
}

// Delete a role
export async function deleteRole(id: number) {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("manage:roles")) {
    throw new Error("Unauthorized")
  }

  // Check if role is in use
  const usersWithRole = await prisma.user.count({
    where: {
      roleId: id,
    },
  })

  if (usersWithRole > 0) {
    throw new Error("Cannot delete role that is assigned to users")
  }

  // Delete the role
  await prisma.role.delete({
    where: { id },
  })

  revalidatePath("/admin/roles")

  return { success: true }
}

// Get all permissions
export async function getPermissions() {
  const session = await getSession()

  if (!session || !session.user.permissions.includes("manage:roles")) {
    throw new Error("Unauthorized")
  }

  return prisma.permission.findMany({
    orderBy: {
      name: "asc",
    },
  })
}


"use server"

import { prisma } from "./prisma"
import { revalidatePath } from "next/cache"
import { getSession } from "./auth"
import { redirect } from "next/navigation"
import { uploadFile, deleteFile, getFileUrl } from "./storage"

// Define document types
export type DocumentType = "report" | "contract" | "invoice" | "other"

// Upload a document
export async function uploadDocument(
  file: File,
  metadata: {
    name: string
    description?: string
    type: DocumentType
    isPublic?: boolean
  },
) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  // Check if user has permission to create content
  if (!session.user.permissions.includes("create:content")) {
    throw new Error("Unauthorized")
  }

  // Generate a unique filename
  const fileExt = file.name.split(".").pop()
  const fileName = `${Date.now()}-${file.name}`
  const filePath = `documents/${metadata.type}/${fileName}`

  // Upload to Supabase Storage
  await uploadFile("documents", filePath, file)

  // Get the public URL
  const fileUrl = getFileUrl("documents", filePath)

  // Create document record in database
  const document = await prisma.document.create({
    data: {
      name: metadata.name,
      description: metadata.description,
      type: metadata.type,
      filePath,
      fileUrl,
      fileSize: file.size,
      fileType: file.type,
      isPublic: metadata.isPublic || false,
      uploadedById: session.user.id,
    },
  })

  revalidatePath("/documents")

  return document
}

// Get documents
export async function getDocuments(type?: DocumentType) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  // Check if user has permission to read content
  if (!session.user.permissions.includes("read:content")) {
    throw new Error("Unauthorized")
  }

  return prisma.document.findMany({
    where: {
      ...(type ? { type } : {}),
      OR: [{ isPublic: true }, { uploadedById: session.user.id }],
    },
    include: {
      uploadedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  })
}

// Get a single document
export async function getDocument(id: string) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const document = await prisma.document.findUnique({
    where: { id },
    include: {
      uploadedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  })

  if (!document) {
    throw new Error("Document not found")
  }

  // Check if user has permission to view this document
  if (
    !document.isPublic &&
    document.uploadedById !== session.user.id &&
    !session.user.permissions.includes("read:any_content")
  ) {
    throw new Error("Unauthorized")
  }

  return document
}

// Delete a document
export async function deleteDocument(id: string) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const document = await prisma.document.findUnique({
    where: { id },
  })

  if (!document) {
    throw new Error("Document not found")
  }

  // Check if user has permission to delete this document
  if (document.uploadedById !== session.user.id && !session.user.permissions.includes("delete:content")) {
    throw new Error("Unauthorized")
  }

  // Delete from storage
  await deleteFile("documents", document.filePath)

  // Delete from database
  await prisma.document.delete({
    where: { id },
  })

  revalidatePath("/documents")

  return { success: true }
}

// Update document metadata
export async function updateDocument(
  id: string,
  data: {
    name?: string
    description?: string
    isPublic?: boolean
  },
) {
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  const document = await prisma.document.findUnique({
    where: { id },
  })

  if (!document) {
    throw new Error("Document not found")
  }

  // Check if user has permission to update this document
  if (document.uploadedById !== session.user.id && !session.user.permissions.includes("update:content")) {
    throw new Error("Unauthorized")
  }

  // Update document
  const updatedDocument = await prisma.document.update({
    where: { id },
    data,
  })

  revalidatePath("/documents")
  revalidatePath(`/documents/${id}`)

  return updatedDocument
}


"use client"

import type React from "react"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { uploadAvatar } from "@/lib/user-actions"
import { useRouter } from "next/navigation"

interface ProfileAvatarProps {
  user: {
    id: string
    firstName: string
    lastName: string
    avatarUrl?: string | null
  }
  size?: "sm" | "md" | "lg"
  editable?: boolean
}

export default function ProfileAvatar({ user, size = "md", editable = false }: ProfileAvatarProps) {
  const [isUploading, setIsUploading] = useState(false)
  const router = useRouter()

  const sizeClasses = {
    sm: "h-10 w-10",
    md: "h-16 w-16",
    lg: "h-24 w-24",
  }

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setIsUploading(true)
      await uploadAvatar(user.id, file)
      router.refresh()
    } catch (error) {
      console.error("Error uploading avatar:", error)
      alert("Failed to upload avatar")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="relative">
      <Avatar className={sizeClasses[size]}>
        <AvatarImage src={user.avatarUrl || undefined} alt={`${user.firstName} ${user.lastName}`} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>

      {editable && (
        <div className="absolute -bottom-2 -right-2">
          <input
            type="file"
            id="avatar-upload"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
            disabled={isUploading}
          />
          <label htmlFor="avatar-upload">
            <Button size="sm" variant="secondary" className="h-8 w-8 rounded-full p-0" disabled={isUploading} asChild>
              <span>
                {isUploading ? (
                  <svg
                    className="h-4 w-4 animate-spin"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 20h9"></path>
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                  </svg>
                )}
              </span>
            </Button>
          </label>
        </div>
      )}
    </div>
  )
}


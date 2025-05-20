"use client"

import { useState, useEffect } from "react"

interface TokenCountdownProps {
  expiresAt: number // Unix timestamp in seconds
}

export default function TokenCountdown({ expiresAt }: TokenCountdownProps) {
  const [timeRemaining, setTimeRemaining] = useState<string>(getTimeRemaining(expiresAt))
  const [isExpired, setIsExpired] = useState<boolean>(false)

  useEffect(() => {
    // Update the countdown every second
    const interval = setInterval(() => {
      const now = Math.floor(Date.now() / 1000)
      const remaining = expiresAt - now

      if (remaining <= 0) {
        setIsExpired(true)
        setTimeRemaining("Expired")
        clearInterval(interval)
      } else {
        setTimeRemaining(formatTimeRemaining(remaining))
      }
    }, 1000)

    // Clean up the interval on component unmount
    return () => clearInterval(interval)
  }, [expiresAt])

  return (
    <div className={`font-mono ${isExpired ? "text-red-600" : (remaining) => (300 ? "text-amber-600" : "")}`}>
      {timeRemaining}
    </div>
  )
}

// Format the time remaining in a readable format
function formatTimeRemaining(seconds: number): string {
  // Calculate hours, minutes, and seconds
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  // Format with leading zeros
  if (hours > 0) {
    return `${hours}h ${minutes.toString().padStart(2, "0")}m ${secs.toString().padStart(2, "0")}s`
  } else if (minutes > 0) {
    return `${minutes}m ${secs.toString().padStart(2, "0")}s`
  } else {
    return `${secs}s`
  }
}

// Get the time remaining as a string
function getTimeRemaining(expiresAt: number): string {
  const now = Math.floor(Date.now() / 1000)
  const remaining = expiresAt - now

  if (remaining <= 0) return "Expired"

  return formatTimeRemaining(remaining)
}

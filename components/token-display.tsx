"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Copy, Eye, EyeOff } from "lucide-react"

interface TokenDisplayProps {
  token: string
}

export default function TokenDisplay({ token }: TokenDisplayProps) {
  const [showToken, setShowToken] = useState(false)
  const [copied, setCopied] = useState(false)

  // Parse the token to show its parts
  const copyToken = () => {
    navigator.clipboard.writeText(token)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowToken(!showToken)}
          className="flex items-center gap-2"
        >
          {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {showToken ? "Hide Token" : "Show Token"}
        </Button>

        <Button variant="outline" size="sm" onClick={copyToken} className="flex items-center gap-2">
          <Copy className="h-4 w-4" />
          {copied ? "Copied!" : "Copy Token"}
        </Button>
      </div>

      {showToken ? (
        <div className="overflow-x-auto rounded-md bg-gray-100 p-4">
          <pre className="text-xs">{token}</pre>
        </div>
      ) : (
        <div className="rounded-md bg-gray-100 p-4">
          <div className="text-sm text-muted-foreground">Token is hidden for security</div>
        </div>
      )}
    </div>
  )
}


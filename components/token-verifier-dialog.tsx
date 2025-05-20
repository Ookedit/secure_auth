"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, CheckCircle, Clock, Shield, User } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  CustomDialog as Dialog,
  CustomDialogContent as DialogContent,
  CustomDialogDescription as DialogDescription,
  CustomDialogFooter as DialogFooter,
  CustomDialogHeader as DialogHeader,
  CustomDialogTitle as DialogTitle,
  CustomDialogTrigger as DialogTrigger,
} from "@/components/ui/custom-dialog"

interface TokenVerifierDialogProps {
  trigger?: React.ReactNode
}

export default function TokenVerifierDialog({ trigger }: TokenVerifierDialogProps) {
  const [open, setOpen] = useState(false)
  const [token, setToken] = useState("")
  const [isVerifying, setIsVerifying] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const verifyToken = async () => {
    if (!token.trim()) {
      setError("Please enter a token")
      return
    }

    setIsVerifying(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch("/api/verify-token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: token.trim() }),
      })

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError("Failed to verify token. Please try again.")
      console.error(err)
    } finally {
      setIsVerifying(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      // Reset state when dialog closes
      setToken("")
      setResult(null)
      setError(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger || <Button variant="outline">Verify Token</Button>}</DialogTrigger>
      <DialogContent className="sm:max-w-[650px] w-[90vw] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Token Verifier</DialogTitle>
          <DialogDescription>Paste a token to verify its validity</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="relative">
            <Textarea
              placeholder="Paste your JWT token here..."
              value={token}
              onChange={(e) => setToken(e.target.value)}
              rows={5}
              className="font-mono text-sm w-full resize-none overflow-x-auto whitespace-pre break-all"
              style={{
                wordBreak: "break-all",
                overflowWrap: "break-word",
                maxWidth: "100%",
              }}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {result && (
            <div className="rounded-lg border p-4 max-h-[250px] overflow-y-auto">
              {result.valid ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Token is valid</span>
                  </div>

                  <div className="grid gap-3">
                    <div className="flex items-start gap-2">
                      <User className="mt-0.5 h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">User</p>
                        <p className="text-sm text-muted-foreground">{result.details?.email || "N/A"}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Clock className="mt-0.5 h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Expiration</p>
                        <p className="text-sm text-muted-foreground">
                          {result.details?.expiresAt ? new Date(result.details.expiresAt).toLocaleString() : "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Shield className="mt-0.5 h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Token Type</p>
                        <p className="text-sm text-muted-foreground">{result.details?.tokenType || "JWT"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-red-600">
                    <AlertCircle className="h-5 w-5" />
                    <span className="font-medium">Token is invalid</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{result.error}</p>

                  {result.details && (
                    <div className="rounded-md bg-muted p-3">
                      <p className="text-xs font-medium">Details:</p>
                      <pre className="mt-1 overflow-auto text-xs max-w-full">
                        {JSON.stringify(result.details, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-end space-x-2">
          <Button onClick={() => setOpen(false)} variant="outline">
            Cancel
          </Button>
          <Button onClick={verifyToken} disabled={isVerifying}>
            {isVerifying ? "Verifying..." : "Verify Token"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

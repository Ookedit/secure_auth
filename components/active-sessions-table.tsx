"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatDistanceToNow } from "date-fns"
import { revokeSession } from "@/lib/session-actions"

interface ActiveSessionsTableProps {
  sessions: {
    id: string
    userId: string
    token: string
    expiresAt: Date
    createdAt: Date
    ipAddress: string | null
    userAgent: string | null
    user: {
      firstName: string
      lastName: string
      email: string
    }
  }[]
}

export function ActiveSessionsTable({ sessions }: ActiveSessionsTableProps) {
  const router = useRouter()
  const [showRevokeDialog, setShowRevokeDialog] = useState(false)
  const [selectedSession, setSelectedSession] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleRevoke = async () => {
    if (!selectedSession) return

    try {
      setIsLoading(true)
      await revokeSession(selectedSession)
      setShowRevokeDialog(false)
      router.refresh()
    } catch (error) {
      console.error("Failed to revoke session:", error)
      alert("Failed to revoke session")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>IP Address</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions.map((session) => (
              <TableRow key={session.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">
                      {session.user.firstName} {session.user.lastName}
                    </div>
                    <div className="text-sm text-muted-foreground">{session.user.email}</div>
                  </div>
                </TableCell>
                <TableCell>{session.ipAddress || "Unknown"}</TableCell>
                <TableCell>{formatDistanceToNow(new Date(session.createdAt), { addSuffix: true })}</TableCell>
                <TableCell>{formatDistanceToNow(new Date(session.expiresAt), { addSuffix: true })}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedSession(session.id)
                      setShowRevokeDialog(true)
                    }}
                  >
                    Revoke
                  </Button>
                </TableCell>
              </TableRow>
            ))}

            {sessions.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No active sessions
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Revoke Session Dialog */}
      <Dialog open={showRevokeDialog} onOpenChange={setShowRevokeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revoke Session</DialogTitle>
            <DialogDescription>
              Are you sure you want to revoke this session? The user will be logged out immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRevokeDialog(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRevoke} disabled={isLoading}>
              {isLoading ? "Revoking..." : "Revoke Session"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}


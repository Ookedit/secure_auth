import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"

interface FailedLoginsTableProps {
  failedLogins: {
    id: number
    email: string
    ipAddress: string | null
    attemptedAt: Date
    isBlocked: boolean
    blockedUntil: Date | null
  }[]
}

export function FailedLoginsTable({ failedLogins }: FailedLoginsTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>IP Address</TableHead>
            <TableHead>Attempted</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {failedLogins.map((login) => (
            <TableRow key={login.id}>
              <TableCell>{login.email}</TableCell>
              <TableCell>{login.ipAddress || "Unknown"}</TableCell>
              <TableCell>{formatDistanceToNow(new Date(login.attemptedAt), { addSuffix: true })}</TableCell>
              <TableCell>
                {login.isBlocked ? (
                  <Badge variant="destructive">
                    Blocked{" "}
                    {login.blockedUntil &&
                      `until ${formatDistanceToNow(new Date(login.blockedUntil), { addSuffix: true })}`}
                  </Badge>
                ) : (
                  <Badge variant="outline">Failed</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}

          {failedLogins.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                No failed login attempts
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}


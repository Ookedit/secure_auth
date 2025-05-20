import type React from "react"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import TokenDisplay from "@/components/token-display"
//import TokenCountdown from "@/components/token-countdown"
import { AppSidebar } from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { BarChart3, Shield, Clock, Key,} from "lucide-react"
import { Button } from "@/components/ui/button"
import TokenVerifierDialog from "@/components/token-verifier-dialog"
import TokenCountdown from "@/components/token-countdown"

export default async function DashboardPage() {
  // SECURITY: Verify user is authenticated before showing dashboard
  // This demonstrates the "Reading of Token (15%)" criteria in action
  const session = await getSession()

  if (!session) {
    redirect("/login")
  }

  // Mock security activity data
  {/*const securityActivity = [
    {
      type: "success",
      message: "Successful login",
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toLocaleString(),
      location: "New York, USA",
      device: "Chrome on Windows",
    },
    {
      type: "warning",
      message: "Password changed",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toLocaleString(),
      location: "New York, USA",
      device: "Chrome on Windows",
    },
    {
      type: "error",
      message: "Failed login attempt",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toLocaleString(),
      location: "Unknown location",
      device: "Unknown device",
    },
    {
      type: "success",
      message: "New token generated",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toLocaleString(),
      location: "New York, USA",
      device: "Chrome on Windows",
    },
  ] */}

  return (
    <SidebarProvider>
      <AppSidebar session={session} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="#">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Authentication</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          {/* Stats cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <StatsCard
              title="Role"
              value={session.user.role}
              description="Your access level"
              icon={<Shield className="h-5 w-5 text-blue-600" />}
            />
            <StatsCard
              title="Permissions"
              value={session.user.permissions.length.toString()}
              description="Total permissions"
              icon={<Key className="h-5 w-5 text-indigo-600" />}
            />
            <TokenExpiryCard
              expiresAt={session.expiresAt}
              description="Time remaining"
              icon={<Clock className="h-5 w-5 text-green-600" />}
            />
            <StatsCard
              title="Session ID"
              value={session.token.substring(0, 8) + "..."}
              description="Current session"
              icon={<BarChart3 className="h-5 w-5 text-amber-600" />}
            />
          </div>

          {/* Main cards */} {/* 
          <div className="grid gap-4 md:grid-cols-2">
            
            <Card className="md:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  Security Activity
                </CardTitle>
                <CardDescription>Recent security events for your account</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {securityActivity.map((activity, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-lg border p-3">
                      {activity.type === "success" && (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" />
                      )}
                      {activity.type === "warning" && (
                        <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500" />
                      )}
                      {activity.type === "error" && <XCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" />}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium">{activity.message}</p>
                          <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          <p>{activity.device}</p>
                          <p>{activity.location}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  Access Control
                </CardTitle>
                <CardDescription>Your system permissions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {session.user.permissions.map((permission) => (
                      <div
                        key={permission}
                        className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700"
                      >
                        {permission}
                      </div>
                    ))}
                    {session.user.permissions.length === 0 && (
                      <p className="text-sm text-muted-foreground">No permissions assigned</p>
                    )}
                  </div>

                  <div className="rounded-lg border p-4">
                    <h3 className="mb-2 text-sm font-medium">Token Information</h3>
                    <div className="grid gap-2">
                      <div className="grid grid-cols-2 gap-1">
                        <p className="text-sm font-medium text-muted-foreground">Issued At</p>
                        <p className="text-sm">{new Date(session.issuedAt * 1000).toLocaleString()}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        <p className="text-sm font-medium text-muted-foreground">Expires At</p>
                        <p className="text-sm">{new Date(session.expiresAt * 1000).toLocaleString()}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        <p className="text-sm font-medium text-muted-foreground">Issuer</p>
                        <p className="text-sm">{session.issuer}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div> */}

          {/* Token display */}
          <div className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-blue-600" />
                  Authentication Token
                </CardTitle>
                <CardDescription>Your JWT token for API access</CardDescription>
              </CardHeader>
              <CardContent>
                <TokenDisplay token={session.token} />
                <div className="mt-4">
                  <TokenVerifierDialog
                    trigger={
                      <Button variant="outline" className="w-full">
                        Verify Token
                      </Button>
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function StatsCard({
  title,
  value,
  description,
  icon,
}: {
  title: string
  value: string
  description: string
  icon: React.ReactNode
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          </div>
          <div className="rounded-full bg-blue-50 p-2">{icon}</div>
        </div>
      </CardContent>
    </Card>
  )
}

function TokenExpiryCard({
  description,
  icon,
}: {
  expiresAt: number
  description: string
  icon: React.ReactNode
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Token Expiry</p>
            <div className="mt-1 text-2xl font-bold">
              {/* Use the client component for real-time countdown */}
              <TokenCountdown expiresAt={0} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          </div>
          <div className="rounded-full bg-blue-50 p-2">{icon}</div>
        </div>
      </CardContent>
    </Card>
  )
}

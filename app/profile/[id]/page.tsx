import { getUser } from "@/lib/user-actions"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { getSession } from "@/lib/auth"
import ProfileAvatar from "@/components/profile-avatar"

export default async function ProfilePage({ params }: { params: { id: string } }) {
  const session = await getSession()

  if (!session) {
    return notFound()
  }

  try {
    const user = await getUser(params.id)
    const canEdit = session.user.id === user.id || session.user.permissions.includes("update:any_profile")

    return (
      <div className="container mx-auto p-6">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">User Profile</h1>
          {canEdit && (
            <Link href={`/profile/${user.id}/edit`}>
              <Button variant="outline">Edit Profile</Button>
            </Link>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Personal details and preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center space-y-4 sm:flex-row sm:space-x-6 sm:space-y-0">
                <ProfileAvatar user={user} size="lg" />
                <div>
                  <h2 className="text-xl font-semibold">
                    {user.firstName} {user.lastName}
                  </h2>
                  <p className="text-muted-foreground">{user.email}</p>
                  <div className="mt-2">
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                      {user.role?.name || "No Role"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-medium">Account Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">User ID</p>
                    <p className="font-medium">{user.id}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Created</p>
                    <p className="font-medium">{new Date(user.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Security & Access</CardTitle>
              <CardDescription>Permissions and account security</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <h3 className="font-medium">Role & Permissions</h3>
                <div>
                  <p className="text-muted-foreground">Role</p>
                  <p className="font-medium">{user.role?.name || "No Role"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Permissions</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {user.role?.permissions.map((rp) => (
                      <span
                        key={rp.permission.id}
                        className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800"
                      >
                        {rp.permission.name}
                      </span>
                    ))}
                    {(!user.role || user.role.permissions.length === 0) && (
                      <span className="text-sm text-muted-foreground">No permissions</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-medium">Account Security</h3>
                <div className="grid grid-cols-2 gap-4">
                  <Link href={`/profile/${user.id}/sessions`}>
                    <Button variant="outline" className="w-full">
                      Manage Sessions
                    </Button>
                  </Link>
                  {canEdit && (
                    <Link href={`/profile/${user.id}/password`}>
                      <Button variant="outline" className="w-full">
                        Change Password
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
              <CardDescription>Files uploaded by this user</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href={`/profile/${user.id}/documents`}>
                <Button variant="outline" className="w-full">
                  View Documents
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  } catch (error) {
    return notFound()
  }
}


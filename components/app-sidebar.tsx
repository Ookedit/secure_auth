"use client"

import type * as React from "react"
import { Shield, Key, UserCog, History, AlertTriangle, FileText, Lock, Users, BarChart3 } from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar"

// This is sample data for the teams section
const teamsData = [
  {
    name: "Secure Auth",
    logo: Shield,
    plan: "Enterprise",
  },
  {
    name: "Dev Team",
    logo: UserCog,
    plan: "Team",
  },
  {
    name: "Personal",
    logo: Key,
    plan: "Free",
  },
]

// Security-focused navigation items
const securityNavItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: BarChart3,
    isActive: true,
    items: [
      {
        title: "Overview",
        url: "/dashboard",
      },
      {
        title: "Analytics",
        url: "/dashboard/analytics",
      },
    ],
  },
  {
    title: "Authentication",
    url: "/auth",
    icon: Lock,
    items: [
      {
        title: "API Tokens",
        url: "/auth/tokens",
      },
      {
        title: "Two-Factor Auth",
        url: "/auth/2fa",
      },
      {
        title: "Password Policy",
        url: "/auth/password-policy",
      },
    ],
  },
  {
    title: "Access Control",
    url: "/access",
    icon: Shield,
    items: [
      {
        title: "Roles",
        url: "/access/roles",
      },
      {
        title: "Permissions",
        url: "/access/permissions",
      },
      {
        title: "User Groups",
        url: "/access/groups",
      },
    ],
  },
  {
    title: "Security",
    url: "/security",
    icon: AlertTriangle,
    items: [
      {
        title: "Audit Logs",
        url: "/security/audit",
      },
      {
        title: "Login Activity",
        url: "/security/activity",
      },
      {
        title: "Threat Detection",
        url: "/security/threats",
      },
    ],
  },
]

// Projects related to security
const securityProjects = [
  {
    name: "User Management",
    url: "/projects/users",
    icon: Users,
  },
  {
    name: "Access Logs",
    url: "/projects/logs",
    icon: History,
  },
  {
    name: "Documentation",
    url: "/projects/docs",
    icon: FileText,
  },
]

export function AppSidebar({ session, ...props }: { session: any } & React.ComponentProps<typeof Sidebar>) {
  // Create user data from session
  const userData = {
    name: `${session.user.firstName} ${session.user.lastName}`,
    email: session.user.email,
    avatar: "/placeholder.svg",
    role: session.user.role,
  }

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={teamsData} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={securityNavItems} />
        <NavProjects projects={securityProjects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

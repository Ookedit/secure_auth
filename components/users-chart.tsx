"use client"

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"

interface UserData {
  name: string
  users: number
}

interface UsersChartProps {
  data: UserData[]
}

export function UsersChart({ data }: UsersChartProps) {
  return (
    <ChartContainer
      config={{
        users: {
          label: "Total Users",
          color: "hsl(var(--chart-1))",
        },
      }}
      className="h-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip content={<ChartTooltipContent />} />
          <Line type="monotone" dataKey="users" strokeWidth={2} activeDot={{ r: 6 }} stroke="var(--color-users)" />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}


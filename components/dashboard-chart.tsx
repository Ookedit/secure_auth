"use client"

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"

interface LoginData {
  name: string
  logins: number
  failures: number
}

interface DashboardChartProps {
  data: LoginData[]
}

export function DashboardChart({ data }: DashboardChartProps) {
  return (
    <ChartContainer
      config={{
        logins: {
          label: "Successful Logins",
          color: "hsl(var(--chart-1))",
        },
        failures: {
          label: "Failed Attempts",
          color: "hsl(var(--chart-3))",
        },
      }}
      className="h-[200px]"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip content={<ChartTooltipContent />} />
          <Line type="monotone" dataKey="logins" strokeWidth={2} activeDot={{ r: 6 }} stroke="var(--color-logins)" />
          <Line type="monotone" dataKey="failures" strokeWidth={2} stroke="var(--color-failures)" />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}


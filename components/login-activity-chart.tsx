"use client"

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"

interface LoginActivityData {
  name: string
  successful: number
  failed: number
}

interface LoginActivityChartProps {
  data: LoginActivityData[]
}

export function LoginActivityChart({ data }: LoginActivityChartProps) {
  return (
    <ChartContainer
      config={{
        successful: {
          label: "Successful Logins",
          color: "hsl(var(--chart-1))",
        },
        failed: {
          label: "Failed Attempts",
          color: "hsl(var(--chart-3))",
        },
      }}
      className="h-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip content={<ChartTooltipContent />} />
          <Area
            type="monotone"
            dataKey="successful"
            stroke="var(--color-successful)"
            fill="var(--color-successful)"
            fillOpacity={0.2}
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="failed"
            stroke="var(--color-failed)"
            fill="var(--color-failed)"
            fillOpacity={0.2}
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}


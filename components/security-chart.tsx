"use client"

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"

interface SecurityData {
  name: string
  successful: number
  failed: number
}

interface SecurityChartProps {
  data: SecurityData[]
}

export function SecurityChart({ data }: SecurityChartProps) {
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
        <BarChart data={data}>
          <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip content={<ChartTooltipContent />} />
          <Bar dataKey="successful" fill="var(--color-successful)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="failed" fill="var(--color-failed)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}


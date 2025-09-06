import * as React from "react"
import { cn } from "../../lib/utils"
import { Tooltip, Legend } from "recharts"

// Chart container component
export const ChartContainer = React.forwardRef(({ className, config, children, ...props }, ref) => {
  const chartConfig = config || {}
  return (
    <div 
      ref={ref}
      className={cn("relative", className)}
      style={{
        ...Object.entries(chartConfig).reduce((acc, [key, value]) => {
          return {
            ...acc,
            [`--color-${key}`]: value.color,
          }
        }, {}),
      }}
      {...props}
    >
      {children}
    </div>
  )
})
ChartContainer.displayName = "ChartContainer"

// Tooltip components
export const ChartTooltip = ({ className, ...props }) => (
  <Tooltip
    contentClassName={cn(
      "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md",
      className
    )}
    {...props}
  />
)

export const ChartTooltipContent = ({ className, indicator = "dot", hideLabel, hideIndicator, items, ...props }) => (
  <div
    className={cn("grid gap-1.5", className)}
    {...props}
  >
    {!hideLabel && (
      <div className="text-xs font-medium text-muted-foreground">
        {props.label}
      </div>
    )}
    <div className="grid gap-1.5">
      {items?.map((item, index) => (
        <div
          key={item.dataKey || index}
          className="flex items-center gap-2 text-sm"
        >
          {!hideIndicator && (
            <span
              className={cn(
                "h-2 w-2 shrink-0 rounded-full",
                {
                  "h-0.5 w-4": indicator === "line",
                  "h-0.5 w-4 bg-dashed": indicator === "dashed",
                }
              )}
              style={{ backgroundColor: item.color }}
            />
          )}
          <span className="font-medium">{item.name}</span>
          <span className="ml-auto font-mono">{item.value}</span>
        </div>
      ))}
    </div>
  </div>
)

// Legend components
export const ChartLegend = ({ className, ...props }) => (
  <Legend
    content={({ payload }) => (
      <ChartLegendContent payload={payload} className={className} {...props} />
    )}
    {...props}
  />
)

export const ChartLegendContent = ({ payload, className, ...props }) => (
  <div
    className={cn("flex flex-wrap items-center justify-center gap-4", className)}
    {...props}
  >
    {payload?.map((entry, index) => (
      <div
        key={`legend-${index}`}
        className="flex items-center gap-1.5 text-sm"
      >
        <span
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: entry.color }}
        />
        <span>{entry.value}</span>
      </div>
    ))}
  </div>
)

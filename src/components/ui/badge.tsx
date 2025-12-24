import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        // Status badges for bookings
        pending: "border-warning/20 bg-warning/10 text-warning",
        accepted: "border-info/20 bg-info/10 text-info",
        "en_route": "border-info/20 bg-info/10 text-info",
        "in_progress": "border-primary/20 bg-primary/10 text-primary",
        completed: "border-success/20 bg-success/10 text-success",
        cancelled: "border-destructive/20 bg-destructive/10 text-destructive",
        // Payment status
        paid: "border-success/20 bg-success/10 text-success",
        failed: "border-destructive/20 bg-destructive/10 text-destructive",
        // Tags
        popular: "border-primary/20 bg-primary/10 text-primary",
        premium: "border-warning/20 bg-warning/10 text-warning",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

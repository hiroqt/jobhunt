import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Capsule buttons. `next` (mango) is reserved for the one next step on a screen.
 * Everything else uses `default` (seaweed), `outline`, `secondary` or `ghost`.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-bold ring-offset-background transition-[transform,background-color,box-shadow,color] duration-200 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_6px_16px_-8px_hsl(var(--primary)/0.6)] hover:bg-primary/90",
        next:
          "bg-mango text-mango-ink shadow-[0_8px_18px_-8px_hsl(var(--mango-deep)/0.75),inset_0_-2px_0_hsl(var(--mango-deep)/0.35)] hover:bg-mango/90 hover:-translate-y-px disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none disabled:opacity-100",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border-1.5 border-input bg-card text-foreground hover:bg-accent hover:border-foreground/25",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-accent",
        ghost:
          "text-foreground/80 hover:bg-accent hover:text-foreground",
        link:
          "rounded-md text-foreground underline decoration-mango decoration-2 underline-offset-4 hover:decoration-foreground",
        success:
          "bg-cala text-[hsl(96_70%_12%)] hover:bg-cala/90",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-9 px-4 text-[13px]",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

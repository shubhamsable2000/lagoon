
import * as React from "react"
import { cn } from "@/lib/utils"

interface InputProps extends React.ComponentProps<"input"> {
  rightElement?: React.ReactNode;
  movingPlaceholder?: string[];
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, rightElement, movingPlaceholder, placeholder, ...props }, ref) => {
    const [currentPlaceholder, setCurrentPlaceholder] = React.useState(placeholder || (movingPlaceholder && movingPlaceholder[0]) || "");
    const [placeholderIndex, setPlaceholderIndex] = React.useState(0);

    React.useEffect(() => {
      if (!movingPlaceholder || movingPlaceholder.length <= 1) return;

      const interval = setInterval(() => {
        setPlaceholderIndex((prev) => {
          const nextIndex = (prev + 1) % movingPlaceholder.length;
          setCurrentPlaceholder(movingPlaceholder[nextIndex]);
          return nextIndex;
        });
      }, 3000); // Change every 3 seconds

      return () => clearInterval(interval);
    }, [movingPlaceholder]);

    return (
      <div className="relative">
        <input
          type={type}
          className={cn(
            "flex h-12 w-full rounded-xl border border-input bg-white px-4 py-2 text-base shadow-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            rightElement ? "pr-24" : "",
            className
          )}
          ref={ref}
          placeholder={currentPlaceholder as string}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>
    )
  }
)
Input.displayName = "Input"

export { Input }

"use client";

import * as React from "react"
import { cn } from "@/lib/utils"

interface InputProps extends React.ComponentProps<"input"> {
  rightElement?: React.ReactNode;
  movingPlaceholder?: string[];
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, rightElement, movingPlaceholder, placeholder, ...props }, ref) => {
    const [currentPlaceholder, setCurrentPlaceholder] = React.useState("");
    const [placeholderIndex, setPlaceholderIndex] = React.useState(0);
    const [typingIndex, setTypingIndex] = React.useState(0);
    const [isDeleting, setIsDeleting] = React.useState(false);
    const [pauseBeforeDeleting, setPauseBeforeDeleting] = React.useState(false);

    React.useEffect(() => {
      if (!movingPlaceholder || movingPlaceholder.length === 0) {
        setCurrentPlaceholder(placeholder as string || "");
        return;
      }

      const fullText = movingPlaceholder[placeholderIndex];
      const typingSpeed = isDeleting ? 50 : 100;
      const pauseDuration = 1500;

      let timer: NodeJS.Timeout;

      if (pauseBeforeDeleting) {
        timer = setTimeout(() => {
          setPauseBeforeDeleting(false);
          setIsDeleting(true);
        }, pauseDuration);
      } else if (isDeleting && typingIndex === 0) {
        timer = setTimeout(() => {
          setIsDeleting(false);
          setPlaceholderIndex((prev) => (prev + 1) % movingPlaceholder.length);
        }, typingSpeed);
      } else {
        timer = setTimeout(() => {
          if (!isDeleting && typingIndex === fullText.length) {
            setPauseBeforeDeleting(true);
          } else {
            setTypingIndex(prev => isDeleting ? prev - 1 : prev + 1);
            setCurrentPlaceholder(fullText.substring(0, isDeleting ? typingIndex - 1 : typingIndex + 1));
          }
        }, typingSpeed);
      }

      return () => clearTimeout(timer);
    }, [movingPlaceholder, placeholderIndex, typingIndex, isDeleting, pauseBeforeDeleting, placeholder]);

    return (
      <div className="relative">
        <input
          type={type}
          className={cn(
            "flex h-12 w-full rounded-xl border border-input bg-white px-4 py-2 text-base shadow-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm transition-all duration-200 ease-in-out hover:border-black/50",
            rightElement ? "pr-28" : "",
            className
          )}
          ref={ref}
          placeholder={currentPlaceholder}
          {...props}
        />
        {rightElement && (
          <div 
            className="absolute right-2 top-1/2 -translate-y-1/2 z-10"
          >
            {rightElement}
          </div>
        )}
      </div>
    )
  }
)
Input.displayName = "Input"

export { Input }

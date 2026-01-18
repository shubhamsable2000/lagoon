"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { 
  CheckCircle2, 
  Circle, 
  Loader2, 
  ChevronDown, 
  ChevronRight,
  ListTodo,
  Clock,
  CheckCheck
} from "lucide-react";

export type TodoStatus = "pending" | "in_progress" | "completed";

export interface TodoItem {
  id: string;
  label: string;
  status: TodoStatus;
  description?: string;
}

export interface PlanProps {
  id: string;
  title: string;
  description?: string;
  todos: TodoItem[];
  className?: string;
}

const statusConfig: Record<TodoStatus, { 
  icon: typeof Circle; 
  color: string; 
  bgColor: string;
  label: string;
}> = {
  pending: {
    icon: Circle,
    color: "text-slate-400",
    bgColor: "bg-slate-50",
    label: "Pending",
  },
  in_progress: {
    icon: Loader2,
    color: "text-amber-500",
    bgColor: "bg-amber-50",
    label: "In Progress",
  },
  completed: {
    icon: CheckCircle2,
    color: "text-emerald-500",
    bgColor: "bg-emerald-50",
    label: "Completed",
  },
};

export function Plan({ id, title, description, todos, className }: PlanProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleItem = (itemId: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  // Calculate progress
  const completedCount = todos.filter((t) => t.status === "completed").length;
  const inProgressCount = todos.filter((t) => t.status === "in_progress").length;
  const progressPercent = Math.round((completedCount / todos.length) * 100);

  // Find current step (first in_progress or first pending)
  const currentStep = todos.find(
    (t) => t.status === "in_progress" || t.status === "pending"
  );

  return (
    <div
      id={id}
      className={cn(
        "rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden",
        "transition-all duration-200",
        className
      )}
    >
      {/* Header */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
            <ListTodo className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">{title}</h3>
            {description && (
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                {description}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Progress indicator */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <CheckCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>{completedCount}/{todos.length}</span>
            </div>
            <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </button>

      {/* Content */}
      {!isCollapsed && (
        <div className="border-t border-slate-100">
          {/* Status summary */}
          <div className="px-4 py-3 bg-slate-50/50 flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-slate-600">{completedCount} completed</span>
            </div>
            {inProgressCount > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-slate-600">{inProgressCount} in progress</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-slate-300" />
              <span className="text-slate-600">
                {todos.length - completedCount - inProgressCount} pending
              </span>
            </div>
          </div>

          {/* Todo list */}
          <div className="divide-y divide-slate-100">
            {todos.map((todo, index) => {
              const config = statusConfig[todo.status];
              const Icon = config.icon;
              const isExpanded = expandedItems.has(todo.id);
              const hasDescription = !!todo.description;
              const isCurrent = currentStep?.id === todo.id;

              return (
                <div
                  key={todo.id}
                  className={cn(
                    "transition-colors",
                    isCurrent && "bg-amber-50/30",
                    todo.status === "completed" && "opacity-75"
                  )}
                >
                  <button
                    onClick={() => hasDescription && toggleItem(todo.id)}
                    disabled={!hasDescription}
                    className={cn(
                      "w-full flex items-start gap-3 p-4 text-left",
                      hasDescription && "hover:bg-slate-50 cursor-pointer",
                      !hasDescription && "cursor-default"
                    )}
                  >
                    {/* Step number */}
                    <div
                      className={cn(
                        "flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                        todo.status === "completed"
                          ? "bg-emerald-100 text-emerald-600"
                          : todo.status === "in_progress"
                          ? "bg-amber-100 text-amber-600"
                          : "bg-slate-100 text-slate-500"
                      )}
                    >
                      {todo.status === "completed" ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : todo.status === "in_progress" ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        index + 1
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "text-sm font-medium",
                            todo.status === "completed"
                              ? "text-slate-500 line-through"
                              : "text-slate-900"
                          )}
                        >
                          {todo.label}
                        </span>
                        {todo.status === "in_progress" && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-medium">
                            <Clock className="w-2.5 h-2.5" />
                            Active
                          </span>
                        )}
                      </div>

                      {/* Description (expanded) */}
                      {hasDescription && isExpanded && (
                        <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                          {todo.description}
                        </p>
                      )}
                    </div>

                    {/* Expand indicator */}
                    {hasDescription && (
                      <div className="flex-shrink-0">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default Plan;


"use client";

import {
  ThreadPrimitive,
  ComposerPrimitive,
  MessagePrimitive,
  ActionBarPrimitive,
  useMessagePartText,
  INTERNAL,
} from "@assistant-ui/react";
import { 
  Sparkles, 
  User, 
  Copy, 
  RefreshCw, 
  Check,
  ArrowUp,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, type FC } from "react";
import type { JSX } from "react";
import { Plan, type TodoItem, type TodoStatus } from "@/components/tool-ui/plan";

// Get the useSmooth hook from internal API for typing effect
const { useSmooth } = INTERNAL;

export function Thread() {
  return (
    <ThreadPrimitive.Root className="flex h-full flex-col bg-white">
      <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto scroll-smooth">
        <div className="mx-auto max-w-3xl px-4 pt-8 pb-32">
          <ThreadPrimitive.Empty>
            <ThreadEmpty />
          </ThreadPrimitive.Empty>

          <ThreadPrimitive.Messages
            components={{
              UserMessage: ThreadUserMessage,
              AssistantMessage: ThreadAssistantMessage,
            }}
          />
        </div>
      </ThreadPrimitive.Viewport>

      <ThreadComposer />
    </ThreadPrimitive.Root>
  );
}

const ThreadEmpty: FC = () => {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex w-full max-w-3xl flex-col items-center gap-8 text-center px-4">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 shadow-sm">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3l1.5 4.5H18l-3.5 2.5 1.5 4.5L12 12l-4 2.5 1.5-4.5L6 7.5h4.5L12 3z" />
          </svg>
          Your Immigration Companion
        </div>

        {/* Main Heading */}
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif text-black leading-tight">
          Immigration answers when you need them
        </h1>

        {/* Divider */}
        <div className="w-16 h-0.5 bg-gray-300" />
      </div>
    </div>
  );
};

const ThreadComposer: FC = () => {
  return (
    <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-2 sm:p-4">
      <div className="mx-auto max-w-3xl">
        <ComposerPrimitive.Root className="relative flex items-center rounded-xl border border-gray-200 bg-gray-50 focus-within:border-gray-300 focus-within:bg-white transition-all shadow-sm">
          <ComposerPrimitive.Input
            placeholder="Ask Donna..."
            className="flex h-10 sm:h-11 w-full bg-transparent px-3 sm:px-4 py-2 pr-20 sm:pr-24 text-sm text-black placeholder:text-gray-400 focus:outline-none rounded-xl resize-none"
            autoFocus
          />
          <ComposerPrimitive.Send asChild>
            <Button
              className="absolute right-1.5 sm:right-2 rounded-lg bg-black text-white hover:bg-gray-800 h-7 px-2 sm:px-3 transition-colors disabled:opacity-30 disabled:bg-gray-300 text-xs font-medium"
            >
              Ask
            </Button>
          </ComposerPrimitive.Send>
        </ComposerPrimitive.Root>
        <p className="text-center text-[10px] sm:text-xs text-gray-400 mt-1.5 sm:mt-2 whitespace-nowrap overflow-hidden text-ellipsis px-2">
          Donna can make mistakes. Always verify with official sources.
        </p>
      </div>
    </div>
  );
};

const ThreadUserMessage: FC = () => {
  return (
    <MessagePrimitive.Root className="py-6">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
          <User className="w-4 h-4 text-gray-600" />
        </div>
        <div className="flex-1 min-w-0 pt-1">
          <p className="text-sm font-semibold text-gray-900 mb-1">You</p>
          <div className="text-base text-gray-800 leading-relaxed">
            <MessagePrimitive.Content />
          </div>
        </div>
      </div>
    </MessagePrimitive.Root>
  );
};

const ThreadAssistantMessage: FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const content = document.querySelector('[data-message-content]')?.textContent;
    if (content) {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <MessagePrimitive.Root className="py-6">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0 pt-1">
          <p className="text-sm font-semibold text-gray-900 mb-2">Donna</p>
          
          {/* Show loading state when message has no content yet */}
          <MessagePrimitive.If hasContent={false}>
            <div className="flex items-center gap-2 text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Thinking...</span>
            </div>
          </MessagePrimitive.If>
          
          {/* Show content when available - with smooth typing effect */}
          <MessagePrimitive.If hasContent>
            <div data-message-content className="prose prose-gray max-w-none text-gray-800 leading-relaxed">
              <MessagePrimitive.Content components={{ Text: SmoothMarkdownText }} />
            </div>

            {/* Action buttons - only show when there's content */}
            <ActionBarPrimitive.Root className="mt-3 flex items-center gap-1">
              <ActionBarPrimitive.Copy asChild>
                <button
                  className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
                  onClick={handleCopy}
                >
                  {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4 text-gray-400" />}
                </button>
              </ActionBarPrimitive.Copy>
              <ActionBarPrimitive.Reload asChild>
                <button className="p-1.5 hover:bg-gray-100 rounded-md transition-colors">
                  <RefreshCw className="h-4 w-4 text-gray-400" />
                </button>
              </ActionBarPrimitive.Reload>
            </ActionBarPrimitive.Root>
          </MessagePrimitive.If>
        </div>
      </div>
    </MessagePrimitive.Root>
  );
};

// Parse <plan> tags from AI response
interface ParsedPlan {
  id: string;
  title: string;
  description?: string;
  todos: TodoItem[];
}

function parsePlanFromText(text: string): { plans: ParsedPlan[]; textWithoutPlans: string } {
  const plans: ParsedPlan[] = [];
  
  // More flexible regex to match <plan>...</plan> blocks with various whitespace
  const planRegex = /<plan\s+id=["']([^"']+)["']\s+title=["']([^"']+)["'](?:\s+description=["']([^"']*)["'])?\s*>([\s\S]*?)<\/plan>/gi;
  
  let textWithoutPlans = text;
  let match;
  
  while ((match = planRegex.exec(text)) !== null) {
    const [fullMatch, id, title, description, stepsContent] = match;
    
    // More flexible regex to parse steps - handles newlines and various attribute orders
    const stepRegex = /<step\s+id=["']([^"']+)["']\s+status=["']([^"']+)["'](?:\s+description=["']([^"']*)["'])?\s*>([^<]*)<\/step>/gi;
    const todos: TodoItem[] = [];
    let stepMatch;
    
    while ((stepMatch = stepRegex.exec(stepsContent)) !== null) {
      const [, stepId, status, stepDescription, label] = stepMatch;
      todos.push({
        id: stepId,
        label: label.trim(),
        status: status as TodoStatus,
        description: stepDescription || undefined,
      });
    }
    
    if (todos.length > 0) {
      plans.push({
        id,
        title,
        description: description || undefined,
        todos,
      });
    }
    
    // Remove the plan from the text
    textWithoutPlans = textWithoutPlans.replace(fullMatch, `\n[[PLAN:${id}]]\n`);
  }
  
  // Also try to hide any incomplete/streaming plan tags that haven't been parsed yet
  // This prevents showing raw tags while the AI is still generating
  textWithoutPlans = textWithoutPlans.replace(/<plan\s+[^>]*>[\s\S]*$/i, '');
  textWithoutPlans = textWithoutPlans.replace(/<step\s+[^>]*>[^<]*<\/step>/gi, '');
  textWithoutPlans = textWithoutPlans.replace(/<step\s+[^>]*>[^<]*$/gi, '');
  
  return { plans, textWithoutPlans };
}

// Smooth text component that adds typing effect
const SmoothMarkdownText: FC = () => {
  const state = useMessagePartText();
  const smoothState = useSmooth(state, true); // Enable smooth typing effect
  
  return <MarkdownText text={smoothState.text} />;
};

const MarkdownText: FC<{ text: string }> = ({ text }) => {
  // First, parse any plans from the text
  const { plans, textWithoutPlans } = parsePlanFromText(text);
  
  const renderMarkdown = (content: string) => {
    const lines = content.split("\n");
    const elements: React.ReactNode[] = [];

    lines.forEach((line, lineIndex) => {
      // Check for plan placeholder
      const planMatch = line.match(/\[\[PLAN:([^\]]+)\]\]/);
      if (planMatch) {
        const planId = planMatch[1];
        const plan = plans.find(p => p.id === planId);
        if (plan) {
          elements.push(
            <div key={`plan-${lineIndex}`} className="my-4">
              <Plan
                id={plan.id}
                title={plan.title}
                description={plan.description}
                todos={plan.todos}
              />
            </div>
          );
        }
        return;
      }
      
      // Headers
      if (line.match(/^#{1,6}\s+(.+)$/)) {
        const level = (line.match(/^(#{1,6})\s+/) || ["", ""])[1].length;
        const headerText = line.replace(/^#{1,6}\s+/, "");
        const classes: Record<number, string> = {
          1: "text-xl font-bold mt-5 mb-2 text-gray-900",
          2: "text-lg font-bold mt-4 mb-2 text-gray-900",
          3: "text-base font-semibold mt-3 mb-2 text-gray-900",
          4: "text-sm font-semibold mt-2 mb-1 text-gray-900",
          5: "text-sm font-semibold mt-2 mb-1 text-gray-900",
          6: "text-sm font-semibold mt-2 mb-1 text-gray-900",
        };
        const Tag = `h${level}` as keyof JSX.IntrinsicElements;
        elements.push(
          <Tag key={lineIndex} className={classes[level]}>
            {headerText}
          </Tag>
        );
        return;
      }

      // Bullet points
      if (line.trim().match(/^[•*-]\s+/)) {
        const bulletContent = line.trim().replace(/^[•*-]\s*/, "");
        elements.push(
          <div key={lineIndex} className="flex my-1">
            <span className="mr-2 text-gray-400">•</span>
            <span className="flex-1">{renderInlineMarkdown(bulletContent)}</span>
          </div>
        );
        return;
      }

      // Empty lines
      if (line.trim() === "") {
        elements.push(<div key={lineIndex} className="h-2" />);
        return;
      }

      // Regular paragraphs
      elements.push(
        <p key={lineIndex} className="mb-2">
          {renderInlineMarkdown(line)}
        </p>
      );
    });
    
    return elements;
  };

  const renderInlineMarkdown = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={index} className="font-semibold text-gray-900">
            {part.slice(2, -2)}
          </strong>
        );
      }

      const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
      const linkParts = part.split(linkRegex);
      if (linkParts.length > 1) {
        return linkParts.map((linkPart, linkIndex) => {
          if (linkIndex % 3 === 1) {
            const url = linkParts[linkIndex + 1];
            return (
              <a
                key={`${index}-${linkIndex}`}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                {linkPart}
              </a>
            );
          }
          if (linkIndex % 3 === 0) {
            return linkPart;
          }
          return null;
        });
      }

      return part;
    });
  };

  return <div>{renderMarkdown(textWithoutPlans)}</div>;
};

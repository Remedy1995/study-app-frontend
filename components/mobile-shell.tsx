import type React from "react"
import { cn } from "@/lib/utils"

interface MobileShellProps {
  children: React.ReactNode
  className?: string
}

export function MobileShell({ children, className }: MobileShellProps) {
  return (
    <div
      className={cn(
        "relative w-full max-w-md h-[calc(100vh-2rem)] md:h-[90vh] bg-gradient-to-br from-gray-950 to-gray-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col",
        "border-4 border-gray-800 dark:border-gray-700", // Added border for a device-like feel
        className,
      )}
    >
      {/* Simulated Status Bar */}
      <div className="flex justify-between items-center px-6 py-3 text-sm text-gray-400 dark:text-gray-500">
        <span className="font-semibold">8:41</span>
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-gray-600" />
          <span className="h-2 w-2 rounded-full bg-gray-600" />
          <span className="h-2 w-2 rounded-full bg-gray-600" />
          <span className="h-2 w-2 rounded-full bg-gray-600" />
          <span className="h-2 w-2 rounded-full bg-gray-600" />
          <span className="font-semibold">LTE</span>
          <span className="font-semibold">90%</span>
          <div className="w-6 h-3 border-2 border-gray-600 rounded-[3px] relative">
            <div className="absolute top-[1px] right-[1px] w-[2px] h-[6px] bg-gray-600 rounded-r-[1px]" />
          </div>
        </div>
      </div>
      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">{children}</div>
    </div>
  )
}

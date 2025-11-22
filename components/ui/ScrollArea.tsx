import type React from "react"
import { ScrollView, View } from "react-native"
import { cn } from "../../lib/utils"

interface ScrollAreaProps {
  children: React.ReactNode
  className?: string
}

export function ScrollArea({ children, className }: ScrollAreaProps) {
  return (
    <ScrollView className={cn("rounded-xl border border-gray-700 bg-gray-800", className)}>
      <View className="p-4">{children}</View>
    </ScrollView>
  )
}

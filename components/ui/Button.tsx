import type React from "react"
import { TouchableOpacity, Text, ActivityIndicator, View } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { cn } from "../../lib/utils" // Assuming you have a cn utility

interface ButtonProps {
  children: React.ReactNode
  onPress: () => void
  className?: string
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg" | "icon"
  disabled?: boolean
  isLoading?: boolean
  colors?: string[] // For gradient buttons
  start?: { x: number; y: number }
  end?: { x: number; y: number }
}

export default function Button({
  children,
  onPress,
  className,
  variant = "default",
  size = "default",
  disabled = false,
  isLoading = false,
  colors,
  start = { x: 0, y: 0 },
  end = { x: 1, y: 1 },
}: ButtonProps) {
  const baseClasses = "flex-row items-center justify-center rounded-xl transition-all duration-300"
  let variantClasses = ""
  let textClasses = "text-white font-semibold"
  let sizeClasses = "px-4 py-2"

  switch (variant) {
    case "outline":
      variantClasses = "border border-gray-700 bg-transparent"
      textClasses = "text-gray-300"
      break
    case "ghost":
      variantClasses = "bg-transparent"
      textClasses = "text-gray-400"
      break
    case "default":
    default:
      variantClasses = "bg-blue-600" // Default solid background
      break
  }

  switch (size) {
    case "sm":
      sizeClasses = "px-3 py-1.5 text-sm"
      break
    case "lg":
      sizeClasses = "px-6 py-3 text-lg"
      break
    case "icon":
      sizeClasses = "w-10 h-10 rounded-full"
      break
    case "default":
    default:
      sizeClasses = "px-4 py-2"
      break
  }

  const content = isLoading ? (
    <ActivityIndicator color="white" />
  ) : typeof children === "string" ? (
    <Text className={cn(textClasses, "text-base")}>{children}</Text>
  ) : (
    children
  )

  if (colors && colors.length > 0) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || isLoading}
        className={cn(baseClasses, sizeClasses, className, disabled && "opacity-50")}
      >
        <LinearGradient
          colors={colors}
          start={start}
          end={end}
          className={cn("absolute inset-0 rounded-xl", size === "icon" && "rounded-full")}
        />
        <View className="relative z-10 flex-row items-center justify-center">{content}</View>
      </TouchableOpacity>
    )
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || isLoading}
      className={cn(baseClasses, variantClasses, sizeClasses, className, disabled && "opacity-50")}
    >
      {content}
    </TouchableOpacity>
  )
}

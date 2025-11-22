"use client"

import React, { useState } from "react"
import { View, Text, TouchableOpacity } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { cn } from "../../lib/utils"

interface TabsProps {
  defaultValue: string
  onValueChange: (value: string) => void
  children: React.ReactNode
  className?: string
}

interface TabsListProps {
  children: React.ReactNode
  className?: string
}

interface TabsTriggerProps {
  value: string
  children: React.ReactNode
  className?: string
  activeValue: string
  onPress: (value: string) => void
  activeGradientColors?: string[]
}

interface TabsContentProps {
  value: string
  children: React.ReactNode
  className?: string
  activeValue: string
}

export function Tabs({ defaultValue, onValueChange, children, className }: TabsProps) {
  const [activeValue, setActiveValue] = useState(defaultValue)

  const handlePress = (value: string) => {
    setActiveValue(value)
    onValueChange(value)
  }

  return (
    <View className={cn("w-full flex-1", className)}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child) && (child.type === TabsList || child.type === TabsContent)) {
          if (child.type === TabsList) {
            return React.cloneElement(child, { activeValue, onPress: handlePress })
          }
          if (child.type === TabsContent) {
            return React.cloneElement(child, { activeValue })
          }
        }
        return child
      })}
    </View>
  )
}

export function TabsList({
  children,
  className,
  activeValue,
  onPress,
}: TabsListProps & { activeValue: string; onPress: (value: string) => void }) {
  return (
    <View className={cn("flex-row w-full bg-gray-800 rounded-xl p-1 mb-4", className)}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === TabsTrigger) {
          return React.cloneElement(child, { activeValue, onPress })
        }
        return child
      })}
    </View>
  )
}

export function TabsTrigger({
  value,
  children,
  className,
  activeValue,
  onPress,
  activeGradientColors,
}: TabsTriggerProps) {
  const isActive = value === activeValue
  const defaultGradient = ["#3B82F6", "#22D3EE"] // blue-500 to teal-500

  return (
    <TouchableOpacity
      onPress={() => onPress(value)}
      className={cn(
        "flex-1 items-center justify-center py-2 rounded-lg",
        isActive ? "shadow-md" : "text-gray-300",
        className,
      )}
    >
      {isActive && (
        <LinearGradient
          colors={activeGradientColors || defaultGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className="absolute inset-0 rounded-lg"
        />
      )}
      <Text className={cn("relative z-10 text-base", isActive ? "text-white" : "text-gray-300")}>{children}</Text>
    </TouchableOpacity>
  )
}

export function TabsContent({ value, children, className, activeValue }: TabsContentProps) {
  if (value !== activeValue) {
    return null
  }
  return <View className={cn("flex-1", className)}>{children}</View>
}

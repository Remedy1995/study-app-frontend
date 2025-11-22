import type React from "react"
import { View, ViewStyle, StyleSheet } from "react-native"

interface CardHeaderProps {
  children: React.ReactNode
  style?: ViewStyle | ViewStyle[]
}

interface CardContentProps {
  children: React.ReactNode
  style?: ViewStyle | ViewStyle[]
}

interface CardFooterProps {
  children: React.ReactNode
  style?: ViewStyle | ViewStyle[]
}

type CardProps = {
  children: React.ReactNode
  style?: ViewStyle | ViewStyle[]
}

export function Card({ children, style }: CardProps) {
  return <View style={[styles.card, style]}>{children}</View>
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    backgroundColor: "#1F2937",
    borderWidth: 1,
    borderColor: "#374151",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
})

export function CardHeader({ children, style }: CardHeaderProps) {
  return <View style={[{ padding: 16 }, style]}>{children}</View>
}

export function CardContent({ children, style }: CardContentProps) {
  return <View style={[{ padding: 16, paddingTop: 0 }, style]}>{children}</View>
}

export function CardFooter({ children, style }: CardFooterProps) {
  return <View style={[{ padding: 16, paddingTop: 0 }, style]}>{children}</View>
}
import type React from "react"
import { View, Text, TouchableOpacity, ScrollView } from "react-native"
import Modal from "react-native-modal"
import { X } from "lucide-react-native"
import { cn } from "../../lib/utils"

interface DialogProps {
  children: React.ReactNode
  isVisible: boolean
  onClose: () => void
  className?: string
}

interface DialogTriggerProps {
  children: React.ReactNode
  onPress: () => void
}

interface DialogContentProps extends DialogProps {
  title?: string
  description?: string
}

interface DialogHeaderProps {
  children: React.ReactNode
  className?: string
}

interface DialogTitleProps {
  children: React.ReactNode
  className?: string
}

interface DialogDescriptionProps {
  children: React.ReactNode
  className?: string
}

export function Dialog({ children, isVisible, onClose, className }: DialogProps) {
  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onSwipeComplete={onClose}
      swipeDirection={["down"]}
      style={{ margin: 0, justifyContent: "flex-end" }}
      propagateSwipe={true} // Allow content to scroll
    >
      <View className={cn("bg-gray-900 border border-gray-700 rounded-t-2xl p-6 max-h-[90%] w-full", className)}>
        {children}
      </View>
    </Modal>
  )
}

export function DialogTrigger({ children, onPress }: DialogTriggerProps) {
  return <TouchableOpacity onPress={onPress}>{children}</TouchableOpacity>
}

export function DialogContent({ children, title, description, onClose, className }: DialogContentProps) {
  return (
    <View className={cn("flex-1", className)}>
      <View className="flex-row justify-between items-center mb-4">
        <View>
          {title && <Text className="text-3xl font-bold text-gray-100">{title}</Text>}
          {description && <Text className="text-gray-400 text-base">{description}</Text>}
        </View>
        <TouchableOpacity onPress={onClose} className="p-2">
          <X size={24} color="#9CA3AF" />
        </TouchableOpacity>
      </View>
      <ScrollView className="flex-1">{children}</ScrollView>
    </View>
  )
}

export function DialogHeader({ children, className }: DialogHeaderProps) {
  return <View className={cn("mb-4", className)}>{children}</View>
}

export function DialogTitle({ children, className }: DialogTitleProps) {
  return <Text className={cn("text-2xl font-bold text-gray-100", className)}>{children}</Text>
}

export function DialogDescription({ children, className }: DialogDescriptionProps) {
  return <Text className={cn("text-base text-gray-400", className)}>{children}</Text>
}

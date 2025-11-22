import { TextInput, View } from "react-native"
import { cn } from "../../lib/utils"

interface InputProps {
  placeholder?: string
  value: string
  onChangeText: (text: string) => void
  className?: string
  disabled?: boolean
}

export default function Input({ placeholder, value, onChangeText, className, disabled }: InputProps) {
  return (
    <View className={cn("w-full rounded-lg border border-gray-700 bg-gray-800", className)}>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#6B7280" // gray-500
        value={value}
        onChangeText={onChangeText}
        className="p-3 text-gray-200 text-base"
        editable={!disabled}
      />
    </View>
  )
}

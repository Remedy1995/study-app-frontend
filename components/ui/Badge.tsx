import { View, Text, StyleSheet } from "react-native"

interface BadgeProps {
  label: string
  variant?: "default" | "success" | "processing" | "idle" | "error"
}

export default function Badge({ label, variant = "default" }: BadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        variant === "success" && styles.success,
        variant === "processing" && styles.processing,
        variant === "idle" && styles.idle,
        variant === "error" && styles.error,
      ]}
    >
      <Text
        style={[
          styles.text,
          variant === "idle" && styles.idleText,
        ]}
      >
        {label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#374151", // default gray
  },
  success: { backgroundColor: "#16A34A" },
  processing: { backgroundColor: "#374151" },
  idle: {
    borderWidth: 1,
    borderColor: "#4B5563",
    backgroundColor: "transparent",
  },
  error: { backgroundColor: "#DC2626" },
  text: { color: "#fff", fontSize: 12 },
  idleText: { color: "#9CA3AF" },
})
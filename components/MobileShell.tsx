import type React from "react"
import { View, Text, StyleSheet } from "react-native"

interface MobileShellProps {
  children: React.ReactNode
  style?: object
}

export default function MobileShell({ children, style }: MobileShellProps) {
  return (
    <View style={[styles.container, style]}>
      {/* Simulated Status Bar */}
      <View style={styles.statusBar}>
        {/* <Text style={styles.statusText}>8:41</Text> */}
        <View style={styles.signalContainer}>
          {/* {[...Array(5)].map((_, i) => (
            <View key={i} style={styles.signalDot} />
          ))} */}
          {/* <Text style={styles.statusText}>LTE</Text>
          <Text style={styles.statusText}>90%</Text> */}
          {/* <View style={styles.battery}>
            <View style={styles.batteryCap} />
          </View> */}
        </View>
      </View>

      {/* Main Content Area */}
      <View style={styles.content}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    width: "100%",
    //maxWidth: 400, // equivalent to max-w-md
    height: "100%",
    backgroundColor: "#0f0f0f", // gray-950
    borderRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 6, // for Android shadow
    overflow: "hidden",
    flexDirection: "column",
    borderWidth: 4,
    borderColor: "#1f1f1f", // gray-800
  },
  statusBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  statusText: {
    fontWeight: "600",
    color: "#9ca3af", // gray-400
  },
  signalContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  signalDot: {
    height: 8,
    width: 8,
    borderRadius: 4,
    backgroundColor: "#4b5563", // gray-600
    marginRight: 4,
  },
  battery: {
    width: 24,
    height: 12,
    borderWidth: 2,
    borderColor: "#4b5563", // gray-600
    borderRadius: 3,
    marginLeft: 4,
    position: "relative",
  },
  batteryCap: {
    position: "absolute",
    top: 1,
    right: -3,
    width: 2,
    height: 6,
    backgroundColor: "#4b5563",
    borderTopRightRadius: 1,
    borderBottomRightRadius: 1,
  },
  content: {
    flex: 1,
  },
})

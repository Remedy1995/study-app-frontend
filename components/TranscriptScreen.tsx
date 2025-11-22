import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { ArrowLeft, FileDown } from "lucide-react-native";
import Toast from "react-native-toast-message";

interface TranscriptScreenProps {
  onNavigate: (screen: string, data?: any) => void;
}

export default function TranscriptScreen({
  onNavigate,
}: TranscriptScreenProps) {
  const [activeTab, setActiveTab] = useState<"transcript" | "summary">(
    "transcript"
  );

  const mockTranscript = `
    Welcome to today's lecture on the fascinating world of quantum physics...
  `;

  const mockSummary = `
    This lecture introduced core quantum physics concepts...
  `;

  const handlePdfDownload = () => {
    Toast.show({
      type: "info",
      text1: "Generating PDF...",
      text2: "Your lecture notes are being compiled.",
    });
    setTimeout(() => {
      Toast.show({
        type: "success",
        text1: "PDF Ready!",
        text2: "The PDF has been generated (simulated).",
      });
    }, 1500);
  };

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => onNavigate("home")}
          style={styles.backButton}
        >
          <ArrowLeft size={24} color="#9CA3AF" />
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Lecture on Quantum Physics</Text>

      {/* Tabs Header */}
      <View style={styles.tabList}>
        <TouchableOpacity
          style={[
            styles.tabTrigger,
            activeTab === "transcript" && styles.activeTab,
          ]}
          onPress={() => setActiveTab("transcript")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "transcript" && styles.activeTabText,
            ]}
          >
            Transcript
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabTrigger,
            activeTab === "summary" && styles.activeTab,
          ]}
          onPress={() => setActiveTab("summary")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "summary" && styles.activeTabText,
            ]}
          >
            Summary
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <View style={styles.tabContent}>
        <ScrollView style={styles.scrollArea}>
          <Text style={styles.text}>
            {activeTab === "transcript"
              ? mockTranscript.trim()
              : mockSummary.trim()}
          </Text>
        </ScrollView>
      </View>

      {/* PDF Download */}
      <TouchableOpacity
        onPress={handlePdfDownload}
        style={styles.downloadButton}
      >
        <FileDown size={20} color="white" style={styles.icon} />
        <Text style={styles.downloadText}>Save as PDF</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#0f0f0f", // gray-950
  },
  topBar: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 16,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 24,
    color: "#F3F4F6", // gray-100
  },
  tabList: {
    flexDirection: "row",
    backgroundColor: "#1F2937", // gray-800
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tabTrigger: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#3B82F6", // blue-500
  },
  tabText: {
    color: "#9CA3AF", // gray-400
    fontSize: 16,
    fontWeight: "500",
  },
  activeTabText: {
    color: "white",
    fontWeight: "bold",
  },
  tabContent: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#374151", // gray-700
    padding: 16,
    backgroundColor: "#1F2937", // gray-800
  },
  text: {
    color: "#D1D5DB", // gray-300
    fontSize: 16,
    lineHeight: 24,
  },
  downloadButton: {
    width: "100%",
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 24,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4F46E5", // indigo-600
  },
  downloadText: {
    color: "white",
    fontSize: 18,
    marginLeft: 8,
  },
  icon: {
    marginRight: 8,
  },
});

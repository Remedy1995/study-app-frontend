import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Animated,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {
  Mic,
  StopCircle,
  X,
  Upload,
  Play,
  Pause,
  CheckCircle,
  AlertCircle,
} from "lucide-react-native";
import Toast from "react-native-toast-message";
import * as DocumentPicker from "expo-document-picker";
import { Audio } from "expo-av";
import { useAudioRecorder } from "../lib/hooks/useAudioRecorderHooks";
import { useWebSocket } from "../lib/hooks/useWebSocket";
import {
  uploadLectureAudio,
  transcribeLecture,
  LectureUploadResponse,
} from "../lib/api";

interface CaptureAudioScreenProps {
  onNavigate: (screen: string, data?: any) => void;
}

export default function CaptureAudioScreen({
  onNavigate,
}: CaptureAudioScreenProps) {
  // Audio recording hook
  console.log("🔄 CaptureAudioScreen LOADED - NEW VERSION WITH WEBSOCKET");
  const {
    isRecording,
    elapsedTime,
    audioFileUri,
    startRecording,
    stopRecording,
    discardRecording,
    formatTime,
    setAudioFileUri,
  } = useAudioRecorder();

  // Upload and transcription state
  const [uploadedData, setUploadedData] = useState<LectureUploadResponse | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // WebSocket connection for real-time updates
  const { status, transcript, error, progress, isConnected } = useWebSocket(
    uploadedData?.id || null
  );

  // Audio playback state
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Wave animation
  const waveHeights = useRef(
    Array.from({ length: 30 }, () => new Animated.Value(0.2))
  ).current;

  // Animate waves when recording
  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        waveHeights.forEach((height) => {
          Animated.timing(height, {
            toValue: Math.random() * 0.8 + 0.2,
            duration: 500,
            useNativeDriver: false,
          }).start();
        });
      }, 500);
      return () => clearInterval(interval);
    } else {
      waveHeights.forEach((height) => {
        Animated.timing(height, {
          toValue: 0.2,
          duration: 500,
          useNativeDriver: false,
        }).start();
      });
    }
  }, [isRecording]);

  // Handle status changes from WebSocket
  useEffect(() => {
    if (status === "completed" && transcript) {
      Toast.show({
        type: "success",
        text1: "Processing Complete!",
        text2: "Transcript is ready",
      });
    } else if (status === "error" && error) {
      Toast.show({
        type: "error",
        text1: "Processing Failed",
        text2: error,
      });
    }
  }, [status, transcript, error]);

  /** Handle file upload from device */
  const handleFileUpload = async () => {
    try {
      const result: any = await DocumentPicker.getDocumentAsync({
        type: "audio/*",
      });

      if (result?.assets?.length > 0) {
        const file = result.assets[0];
        setAudioFileUri(file.uri);

        Toast.show({
          type: "success",
          text1: "Audio file selected",
          text2: file.name,
        });

        await uploadAudio(file.uri, file.name, file.mimeType || "audio/mpeg", true);
      }
    } catch (error) {
      console.error("File picker error:", error);
      Toast.show({ type: "error", text1: "Failed to select file" });
    }
  };

  /** Upload audio to server */
  const uploadAudio = async (
    fileUri: string,
    fileName: string,
    mimeType: string = "audio/m4a",
    autoTranscribe: boolean = false
  ) => {
    setIsUploading(true);
    try {
      const result = await uploadLectureAudio(
        fileUri,
        fileName,
        "My Lecture",
        mimeType,
        autoTranscribe
      );

      if (result) {
        setUploadedData(result);
        Toast.show({
          type: "success",
          text1: "Upload complete",
          text2: autoTranscribe ? "Transcription started..." : undefined,
        });
      } else {
        throw new Error("Upload failed");
      }
    } catch (error: any) {
      console.error("Upload error:", error);
      Toast.show({
        type: "error",
        text1: "Upload failed",
        text2: error.message,
      });
    } finally {
      setIsUploading(false);
    }
  };

  /** Handle upload of recorded audio with auto-transcribe */
  const handleUploadRecording = async () => {
    if (!audioFileUri) return;
    await uploadAudio(audioFileUri, `recording_${Date.now()}.m4a`, "audio/m4a", true);
  };

  /** Manually trigger transcription */
  const handleTranscribe = async () => {
    if (!uploadedData) return;

    try {
      await transcribeLecture(uploadedData.id);
      Toast.show({
        type: "info",
        text1: "Transcription started",
        text2: "Watch for real-time updates",
      });
    } catch (error: any) {
      console.error("Transcription error:", error);
      Toast.show({
        type: "error",
        text1: "Transcription failed",
        text2: error.message,
      });
    }
  };

  /** Play/Pause audio preview */
  const handlePlayPause = async () => {
    if (!audioFileUri) return;

    try {
      if (isPlaying) {
        await sound?.stopAsync();
        await sound?.unloadAsync();
        setIsPlaying(false);
        setSound(null);
      } else {
        const { sound: newSound } = await Audio.Sound.createAsync(
          { uri: audioFileUri },
          { shouldPlay: true }
        );
        setSound(newSound);
        setIsPlaying(true);

        newSound.setOnPlaybackStatusUpdate((status: any) => {
          if (status.didJustFinish) {
            setIsPlaying(false);
          }
        });
      }
    } catch (error) {
      console.error("Playback error:", error);
      Toast.show({ type: "error", text1: "Playback failed" });
    }
  };

  /** Navigate home and discard */
  const handleClose = () => {
    discardRecording();
    setUploadedData(null);
    onNavigate("home");
  };

  /** Get status display text and color */
  const getStatusDisplay = () => {
    switch (status) {
      case "uploading":
        return { text: "Uploading...", color: "#3b82f6" };
      case "processing":
      case "transcribing":
        return { text: "Transcribing...", color: "#8b5cf6" };
      case "completed":
        return { text: "Completed", color: "#22c55e" };
      case "error":
        return { text: "Error", color: "#ef4444" };
      default:
        return { text: "Ready", color: "#6b7280" };
    }
  };

  const statusDisplay = getStatusDisplay();

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={handleClose}
          disabled={isUploading}
        >
          <X size={24} color="#9CA3AF" />
        </TouchableOpacity>

        {/* WebSocket Connection Indicator */}
        {uploadedData && (
          <View style={styles.connectionIndicator}>
            <View
              style={[
                styles.connectionDot,
                { backgroundColor: isConnected ? "#22c55e" : "#ef4444" },
              ]}
            />
            <Text style={styles.connectionText}>
              {isConnected ? "Live" : "Disconnected"}
            </Text>
          </View>
        )}
      </View>

      {/* Sound Wave Visualization */}
      <View style={styles.waveWrapper}>
        <View style={styles.waveContainer}>
          {waveHeights.map((height, i) => (
            <Animated.View
              key={i}
              style={[
                styles.waveBar,
                {
                  height: height.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["20%", "100%"],
                  }),
                  backgroundColor: `rgb(${Math.floor(255 * (1 - i / 30))}, ${Math.floor(
                    100 + 155 * (i / 30)
                  )}, ${Math.floor(200 + 55 * (i / 30))})`,
                },
              ]}
            />
          ))}
        </View>
      </View>

      {/* Initial State: Record or Upload */}
      {!audioFileUri && !isRecording && (
        <View style={styles.actionArea}>
          <Text style={styles.title}>Capture New Lecture Audio</Text>

          <TouchableOpacity
            onPress={startRecording}
            style={styles.recordButton}
            disabled={isUploading}
          >
            <View style={styles.recordGlow} />
            <Mic size={64} color="white" />
            <Text style={styles.recordText}>Record</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleFileUpload}
            style={styles.uploadButton}
            disabled={isUploading}
          >
            <Upload size={20} color="#D1D5DB" />
            <Text style={styles.uploadButtonText}>Upload Audio</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Recording State */}
      {isRecording && (
        <View style={styles.actionArea}>
          <Text style={styles.timer}>{formatTime(elapsedTime)}</Text>
          <TouchableOpacity onPress={stopRecording} style={styles.stopButton}>
            <StopCircle size={64} color="white" />
            <Text style={styles.recordText}>Stop</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Audio Captured State */}
      {audioFileUri && !isRecording && (
        <View style={styles.resultArea}>
          <Text style={styles.title}>Audio Captured!</Text>
          <Text style={styles.subtitle}>
            File: <Text style={styles.filename}>{audioFileUri.split("/").pop()}</Text>
          </Text>

          {/* Real-time Status Display */}
          {uploadedData && (
            <View style={styles.statusCard}>
              <View style={styles.statusHeader}>
                {status === "completed" ? (
                  <CheckCircle size={24} color="#22c55e" />
                ) : status === "error" ? (
                  <AlertCircle size={24} color="#ef4444" />
                ) : (
                  <ActivityIndicator size="small" color={statusDisplay.color} />
                )}
                <Text style={[styles.statusText, { color: statusDisplay.color }]}>
                  {statusDisplay.text}
                </Text>
              </View>

              {progress > 0 && progress < 100 && (
                <View style={styles.progressBar}>
                  <View
                    style={[styles.progressFill, { width: `${progress}%` }]}
                  />
                </View>
              )}

              {transcript && (
                <View style={styles.transcriptPreview}>
                  <Text style={styles.transcriptLabel}>Transcript:</Text>
                  <Text style={styles.transcriptText} numberOfLines={3}>
                    {transcript}
                  </Text>
                  <TouchableOpacity onPress={() => onNavigate("lectures")}>
                    <Text style={styles.viewFullLink}>View Full →</Text>
                  </TouchableOpacity>
                </View>
              )}

              {error && (
                <Text style={styles.errorText}>{error}</Text>
              )}
            </View>
          )}

          {/* Play/Pause */}
          {!uploadedData && (
            <TouchableOpacity
              onPress={handlePlayPause}
              style={[styles.actionButton, { backgroundColor: "#22c55e" }]}
            >
              {isPlaying ? (
                <>
                  <Pause size={20} color="white" />
                  <Text style={styles.buttonText}>Pause</Text>
                </>
              ) : (
                <>
                  <Play size={20} color="white" />
                  <Text style={styles.buttonText}>Play</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {/* Upload Button (Auto-transcribe enabled) */}
          {!uploadedData && (
            <TouchableOpacity
              onPress={handleUploadRecording}
              style={[styles.actionButton, { backgroundColor: "#3b82f6" }]}
              disabled={isUploading}
            >
              {isUploading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Upload size={20} color="white" />
                  <Text style={styles.buttonText}>Upload & Transcribe</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {/* Manual Transcribe Button (if upload without auto-transcribe) */}
          {uploadedData && status === "idle" && (
            <TouchableOpacity
              onPress={handleTranscribe}
              style={[styles.actionButton, { backgroundColor: "#8b5cf6" }]}
            >
              <Text style={styles.buttonText}>Start Transcription</Text>
            </TouchableOpacity>
          )}

          {/* Discard Button */}
          <TouchableOpacity
            onPress={discardRecording}
            style={styles.discardButton}
            disabled={isUploading}
          >
            <Text style={styles.discardText}>Discard Audio</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#0f172a",
    alignItems: "center",
  },
  topBar: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconButton: {
    padding: 8,
  },
  connectionIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  connectionText: {
    fontSize: 12,
    color: "#9ca3af",
  },
  waveWrapper: {
    width: "100%",
    height: 96,
    marginBottom: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  waveContainer: {
    width: "100%",
    height: 64,
    flexDirection: "row",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  waveBar: {
    width: 4,
    borderRadius: 999,
    marginHorizontal: 1,
  },
  actionArea: {
    alignItems: "center",
    gap: 24,
  },
  resultArea: {
    alignItems: "center",
    gap: 16,
    width: "100%",
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    color: "#f3f4f6",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
  },
  filename: {
    fontWeight: "500",
  },
  timer: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#f3f4f6",
  },
  recordButton: {
    width: 192,
    height: 192,
    borderRadius: 96,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F97316",
  },
  recordGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    opacity: 0.3,
    backgroundColor: "rgba(255,165,0,0.5)",
  },
  recordText: {
    marginTop: 8,
    color: "white",
    fontWeight: "600",
  },
  uploadButton: {
    width: 192,
    paddingVertical: 12,
    borderRadius: 12,
    borderColor: "#374151",
    borderWidth: 1,
    backgroundColor: "transparent",
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  uploadButtonText: {
    color: "#D1D5DB",
  },
  stopButton: {
    width: 192,
    height: 192,
    borderRadius: 96,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#dc2626",
  },
  actionButton: {
    width: "100%",
    paddingVertical: 12,
    borderRadius: 12,
    marginVertical: 4,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
  },
  discardButton: {
    width: "100%",
    paddingVertical: 8,
    alignItems: "center",
  },
  discardText: {
    fontSize: 16,
    color: "#f87171",
  },
  statusCard: {
    width: "100%",
    padding: 16,
    backgroundColor: "#1f2937",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#374151",
    gap: 12,
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "600",
  },
  progressBar: {
    width: "100%",
    height: 4,
    backgroundColor: "#374151",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#8b5cf6",
  },
  transcriptPreview: {
    gap: 8,
  },
  transcriptLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#c084fc",
  },
  transcriptText: {
    fontSize: 14,
    color: "#d1d5db",
    lineHeight: 20,
  },
  viewFullLink: {
    fontSize: 14,
    color: "#8b5cf6",
    fontWeight: "600",
  },
  errorText: {
    fontSize: 14,
    color: "#ef4444",
  },
});
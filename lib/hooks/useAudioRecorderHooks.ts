import { useState, useRef, useEffect } from "react";
import { Audio } from "expo-av";
import Toast from "react-native-toast-message";

export interface AudioRecorderState {
  isRecording: boolean;
  isPaused: boolean;
  elapsedTime: number;
  audioFileUri: string | null;
  recording: Audio.Recording | null;
}

export const useAudioRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [audioFileUri, setAudioFileUri] = useState<string | null>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Timer effect
  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRecording]);

  const startRecording = async (): Promise<boolean> => {
    try {
      console.log("Requesting audio permissions...");
      
      const permissionResponse = await Audio.requestPermissionsAsync();
      console.log("Permission response:", JSON.stringify(permissionResponse));
      
      if (!permissionResponse.granted) {
        Toast.show({
          type: "error",
          text1: "Permission Denied",
          text2: "Please enable microphone access in device settings",
        });
        console.error("Microphone permission denied");
        return false;
      }

      console.log("Setting audio mode...");
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      console.log("Creating recording...");
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      console.log("Recording created successfully");
      setRecording(newRecording);
      setIsRecording(true);
      setElapsedTime(0);
      setAudioFileUri(null);
      
      Toast.show({ type: "success", text1: "Recording started" });
      return true;
    } catch (error: any) {
      console.error("Failed to start recording:", error);
      console.error("Error stack:", error.stack);
      Toast.show({
        type: "error",
        text1: "Recording Failed",
        text2: error.message || "Could not start recording",
      });
      return false;
    }
  };

  const stopRecording = async (): Promise<string | null> => {
    if (!recording) return null;

    try {
      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      
      const uri = recording.getURI();
      console.log("Recording stopped. URI:", uri);
      
      if (uri) {
        setAudioFileUri(uri);
        Toast.show({ type: "success", text1: "Recording stopped" });
        return uri;
      } else {
        throw new Error("Failed to get recording URI");
      }
    } catch (error: any) {
      console.error("Error stopping recording:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to save recording",
      });
      return null;
    } finally {
      setRecording(null);
    }
  };

  const discardRecording = () => {
    setAudioFileUri(null);
    setElapsedTime(0);
    setIsRecording(false);
    setRecording(null);
    Toast.show({ type: "info", text1: "Audio discarded" });
  };

  const formatTime = (totalSeconds: number): string => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  return {
    isRecording,
    elapsedTime,
    audioFileUri,
    recording,
    startRecording,
    stopRecording,
    discardRecording,
    formatTime,
    setAudioFileUri, // For file picker
  };
};
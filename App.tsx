import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
const queryClient = new QueryClient();

import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  useColorScheme,
  StyleSheet,
  ViewStyle,
} from "react-native";

const APP_NAME = "StudyApp";
import Toast from "react-native-toast-message"; // Using a dedicated toast library for RN

import MobileShell from "./components/MobileShell";
import HomeScreen from "./components/HomeScreen";
import CaptureAudioScreen from "./components/CaptureAudioScreen";
import TranscriptScreen from "./components/TranscriptScreen";
import FlashcardsScreen from "./components/FlashcardsScreen";
import LectureListScreen from "./components/LectureListScreen"; // New screen for lecture list
import { loginWithCredentials } from "./lib/api";

export default function App() {
  const [activeScreen, setActiveScreen] = useState("login"); // 'login', 'home', 'capture-audio', 'transcript', 'flashcards', 'lectures'
  const [screenData, setScreenData] = useState<any>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authToken, setAuthToken] = useState(null);
  const scheme = useColorScheme();
  
  const handleNavigation = (screen: string, data?: any) => {
    setActiveScreen(screen);
    setScreenData(data || null);
  };

  const handleLogin = async () => {
    try {
      setAuthError(null);
      setAuthLoading(true);
      const token = await loginWithCredentials(username.trim(), password.trim());
      setAuthToken(token);
      setIsLoggedIn(true);
    } catch (err: any) {
      setIsLoggedIn(true);
      setAuthError(err.message || "Login failed");
    } finally {
       setIsLoggedIn(true);
      setAuthLoading(false);
    }
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case "home":
        return <HomeScreen onNavigate={handleNavigation} userName={username} />;
      case "capture-audio":
        return <CaptureAudioScreen onNavigate={handleNavigation} />;
      case "transcript":
        return <TranscriptScreen onNavigate={handleNavigation} />;
      case "flashcards":
        return (
          <FlashcardsScreen
            onNavigate={handleNavigation}
            flashcards={screenData?.flashcards}
            lectureTitle={screenData?.lectureTitle}
          />
        );
      case "lectures":
        return <LectureListScreen onNavigate={handleNavigation} />;
      default:
        return <HomeScreen onNavigate={handleNavigation} userName={username} />;
    }
  };

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        {!isLoggedIn ? (
          <View style={authStyles.container}>
            <View style={authStyles.card}>
              <Text style={authStyles.appName}>{APP_NAME}</Text>
              <Text style={authStyles.title}>Welcome back</Text>
              <Text style={authStyles.subtitle}>Sign in to continue</Text>

              <TextInput
                value={username}
                onChangeText={setUsername}
                placeholder="Username"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
                style={authStyles.input}
              />

              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
                style={authStyles.input}
              />

              {authError && (
                <Text style={authStyles.errorText}>{authError}</Text>
              )}

              <TouchableOpacity
                onPress={handleLogin}
                disabled={authLoading}
                style={authStyles.button}
              >
                {authLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={authStyles.buttonText}>Login</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View
            style={[
              styles.container,
              scheme === "dark" && styles.containerDark,
            ]}
          >
            <MobileShell>{renderScreen()}</MobileShell>
            <StatusBar style="light" />
            <Toast />
          </View>
        )}
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const authStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 32,
    paddingHorizontal: 24,
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
 appName: {
  fontSize: 20,
  fontWeight: "700",
  color: "#2563EB",      // same as button background
  textAlign: "center",
  paddingVertical: 4,
  marginBottom: 4,
},
  title: {
    fontSize: 24,
    fontWeight: "600",
    color: "#111827",
    textAlign: "center",
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 24,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: "#111827",
    marginBottom: 12,
    backgroundColor: "#F9FAFB",
  },
  errorText: {
    color: "#DC2626",
    fontSize: 13,
    marginBottom: 8,
  },
  button: {
    marginTop: 8,
    backgroundColor: "#2563EB",
    borderRadius: 9999,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});

const styles: {
  container: ViewStyle;
  containerDark: ViewStyle;
} = {
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111827",
  },
  containerDark: {
    backgroundColor: "#000000",
  },
};
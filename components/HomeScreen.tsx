import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Button,
} from "react-native";
import {
  BookOpenText,
  Mic,
  Sparkles,
  FlashlightIcon,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

interface HomeScreenProps {
  onNavigate: (screen: string, data?: any) => void;
  userName?: string;
}

export default function HomeScreen({ onNavigate, userName }: HomeScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.mainContent}>
        <Text style={styles.greeting}>Hi, {userName || "Student"}!</Text>

        {/* Main Cards Wrapper - center two primary actions */}
        <View style={styles.mainCardsWrapper}>
        {/* Record New Lecture Card */}
        <TouchableOpacity
          onPress={() => onNavigate("capture-audio")}
          style={styles.gradientCard}
        >
          <LinearGradient
            colors={["#8B5CF6", "#EC4899"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
          <Image
            source={{ uri: "https://via.placeholder.com/200" }}
            style={[
              StyleSheet.absoluteFillObject,
              { opacity: 0.2, resizeMode: "cover" },
            ]}
          />
          <View style={styles.cardContent}>
            <View>
              <Text style={styles.cardTitle}>Record New Lecture</Text>
              <Text style={styles.cardSubtitle}>
                Capture and transcribe your classes instantly.
              </Text>
            </View>
            <Mic size={40} color="white" />
          </View>
        </TouchableOpacity>

        {/* Recent Summaries Card */}
        <TouchableOpacity
          onPress={() => onNavigate("lectures")}
          style={styles.card}
        >
          <View style={styles.cardContent}>
            <View>
              <Text style={styles.cardTitleSmall}>Recent Summaries</Text>
              <Text style={styles.cardSubtitle}>
                Quickly review key takeaways from your last sessions.
              </Text>
            </View>
            <BookOpenText size={32} color="#2DD4BF" />
          </View>
        </TouchableOpacity>
      </View>
      </View>

      {/* Bottom Navigation (Simulated) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => onNavigate("home")}
        >
          <Sparkles size={24} color="#9CA3AF" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => onNavigate("lectures")}
        >
          <BookOpenText size={24} color="#9CA3AF" />
          <Text style={styles.navText}>Lectures</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#0f172a", // bg-gray-950
  },
  mainContent: {
    flex: 1,
    justifyContent: "center",
  },
  mainCardsWrapper: {
    marginTop: 12,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#f3f4f6", // text-gray-100
  },
  gradientCard: {
    position: "relative",
    padding: 24,
    marginBottom: 24,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4, // shadow on Android
  },
  card: {
    padding: 24,
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: "#1f2937", // bg-gray-800
    borderWidth: 1,
    borderColor: "#374151", // border-gray-700
    elevation: 4,
  },
  cardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
    color: "white",
  },
  cardTitleSmall: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
    color: "white",
  },
  cardSubtitle: {
    fontSize: 14,
    color: "#9ca3af", // text-gray-400
  },
  bottomNav: {
    marginTop: "auto",
    paddingTop: 16,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#1f2937",
  },
  navButton: {
    alignItems: "center",
  },
  navText: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 4,
  },
});

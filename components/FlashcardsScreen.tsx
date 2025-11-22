import { useState } from "react"
import { View, Text, TouchableOpacity, StyleSheet } from "react-native"
import { Card, CardContent } from "./ui/Card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "./ui/Carousel"
import { ArrowLeft, Lightbulb, CheckCircle } from "lucide-react-native"
import Toast from "react-native-toast-message"

interface FlashcardItem {
  term: string
  definition: string
}

interface FlashcardsScreenProps {
  onNavigate: (screen: string, data?: any) => void
  flashcards?: FlashcardItem[] | string
  lectureTitle?: string
}

const parseFlashcardsFromString = (raw: string | undefined | null): FlashcardItem[] => {
  if (!raw || typeof raw !== "string") return [];

  // Normalize line endings
  const text = raw.replace(/\r\n/g, "\n");

  const cards: FlashcardItem[] = [];

  // Split into flashcard blocks by **Flashcard N:** or **Card N:**
  const blocks = text
    .split(/\*\*(?:Flashcard|Card)\s*\d+:\*\*/gi)
    .map((b) => b.trim())
    .filter(Boolean);

  for (const block of blocks) {
    // Extract Front: (term) and Back: (definition)
    const frontMatch = block.match(/Front:\s*([\s\S]*?)(?=\n\s*Back:|$)/i);
    const backMatch = block.match(/Back:\s*([\s\S]*?)(?=$)/i);

    const term = frontMatch ? frontMatch[1].trim() : "";
    const definition = backMatch ? backMatch[1].trim() : "";

    if (term || definition) {
      cards.push({ term: term || "Flashcard", definition: definition || "" });
    }
  }

  return cards;
};

const mockFlashcards: FlashcardItem[] = [
  {
    term: "Wave-particle duality",
    definition: "Concept where particles exhibit both wave and particle properties.",
  },
  {
    term: "Schrödinger equation",
    definition: "Describes how the quantum state of a physical system changes over time.",
  },
  {
    term: "Heisenberg Uncertainty Principle",
    definition: "Cannot simultaneously know with perfect precision both position and momentum of a particle.",
  },
  {
    term: "Quantum entanglement",
    definition: "Two or more particles become linked, sharing the same fate regardless of distance.",
  },
  {
    term: "Quantum superposition",
    definition: "A quantum system can exist in multiple states at once until observed.",
  },
]

export default function FlashcardsScreen({ onNavigate, flashcards, lectureTitle }: FlashcardsScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  let parsedFlashcards: FlashcardItem[] = [];

  if (Array.isArray(flashcards)) {
    parsedFlashcards = flashcards;
  } else if (typeof flashcards === "string") {
    parsedFlashcards = parseFlashcardsFromString(flashcards);
  }

  const displayFlashcards = parsedFlashcards.length > 0 ? parsedFlashcards : mockFlashcards

  const totalCards = displayFlashcards.length
  const currentCard = totalCards > 0 ? displayFlashcards[Math.min(currentIndex, totalCards - 1)] : null

  const goPrev = () => {
    if (totalCards === 0) return
    setCurrentIndex((prev) => (prev - 1 + totalCards) % totalCards)
  }

  const goNext = () => {
    if (totalCards === 0) return
    setCurrentIndex((prev) => (prev + 1) % totalCards)
  }

  const handleQuizMe = () => {
    Toast.show({
      type: "success",
      text1: "Starting Quiz!",
      text2: "Good luck with your review!",
    })
  }

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity  onPress={() => onNavigate("home")}>
          <ArrowLeft size={24} color="#9CA3AF" />
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>
        {lectureTitle ? `${lectureTitle} - Flashcards` : "Flashcards"}
      </Text>
      {parsedFlashcards.length > 0 && (
        <Text style={styles.subtitle}>{parsedFlashcards.length} flashcards</Text>
      )}

      {currentCard && (
        <View style={styles.cardWrapper}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardIndexText}>
              Card {currentIndex + 1} of {totalCards}
            </Text>
          </View>

          <Card style={styles.card}>
            <CardContent>
              <View style={styles.iconRow}>
                <Lightbulb size={32} color="#FACC15" />
                <Text style={styles.cardLabel}>Question</Text>
              </View>
              <Text style={styles.cardQuestion}>{currentCard.term}</Text>

              <View style={styles.divider} />

              <View style={styles.iconRow}>
                <CheckCircle size={24} color="#34D399" />
                <Text style={styles.cardLabel}>Answer</Text>
              </View>
              <Text style={styles.cardAnswer}>{currentCard.definition}</Text>
            </CardContent>
          </Card>

          <View style={styles.navRow}>
            <TouchableOpacity
              style={[styles.navButton, styles.navButtonLeft]}
              onPress={goPrev}
              disabled={totalCards <= 1}
            >
              <Text style={styles.navButtonText}>Previous</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.navButton, styles.navButtonRight]}
              onPress={goNext}
              disabled={totalCards <= 1}
            >
              <Text style={styles.navButtonText}>Next</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* <TouchableOpacity
        onPress={handleQuizMe}
        style={styles.quizTouchableOpacity}
      >
        <CheckCircle size={20} color="white" style={styles.TouchableOpacityIcon} />
        <Text style={styles.TouchableOpacityText}>Quiz Me</Text>
      </TouchableOpacity> */}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#030712", // gray-950
  },
  topBar: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#F3F4F6", // gray-100
  },
  subtitle: {
    fontSize: 14,
    color: "#9CA3AF", // gray-400
    marginBottom: 24,
  },
  cardWrapper: {
    width: "100%",
    maxWidth: 360,
    marginTop: 24,
    marginBottom: 32,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 8,
  },
  cardIndexText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  card: {
    alignItems: "stretch",
    justifyContent: "center",
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#1F2937", // gray-800
    borderWidth: 1,
    borderColor: "#374151", // gray-700
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  cardLabel: {
    marginLeft: 8,
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  cardQuestion: {
    fontSize: 18,
    fontWeight: "600",
    color: "#F3F4F6",
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#374151",
    marginVertical: 8,
  },
  cardAnswer: {
    fontSize: 16,
    color: "#D1D5DB",
    marginTop: 4,
  },
  navRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  navButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
  },
  navButtonLeft: {
    marginRight: 8,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#4B5563",
  },
  navButtonRight: {
    marginLeft: 8,
    backgroundColor: "#4F46E5",
  },
  navButtonText: {
    color: "#F9FAFB",
    fontSize: 14,
    fontWeight: "600",
  },
  quizTouchableOpacity: {
    width: "100%",
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: "auto",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  TouchableOpacityIcon: {
    marginRight: 8,
  },
  TouchableOpacityText: {
    fontSize: 18,
    color: "white",
  },
})
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import * as Sharing from 'expo-sharing';
import { authenticateUser, generateSummary, triggerPDFExport, downloadPDFFromUrl, triggerFlashcardGeneration } from "../lib/api";
import { useWebSocket } from "../lib/hooks/useWebSocket";
import {
  Card,
  CardContent,
  CardHeader,
} from "./ui/Card";
import Toast from "react-native-toast-message";
import {
  ArrowLeft,
  FileText,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Calendar,
  FileDown,
  RefreshCw,
  Brain,
} from "lucide-react-native";
import Badge from "./ui/Badge";

type FlashcardItem = { term: string; definition: string };
type QAItem = { question: string; answer: string };

interface Lecture {
  id: number | string;
  title: string;
  created_at?: string;
  transcript?: string | null;
  summary?: string | null;
  flashcards?: FlashcardItem[] | null;
  qaHistory?: QAItem[];
  status?: string | null;
}

interface LectureListScreenProps {
  onNavigate: (screen: string, data?: any) => void;
}

export default function LectureListScreen({
  onNavigate,
}: LectureListScreenProps) {
  const [expandedLectures, setExpandedLectures] = useState<Set<string | number>>(new Set());
  const [processingSummaryId, setProcessingSummaryId] = useState<string | number | null>(null);
  const [exportingPdfId, setExportingPdfId] = useState<string | number | null>(null);
  const [pdfLectureTitle, setPdfLectureTitle] = useState<string>("");
  const [generatingFlashcardsId, setGeneratingFlashcardsId] = useState<string | number | null>(null);
  const [flashcardLectureTitle, setFlashcardLectureTitle] = useState<string>("");
  const queryClient = useQueryClient();
  
  // WebSocket for PDF export and flashcard generation status
  const { pdfUrl, flashcards, status: wsStatus } = useWebSocket(exportingPdfId || generatingFlashcardsId);

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["lectures"],
    queryFn: async () => {
      const token = await authenticateUser();

      if (!token) {
        throw new Error("No auth token available");
      }

      const res = await fetch("http://10.0.2.2:8000/api/lectures/", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Fetch failed: ${res.status} ${text}`);
      }

      const json = await res.json();
      console.log("📚 Lectures loaded:", Array.isArray(json) ? json.length : 0);

      // Reverse to show newest first
      return Array.isArray(json) ? json.reverse() : [];
    },
    staleTime: 1000 * 30,
  });

  const summaryMutation = useMutation({
    mutationFn: async (lectureId: number | string) => {
      setProcessingSummaryId(lectureId);
      const result = await generateSummary(lectureId);
      if (!result) {
        throw new Error("Failed to generate summary");
      }
      return { lectureId, summary: result.summary };
    },
    onSuccess: () => {
      setProcessingSummaryId(null);
      Toast.show({
        type: "success",
        text1: "Summary Generated!",
        text2: "Summary has been created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["lectures"] });
    },
    onError: (error: any) => {
      setProcessingSummaryId(null);
      Toast.show({
        type: "error",
        text1: "Summary Failed",
        text2: error.message || "Could not generate summary",
      });
    },
  });

  // Handle PDF download when URL is received from WebSocket
  useEffect(() => {
    if (pdfUrl && exportingPdfId) {
      const downloadAndShare = async () => {
        try {
          // Construct full URL - Django typically serves media files at /media/
          let fullUrl = pdfUrl.startsWith('http') ? pdfUrl : `http://10.0.2.2:8000${pdfUrl}`;
          console.log('PDF URL from WebSocket:', pdfUrl);
          console.log('Attempting to download PDF from:', fullUrl);
          
          const fileUri = await downloadPDFFromUrl(fullUrl, pdfLectureTitle);
          console.log('PDF downloaded successfully to:', fileUri);
          if (!fileUri) {
            throw new Error("Failed to download PDF");
          }
          
          // Check if sharing is available
          const isAvailable = await Sharing.isAvailableAsync();
          
          if (isAvailable) {
            // Share the PDF file
            await Sharing.shareAsync(fileUri, {
              mimeType: 'application/pdf',
              dialogTitle: 'Save or Share PDF',
              UTI: 'com.adobe.pdf',
            });
            
            Toast.show({
              type: "success",
              text1: "PDF Exported!",
              text2: "PDF has been saved and shared",
            });
          } else {
            Toast.show({
              type: "success",
              text1: "PDF Exported!",
              text2: `Saved to: ${fileUri}`,
            });
          }
        } catch (error: any) {
          console.error('PDF download/share error:', error);
          Toast.show({
            type: "error",
            text1: "PDF Export Failed",
            text2: error.message || "Could not export PDF",
          });
        } finally {
          setExportingPdfId(null);
          setPdfLectureTitle("");
        }
      };
      
      downloadAndShare();
    }
  }, [pdfUrl, exportingPdfId, pdfLectureTitle]);

  // Handle flashcard generation when flashcards are received from WebSocket
  useEffect(() => {
    if (flashcards && generatingFlashcardsId) {
      console.log('Flashcards generated:', flashcards.length, 'cards');
      Toast.show({
        type: "success",
        text1: "Flashcards Generated!",
        text2: `${flashcards.length} flashcards created successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["lectures"] });

      onNavigate("flashcards", {
        flashcards,
        lectureTitle: flashcardLectureTitle || "Untitled Lecture",
      });

      setGeneratingFlashcardsId(null);
      setFlashcardLectureTitle("");
    }
  }, [flashcards, generatingFlashcardsId, flashcardLectureTitle, onNavigate, queryClient]);

  const handleGenerateFlashcards = async (lectureId: number | string, lectureTitle: string | undefined) => {
    setGeneratingFlashcardsId(lectureId);
    setFlashcardLectureTitle(lectureTitle || "");
    const success = await triggerFlashcardGeneration(lectureId);
    if (!success) {
      setGeneratingFlashcardsId(null);
      setFlashcardLectureTitle("");
      Toast.show({
        type: "error",
        text1: "Flashcard Generation Failed",
        text2: "Could not trigger flashcard generation",
      });
    } else {
      Toast.show({
        type: "info",
        text1: "Generating Flashcards",
        text2: "Please wait while we create your flashcards...",
      });
    }
  };

  const handleExportPDF = async (lectureId: number | string, lectureTitle: string) => {
    setExportingPdfId(lectureId);
    setPdfLectureTitle(lectureTitle);
    
    const success = await triggerPDFExport(lectureId);
    if (!success) {
      setExportingPdfId(null);
      setPdfLectureTitle("");
      Toast.show({
        type: "error",
        text1: "PDF Export Failed",
        text2: "Could not trigger PDF export",
      });
    } else {
      Toast.show({
        type: "info",
        text1: "Exporting PDF",
        text2: "Please wait while we generate your PDF...",
      });
    }
  };

  const toggleExpanded = (lectureId: string | number) => {
    setExpandedLectures((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(lectureId)) {
        newSet.delete(lectureId);
      } else {
        newSet.add(lectureId);
      }
      return newSet;
    });
  };

  const truncateText = (text: string, maxLength: number = 200) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Unknown date";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  const getStatusBadge = (status?: string | null) => {
    switch (status) {
      case "transcribing":
      case "processing":
        return <Badge label="Processing..." variant="processing" />;
      case "Successful":
      case "completed":
        return <Badge label="Completed" variant="success" />;
      case "Failed":
      case "error":
        return <Badge label="Error" variant="error" />;
      default:
        return <Badge label="Ready" variant="idle" />;
    }
  };

  const lecturesToRender: Lecture[] = Array.isArray(data) ? data : [];

  return (
    <Card style={styles.card}>
      <CardHeader style={styles.cardHeader}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => onNavigate("home")}
          >
            <ArrowLeft size={24} color="#9CA3AF" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.cardTitle}>My Lectures</Text>
            <Text style={styles.cardDescription}>
              {lecturesToRender.length} lecture{lecturesToRender.length !== 1 ? "s" : ""} recorded
            </Text>
          </View>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => refetch()}
            disabled={isRefetching}
          >
            {isRefetching ? (
              <ActivityIndicator size="small" color="#8b5cf6" />
            ) : (
              <RefreshCw size={20} color="#8b5cf6" />
            )}
          </TouchableOpacity>
        </View>
      </CardHeader>

      <CardContent style={styles.cardContent}>
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? (
            <View style={styles.loadingView}>
              <ActivityIndicator size="large" color="#8b5cf6" />
              <Text style={styles.loadingText}>Loading lectures...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorView}>
              <Text style={styles.errorText}>Error loading lectures</Text>
              <Text style={styles.errorDetail}>
                {String((error as Error).message)}
              </Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => refetch()}
                disabled={isRefetching}
              >
                {isRefetching ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <RefreshCw size={16} color="#fff" />
                    <Text style={styles.retryButtonText}>Retry</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : lecturesToRender.length === 0 ? (
            <View style={styles.emptyView}>
              <FileText size={48} color="#6b7280" />
              <Text style={styles.emptyText}>No lectures yet</Text>
              <Text style={styles.emptySubtext}>
                Record your first lecture to get started
              </Text>
            </View>
          ) : (
            <>
              {lecturesToRender.map((lecture) => {
                const isExpanded = expandedLectures.has(lecture.id);
                const hasTranscript = lecture.transcript && lecture.transcript.length > 0;
                const transcriptPreview = hasTranscript
                  ? truncateText(lecture.transcript!, 200)
                  : null;
                const showReadMore = hasTranscript && lecture.transcript!.length > 200;
                const isProcessingSummary = processingSummaryId === lecture.id;
                const isExportingPdf = exportingPdfId === lecture.id;
                const isGeneratingFlashcards = generatingFlashcardsId === lecture.id;
                const hasFlashcards = lecture.flashcards && Array.isArray(lecture.flashcards) && lecture.flashcards.length > 0;

                return (
                  <View key={String(lecture.id)} style={styles.lectureCard}>
                    {/* Header */}
                    <View style={styles.lectureHeader}>
                      <View style={styles.lectureTitleRow}>
                        <Text style={styles.lectureTitle} numberOfLines={2}>
                          {lecture.title || "Untitled Lecture"}
                        </Text>
                        {getStatusBadge(lecture.status)}
                      </View>
                      <View style={styles.dateRow}>
                        <Calendar size={14} color="#9ca3af" />
                        <Text style={styles.lectureDate}>
                          {formatDate(lecture.created_at)}
                        </Text>
                      </View>
                    </View>

                    {/* Transcript Section */}
                    {hasTranscript && (
                      <View style={styles.transcriptSection}>
                        <View style={styles.sectionHeader}>
                          <FileText size={16} color="#c084fc" />
                          <Text style={styles.sectionTitle}>Transcript</Text>
                        </View>
                        <Text style={styles.transcriptText}>
                          {isExpanded ? lecture.transcript : transcriptPreview}
                        </Text>
                        {showReadMore && (
                          <TouchableOpacity
                            style={styles.readMoreButton}
                            onPress={() => toggleExpanded(lecture.id)}
                          >
                            <Text style={styles.readMoreText}>
                              {isExpanded ? "Show Less" : "Read More"}
                            </Text>
                            {isExpanded ? (
                              <ChevronUp size={16} color="#8b5cf6" />
                            ) : (
                              <ChevronDown size={16} color="#8b5cf6" />
                            )}
                          </TouchableOpacity>
                        )}
                      </View>
                    )}

                    {/* Flashcards Section */}
                    {hasFlashcards && (
                      <TouchableOpacity
                        style={styles.flashcardsSection}
                        onPress={() => onNavigate("flashcards", {
                          flashcards: lecture.flashcards,
                          lectureTitle: lecture.title || "Untitled Lecture"
                        })}
                        activeOpacity={0.7}
                      >
                        <View style={styles.sectionHeader}>
                          <Brain size={16} color="#10b981" />
                          <Text style={[styles.sectionTitle, { color: "#10b981" }]}>Flashcards</Text>
                          <Text style={styles.flashcardCount}>
                            {lecture.flashcards!.length} cards
                          </Text>
                        </View>
                        <View style={styles.flashcardsPreview}>
                          {lecture.flashcards!.slice(0, 3).map((card, idx) => (
                            <View key={idx} style={styles.flashcardPreviewItem}>
                              <Text style={styles.flashcardTerm} numberOfLines={1}>
                                {card.term}
                              </Text>
                              <Text style={styles.flashcardDefinition} numberOfLines={2}>
                                {card.definition}
                              </Text>
                            </View>
                          ))}
                          {lecture.flashcards!.length > 3 && (
                            <Text style={styles.flashcardMore}>
                              +{lecture.flashcards!.length - 3} more cards
                            </Text>
                          )}
                        </View>
                        <Text style={styles.viewAllText}>
                          Tap to view all flashcards →
                        </Text>
                      </TouchableOpacity>
                    )}

                    {/* Summary Section */}
                    {lecture.summary && (
                      <View style={styles.summarySection}>
                        <View style={styles.sectionHeader}>
                          <Sparkles size={16} color="#fbbf24" />
                          <Text style={[styles.sectionTitle, { color: "#fbbf24" }]}>Summary</Text>
                        </View>
                        <Text style={styles.summaryText}>{lecture.summary}</Text>
                      </View>
                    )}

                    {/* Actions */}
                    {hasTranscript && (
                      <View style={styles.actionsRow}>
                        <TouchableOpacity
                          style={[
                            styles.actionButton,
                            styles.summaryButton,
                            isProcessingSummary && styles.actionButtonDisabled,
                          ]}
                          onPress={() => summaryMutation.mutate(lecture.id)}
                          disabled={isProcessingSummary}
                        >
                          {isProcessingSummary ? (
                            <ActivityIndicator size="small" color="#fff" />
                          ) : (
                            <>
                              <Sparkles size={16} color="#fff" />
                              <Text style={styles.actionButtonText}>
                                {lecture.summary ? "Regenerate Summary" : "Generate Summary"}
                              </Text>
                            </>
                          )}
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                          style={[
                            styles.actionButton,
                            styles.pdfButton,
                            isExportingPdf && styles.actionButtonDisabled,
                          ]}
                          onPress={() => handleExportPDF(
                            lecture.id, 
                            lecture.title || "Lecture"
                          )}
                          disabled={isExportingPdf}
                        >
                          {isExportingPdf ? (
                            <ActivityIndicator size="small" color="#fff" />
                          ) : (
                            <>
                              <FileDown size={16} color="#fff" />
                              <Text style={styles.actionButtonText}>
                                Export PDF
                              </Text>
                            </>
                          )}
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                          style={[
                            styles.actionButton,
                            styles.flashcardButton,
                            isGeneratingFlashcards && styles.actionButtonDisabled,
                          ]}
                          onPress={() => handleGenerateFlashcards(lecture.id, lecture.title)}
                          disabled={isGeneratingFlashcards}
                        >
                          {isGeneratingFlashcards ? (
                            <ActivityIndicator size="small" color="#fff" />
                          ) : (
                            <>
                              <Brain size={16} color="#fff" />
                              <Text style={styles.actionButtonText}>
                                {hasFlashcards ? "Regenerate" : "Flashcards"}
                              </Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })}
            </>
          )}
        </ScrollView>
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    width: "100%",
    backgroundColor: "#0f172a",
    borderWidth: 0,
  },
  cardHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1e293b",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#1e293b",
    marginRight: 12,
  },
  headerTextContainer: {
    flex: 1,
  },
  refreshButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#1e293b",
    marginLeft: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#f9fafb",
  },
  cardDescription: {
    fontSize: 14,
    color: "#9ca3af",
    marginTop: 2,
  },
  cardContent: {
    flex: 1,
    padding: 0,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingView: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  loadingText: {
    color: "#9ca3af",
    marginTop: 12,
    fontSize: 14,
  },
  errorView: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  errorText: {
    color: "#ef4444",
    fontWeight: "600",
    fontSize: 16,
  },
  errorDetail: {
    color: "#fca5a5",
    marginTop: 8,
    textAlign: "center",
    fontSize: 14,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#8b5cf6",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 16,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
  emptyView: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    color: "#f3f4f6",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
  },
  emptySubtext: {
    color: "#9ca3af",
    fontSize: 14,
    marginTop: 8,
  },
  lectureCard: {
    backgroundColor: "#1e293b",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#334155",
    marginBottom: 16,
  },
  lectureHeader: {
    marginBottom: 12,
  },
  lectureTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  lectureTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: "#f3f4f6",
    lineHeight: 24,
    marginRight: 12,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  lectureDate: {
    fontSize: 13,
    color: "#9ca3af",
    marginLeft: 6,
  },
  transcriptSection: {
    marginTop: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#c084fc",
    marginLeft: 8,
  },
  transcriptText: {
    fontSize: 14,
    color: "#d1d5db",
    lineHeight: 20,
  },
  readMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    marginTop: 8,
  },
  readMoreText: {
    fontSize: 14,
    color: "#8b5cf6",
    fontWeight: "600",
    marginRight: 4,
  },
  summarySection: {
    marginTop: 12,
    padding: 12,
    backgroundColor: "#0f172a",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fbbf24",
  },
  summaryText: {
    fontSize: 14,
    color: "#fde68a",
    lineHeight: 20,
    marginTop: 8,
  },
  flashcardsSection: {
    marginTop: 12,
    padding: 12,
    backgroundColor: "#0f172a",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#10b981",
  },
  flashcardCount: {
    fontSize: 12,
    color: "#6ee7b7",
    marginLeft: "auto",
    fontWeight: "600",
  },
  flashcardsPreview: {
    marginTop: 8,
  },
  flashcardPreviewItem: {
    backgroundColor: "#1e293b",
    padding: 10,
    borderRadius: 6,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#10b981",
  },
  flashcardTerm: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6ee7b7",
    marginBottom: 4,
  },
  flashcardDefinition: {
    fontSize: 12,
    color: "#d1d5db",
    lineHeight: 18,
  },
  flashcardMore: {
    fontSize: 12,
    color: "#9ca3af",
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 4,
  },
  viewAllText: {
    fontSize: 13,
    color: "#10b981",
    fontWeight: "600",
    textAlign: "center",
    marginTop: 12,
  },
  actionsRow: {
    flexDirection: "row",
    marginTop: 12,
    flexWrap: "wrap",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  summaryButton: {
    backgroundColor: "#8b5cf6",
  },
  pdfButton: {
    backgroundColor: "#10b981",
  },
  flashcardButton: {
    backgroundColor: "#3b82f6",
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
});
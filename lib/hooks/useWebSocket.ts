import { useState, useEffect, useRef } from "react";

interface FlashcardItem {
  term: string;
  definition: string;
}

interface WebSocketMessage {
  event: string;
  data: {
    status: string;
    transcript?: string;
    error?: string;
    progress?: number;
    pdf?: string;
    flashcards?: FlashcardItem[];
  };
}

interface UseWebSocketReturn {
  status: string;
  transcript: string | null;
  error: string | null;
  progress: number;
  isConnected: boolean;
  pdfUrl: string | null;
  flashcards: FlashcardItem[] | null;
}

/**
 * Custom hook for WebSocket connection to lecture processing
 * Provides real-time updates for upload and transcription status
 */
export const useWebSocket = (lectureId: number | string | null): UseWebSocketReturn => {
  const [status, setStatus] = useState<string>("idle");
  const [transcript, setTranscript] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [flashcards, setFlashcards] = useState<FlashcardItem[] | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef<number>(0);
  const maxReconnectAttempts = 5;

  useEffect(() => {
    if (!lectureId) {
      // Reset state when no lecture ID
      setStatus("idle");
      setTranscript(null);
      setError(null);
      setProgress(0);
      setIsConnected(false);
      setPdfUrl(null);
      setFlashcards(null);
      return;
    }

    const connectWebSocket = () => {
      try {
        // For Android emulator, use 10.0.2.2 instead of localhost
        const wsUrl = `ws://10.0.2.2:8000/ws/lecture/${lectureId}/`;
        console.log("Connecting to WebSocket:", wsUrl);

        const websocket = new WebSocket(wsUrl);

        websocket.onopen = () => {
          console.log("WebSocket connected");
          setIsConnected(true);
          setError(null);
          reconnectAttempts.current = 0;
        };

        websocket.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            console.log("WebSocket message received:", message);

            if (message.event === "status_update") {
              const { 
                status: newStatus, 
                transcript: newTranscript, 
                progress: newProgress, 
                pdf: pdfUrlData,
                flashcards: flashcardsData 
              } = message.data;

              // Update status
              if (newStatus) {
                setStatus(newStatus);
              }

              // Update transcript
              if (newTranscript) {
                setTranscript(newTranscript);
              }

              // Update progress
              if (newProgress !== undefined) {
                setProgress(newProgress);
              }

              // Update PDF URL
              if (pdfUrlData) {
                setPdfUrl(pdfUrlData);
              }

              // Update flashcards
              if (flashcardsData) {
                console.log('Flashcards received:',flashcardsData, flashcardsData.length);
                setFlashcards(flashcardsData);
              }
            } else if (message.event === "error") {
              setError(message.data.error || "An error occurred");
              setStatus("error");
            }
          } catch (err) {
            console.error("Error parsing WebSocket message:", err);
          }
        };

        websocket.onerror = (error) => {
          console.error("WebSocket error:", error);
          setError("Connection error");
          setIsConnected(false);
        };

        websocket.onclose = (event) => {
          console.log("WebSocket closed:", event.code, event.reason);
          setIsConnected(false);

          // Attempt to reconnect if not a normal closure
          if (event.code !== 1000 && reconnectAttempts.current < maxReconnectAttempts) {
            reconnectAttempts.current += 1;
            const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 10000);
            
            console.log(`Reconnecting in ${delay}ms (attempt ${reconnectAttempts.current})`);
            
            reconnectTimeoutRef.current = setTimeout(() => {
              connectWebSocket();
            }, delay);
          }
        };

        wsRef.current = websocket;
      } catch (err) {
        console.error("Error creating WebSocket:", err);
        setError("Failed to connect");
      }
    };

    connectWebSocket();

    // Cleanup function
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      if (wsRef.current) {
        wsRef.current.close(1000, "Component unmounted");
        wsRef.current = null;
      }
    };
  }, [lectureId]);

  return {
    status,
    transcript,
    error,
    progress,
    isConnected,
    pdfUrl,
    flashcards,
  };
};

export type { FlashcardItem };
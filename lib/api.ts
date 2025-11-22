/**
 * API Configuration and Utilities
 * Centralized API calls for authentication and lecture management
 */
import * as FileSystem from 'expo-file-system';

// TODO: Move these to environment variables
const API_BASE_URL = "http://10.0.2.2:8000/api";
const DEFAULT_USERNAME = "user1";
const DEFAULT_PASSWORD = "1234";

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const getAuthToken = () => authToken;

export interface LoginResponse {
  access: string;
  refresh?: string;
}

export interface LectureUploadResponse {
  id: number | string;
  title: string;
  audio_file: string;
  created_at: string;
  status?: string;
}

export interface TranscriptionResponse {
  status: string;
  transcript?: string;
}

/**
 * Authenticate user and get JWT token from in-memory storage.
 * This no longer auto-logs in with default credentials; a Login screen
 * should call loginWithCredentials and setAuthToken first.
 */
export const authenticateUser = async (): Promise<string | null> => {
  if (authToken) return authToken;
  console.warn("authenticateUser called without a stored token");
  return null;
};

/**
 * Perform username/password login against the API and store the token
 */
export const loginWithCredentials = async (
  username: string,
  password: string
): Promise<string> => {
  const response = await fetch(`${API_BASE_URL}/token/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    let message = "Authentication failed";

    try {
      const data = await response.json();
      if (typeof data === "string") {
        message = data;
      } else if (data?.detail) {
        message = data.detail;
      } else if (Array.isArray(data?.non_field_errors) && data.non_field_errors.length > 0) {
        message = data.non_field_errors[0];
      }
    } catch {
      const text = await response.text().catch(() => "");
      if (text) {
        message = text;
      }
    }

    throw new Error(message || "Invalid username or password");
  }

  const data: LoginResponse = await response.json();
  setAuthToken(data.access);
  return data.access;
};

/**
 * Upload audio file to server
 */
/**
 * Upload audio file to server with optional auto-transcribe
 */
export const uploadLectureAudio = async (
    fileUri: string,
    fileName: string,
    title: string = "Untitled Lecture",
    mimeType: string = "audio/m4a",
    autoTranscribe: boolean = false
  ): Promise<LectureUploadResponse | null> => {
    try {
      const token = await authenticateUser();
      if (!token) {
        throw new Error("Failed to authenticate");
      }
  
      const formData = new FormData();
      formData.append("title", title);
      formData.append("audio_file", {
        uri: fileUri,
        name: fileName,
        type: mimeType,
      } as any);
  
      const response = await fetch(`${API_BASE_URL}/lectures/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });
  
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${response.status} - ${errorText}`);
      }
  
      const data: LectureUploadResponse = await response.json();
  
      // Auto-start transcription if requested
      if (autoTranscribe && data.id) {
        console.log("Auto-starting transcription for lecture:", data.id);
        // Fire and forget - WebSocket will handle status updates
        transcribeLecture(data.id).catch((err) => {
          console.error("Auto-transcribe error:", err);
        });
      }
  
      return data;
    } catch (error) {
      console.error("Upload error:", error);
      return null;
    }
  };

/**
 * Transcribe uploaded lecture
 */
export const transcribeLecture = async (
  lectureId: number | string
): Promise<TranscriptionResponse | null> => {
  try {
    const token = await authenticateUser();
    if (!token) {
      throw new Error("Failed to authenticate");
    }

    const response = await fetch(
      `${API_BASE_URL}/lectures/${lectureId}/transcribe/`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Transcription failed: ${response.status}`);
    }

    const data: TranscriptionResponse = await response.json();
    return data;
  } catch (error) {
    console.error("Transcription error:", error);
    return null;
  }
};

/**
 * Generate summary for a lecture
 */
export const generateSummary = async (
    lectureId: number | string
  ): Promise<{ summary: string } | null> => {
    try {
      const token = await authenticateUser();
      if (!token) {
        throw new Error("Failed to authenticate");
      }
  
      const response = await fetch(
        `${API_BASE_URL}/lectures/${lectureId}/summarize/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
  
      if (!response.ok) {
        throw new Error(`Summary generation failed: ${response.status}`);
      }
  
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Summary generation error:", error);
      return null;
    }
  };


/**
 * Trigger PDF export for a lecture (async via Celery)
 * The PDF URL will be sent via WebSocket when ready
 * 
 * Usage:
 * 1. Call triggerPDFExport(lectureId) to start the export
 * 2. Listen to WebSocket updates using useWebSocket(lectureId)
 * 3. When pdfUrl is received, call downloadPDFFromUrl(pdfUrl, title)
 * 
 * Example:
 * ```
 * const { pdfUrl, status } = useWebSocket(lectureId);
 * 
 * const handleExport = async () => {
 *   await triggerPDFExport(lectureId);
 * };
 * 
 * useEffect(() => {
 *   if (pdfUrl) {
 *     downloadPDFFromUrl(pdfUrl, lectureTitle).then(localUri => {
 *       // Share or open the PDF at localUri
 *     });
 *   }
 * }, [pdfUrl]);
 * ```
 */
export const triggerPDFExport = async (
    lectureId: number | string
  ): Promise<boolean> => {
    try {
      const token = await authenticateUser();
      if (!token) {
        throw new Error("Failed to authenticate");
      }
  
      const response = await fetch(
        `${API_BASE_URL}/lectures/${lectureId}/export_pdf/`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
  
      if (!response.ok) {
        throw new Error(`PDF export trigger failed: ${response.status}`);
      }
  
      console.log('PDF export triggered for lecture:', lectureId);
      return true;
    } catch (error) {
      console.error("PDF export trigger error:", error);
      return false;
    }
  };

/**
 * Trigger flashcard generation for a lecture (async via Celery)
 * The flashcards will be sent via WebSocket when ready
 * 
 * Usage:
 * 1. Call triggerFlashcardGeneration(lectureId) to start generation
 * 2. Listen to WebSocket updates using useWebSocket(lectureId)
 * 3. When flashcards are received, they will be available in the response
 * 
 * Example:
 * ```
 * const { flashcards, status } = useWebSocket(lectureId);
 * 
 * const handleGenerateFlashcards = async () => {
 *   await triggerFlashcardGeneration(lectureId);
 * };
 * 
 * useEffect(() => {
 *   if (flashcards) {
 *     // Display flashcards
 *   }
 * }, [flashcards]);
 * ```
 */
export const triggerFlashcardGeneration = async (
    lectureId: number | string
  ): Promise<boolean> => {
    try {
      const token = await authenticateUser();
      if (!token) {
        throw new Error("Failed to authenticate");
      }
  
      const response = await fetch(
        `${API_BASE_URL}/lectures/${lectureId}/generate_flashcards/`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
  
      if (!response.ok) {
        throw new Error(`Flashcard generation trigger failed: ${response.status}`);
      }
  
      console.log('Flashcard generation triggered for lecture:', lectureId,await response.json());
      return true;
    } catch (error) {
      console.error("Flashcard generation trigger error:", error);
      return false;
    }
  };

/**
 * Download PDF from URL and save to device
 * Returns the local file URI of the downloaded PDF
 */
export const downloadPDFFromUrl = async (
    pdfUrl: string,
    lectureTitle: string = "Lecture"
  ): Promise<string | null> => {
    try {
      // Create a safe filename
      const safeTitle = lectureTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const timestamp = Date.now();
      const fileName = `${safeTitle}_${timestamp}.pdf`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
  
      console.log('Downloading PDF from URL:', pdfUrl);
      console.log('Saving to:', fileUri);
      
      // Try downloading without auth first (media files are usually public)
      let downloadResult = await FileSystem.downloadAsync(
        pdfUrl,
        fileUri
      );
  
      console.log('Download result status:', downloadResult.status);
      
      // If 404 or 401, try with authentication
      if (downloadResult.status === 404 || downloadResult.status === 401) {
        console.log('Retrying with authentication...');
        const token = await authenticateUser();
        if (token) {
          downloadResult = await FileSystem.downloadAsync(
            pdfUrl,
            fileUri,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          console.log('Retry result status:', downloadResult.status);
        }
      }
  
      if (downloadResult.status !== 200) {
        throw new Error(`PDF download failed: ${downloadResult.status}`);
      }
  
      console.log('PDF downloaded successfully to:', downloadResult.uri);
      return downloadResult.uri;
    } catch (error) {
      console.error("PDF download error:", error);
      console.error("Failed URL:", pdfUrl);
      return null;
    }
  };
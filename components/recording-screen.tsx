"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Mic, StopCircle, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface RecordingScreenProps {
  onNavigate: (screen: string) => void
}

export default function RecordingScreen({ onNavigate }: RecordingScreenProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [elapsedTime, setElapsedTime] = useState(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(() => {
        setElapsedTime((prevTime) => prevTime + 1)
      }, 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRecording])

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
  }

  const startRecording = () => {
    setIsRecording(true)
    setElapsedTime(0)
    toast({ title: "Recording started", description: "Capturing audio..." })
  }

  const stopRecording = () => {
    setIsRecording(false)
    toast({ title: "Recording stopped", description: "Audio saved temporarily." })
  }

  const handleSave = () => {
    stopRecording()
    toast({ title: "Lecture Saved", description: "Processing audio for transcript and summary." })
    onNavigate("transcript") // Navigate to transcript screen after saving
  }

  const handleCancel = () => {
    stopRecording()
    setElapsedTime(0)
    toast({ title: "Recording Cancelled", description: "Audio discarded." })
    onNavigate("home") // Go back to home after cancelling
  }

  return (
    <div className="flex flex-col h-full items-center justify-between p-6 text-white">
      {/* Top Bar */}
      <div className="w-full flex justify-start">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onNavigate("home")}
          className="text-gray-400 hover:text-white"
        >
          <X className="h-6 w-6" />
        </Button>
      </div>

      {/* Sound Wave Visualization (Simulated) */}
      <div className="w-full h-24 flex items-center justify-center mb-8">
        <div className="relative w-full h-16 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center gap-1">
            {Array.from({ length: 30 }).map((_, i) => (
              <div
                key={i}
                className={`w-1 h-full bg-gradient-to-b from-purple-400 to-pink-500 rounded-full
                            ${isRecording ? "animate-wave" : ""}`}
                style={{
                  animationDelay: `${i * 0.05}s`,
                  height: `${isRecording ? Math.random() * 80 + 20 : 20}%`, // Dynamic height when recording
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Microphone Button */}
      <div
        className="relative w-48 h-48 rounded-full flex items-center justify-center mb-8
                      bg-gradient-to-br from-orange-500 via-pink-500 to-purple-600 shadow-lg"
      >
        <div
          className="absolute inset-0 rounded-full opacity-30 blur-xl"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255,165,0,0.5) 0%, rgba(255,0,255,0.5) 50%, rgba(128,0,128,0.5) 100%)",
          }}
        />
        <Button
          onClick={isRecording ? stopRecording : startRecording}
          className="relative z-10 w-40 h-40 rounded-full flex items-center justify-center
                     bg-gray-900 border-4 border-gray-700 hover:bg-gray-800 transition-all duration-300"
        >
          {isRecording ? <StopCircle className="w-16 h-16 text-red-500" /> : <Mic className="w-16 h-16 text-white" />}
        </Button>
      </div>

      {/* Timer */}
      <div className="text-6xl font-bold tabular-nums mb-auto text-gray-100">{formatTime(elapsedTime)}</div>

      {/* Action Buttons */}
      <div className="w-full flex justify-around gap-4 mt-auto">
        <Button
          variant="outline"
          className="flex-1 py-3 text-lg rounded-xl border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white bg-transparent"
          onClick={handleCancel}
          disabled={!isRecording && elapsedTime === 0}
        >
          Cancel
        </Button>
        <Button
          className="flex-1 py-3 text-lg rounded-xl bg-gradient-to-r from-blue-500 to-teal-500 text-white hover:from-blue-600 hover:to-teal-600"
          onClick={handleSave}
          disabled={!isRecording && elapsedTime === 0}
        >
          Save
        </Button>
      </div>
    </div>
  )
}

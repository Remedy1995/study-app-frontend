"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArrowLeft, FileDown } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface TranscriptScreenProps {
  onNavigate: (screen: string) => void
}

export default function TranscriptScreen({ onNavigate }: TranscriptScreenProps) {
  const [activeTab, setActiveTab] = useState("transcript")
  const { toast } = useToast()

  const mockTranscript = `
    Welcome to today's lecture on the fascinating world of quantum physics.
    We'll begin by exploring the concept of wave-particle duality, a cornerstone of quantum mechanics, where particles like electrons can behave as both waves and particles.
    This leads us to the famous Schrödinger equation, which describes how the quantum state of a physical system evolves over time. It's a fundamental equation, much like Newton's laws in classical mechanics.
    Next, we'll delve into the Heisenberg Uncertainty Principle, which states that you cannot simultaneously know with perfect precision both the position and momentum of a particle. The more precisely you measure one, the less precisely you can know the other.
    We'll then discuss quantum entanglement, a peculiar phenomenon where two or more particles become linked in such a way that they share the same fate, regardless of the distance separating them. Measuring the state of one instantly influences the state of the other.
    Finally, we'll touch upon quantum superposition, where a quantum system can exist in multiple states at once until it is observed or measured. This is often illustrated by Schrödinger's cat paradox.
    These principles are not just theoretical curiosities; they form the basis for emerging technologies like quantum computing, quantum cryptography, and highly sensitive quantum sensors. Understanding them is key to unlocking the next generation of technological advancements.
    Thank you for your attention, and I look forward to our discussion in the next session.
  `

  const mockSummary = `
    This lecture introduced core quantum physics concepts: wave-particle duality (particles acting as waves/particles), the Schrödinger equation (describing quantum state evolution), and the Heisenberg Uncertainty Principle (limits on simultaneous position/momentum knowledge). It also covered quantum entanglement (linked particles) and superposition (multiple states until measured). These principles are foundational for quantum computing and other advanced technologies.
  `

  const handlePdfDownload = () => {
    toast({
      title: "Generating PDF...",
      description: "Your lecture notes are being compiled.",
    })
    // Simulate PDF generation
    setTimeout(() => {
      toast({
        title: "PDF Ready!",
        description: "The PDF has been generated (simulated).",
        variant: "success",
      })
    }, 1500)
  }

  return (
    <div className="flex flex-col h-full p-6 text-white">
      {/* Top Bar */}
      <div className="w-full flex justify-start mb-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onNavigate("home")}
          className="text-gray-400 hover:text-white"
        >
          <ArrowLeft className="h-6 w-6" />
        </Button>
      </div>

      <h1 className="text-3xl font-bold mb-6 text-gray-100">Lecture on Quantum Physics</h1>

      <Tabs defaultValue="transcript" className="w-full flex-1 flex flex-col" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 bg-gray-800 rounded-xl p-1 mb-4">
          <TabsTrigger
            value="transcript"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-teal-500
                       data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg text-gray-300"
          >
            Transcript
          </TabsTrigger>
          <TabsTrigger
            value="summary"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500
                       data-[state=active]:text-white data-[state=active]:shadow-md rounded-lg text-gray-300"
          >
            Summary
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transcript" className="flex-1 flex flex-col">
          <ScrollArea className="flex-1 w-full rounded-xl border border-gray-700 p-4 bg-gray-800 text-gray-300 text-base leading-relaxed">
            <p className="whitespace-pre-wrap">{mockTranscript.trim()}</p>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="summary" className="flex-1 flex flex-col">
          <ScrollArea className="flex-1 w-full rounded-xl border border-gray-700 p-4 bg-gray-800 text-gray-300 text-base leading-relaxed">
            <p className="whitespace-pre-wrap">{mockSummary.trim()}</p>
          </ScrollArea>
        </TabsContent>
      </Tabs>

      <Button
        className="w-full py-3 text-lg rounded-xl mt-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white
                   hover:from-indigo-700 hover:to-purple-700 shadow-lg"
        onClick={handlePdfDownload}
      >
        <FileDown className="mr-2 h-5 w-5" /> Save as PDF
      </Button>
    </div>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { ArrowLeft, Lightbulb, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface FlashcardItem {
  term: string
  definition: string
}

interface FlashcardsScreenProps {
  onNavigate: (screen: string) => void
}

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

export default function FlashcardsScreen({ onNavigate }: FlashcardsScreenProps) {
  const [showDefinition, setShowDefinition] = useState(false)
  const { toast } = useToast()

  const handleQuizMe = () => {
    toast({
      title: "Starting Quiz!",
      description: "Good luck with your review!",
      variant: "success",
    })
    // In a real app, this would navigate to a quiz mode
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

      <h1 className="text-3xl font-bold mb-6 text-gray-100">Flashcards</h1>

      <Carousel className="w-full max-w-xs mx-auto flex-1 flex items-center justify-center mb-8">
        <CarouselContent>
          {mockFlashcards.map((card, index) => (
            <CarouselItem key={index}>
              <div className="p-1">
                <Card
                  className="flex aspect-square items-center justify-center p-6 rounded-2xl shadow-xl cursor-pointer
                             bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700
                             transform transition-all duration-300 hover:scale-[1.02]"
                  onClick={() => setShowDefinition(!showDefinition)}
                >
                  <CardContent className="flex flex-col items-center justify-center text-center gap-4">
                    <Lightbulb className="w-10 h-10 text-yellow-400" />
                    <span className="text-2xl font-semibold text-gray-100">
                      {showDefinition ? card.definition : card.term}
                    </span>
                    <p className="text-sm text-gray-400">Tap to {showDefinition ? "see term" : "see definition"}</p>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="text-gray-400 hover:text-white" />
        <CarouselNext className="text-gray-400 hover:text-white" />
      </Carousel>

      <Button
        className="w-full py-3 text-lg rounded-xl mt-auto bg-gradient-to-r from-green-500 to-blue-500 text-white
                   hover:from-green-600 hover:to-blue-600 shadow-lg"
        onClick={handleQuizMe}
      >
        <CheckCircle className="mr-2 h-5 w-5" /> Quiz Me
      </Button>
    </div>
  )
}

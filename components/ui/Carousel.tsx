"use client"

import React, { useRef, useState } from "react"
import { FlatList, View, Dimensions, TouchableOpacity, StyleSheet } from "react-native"
import { ChevronLeft, ChevronRight } from "lucide-react-native"

const { width: screenWidth } = Dimensions.get("window")

interface CarouselProps {
  children: React.ReactNode
}

interface CarouselContentProps {
  children: React.ReactNode
}

interface CarouselItemProps {
  children: React.ReactNode
}

interface CarouselControlProps {
  onPress: () => void
}

export function Carousel({ children }: CarouselProps) {
  const flatListRef = useRef<FlatList>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const items = React.Children.toArray(children)

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index)
    }
  })

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  })

  const scrollToIndex = (index: number) => {
    if (flatListRef.current) {
      flatListRef.current.scrollToIndex({ animated: true, index })
    }
  }

  const handleNext = () => {
    const nextIndex = (activeIndex + 1) % items.length
    scrollToIndex(nextIndex)
  }

  const handlePrevious = () => {
    const prevIndex = (activeIndex - 1 + items.length) % items.length
    scrollToIndex(prevIndex)
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={items}
        renderItem={({ item }) => (
          <View style={[styles.itemWrapper, { width: screenWidth * 0.8, marginHorizontal: screenWidth * 0.05 }]}>
            {item}
          </View>
        )}
        keyExtractor={(_, index) => String(index)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged.current}
        viewabilityConfig={viewabilityConfig.current}
      />

      {/* Navigation Buttons */}
      <View style={styles.controls}>
        <CarouselPrevious onPress={handlePrevious} />
        <CarouselNext onPress={handleNext} />
      </View>

      {/* Dots Indicator */}
      <View style={styles.dotsWrapper}>
        {items.map((_, index) => (
          <View
            key={index}
            style={[styles.dot, index === activeIndex ? styles.activeDot : styles.inactiveDot]}
          />
        ))}
      </View>
    </View>
  )
}

export function CarouselContent({ children }: CarouselContentProps) {
  return <View style={styles.carouselContent}>{children}</View>
}

export function CarouselItem({ children }: CarouselItemProps) {
  return <View style={styles.carouselItem}>{children}</View>
}

export function CarouselPrevious({ onPress }: CarouselControlProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.controlButton}>
      <ChevronLeft size={24} color="#D1D5DB" />
    </TouchableOpacity>
  )
}

export function CarouselNext({ onPress }: CarouselControlProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.controlButton}>
      <ChevronRight size={24} color="#D1D5DB" />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    width: "100%",
  },
  itemWrapper: {
    alignItems: "center",
  },
  controls: {
    position: "absolute",
    top: "50%",
    transform: [{ translateY: -20 }],
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 8,
  },
  dotsWrapper: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: "#FFFFFF",
  },
  inactiveDot: {
    backgroundColor: "#6B7280", // gray-500
  },
  carouselContent: {
    flexDirection: "row",
  },
  carouselItem: {
    flex: 1,
  },
  controlButton: {
    padding: 8,
    borderRadius: 50,
    backgroundColor: "#374151", // gray-700
  },
})

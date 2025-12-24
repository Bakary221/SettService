import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const CarouselContext = React.createContext<{
  orientation?: "horizontal" | "vertical"
  scrollNext: () => void
  scrollPrev: () => void
  canScrollNext: boolean
  canScrollPrev: boolean
} | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

const Carousel = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    orientation?: "horizontal" | "vertical"
    opts?: {
      align?: "start" | "center" | "end"
      loop?: boolean
    }
  }
>(({ orientation = "horizontal", opts, className, children, ...props }, ref) => {
  const [emblaRef, setEmblaRef] = React.useState<HTMLElement | null>(null)
  const [canScrollNext, setCanScrollNext] = React.useState(false)
  const [canScrollPrev, setCanScrollPrev] = React.useState(false)

  const scrollNext = React.useCallback(() => {
    if (emblaRef) {
      const container = emblaRef.querySelector('[data-carousel-container]') as HTMLElement
      if (container) {
        const scrollAmount = container.clientWidth
        container.scrollBy({ left: scrollAmount, behavior: 'smooth' })
      }
    }
  }, [emblaRef])

  const scrollPrev = React.useCallback(() => {
    if (emblaRef) {
      const container = emblaRef.querySelector('[data-carousel-container]') as HTMLElement
      if (container) {
        const scrollAmount = container.clientWidth
        container.scrollBy({ left: -scrollAmount, behavior: 'smooth' })
      }
    }
  }, [emblaRef])

  React.useEffect(() => {
    if (emblaRef) {
      const container = emblaRef.querySelector('[data-carousel-container]') as HTMLElement
      if (container) {
        const updateScrollButtons = () => {
          setCanScrollNext(container.scrollLeft < container.scrollWidth - container.clientWidth - 10)
          setCanScrollPrev(container.scrollLeft > 10)
        }

        updateScrollButtons()
        container.addEventListener('scroll', updateScrollButtons)
        window.addEventListener('resize', updateScrollButtons)

        return () => {
          container.removeEventListener('scroll', updateScrollButtons)
          window.removeEventListener('resize', updateScrollButtons)
        }
      }
    }
  }, [emblaRef])

  return (
    <CarouselContext.Provider
      value={{
        orientation: orientation || (opts?.loop ? "horizontal" : undefined),
        scrollNext,
        scrollPrev,
        canScrollNext,
        canScrollPrev,
      }}
    >
      <div
        ref={(node) => {
          setEmblaRef(node)
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        className={cn("relative", className)}
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
})
Carousel.displayName = "Carousel"

const CarouselContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth"
    data-carousel-container
    {...props}
  />
))
CarouselContent.displayName = "CarouselContent"

const CarouselItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    role="group"
    aria-roledescription="slide"
    className={cn("min-w-0 shrink-0 grow-0 basis-full", className)}
    {...props}
  />
))
CarouselItem.displayName = "CarouselItem"

const CarouselPrevious = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button>
>(({ className, variant = "outline", size = "icon", ...props }, ref) => {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()

  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      className={cn(
        "absolute h-8 w-8 rounded-full",
        orientation === "horizontal"
          ? "left-2 top-1/2 -translate-y-1/2"
          : "top-2 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      {...props}
    >
      <ChevronLeft className="h-4 w-4" />
      <span className="sr-only">Previous slide</span>
    </Button>
  )
})
CarouselPrevious.displayName = "CarouselPrevious"

const CarouselNext = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<typeof Button>
>(({ className, variant = "outline", size = "icon", ...props }, ref) => {
  const { orientation, scrollNext, canScrollNext } = useCarousel()

  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      className={cn(
        "absolute h-8 w-8 rounded-full",
        orientation === "horizontal"
          ? "right-2 top-1/2 -translate-y-1/2"
          : "bottom-2 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={!canScrollNext}
      onClick={scrollNext}
      {...props}
    >
      <ChevronRight className="h-4 w-4" />
      <span className="sr-only">Next slide</span>
    </Button>
  )
})
CarouselNext.displayName = "CarouselNext"

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
}

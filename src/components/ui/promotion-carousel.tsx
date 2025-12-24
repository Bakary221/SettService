import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Sparkles, ArrowRight, Percent } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Promotion {
  id: string;
  title: string;
  description: string;
  discount: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  badge: string;
  gradient: string;
}

interface PromotionCarouselProps {
  promotions: Promotion[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
}

export function PromotionCarousel({
  promotions,
  autoPlay = true,
  autoPlayInterval = 2000
}: PromotionCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!autoPlay || promotions.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === promotions.length - 1 ? 0 : prevIndex + 1
      );
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [autoPlay, autoPlayInterval, promotions.length]);

  if (!promotions || promotions.length === 0) {
    return null;
  }

  const currentPromo = promotions[currentIndex];

  const nextSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === promotions.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? promotions.length - 1 : prevIndex - 1
    );
  };

  return (
    <div className="w-full max-w-lg mx-auto px-4">
      <div className="relative">
        {/* Main Card */}
        <Card className="overflow-hidden border-0 shadow-xl">
          <div className={`relative h-48 bg-gradient-to-br ${currentPromo.gradient} flex items-center justify-center overflow-hidden transition-all duration-500`}>
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-4 left-4">
                <Sparkles className="w-16 h-16 text-white" />
              </div>
              <div className="absolute bottom-4 right-4">
                <Percent className="w-12 h-12 text-white" />
              </div>
            </div>

            {/* Content */}
            <div className="relative z-10 text-center text-white px-6">
              <Badge variant="secondary" className="mb-3 bg-white/20 text-white border-white/30">
                {currentPromo.badge}
              </Badge>
              <h3 className="text-2xl font-bold mb-2">{currentPromo.title}</h3>
              <p className="text-lg font-semibold mb-1">{currentPromo.discount}</p>
              <p className="text-sm opacity-90">{currentPromo.description}</p>
            </div>
          </div>

          <CardContent className="p-4">
            <Link to={currentPromo.buttonLink}>
              <Button className="w-full gap-2 bg-primary hover:bg-primary/90">
                {currentPromo.buttonText}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Navigation buttons */}
        {promotions.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-white/50 flex items-center justify-center shadow-lg transition-all"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white border border-white/50 flex items-center justify-center shadow-lg transition-all"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Dots indicator */}
        {promotions.length > 1 && (
          <div className="flex justify-center gap-2 mt-4">
            {promotions.map((_, index) => (
              <button
                key={index}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? 'bg-primary w-6'
                    : 'bg-muted-foreground/30'
                }`}
                onClick={() => setCurrentIndex(index)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
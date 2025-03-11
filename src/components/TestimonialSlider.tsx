
import { useState, useEffect } from "react";
import { Star, ChevronLeft, ChevronRight, MapPin, CreditCard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface Testimonial {
  name: string;
  role: string;
  text: string;
  rating: number;
  country: string;
  visa: string;
}

interface TestimonialSliderProps {
  testimonials: Testimonial[];
}

export const TestimonialSlider = ({ testimonials }: TestimonialSliderProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!isAutoPlaying || isPaused) return;

    const interval = setInterval(() => {
      setDirection("right");
      setCurrentIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, testimonials.length, isPaused]);

  const handlePrevious = () => {
    setIsAutoPlaying(false);
    setDirection("left");
    setCurrentIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length);
  };

  const handleNext = () => {
    setIsAutoPlaying(false);
    setDirection("right");
    setCurrentIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
  };

  const variants = {
    enter: (direction: "left" | "right") => ({
      x: direction === "right" ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: "left" | "right") => ({
      x: direction === "right" ? -300 : 300,
      opacity: 0,
    }),
  };

  // Generate star rating
  const renderStars = (rating: number) => {
    return Array(5)
      .fill(0)
      .map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-400"
          }`}
        />
      ));
  };

  // Format testimonial text to highlight emojis and exclamations
  const formatTestimonialText = (text: string) => {
    // Split by emojis, exclamation marks, or question marks to add styling
    const parts = text.split(/([😊😃🎓💻🏥🧪💃👍✨❤️🚀👏🌟!?]+)/g);
    
    return parts.map((part, index) => {
      // Check if part contains emoji or exclamation
      if (/[😊😃🎓💻🏥🧪💃👍✨❤️🚀👏🌟!?]/.test(part)) {
        return (
          <motion.span 
            key={index}
            className="text-chat-primary font-semibold"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1.1 }}
            transition={{ 
              duration: 0.3,
              repeat: Infinity,
              repeatType: "reverse"
            }}
          >
            {part}
          </motion.span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const currentTestimonial = testimonials[currentIndex];

  return (
    <div 
      className="max-w-3xl mx-auto" 
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative overflow-hidden h-[360px] sm:h-[320px] flex items-center justify-center">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
            }}
            className="absolute w-full"
          >
            <div className="bg-gradient-to-br from-gray-900/80 to-black/90 border border-gray-800 rounded-xl p-6 sm:p-8 shadow-xl backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex flex-col">
                  <div className="flex items-center gap-1 mb-1">
                    {renderStars(currentTestimonial.rating)}
                  </div>
                  <div className="flex items-center gap-1 text-gray-400 text-sm">
                    <MapPin className="h-3 w-3" />
                    <span>{currentTestimonial.country}</span>
                    <span className="mx-1">•</span>
                    <CreditCard className="h-3 w-3" />
                    <span>{currentTestimonial.visa}</span>
                  </div>
                </div>
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="h-10 w-10 rounded-full bg-chat-primary/20 flex items-center justify-center text-chat-primary font-bold"
                  whileHover={{ scale: 1.1 }}
                >
                  {currentTestimonial.name.charAt(0)}
                </motion.div>
              </div>
              
              <motion.blockquote 
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-white text-lg sm:text-xl italic mb-4"
              >
                "{formatTestimonialText(currentTestimonial.text)}"
              </motion.blockquote>
              
              <div className="pt-4 border-t border-gray-800">
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="font-medium text-white"
                >
                  {currentTestimonial.name}
                </motion.p>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-400"
                >
                  {currentTestimonial.role}
                </motion.p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation controls */}
      <div className="flex items-center justify-center mt-6 gap-4">
        <Button 
          onClick={handlePrevious} 
          variant="outline" 
          size="icon" 
          className="border-gray-800 text-white hover:bg-white/10"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        
        <div className="flex gap-2">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setIsAutoPlaying(false);
                setCurrentIndex(index);
              }}
              className={`h-2 rounded-full transition-all ${
                currentIndex === index 
                  ? "w-6 bg-chat-primary" 
                  : "w-2 bg-gray-700 hover:bg-gray-600"
              }`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
        
        <Button 
          onClick={handleNext} 
          variant="outline" 
          size="icon" 
          className="border-gray-800 text-white hover:bg-white/10"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};

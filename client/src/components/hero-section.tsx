import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

interface HeroSectionProps {
  onScrollToUpload: () => void;
}

export default function HeroSection({ onScrollToUpload }: HeroSectionProps) {
  return (
    <section className="bg-gradient-to-br from-primary to-secondary text-white py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-2 lg:gap-8 items-center">
          <div className="mb-8 lg:mb-0">
            <div className="mb-4">
              <span className="inline-block bg-accent/20 text-accent px-4 py-2 rounded-full text-sm font-medium mb-4">
                Turn Moments into Melodies
              </span>
            </div>
            <h2 className="text-4xl lg:text-6xl font-bold leading-tight mb-4">
              <span className="text-white italic">If your pictures could sing...</span>
            </h2>
            <h3 className="text-3xl lg:text-5xl font-bold leading-tight mb-6">
              Turn Your Photos Into a{" "}
              <span className="text-white">Personalized Song</span>
            </h3>
            <p className="text-xl text-gray-100 mb-8 leading-relaxed">
              Upload up to 25 photos and videos (up to 30 seconds each) and our talented musicians will create a custom song with a beautiful video montage of your memories.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                onClick={onScrollToUpload}
                className="bg-accent hover:bg-accent/90 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg"
                data-testid="button-start-creating"
              >
                Start Creating - $99.99
              </Button>
              <Button 
                variant="outline"
                className="border-2 border-white/30 text-white/80 hover:bg-white/10 hover:text-white hover:border-white px-8 py-4 rounded-xl text-lg font-semibold backdrop-blur-sm"
                data-testid="button-watch-example"
              >
                <Play className="mr-2 h-5 w-5" />
                Watch Example
              </Button>
            </div>
          </div>
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
              alt="Creative workspace with music equipment" 
              className="rounded-2xl shadow-2xl w-full h-auto"
            />
            <div className="absolute -bottom-4 -left-4 bg-white rounded-xl p-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-gray-900 font-medium">Creating your song...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

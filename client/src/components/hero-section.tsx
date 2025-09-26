import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import cameraNotesImage from "@assets/generated_images/Camera_with_music_notes_transparent_1f352897.png";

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
              <span className="inline-block bg-primary/20 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
                Turn Moments into Melodies
              </span>
            </div>
            <div className="flex justify-center mb-6">
              <img 
                src={cameraNotesImage} 
                alt="Camera with music notes flowing out" 
                className="w-64 h-auto opacity-90"
              />
            </div>
            <h2 className="text-4xl lg:text-6xl font-bold leading-tight mb-4">
              <span className="text-white italic">If your pictures could sing...</span>
            </h2>
            <h3 className="text-3xl lg:text-5xl font-bold leading-tight mb-6">
              Turn Your Photos Into a{" "}
              <span className="text-white">Personalized Song</span>
            </h3>
            <p className="text-xl text-gray-100 mb-8 leading-relaxed">
              Upload up to 50 photos and videos (up to 30 seconds each) and our talented musicians will create a custom song with a beautiful video montage of your memories.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                onClick={onScrollToUpload}
                size="lg"
                className="bg-white text-primary hover:bg-gray-100 px-8 py-4 text-lg font-semibold shadow-xl"
                data-testid="button-get-started"
              >
                Get Started - $99.99
              </Button>
              <Button 
                variant="outline"
                size="lg"
                className="border-white text-white hover:bg-white/10 px-8 py-4 text-lg font-semibold"
                data-testid="button-see-examples"
              >
                <Play className="mr-2 h-5 w-5" />
                See Examples
              </Button>
            </div>
          </div>
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
              alt="Creative workspace with music equipment" 
              className="rounded-2xl shadow-2xl w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play } from "lucide-react";

export default function ExamplesGallery() {
  const examples = [
    {
      image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
      title: "Wedding Anniversary",
      description: "A romantic ballad celebrating 25 years of love",
      alt: "Professional music studio"
    },
    {
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
      title: "Family Reunion",
      description: "An upbeat folk song about family bonds",
      alt: "Recording studio session"
    },
    {
      image: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
      title: "Graduation Celebration",
      description: "An inspiring anthem for a new chapter",
      alt: "Video editing workspace"
    }
  ];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">See What We Create</h3>
          <p className="text-xl text-gray-600">Examples of our personalized songs and video montages</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {examples.map((example, index) => (
            <Card key={index} className="overflow-hidden hover:shadow-xl transition-shadow" data-testid={`example-${index}`}>
              <img 
                src={example.image} 
                alt={example.alt}
                className="w-full h-48 object-cover"
              />
              <CardContent className="p-6">
                <h5 className="text-lg font-semibold text-gray-900 mb-2">{example.title}</h5>
                <p className="text-gray-600 mb-4">{example.description}</p>
                <Button 
                  variant="ghost" 
                  className="text-primary hover:text-primary/80 p-0 h-auto font-medium"
                  data-testid={`button-listen-sample-${index}`}
                >
                  <Play className="mr-2 h-4 w-4" />
                  Listen to Sample
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

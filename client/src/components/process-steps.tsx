import { Upload, Music, Heart } from "lucide-react";

export default function ProcessSteps() {
  const steps = [
    {
      icon: Upload,
      title: "1. Upload Media",
      description: "Upload up to 25 photos and videos (up to 30 seconds each) that tell your story",
      color: "bg-primary"
    },
    {
      icon: Music,
      title: "2. We Create",
      description: "Our talented musicians compose a personalized song and create your video",
      color: "bg-secondary"
    },
    {
      icon: Heart,
      title: "3. Enjoy & Share",
      description: "Receive your unique song and video to cherish and share with loved ones",
      color: "bg-accent"
    }
  ];

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h3 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">How It Works</h3>
          <p className="text-xl text-gray-600">Simple steps to create your personalized song and video</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={index} className="text-center" data-testid={`step-${index + 1}`}>
                <div className={`${step.color} rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6`}>
                  <Icon className="text-white text-2xl h-8 w-8" />
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-4">{step.title}</h4>
                <p className="text-gray-600">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

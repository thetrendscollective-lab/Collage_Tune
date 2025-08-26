import { useState, useRef } from "react";
import Header from "@/components/header";
import HeroSection from "@/components/hero-section";
import PhotoUpload from "@/components/photo-upload";
import ProcessSteps from "@/components/process-steps";
import ExamplesGallery from "@/components/examples-gallery";
import OrderForm from "@/components/order-form";
import Footer from "@/components/footer";

export default function Home() {
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const uploadSectionRef = useRef<HTMLDivElement>(null);

  const scrollToUpload = () => {
    if (uploadSectionRef.current) {
      uploadSectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-gray-50 font-sans">
      <Header />
      <HeroSection onScrollToUpload={scrollToUpload} />
      <div ref={uploadSectionRef}>
        <PhotoUpload photos={photos} onPhotosChange={setPhotos} onUrlsChange={setPhotoUrls} />
      </div>
      <ProcessSteps />
      <ExamplesGallery />
      <OrderForm photos={photos} photoUrls={photoUrls} />
      <Footer />
    </div>
  );
}

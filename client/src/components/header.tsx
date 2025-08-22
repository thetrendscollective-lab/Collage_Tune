import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export default function Header() {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-primary" data-testid="logo">CollageTune</h1>
            </div>
          </div>
          <nav className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <button 
                onClick={() => scrollToSection('upload-section')}
                className="text-gray-900 hover:text-primary px-3 py-2 text-sm font-medium"
                data-testid="nav-how-it-works"
              >
                How It Works
              </button>
              <a href="#" className="text-gray-500 hover:text-primary px-3 py-2 text-sm font-medium" data-testid="nav-examples">
                Examples
              </a>
              <a href="#" className="text-gray-500 hover:text-primary px-3 py-2 text-sm font-medium" data-testid="nav-pricing">
                Pricing
              </a>
              <a href="#" className="text-gray-500 hover:text-primary px-3 py-2 text-sm font-medium" data-testid="nav-contact">
                Contact
              </a>
            </div>
          </nav>
          <Button variant="ghost" className="md:hidden text-gray-600 hover:text-primary" data-testid="button-mobile-menu">
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </header>
  );
}

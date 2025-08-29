import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <h4 className="text-2xl font-bold text-primary mb-4" data-testid="footer-logo">
              CollageTune
            </h4>
            <p className="text-gray-400 text-sm mb-2">A Trends Collective Company</p>
            <p className="text-gray-300 mb-4 max-w-md">
              <span className="font-medium text-accent">Turn Moments into Melodies</span><br />
              Creating personalized songs and video montages that turn your precious memories into lasting musical treasures.
            </p>
            <div className="flex space-x-4">
              <a 
                href="#" 
                className="text-gray-400 hover:text-white transition-colors"
                data-testid="link-facebook"
              >
                <Facebook className="h-6 w-6" />
              </a>
              <a 
                href="#" 
                className="text-gray-400 hover:text-white transition-colors"
                data-testid="link-instagram"
              >
                <Instagram className="h-6 w-6" />
              </a>
              <a 
                href="#" 
                className="text-gray-400 hover:text-white transition-colors"
                data-testid="link-twitter"
              >
                <Twitter className="h-6 w-6" />
              </a>
              <a 
                href="#" 
                className="text-gray-400 hover:text-white transition-colors"
                data-testid="link-youtube"
              >
                <Youtube className="h-6 w-6" />
              </a>
            </div>
          </div>
          
          <div>
            <h5 className="font-semibold mb-4" data-testid="services-heading">Services</h5>
            <ul className="space-y-2 text-gray-300">
              <li>
                <a href="#" className="hover:text-white transition-colors" data-testid="link-personalized-songs">
                  Personalized Songs
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors" data-testid="link-video-montages">
                  Video Montages
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors" data-testid="link-custom-themes">
                  Custom Themes
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors" data-testid="link-rush-delivery">
                  Rush Delivery
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h5 className="font-semibold mb-4" data-testid="support-heading">Support</h5>
            <ul className="space-y-2 text-gray-300">
              <li>
                <a href="#" className="hover:text-white transition-colors" data-testid="link-help-center">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors" data-testid="link-contact-us">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors" data-testid="link-order-status">
                  Order Status
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors" data-testid="link-refund-policy">
                  Refund Policy
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8">
          <div className="grid md:grid-cols-2 gap-8 text-gray-400">
            <div>
              <h5 className="font-semibold mb-4 text-white">Contact</h5>
              <div className="space-y-2">
                <p className="font-medium">The Trends Collective LLC</p>
                <p>1850 Gateway Blvd. Suite 200</p>
                <p>Concord, CA 94520</p>
                <p>Phone: 925-331-8872</p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p data-testid="copyright">&copy; 2024 CollageTune, A Trends Collective Company. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

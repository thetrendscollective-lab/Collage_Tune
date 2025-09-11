import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Clock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Success() {
  const [sessionId, setSessionId] = useState<string>("");
  const [, setLocation] = useLocation();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionIdParam = urlParams.get('session_id');
    if (sessionIdParam) {
      setSessionId(sessionIdParam);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-secondary py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-xl">
          <CardContent className="p-12 text-center">
            <div className="mb-8">
              <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
              <h1 className="text-4xl font-bold text-gray-900 mb-4">Payment Successful!</h1>
              <p className="text-xl text-gray-600 mb-8">
                Thank you for your order! Your personalized song creation is now in progress.
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">What happens next?</h2>
              
              <div className="space-y-4 text-left">
                <div className="flex items-start space-x-3">
                  <Clock className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Processing Your Order</h3>
                    <p className="text-gray-600">Our talented musicians are reviewing your photos and creating your custom song.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <Mail className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Email Updates</h3>
                    <p className="text-gray-600">You'll receive email updates about your order status and delivery timeline.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Delivery (2-4 Business Days)</h3>
                    <p className="text-gray-600">Your personalized song and video montage will be delivered digitally to your email.</p>
                  </div>
                </div>
              </div>
            </div>

            {sessionId && (
              <div className="bg-blue-50 rounded-lg p-4 mb-8">
                <p className="text-sm text-blue-800">
                  <strong>Order Reference:</strong> {sessionId.slice(-12).toUpperCase()}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Save this reference number for your records
                </p>
              </div>
            )}

            <div className="space-y-4">
              <Button 
                onClick={() => setLocation("/")}
                className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-xl text-lg font-semibold w-full md:w-auto"
                data-testid="button-return-home"
              >
                Return to Home
              </Button>
              
              <p className="text-sm text-gray-500 mt-4">
                Questions? Contact us at support@collagetune.com
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
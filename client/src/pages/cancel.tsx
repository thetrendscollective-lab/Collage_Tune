import { Card, CardContent } from "@/components/ui/card";
import { XCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function Cancel() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-secondary py-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-xl">
          <CardContent className="p-12 text-center">
            <div className="mb-8">
              <XCircle className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h1 className="text-4xl font-bold text-gray-900 mb-4">Payment Cancelled</h1>
              <p className="text-xl text-gray-600 mb-8">
                No worries! Your payment was cancelled and no charges were made.
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Ready to try again?</h2>
              <p className="text-gray-600 mb-4">
                Your photos and form information are still saved. You can go back and complete your order whenever you're ready.
              </p>
            </div>

            <div className="space-y-4">
              <Button 
                onClick={() => setLocation("/")}
                className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-xl text-lg font-semibold w-full md:w-auto"
                data-testid="button-return-home"
              >
                <ArrowLeft className="mr-2 h-5 w-5" />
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
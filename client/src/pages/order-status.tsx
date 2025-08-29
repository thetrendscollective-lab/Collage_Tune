import { useParams } from "wouter";
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, Music, Video, Send, Clock } from "lucide-react";
import type { Order } from "@shared/schema";

const statusSteps = [
  {
    key: "pending",
    label: "Order Received",
    icon: CheckCircle,
    description: "Your order has been received and is being processed"
  },
  {
    key: "payment_confirmed", 
    label: "Payment Confirmed",
    icon: CheckCircle,
    description: "Payment confirmed successfully"
  },
  {
    key: "creating_song",
    label: "Creating Song",
    icon: Music,
    description: "Our musicians are composing your personalized song"
  },
  {
    key: "creating_video",
    label: "Creating Video", 
    icon: Video,
    description: "Creating a beautiful video montage with your photos"
  },
  {
    key: "completed",
    label: "Delivered",
    icon: Send,
    description: "Your personalized song and video have been delivered"
  }
];

export default function OrderStatus() {
  const { orderId } = useParams();

  const { data: order, isLoading, error } = useQuery<Order>({
    queryKey: ['/api/orders', orderId],
    enabled: !!orderId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <p className="text-center text-gray-600">Order not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentStepIndex = statusSteps.findIndex(step => step.key === order.status);
  const currentStep = statusSteps[currentStepIndex] || statusSteps[0];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl text-white p-8 lg:p-12 mb-8">
          <div className="text-center mb-8">
            <CheckCircle className="h-16 w-16 mx-auto mb-4" data-testid="icon-order-confirmed" />
            <h1 className="text-3xl font-bold mb-4">Order Confirmed!</h1>
            <p className="text-xl opacity-90">
              Order #{order.id.slice(0, 8).toUpperCase()} • Estimated delivery: 2-4 business days
            </p>
          </div>

          {/* Progress Tracker */}
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-8 overflow-x-auto">
              {statusSteps.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                
                return (
                  <div key={step.key} className="flex flex-col items-center min-w-0 flex-1">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold mb-2 ${
                      isCompleted 
                        ? isCurrent && order.status === 'creating_song'
                          ? 'bg-accent text-white animate-pulse'
                          : 'bg-white text-primary'
                        : 'bg-white/30 text-white'
                    }`} data-testid={`step-${step.key}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="text-sm text-center font-medium">{step.label}</span>
                    {index < statusSteps.length - 1 && (
                      <div className={`flex-1 h-1 mx-4 ${
                        index < currentStepIndex ? 'bg-white' : 'bg-white/30'
                      }`} />
                    )}
                  </div>
                );
              })}
            </div>

            <Card className="bg-white/10 border-white/20">
              <CardContent className="p-6 text-center">
                <h3 className="text-lg font-semibold mb-2">Current Status</h3>
                <p className="opacity-90">{currentStep.description}</p>
                {order.status === 'creating_song' && (
                  <div className="mt-4 flex items-center justify-center gap-2">
                    <Clock className="h-4 w-4 animate-pulse" />
                    <span className="text-sm">Our musicians are working on your song...</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Order Details */}
        <Card className="shadow-lg">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Details</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Customer Information</h3>
                <div className="space-y-2 text-gray-600">
                  <div>
                    <span className="font-medium">Name:</span> {order.customerName}
                  </div>
                  <div>
                    <span className="font-medium">Email:</span> {order.customerEmail}
                  </div>
                  <div>
                    <span className="font-medium">Order Date:</span>{" "}
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Order Information</h3>
                <div className="space-y-2 text-gray-600">
                  <div>
                    <span className="font-medium">Files Uploaded:</span> {order.photoUrls.length}
                  </div>
                  {order.theme && (
                    <div>
                      <span className="font-medium">Theme:</span>{" "}
                      <Badge variant="secondary" className="capitalize">
                        {order.theme}
                      </Badge>
                    </div>
                  )}
                  <div>
                    <span className="font-medium">Total Amount:</span> ${(order.amount / 100).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
            
            {order.message && (
              <div className="mt-6">
                <h3 className="font-semibold text-gray-900 mb-3">Special Message</h3>
                <p className="text-gray-600 bg-gray-50 p-4 rounded-lg">{order.message}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

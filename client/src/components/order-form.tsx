import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CreditCard, Tag } from "lucide-react";

const formSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  customerEmail: z.string().email("Please enter a valid email"),
  theme: z.string().optional(),
  message: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface OrderFormProps {
  photos: File[];
  photoUrls?: string[];
}

export default function OrderForm({ photos, photoUrls = [] }: OrderFormProps) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      theme: "",
      message: "",
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/orders", {
        ...data,
        photoUrls,
        status: "pending",
        amount: 10499, // $104.99 in cents
      });
      return response.json();
    },
    onSuccess: (order) => {
      toast({
        title: "Order Created",
        description: "Redirecting to checkout...",
      });
      setLocation(`/checkout/${order.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    console.log("Form submission - Photos:", photos.length, "URLs:", photoUrls.length);
    console.log("Submitting order with data:", data);
    
    // Force submit even without photos for beta testing
    const orderData = {
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      theme: data.theme,
      message: data.message,
      photoUrls: photoUrls.length > 0 ? photoUrls : ["placeholder-photo.jpg"],
      status: "pending" as const,
      amount: 10499
    };
    
    createOrderMutation.mutate(orderData);
  };

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-xl">
          <CardContent className="p-8 lg:p-12">
            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold text-gray-900 mb-4">Create Your Personalized Song</h3>
              <div className="inline-flex items-center bg-accent/10 text-accent px-6 py-3 rounded-full text-lg font-semibold">
                <Tag className="mr-2 h-5 w-5" />
                🎉 Launch Special: $104.99 (30% off $149.99)
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Full Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="John Doe" 
                            {...field} 
                            className="px-4 py-3"
                            data-testid="input-customer-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="customerEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Email Address</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="john@example.com" 
                            {...field} 
                            className="px-4 py-3"
                            data-testid="input-customer-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="theme"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-gray-700">Song Theme (Optional)</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="px-4 py-3" data-testid="select-theme">
                            <SelectValue placeholder="Choose a theme..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="romantic">Romantic</SelectItem>
                          <SelectItem value="upbeat">Upbeat & Happy</SelectItem>
                          <SelectItem value="nostalgic">Nostalgic</SelectItem>
                          <SelectItem value="inspirational">Inspirational</SelectItem>
                          <SelectItem value="folk">Folk & Acoustic</SelectItem>
                          <SelectItem value="pop">Pop & Modern</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-gray-700">Special Message or Story (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          rows={4} 
                          placeholder="Tell us about your photos and what makes them special..." 
                          {...field} 
                          className="px-4 py-3"
                          data-testid="textarea-message"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="bg-gray-50 rounded-xl p-6">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-medium text-gray-900">Order Summary</span>
                  </div>
                  <div className="space-y-2 text-gray-600">
                    <div className="flex justify-between">
                      <span>Personalized Song Creation</span>
                      <span className="line-through text-gray-400">$149.99</span>
                    </div>
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>🎉 Launch Discount (30% off)</span>
                      <span>-$45.00</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Your Price</span>
                      <span className="text-green-600 font-semibold">$104.99</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Custom Video Montage</span>
                      <span>Included</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Digital Delivery</span>
                      <span>Included</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Files to be used</span>
                      <span className="font-medium">{photos.length} files</span>
                    </div>
                    <hr className="my-3" />
                    <div className="flex justify-between text-lg font-semibold text-gray-900">
                      <span>Total</span>
                      <span className="text-green-600">$104.99</span>
                    </div>
                  </div>
                </div>

                <div className="text-center space-y-4">
                  <Button 
                    type="submit" 
                    className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg w-full md:w-auto"
                    disabled={createOrderMutation.isPending}
                    data-testid="button-create-order"
                  >
                    <CreditCard className="mr-2 h-5 w-5" />
                    {createOrderMutation.isPending ? "Creating Order..." : "Pay $104.99 & Start Creation"}
                  </Button>
                  
                  <Button 
                    type="button"
                    onClick={() => {
                      console.log("DEBUG: Direct button clicked");
                      const testData = {
                        customerName: form.getValues('customerName') || "Test User",
                        customerEmail: form.getValues('customerEmail') || "test@example.com",
                        theme: "test",
                        message: "Debug test order",
                        photoUrls: ["debug-photo.jpg"],
                        status: "pending" as const,
                        amount: 10499
                      };
                      console.log("DEBUG: Submitting test data:", testData);
                      createOrderMutation.mutate(testData);
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl text-sm font-semibold w-full md:w-auto"
                    data-testid="button-debug-order"
                  >
                    🐛 DEBUG: Force Create Order (Bypass Form)
                  </Button>
                  <p className="text-sm text-gray-500 mt-4">
                    Secure payment powered by Stripe • 2-4 business days delivery
                  </p>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

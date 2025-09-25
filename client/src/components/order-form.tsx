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
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CreditCard, Tag } from "lucide-react";

const formSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  customerEmail: z.string().email("Please enter a valid email"),
  theme: z.string().optional(),
  genre: z.string().min(1, "Please specify a music genre"),
  language: z.string().min(1, "Please specify the song language"),
  message: z.string().min(10, "Please tell us about your photos and story").max(400, "Message must be 400 words or less"),
  keepVideoAudio: z.boolean().default(false),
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
      genre: "",
      language: "",
      message: "",
      keepVideoAudio: false,
    },
  });

  const createCheckoutMutation = useMutation({
    mutationFn: async (data: FormData) => {
      // Use relative path since frontend and backend are on the same domain
      const url = `/api/checkout/session`;
      const payload = {
        ...data,
        photoUrls,
        // Amount removed - server will determine pricing securely
      };
      
      const response = await fetch(url, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Redirecting to checkout...",
        description: "Taking you to secure payment",
      });
      // Redirect to Stripe checkout
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast({
          title: "Error",
          description: "No checkout URL received from server",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Error", 
        description: "Failed to start checkout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    if (photos.length === 0) {
      toast({
        title: "No files uploaded",
        description: "Please upload at least one photo or video before placing your order.",
        variant: "destructive",
      });
      return;
    }

    createCheckoutMutation.mutate(data);
  };

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-xl">
          <CardContent className="p-8 lg:p-12">
            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold text-gray-900 mb-4">Create Your Personalized Song</h3>
              <div className="inline-flex items-center bg-primary/10 text-primary px-6 py-3 rounded-full text-lg font-semibold">
                <Tag className="mr-2 h-5 w-5" />
                🎉 Launch Special: $99.99 (33% off $150.00)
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

                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="genre"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Music Genre</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., Pop, Rock, Country, R&B, Folk..." 
                            {...field} 
                            className="px-4 py-3"
                            data-testid="input-genre"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="language"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Song Language</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., English, Spanish, French..." 
                            {...field} 
                            className="px-4 py-3"
                            data-testid="input-language"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-gray-700">Special Message or Story (400 words or less)</FormLabel>
                      <FormControl>
                        <Textarea 
                          rows={4} 
                          placeholder="Tell us about your photos and what makes them special..." 
                          {...field} 
                          className="px-4 py-3"
                          data-testid="textarea-message"
                          maxLength={2400}
                        />
                      </FormControl>
                      <div className="text-xs text-gray-500 mt-1">
                        {field.value?.length || 0} characters (approximately {Math.ceil((field.value?.length || 0) / 6)} words)
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="keepVideoAudio"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 bg-blue-50 rounded-lg p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-keep-video-audio"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="text-sm font-medium text-gray-900">
                          Keep original audio from video clips
                        </FormLabel>
                        <p className="text-xs text-gray-600">
                          If you upload video clips with audio, check this to keep the original sounds and we'll lower the song volume during those parts. Leave unchecked to remove video audio completely.
                        </p>
                      </div>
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
                      <span className="line-through text-gray-400">$150.00</span>
                    </div>
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>🎉 Launch Discount (33% off)</span>
                      <span>-$50.01</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Your Price</span>
                      <span className="text-green-600 font-semibold">$99.99</span>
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
                      <span className="text-green-600">$99.99</span>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <Button 
                    type="submit" 
                    className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-xl text-lg font-semibold shadow-lg w-full md:w-auto"
                    disabled={createCheckoutMutation.isPending}
                    data-testid="button-create-order"
                  >
                    <CreditCard className="mr-2 h-5 w-5" />
                    {createCheckoutMutation.isPending ? "Starting Checkout..." : "Pay $99.99 & Start Creation"}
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

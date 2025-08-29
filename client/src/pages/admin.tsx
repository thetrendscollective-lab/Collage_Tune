import { useQuery } from "@tanstack/react-query";
import { type Order } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Mail, User, FileImage, DollarSign, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

export default function Admin() {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "payment_confirmed":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-purple-100 text-purple-800";
      case "completed":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "MMM dd, yyyy 'at' h:mm a");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">CollageTune Admin Dashboard</h1>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">CollageTune Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="px-3 py-1">
              {orders.length} Total Orders
            </Badge>
            <Button
              onClick={() => window.location.href = "/"}
              variant="outline"
              data-testid="button-home"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              View Site
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Orders List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">All Orders</h2>
            {orders.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-gray-500">No orders yet</p>
                </CardContent>
              </Card>
            ) : (
              orders.map((order) => (
                <Card
                  key={order.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedOrder?.id === order.id ? "ring-2 ring-blue-500" : ""
                  }`}
                  onClick={() => setSelectedOrder(order)}
                  data-testid={`order-card-${order.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">{order.customerName}</h3>
                        <p className="text-sm text-gray-500 flex items-center mt-1">
                          <Mail className="w-4 h-4 mr-1" />
                          {order.customerEmail}
                        </p>
                      </div>
                      <Badge className={getStatusColor(order.status)}>
                        {order.status.replace("_", " ")}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {formatDate(order.createdAt)}
                      </div>
                      <div className="flex items-center">
                        <FileImage className="w-4 h-4 mr-1" />
                        {order.photoUrls?.length || 0} files
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="w-4 h-4 mr-1" />
                        ${(order.amount / 100).toFixed(2)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Order Details */}
          <div className="sticky top-8">
            {selectedOrder ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Order Details
                    <Badge className={getStatusColor(selectedOrder.status)}>
                      {selectedOrder.status.replace("_", " ")}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Customer Info */}
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center">
                      <User className="w-4 h-4 mr-2" />
                      Customer Information
                    </h4>
                    <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                      <p><span className="font-medium">Name:</span> {selectedOrder.customerName}</p>
                      <p><span className="font-medium">Email:</span> {selectedOrder.customerEmail}</p>
                      <p><span className="font-medium">Phone:</span> {selectedOrder.customerPhone}</p>
                      <p><span className="font-medium">Order Date:</span> {formatDate(selectedOrder.createdAt)}</p>
                      <p><span className="font-medium">Amount:</span> ${(selectedOrder.amount / 100).toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Project Details */}
                  <div>
                    <h4 className="font-semibold mb-2">Project Details</h4>
                    <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                      {selectedOrder.theme && (
                        <p><span className="font-medium">Theme:</span> {selectedOrder.theme}</p>
                      )}
                      {selectedOrder.specialInstructions && (
                        <div>
                          <span className="font-medium">Special Instructions:</span>
                          <p className="mt-1 text-sm bg-white p-2 rounded border">{selectedOrder.specialInstructions}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Uploaded Files */}
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center">
                      <FileImage className="w-4 h-4 mr-2" />
                      Uploaded Files ({selectedOrder.photoUrls?.length || 0})
                    </h4>
                    {selectedOrder.photoUrls && selectedOrder.photoUrls.length > 0 ? (
                      <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                        {selectedOrder.photoUrls.map((url, index) => {
                          // Convert Google Cloud Storage URL to our proxy URL
                          const imageUrl = url.startsWith('https://storage.googleapis.com/') 
                            ? `/api/images/${url.replace('https://storage.googleapis.com/', '')}`
                            : url;
                          
                          return (
                            <div key={index} className="relative group">
                              <img
                                src={imageUrl}
                                alt={`Upload ${index + 1}`}
                                className="w-full h-20 object-cover rounded border cursor-pointer hover:opacity-75"
                                onClick={() => window.open(imageUrl, '_blank')}
                                data-testid={`photo-${index}`}
                                onError={(e) => {
                                  console.error('Failed to load image:', imageUrl);
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded transition-all flex items-center justify-center">
                                <ExternalLink className="w-4 h-4 text-white opacity-0 group-hover:opacity-100" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm">No files uploaded</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div>
                    <h4 className="font-semibold mb-2">Actions</h4>
                    <div className="space-y-2">
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => navigator.clipboard.writeText(selectedOrder.customerEmail)}
                        data-testid="button-copy-email"
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Copy Customer Email
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => window.open(`/order/${selectedOrder.id}`, '_blank')}
                        data-testid="button-view-order"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Customer Order Page
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileImage className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Select an order to view details</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Checkout from "@/pages/checkout";
import OrderStatus from "@/pages/order-status";
import Admin from "@/pages/admin";
import AdminUploadSong from "@/pages/admin-upload-song";
import Success from "@/pages/success";
import Cancel from "@/pages/cancel";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/checkout/:orderId" component={Checkout} />
      <Route path="/order/:orderId" component={OrderStatus} />
      <Route path="/admin" component={Admin} />
      <Route path="/admin/upload" component={AdminUploadSong} />
      <Route path="/success" component={Success} />
      <Route path="/cancel" component={Cancel} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

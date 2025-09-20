import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout/Layout";
import { NotificationProvider } from "@/contexts/NotificationContext";
import Dashboard from "./pages/Dashboard";
import DroneTelemetry from "./pages/DroneTelemetry";
import SoldierHealth from "./pages/SoldierHealth";
import MediaGallery from "./pages/MediaGallery";
import IncidentTimeline from "./pages/IncidentTimeline";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";



const queryClient = new QueryClient();


const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <NotificationProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/drone-telemetry" element={<DroneTelemetry />} />
              <Route path="/soldier-health" element={<SoldierHealth />} />
              <Route path="/media-gallery" element={<MediaGallery />} />
              <Route path="/incident-timeline" element={<IncidentTimeline />} />
              <Route path="/settings" element={<Settings />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </NotificationProvider>
    </TooltipProvider>
  </QueryClientProvider>
);


export default App;

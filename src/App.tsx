import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/lib/auth";
import { useState, useCallback } from "react";
import NavBar from "@/components/NavBar";
import ShowPreview from "@/components/ShowPreview";
import SignIn from "@/pages/SignIn";
import Home from "@/pages/Home";
import CategoryPage from "@/pages/CategoryPage";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/NotFound";
import { Show } from "@/lib/api";
import OnlineStatus from "@/components/OnlineStatus";

const queryClient = new QueryClient();

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/signin" replace />;
  return <>{children}</>;
}

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [selectedShow, setSelectedShow] = useState<Show | null>(null);

  const handleShowSelect = useCallback((show: Show) => {
    setSelectedShow(show);
  }, []);

  return (
    <>
      {isAuthenticated && <NavBar onShowSelect={handleShowSelect} />}
      <Sonner />
      <OnlineStatus />
      {selectedShow && (
        <ShowPreview show={selectedShow} onClose={() => setSelectedShow(null)} />
      )}
      <Routes>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/" element={<AuthGuard><Home onShowSelect={handleShowSelect} /></AuthGuard>} />
        <Route path="/tv-shows" element={<AuthGuard><CategoryPage type="tv" title="TV Shows" onShowSelect={handleShowSelect} /></AuthGuard>} />
        <Route path="/movies" element={<AuthGuard><CategoryPage type="movie" title="Movies" onShowSelect={handleShowSelect} /></AuthGuard>} />
        <Route path="/games" element={<AuthGuard><CategoryPage type="game" title="Video Games" onShowSelect={handleShowSelect} /></AuthGuard>} />
        <Route path="/profile" element={<AuthGuard><Profile /></AuthGuard>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

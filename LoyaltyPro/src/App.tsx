import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LoyaltyProvider } from "@/context/LoyaltyContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Navbar } from "@/components/Navbar";

// Pages
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Redeem from "@/pages/Redeem";
import Referral from "@/pages/Referral";
import History from "@/pages/History";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

// Layout wrapper for protected routes
function DashboardLayout({ children }) {
  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-muted/20">
      <Navbar />
      <div className="flex-1 md:ml-64 pt-16 md:pt-0 p-4 md:p-8 overflow-x-hidden">
        {children}
      </div>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      
      <Route path="/dashboard">
        <ProtectedRoute>
          <DashboardLayout>
            <Dashboard />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/redeem">
        <ProtectedRoute>
          <DashboardLayout>
            <Redeem />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/referral">
        <ProtectedRoute>
          <DashboardLayout>
            <Referral />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/history">
        <ProtectedRoute>
          <DashboardLayout>
            <History />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/admin">
        <ProtectedRoute requireAdmin={true}>
          <DashboardLayout>
            <Admin />
          </DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LoyaltyProvider>
          <WouterRouter base={"/"}>
            <Router />
          </WouterRouter>
        </LoyaltyProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

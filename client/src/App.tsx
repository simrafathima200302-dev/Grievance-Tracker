import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Components & Pages
import { AuthGuard } from "@/components/AuthGuard";
import { Login } from "@/pages/Login";
import { DashboardDelegator } from "@/pages/DashboardDelegator";
import { NewComplaint } from "@/pages/NewComplaint";
import { ComplaintDetails } from "@/pages/ComplaintDetails";
import { AdminDashboard } from "@/pages/AdminDashboard"; // Exported directly for explicit routing if needed, but Delegator handles root

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      {/* Protected Routes */}
      <Route path="/">
        {() => (
          <AuthGuard>
            <DashboardDelegator />
          </AuthGuard>
        )}
      </Route>
      
      <Route path="/new">
        {() => (
          <AuthGuard>
            <NewComplaint />
          </AuthGuard>
        )}
      </Route>

      <Route path="/complaints/:id">
        {() => (
          <AuthGuard>
            <ComplaintDetails />
          </AuthGuard>
        )}
      </Route>

      {/* Explicit Admin routes if they want to navigate via sidebar */}
      <Route path="/analytics">
        {() => (
          <AuthGuard>
            <AdminDashboard />
          </AuthGuard>
        )}
      </Route>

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

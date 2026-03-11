import { useAuth } from "@/hooks/use-auth";
import { StudentDashboard } from "./StudentDashboard";
import { AdminDashboard } from "./AdminDashboard";
import { StaffDashboard } from "./StaffDashboard";
import { Loader2 } from "lucide-react";

export function DashboardDelegator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null; // AuthGuard handles redirect

  switch (user.role) {
    case "student": return <StudentDashboard />;
    case "admin": return <AdminDashboard />;
    case "staff": return <StaffDashboard />;
    default: return <div>Unknown role</div>;
  }
}

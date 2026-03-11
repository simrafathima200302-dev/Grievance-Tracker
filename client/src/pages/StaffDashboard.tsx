import { useComplaints } from "@/hooks/use-complaints";
import { StatusBadge } from "@/components/StatusBadge";
import { format } from "date-fns";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Filter } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function StaffDashboard() {
  const { data: complaints, isLoading } = useComplaints();
  const { user } = useAuth();

  // Staff only sees complaints for their department (backend should filter, but let's be safe)
  const myComplaints = complaints?.filter(c => c.department === user?.department) || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Department Inbox</h1>
        <p className="text-muted-foreground mt-1">Manage complaints assigned to {user?.department}.</p>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))
        ) : myComplaints.length === 0 ? (
          <div className="text-center py-20 px-4 rounded-3xl border border-dashed border-border bg-muted/10">
            <h3 className="text-xl font-semibold mb-2">All caught up!</h3>
            <p className="text-muted-foreground">No complaints currently assigned to your department.</p>
          </div>
        ) : (
          myComplaints.map((complaint) => (
            <Link key={complaint.id} href={`/complaints/${complaint.id}`}>
              <div className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold px-2.5 py-1 bg-secondary text-secondary-foreground rounded-md">
                        #{complaint.id}
                      </span>
                      <StatusBadge status={complaint.status} />
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {complaint.createdAt ? format(new Date(complaint.createdAt), 'MMM d, yyyy') : ''}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      {complaint.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                      From: {complaint.user?.name} • Category: {complaint.category}
                    </p>
                  </div>
                </div>
                <div className="hidden sm:flex w-10 h-10 rounded-full bg-secondary/50 items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors flex-shrink-0">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

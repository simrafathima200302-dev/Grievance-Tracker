import { useComplaints } from "@/hooks/use-complaints";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Plus, FileText, ChevronRight, InboxIcon } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export function StudentDashboard() {
  const { data: complaints, isLoading } = useComplaints();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">My Grievances</h1>
          <p className="text-muted-foreground mt-1">Track and manage your submitted complaints.</p>
        </div>
        <Link href="/new">
          <Button className="h-11 px-6 shadow-lg shadow-primary/20 hover:shadow-xl transition-all">
            <Plus className="w-5 h-5 mr-2" />
            File New Complaint
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-2xl" />
          ))
        ) : complaints?.length === 0 ? (
          <div className="text-center py-20 px-4 rounded-3xl border border-dashed border-border bg-muted/10">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <InboxIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No complaints yet</h3>
            <p className="text-muted-foreground mb-6">You haven't submitted any grievances.</p>
            <Link href="/new">
              <Button variant="outline">File your first complaint</Button>
            </Link>
          </div>
        ) : (
          complaints?.map((complaint) => (
            <Link key={complaint.id} href={`/complaints/${complaint.id}`}>
              <div className="bg-card hover:bg-muted/30 border border-border/50 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold px-2.5 py-1 bg-secondary text-secondary-foreground rounded-md">
                      #{complaint.id}
                    </span>
                    <StatusBadge status={complaint.status} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      {complaint.title}
                    </h3>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <FileText className="w-4 h-4" />
                        {complaint.category} ({complaint.department})
                      </span>
                      <span>•</span>
                      <span>{complaint.createdAt ? format(new Date(complaint.createdAt), 'MMM d, yyyy') : 'Unknown'}</span>
                    </div>
                  </div>
                </div>
                <div className="hidden sm:flex w-10 h-10 rounded-full bg-secondary/50 items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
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

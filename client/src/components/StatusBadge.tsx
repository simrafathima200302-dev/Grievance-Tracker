import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, XCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = {
    "Pending": {
      color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900/50",
      icon: Clock,
    },
    "In Review": {
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-900/50",
      icon: AlertCircle,
    },
    "Resolved": {
      color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-900/50",
      icon: CheckCircle2,
    },
    "Rejected": {
      color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-900/50",
      icon: XCircle,
    }
  };

  const style = config[status as keyof typeof config] || config["Pending"];
  const Icon = style.icon;

  return (
    <Badge variant="outline" className={cn("flex items-center gap-1.5 px-2.5 py-1 font-medium", style.color, className)}>
      <Icon className="w-3.5 h-3.5" />
      {status}
    </Badge>
  );
}

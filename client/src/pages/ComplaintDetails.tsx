import { useParams, useLocation } from "wouter";
import { useComplaint, useUpdateComplaintStatus, useAssignComplaint } from "@/hooks/use-complaints";
import { useComplaintResponses, useCreateResponse, useFeedback, useCreateFeedback } from "@/hooks/use-interactions";
import { useAuth } from "@/hooks/use-auth";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Send, CheckCircle, Clock, MessageSquare, Star } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export function ComplaintDetails() {
  const { id } = useParams<{ id: string }>();
  const complaintId = parseInt(id!);
  const { user } = useAuth();
  const { toast } = useToast();
  
  const { data: complaint, isLoading: isComplaintLoading } = useComplaint(complaintId);
  const { data: responses, isLoading: isResponsesLoading } = useComplaintResponses(complaintId);
  const { data: feedback } = useFeedback(complaintId);
  
  const updateStatus = useUpdateComplaintStatus();
  const assignDept = useAssignComplaint();
  const createResponse = useCreateResponse();
  const submitFeedback = useCreateFeedback();

  const [responseMsg, setResponseMsg] = useState("");
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");

  if (isComplaintLoading) return <div className="p-8"><Skeleton className="h-64 w-full rounded-2xl" /></div>;
  if (!complaint) return <div>Complaint not found</div>;

  const handleStatusChange = async (status: string) => {
    try {
      await updateStatus.mutateAsync({ id: complaintId, status });
      toast({ title: "Status updated" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  const handleAssign = async (department: string) => {
    try {
      await assignDept.mutateAsync({ id: complaintId, department });
      toast({ title: "Department assigned" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  const handleSendResponse = async () => {
    if (!responseMsg.trim()) return;
    try {
      await createResponse.mutateAsync({ complaintId, message: responseMsg });
      setResponseMsg("");
      toast({ title: "Response sent" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  const handleFeedback = async () => {
    try {
      await submitFeedback.mutateAsync({ complaintId, rating, comment: feedbackComment });
      toast({ title: "Feedback submitted. Thank you!" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
      <Button variant="ghost" className="mb-6 -ml-4" onClick={() => window.history.back()}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border/50 rounded-3xl p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-semibold text-muted-foreground">#{complaint.id}</span>
                  <StatusBadge status={complaint.status} />
                </div>
                <h1 className="text-2xl font-display font-bold text-foreground">{complaint.title}</h1>
              </div>
              <div className="text-right text-sm text-muted-foreground">
                <div className="font-medium text-foreground">{complaint.category}</div>
                <div>Assigned to: {complaint.department}</div>
                <div>{complaint.createdAt ? format(new Date(complaint.createdAt), 'MMM d, yyyy h:mm a') : ''}</div>
              </div>
            </div>

            <div className="prose prose-sm dark:prose-invert max-w-none mb-8">
              <p className="whitespace-pre-wrap text-base leading-relaxed">{complaint.description}</p>
            </div>

            {/* Admin Controls */}
            {user?.role === "admin" && (
              <div className="flex flex-wrap gap-4 pt-6 border-t border-border/50 bg-muted/20 -mx-8 -mb-8 p-8 rounded-b-3xl">
                <div className="space-y-2 flex-1 min-w-[200px]">
                  <label className="text-sm font-semibold">Change Status</label>
                  <Select value={complaint.status} onValueChange={handleStatusChange}>
                    <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="In Review">In Review</SelectItem>
                      <SelectItem value="Resolved">Resolved</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 flex-1 min-w-[200px]">
                  <label className="text-sm font-semibold">Reassign Dept</label>
                  <Select value={complaint.department} onValueChange={handleAssign}>
                    <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Academics">Academics</SelectItem>
                      <SelectItem value="Facilities">Facilities</SelectItem>
                      <SelectItem value="Hostel">Hostel</SelectItem>
                      <SelectItem value="IT">IT Support</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Staff Controls */}
            {user?.role === "staff" && (
              <div className="pt-6 border-t border-border/50 mt-8">
                 <label className="text-sm font-semibold mb-2 block">Update Status</label>
                 <Select value={complaint.status} onValueChange={handleStatusChange}>
                    <SelectTrigger className="w-full sm:w-[250px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="In Review">In Review</SelectItem>
                      <SelectItem value="Resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
              </div>
            )}
          </div>

          {/* Feedback Section (Visible to student if resolved) */}
          {user?.role === "student" && complaint.status === "Resolved" && (
            <div className="bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                Resolution Feedback
              </h3>
              
              {feedback ? (
                <div>
                  <div className="flex gap-1 mb-3">
                    {Array.from({length: 5}).map((_, i) => (
                      <Star key={i} className={`w-5 h-5 ${i < feedback.rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted'}`} />
                    ))}
                  </div>
                  <p className="text-muted-foreground italic">"{feedback.comment}"</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">How satisfied are you with the resolution?</p>
                  <div className="flex gap-2">
                    {[1,2,3,4,5].map(num => (
                      <button 
                        key={num} 
                        onClick={() => setRating(num)}
                        className={`p-2 rounded-full transition-colors ${rating >= num ? 'text-yellow-500' : 'text-muted hover:text-yellow-300'}`}
                      >
                        <Star className={`w-8 h-8 ${rating >= num ? 'fill-yellow-500' : ''}`} />
                      </button>
                    ))}
                  </div>
                  <Textarea 
                    placeholder="Any additional comments? (Optional)" 
                    value={feedbackComment}
                    onChange={e => setFeedbackComment(e.target.value)}
                  />
                  <Button onClick={handleFeedback} disabled={submitFeedback.isPending}>
                    Submit Feedback
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Communication Timeline */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm h-full flex flex-col max-h-[800px]">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2 border-b border-border/50 pb-4">
              <MessageSquare className="w-5 h-5 text-primary" />
              Updates & Responses
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">
              {responses?.length === 0 ? (
                <div className="text-center text-muted-foreground py-10 flex flex-col items-center">
                  <Clock className="w-10 h-10 mb-2 opacity-20" />
                  <p>No responses yet.</p>
                </div>
              ) : (
                responses?.map((res, i) => (
                  <div key={res.id} className="relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-[-24px] last:before:bottom-0 before:w-0.5 before:bg-border">
                    <div className="absolute left-0 top-1 w-4 h-4 rounded-full border-[3px] border-card bg-primary z-10" />
                    <div className="bg-muted/30 rounded-2xl p-4 ml-2">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-sm">{res.staff?.name || 'Staff Member'}</span>
                        <span className="text-xs text-muted-foreground">
                          {res.createdAt ? format(new Date(res.createdAt), 'MMM d, h:mm a') : ''}
                        </span>
                      </div>
                      <p className="text-sm text-foreground/90">{res.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {(user?.role === "staff" || user?.role === "admin") && (
              <div className="mt-6 pt-4 border-t border-border/50">
                <Textarea 
                  placeholder="Type a response or update..." 
                  className="mb-3 resize-none min-h-[100px]"
                  value={responseMsg}
                  onChange={e => setResponseMsg(e.target.value)}
                />
                <Button 
                  className="w-full" 
                  onClick={handleSendResponse}
                  disabled={!responseMsg.trim() || createResponse.isPending}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Post Update
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateComplaint } from "@/hooks/use-complaints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = ["Academics", "Facilities", "Hostel", "Faculty", "Other"];
const DEPARTMENTS = ["Academics", "Facilities", "Hostel", "IT"];

export function NewComplaint() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createComplaint = useCreateComplaint();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [department, setDepartment] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createComplaint.mutateAsync({
        title,
        description,
        category,
        department,
      });
      toast({ title: "Success", description: "Your grievance has been submitted." });
      setLocation("/");
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
      <Button variant="ghost" className="mb-6 -ml-4" onClick={() => window.history.back()}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      <div className="bg-card border border-border/50 rounded-3xl p-8 shadow-lg">
        <h1 className="text-3xl font-display font-bold text-foreground mb-2">File a Grievance</h1>
        <p className="text-muted-foreground mb-8">Please provide detailed information so we can resolve your issue efficiently.</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Summary (Title)</Label>
            <Input 
              id="title" 
              placeholder="Briefly summarize the issue..." 
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              className="h-12"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={department} onValueChange={setDepartment} required>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select target department" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="desc">Detailed Description</Label>
            <Textarea 
              id="desc" 
              placeholder="Explain the situation in detail. What happened? Where? When?" 
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
              className="min-h-[150px] resize-y"
            />
          </div>

          <div className="pt-4 flex justify-end">
            <Button 
              type="submit" 
              className="h-12 px-8 bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-lg shadow-primary/20 transition-all hover:-translate-y-1"
              disabled={createComplaint.isPending}
            >
              {createComplaint.isPending ? "Submitting..." : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Grievance
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

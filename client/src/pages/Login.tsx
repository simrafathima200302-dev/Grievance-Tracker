import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldAlert } from "lucide-react";

export function Login() {
  const { login, register, isLoggingIn, isRegistering } = useAuth();
  const [isLoginView, setIsLoginView] = useState(true);
  
  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"student" | "staff" | "admin">("student");
  const [department, setDepartment] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoginView) {
      await login({ email, password });
    } else {
      await register({ 
        email, 
        password, 
        name, 
        role, 
        ...(role === "staff" ? { department } : {}) 
      });
    }
  };

  return (
    <div className="min-h-screen flex bg-background selection:bg-primary/20">
      {/* Left side - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-primary items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-accent z-0" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-overlay z-0" />
        
        <div className="relative z-10 text-white max-w-lg p-12 glass-card border-white/10 mx-12 rounded-3xl">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-8 backdrop-blur-md">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-display font-bold mb-6 leading-tight">
            Campus Grievance <br/>Redressal System
          </h1>
          <p className="text-white/80 text-lg">
            A transparent, efficient, and reliable platform to ensure every student's voice is heard and acted upon.
          </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-display font-bold text-foreground">
              {isLoginView ? "Welcome back" : "Create an account"}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {isLoginView 
                ? "Enter your credentials to access your dashboard" 
                : "Fill in the details below to get started"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLoginView && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name" 
                    placeholder="John Doe" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    required 
                    className="h-12 bg-muted/50 border-transparent focus:bg-background focus:border-primary transition-all"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={role} onValueChange={(v: any) => setRole(v)}>
                    <SelectTrigger className="h-12 bg-muted/50 border-transparent focus:bg-background focus:border-primary transition-all">
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="staff">Department Staff</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {role === "staff" && (
                  <div className="space-y-2 animate-in fade-in zoom-in duration-300">
                    <Label htmlFor="department">Department</Label>
                    <Select value={department} onValueChange={setDepartment} required>
                      <SelectTrigger className="h-12 bg-muted/50 border-transparent focus:bg-background focus:border-primary transition-all">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Academics">Academics</SelectItem>
                        <SelectItem value="Facilities">Facilities</SelectItem>
                        <SelectItem value="Hostel">Hostel</SelectItem>
                        <SelectItem value="IT">IT Support</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="name@example.com" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  required 
                  className="h-12 bg-muted/50 border-transparent focus:bg-background focus:border-primary transition-all"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                  className="h-12 bg-muted/50 border-transparent focus:bg-background focus:border-primary transition-all"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5"
              disabled={isLoggingIn || isRegistering}
            >
              {isLoginView 
                ? (isLoggingIn ? "Signing in..." : "Sign In") 
                : (isRegistering ? "Creating account..." : "Create Account")}
            </Button>
          </form>

          <div className="text-center">
            <button 
              type="button" 
              onClick={() => setIsLoginView(!isLoginView)}
              className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium"
            >
              {isLoginView ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

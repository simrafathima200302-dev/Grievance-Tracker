import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { fetchApi, parseResponse } from "@/lib/api";
import { z } from "zod";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

type User = z.infer<typeof api.auth.me.responses[200]>;
type LoginInput = z.infer<typeof api.auth.login.input>;
type RegisterInput = z.infer<typeof api.auth.register.input>;

export function useAuth() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Listen for unauthorized events to clear cache and redirect
  useEffect(() => {
    const handleUnauthorized = () => {
      queryClient.setQueryData([api.auth.me.path], null);
      setLocation("/login");
    };
    window.addEventListener("auth-unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth-unauthorized", handleUnauthorized);
  }, [queryClient, setLocation]);

  const { data: user, isLoading, error } = useQuery<User | null>({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      if (!localStorage.getItem("token")) return null;
      const res = await fetchApi(api.auth.me.path);
      if (res.status === 401) return null;
      return parseResponse<User>(res);
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginInput) => {
      const res = await fetchApi(api.auth.login.path, {
        method: api.auth.login.method,
        body: JSON.stringify(data),
      });
      return parseResponse<{ user: User; token: string }>(res);
    },
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);
      queryClient.setQueryData([api.auth.me.path], data.user);
      toast({ title: "Welcome back!", description: "Successfully logged in." });
      setLocation("/");
    },
    onError: (err: Error) => {
      toast({ variant: "destructive", title: "Login Failed", description: err.message });
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterInput) => {
      const res = await fetchApi(api.auth.register.path, {
        method: api.auth.register.method,
        body: JSON.stringify(data),
      });
      return parseResponse<{ user: User; token: string }>(res);
    },
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);
      queryClient.setQueryData([api.auth.me.path], data.user);
      toast({ title: "Account created!", description: "Welcome to the system." });
      setLocation("/");
    },
    onError: (err: Error) => {
      toast({ variant: "destructive", title: "Registration Failed", description: err.message });
    }
  });

  const logout = () => {
    localStorage.removeItem("token");
    queryClient.setQueryData([api.auth.me.path], null);
    queryClient.clear();
    setLocation("/login");
  };

  return {
    user,
    isLoading,
    error,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    logout,
    isAuthenticated: !!user,
  };
}

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { fetchApi, parseResponse } from "@/lib/api";
import { z } from "zod";

type ResponseList = z.infer<typeof api.responses.list.responses[200]>;
type FeedbackResponse = z.infer<typeof api.feedback.get.responses[200]>;

// Responses (Staff/Admin replies)
export function useComplaintResponses(complaintId: number) {
  return useQuery({
    queryKey: [api.responses.list.path, complaintId],
    queryFn: async () => {
      const url = buildUrl(api.responses.list.path, { complaintId });
      const res = await fetchApi(url);
      return parseResponse<ResponseList>(res);
    },
    enabled: !!complaintId,
  });
}

export function useCreateResponse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ complaintId, message }: { complaintId: number; message: string }) => {
      const url = buildUrl(api.responses.create.path, { complaintId });
      const res = await fetchApi(url, {
        method: api.responses.create.method,
        body: JSON.stringify({ message }),
      });
      return parseResponse(res);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.responses.list.path, variables.complaintId] });
    },
  });
}

// Feedback (Student rating)
export function useFeedback(complaintId: number) {
  return useQuery({
    queryKey: [api.feedback.get.path, complaintId],
    queryFn: async () => {
      const url = buildUrl(api.feedback.get.path, { complaintId });
      const res = await fetchApi(url);
      if (res.status === 404) return null; // Handle not found gracefully if backend throws
      return parseResponse<FeedbackResponse>(res);
    },
    enabled: !!complaintId,
  });
}

export function useCreateFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ complaintId, rating, comment }: { complaintId: number; rating: number; comment?: string }) => {
      const url = buildUrl(api.feedback.create.path, { complaintId });
      const res = await fetchApi(url, {
        method: api.feedback.create.method,
        body: JSON.stringify({ rating, comment }),
      });
      return parseResponse(res);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.feedback.get.path, variables.complaintId] });
    },
  });
}

// Analytics (Admin only)
export function useAnalytics() {
  return useQuery({
    queryKey: [api.analytics.stats.path],
    queryFn: async () => {
      const res = await fetchApi(api.analytics.stats.path);
      return parseResponse<any>(res);
    },
  });
}

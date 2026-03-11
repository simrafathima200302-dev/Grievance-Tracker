import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { fetchApi, parseResponse } from "@/lib/api";
import { z } from "zod";

type ComplaintListResponse = z.infer<typeof api.complaints.list.responses[200]>;
type ComplaintDetailResponse = z.infer<typeof api.complaints.get.responses[200]>;
type CreateComplaintInput = z.infer<typeof api.complaints.create.input>;

export function useComplaints() {
  return useQuery({
    queryKey: [api.complaints.list.path],
    queryFn: async () => {
      const res = await fetchApi(api.complaints.list.path);
      return parseResponse<ComplaintListResponse>(res);
    },
  });
}

export function useComplaint(id: number) {
  return useQuery({
    queryKey: [api.complaints.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.complaints.get.path, { id });
      const res = await fetchApi(url);
      return parseResponse<ComplaintDetailResponse>(res);
    },
    enabled: !!id,
  });
}

export function useCreateComplaint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateComplaintInput) => {
      const res = await fetchApi(api.complaints.create.path, {
        method: api.complaints.create.method,
        body: JSON.stringify(data),
      });
      return parseResponse(res);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.complaints.list.path] });
    },
  });
}

export function useUpdateComplaintStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const url = buildUrl(api.complaints.updateStatus.path, { id });
      const res = await fetchApi(url, {
        method: api.complaints.updateStatus.method,
        body: JSON.stringify({ status }),
      });
      return parseResponse(res);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.complaints.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.complaints.get.path, variables.id] });
    },
  });
}

export function useAssignComplaint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, department }: { id: number; department: string }) => {
      const url = buildUrl(api.complaints.assign.path, { id });
      const res = await fetchApi(url, {
        method: api.complaints.assign.method,
        body: JSON.stringify({ department }),
      });
      return parseResponse(res);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.complaints.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.complaints.get.path, variables.id] });
    },
  });
}

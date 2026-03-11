import { z } from "zod";
import { insertUserSchema, insertComplaintSchema, insertResponseSchema, insertFeedbackSchema, users, complaints, responses, feedback } from "./schema";

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    register: {
      method: "POST" as const,
      path: "/api/auth/register" as const,
      input: insertUserSchema,
      responses: {
        201: z.object({ user: z.custom<Omit<typeof users.$inferSelect, "password">>(), token: z.string() }),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: "POST" as const,
      path: "/api/auth/login" as const,
      input: z.object({ email: z.string().email(), password: z.string() }),
      responses: {
        200: z.object({ user: z.custom<Omit<typeof users.$inferSelect, "password">>(), token: z.string() }),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    me: {
      method: "GET" as const,
      path: "/api/auth/me" as const,
      responses: {
        200: z.custom<Omit<typeof users.$inferSelect, "password">>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  complaints: {
    list: {
      method: "GET" as const,
      path: "/api/complaints" as const,
      responses: {
        200: z.array(z.custom<typeof complaints.$inferSelect & { user?: Omit<typeof users.$inferSelect, "password"> }>()),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/complaints/:id" as const,
      responses: {
        200: z.custom<typeof complaints.$inferSelect & { user?: Omit<typeof users.$inferSelect, "password"> }>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/complaints" as const,
      input: insertComplaintSchema,
      responses: {
        201: z.custom<typeof complaints.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    updateStatus: {
      method: "PATCH" as const,
      path: "/api/complaints/:id/status" as const,
      input: z.object({ status: z.string() }),
      responses: {
        200: z.custom<typeof complaints.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    assign: {
      method: "PATCH" as const,
      path: "/api/complaints/:id/assign" as const,
      input: z.object({ department: z.string() }),
      responses: {
        200: z.custom<typeof complaints.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    }
  },
  responses: {
    list: {
      method: "GET" as const,
      path: "/api/complaints/:complaintId/responses" as const,
      responses: {
        200: z.array(z.custom<typeof responses.$inferSelect & { staff?: Omit<typeof users.$inferSelect, "password"> }>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/complaints/:complaintId/responses" as const,
      input: insertResponseSchema,
      responses: {
        201: z.custom<typeof responses.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      }
    }
  },
  feedback: {
    get: {
      method: "GET" as const,
      path: "/api/complaints/:complaintId/feedback" as const,
      responses: {
        200: z.custom<typeof feedback.$inferSelect>().nullable(),
        401: errorSchemas.unauthorized,
      }
    },
    create: {
      method: "POST" as const,
      path: "/api/complaints/:complaintId/feedback" as const,
      input: insertFeedbackSchema,
      responses: {
        201: z.custom<typeof feedback.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      }
    }
  },
  analytics: {
    stats: {
      method: "GET" as const,
      path: "/api/analytics/stats" as const,
      responses: {
        200: z.any(),
        401: errorSchemas.unauthorized,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

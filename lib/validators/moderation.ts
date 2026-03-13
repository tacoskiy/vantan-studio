import { z } from "zod";

export const updateReportStatusSchema = z.object({
  reportId: z.string().min(1),
  status: z.enum(["pending", "reviewed", "dismissed"]),
});

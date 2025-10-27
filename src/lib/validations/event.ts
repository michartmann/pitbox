import { z } from "zod";

export const eventCreationSchema = z.object({
  name: z.string().min(3, "Event name must be at least 3 characters").max(100),
  event_type: z.enum(["race_weekend", "practice_day"], {
    required_error: "Please select an event type",
  }),
  series_name: z.string().optional(),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().min(1, "End date is required"),
  track_id: z.string().uuid("Please select a track"),
  classes: z.array(z.enum([
    "Mini",
    "Junior",
    "Senior",
    "X30 Mini",
    "X30 Junior",
    "X30 Senior",
    "DD2",
    "Shifter"
  ])).min(1, "Select at least one class"),
  capacity: z.number().int().min(1, "Capacity must be at least 1").max(100),
  description: z.string().max(1000).optional(),
}).refine(
  (data) => new Date(data.end_date) >= new Date(data.start_date),
  {
    message: "End date must be after start date",
    path: ["end_date"],
  }
);

export type EventCreationFormData = z.infer<typeof eventCreationSchema>;

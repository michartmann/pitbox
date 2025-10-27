import { z } from "zod";

export const eventRegistrationSchema = z.object({
  driver_id: z.string().uuid("Please select a driver"),
  event_id: z.string().uuid(),
  notes: z.string().max(500).optional(),
});

export type EventRegistrationFormData = z.infer<typeof eventRegistrationSchema>;

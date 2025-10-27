import { z } from "zod";

export const driverProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
  class: z.enum([
    "Mini",
    "Junior",
    "Senior",
    "X30 Mini",
    "X30 Junior",
    "X30 Senior",
    "DD2",
    "Shifter",
  ], {
    required_error: "Please select a karting class",
  }),
  racing_number: z
    .number({
      required_error: "Racing number is required",
      invalid_type_error: "Racing number must be a number",
    })
    .int("Racing number must be a whole number")
    .min(1, "Racing number must be at least 1")
    .max(999, "Racing number must be less than 1000"),
  chassis_id: z.string().optional(),
  engine_id: z.string().optional(),
  team_id: z.string().uuid().optional(),
});

export type DriverProfileFormData = z.infer<typeof driverProfileSchema>;

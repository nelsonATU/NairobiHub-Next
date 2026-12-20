import { z } from "zod";

const imageFile = z.custom((file) => typeof File !== "undefined" && file instanceof File, {
  message: "Choose an image file.",
}).refine((file) => file.type.startsWith("image/"), "Only image files are allowed.")
  .refine((file) => file.size <= 5 * 1024 * 1024, "Image must be 5 MB or smaller.");

export const escortProfileSchema = z.object({
  displayName: z.string().trim().min(2, "Enter a display name.").max(80),
  phone: z.string().trim().min(9, "Enter a valid phone number.").max(20),
  age: z.coerce.number().int().min(18, "You must be at least 18.").max(99),
  county: z.string().trim().min(2, "Enter a county."),
  area: z.string().trim().min(2, "Enter an area or town."),
  bodyType: z.enum(["Skinny", "Medium build", "Athletic / muscular", "Curvy", "Big"], { required_error: "Select a body type." }),
  gender: z.string().trim().min(1, "Select a gender."),
  description: z.string().trim().max(600).optional().default(""),
  profileImage: imageFile,
  interestedIn: z.array(z.enum(["Everyone", "Women", "Men", "Transgender"])).min(1, "Choose at least one option for who you are interested in."),
  services: z.array(z.string()).min(1, "Choose at least one service."),
  plan: z.enum(["basic", "featured", "premium"]),
  workingDays: z.array(z.string()).min(1, "Choose at least one working day."),
  workingHours: z.string().max(80).optional().default(""),
  adultConfirmed: z.literal(true, { errorMap: () => ({ message: "Confirm the profile is for an adult aged 18 or over." }) }),
});

export const agencySchema = z.object({
  agencyName: z.string().trim().min(2, "Enter the agency name.").max(100),
  contactName: z.string().trim().min(2, "Enter the administrator name.").max(80),
  phone: z.string().trim().min(9, "Enter a valid phone number.").max(20),
  email: z.string().trim().email("Enter a valid email address."),
  county: z.string().trim().min(2, "Enter a county."),
  area: z.string().trim().min(2, "Enter an area or town."),
  description: z.string().trim().max(600).optional().default(""),
  logo: imageFile.nullable().optional(),
});

export const escortStepFields = [
  ["displayName", "phone", "age", "county", "area", "gender", "bodyType", "description", "profileImage", "adultConfirmed"],
  ["interestedIn"], ["services"], ["plan"], ["workingDays", "workingHours"],
];

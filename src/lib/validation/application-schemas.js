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

// Agency registration creates the agency account only. Escort profile data,
// media, services and subscription choices are collected later in the agency dashboard.
export const agencySchema = z.object({
  name: z.string().trim().min(2, "Enter the agency name.").max(120),
  phone: z.string().trim().min(9, "Enter a valid agency contact phone number.").max(20),
  email: z.union([
    z.string().trim().email("Enter a valid agency email address."),
    z.literal(""),
  ]).optional(),
  description: z.string().trim().max(500, "Agency description must be 500 characters or fewer.").optional().default(""),
  areaId: z.string().trim().min(1, "Select an area from the location directory."),
  bannerImageUrl: z.string().url("Upload an agency banner image before continuing."),
  services: z.array(z.string().trim().min(1).max(80)).max(40).optional().default([]),
  workingDays: z.array(z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"])).max(7).optional().default([]),
  faqs: z.array(z.object({
    question: z.string().trim().min(1).max(160),
    answer: z.string().trim().min(1).max(600),
  })).max(10).optional().default([]),
});

export const escortStepFields = [
  ["displayName", "phone", "age", "county", "area", "gender", "bodyType", "description", "profileImage", "adultConfirmed"],
  ["interestedIn"], ["services"], ["plan"], ["workingDays", "workingHours"],
];

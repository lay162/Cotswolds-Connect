import { z } from "zod";

const email = z.string().trim().email().max(254);
const name = z.string().trim().min(1).max(120);
const phone = z.string().trim().max(40).optional();

export const businessInterestSchema = z.object({
  businessName: name,
  contactName: name,
  email,
  phone,
  townId: z.string().uuid().optional().or(z.literal("")),
  categorySlug: z.string().max(64).optional(),
  message: z.string().trim().max(2000).optional(),
  wantsFounding: z.boolean().default(false),
});

export const callbackRequestSchema = z.object({
  contactName: name,
  email,
  phone: z.string().trim().min(6).max(40),
  preferredTimes: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(2000).optional(),
});

export const foundingApplicationSchema = z.object({
  businessName: name,
  contactName: name,
  email,
  phone,
  townId: z.string().uuid().optional().or(z.literal("")),
  website: z.string().trim().url().max(500).optional().or(z.literal("")),
  pitch: z.string().trim().min(20).max(4000),
});

const password = z.string().trim().min(10, "Use at least 10 characters").max(128);

export const residentSignupSchema = z
  .object({
    email,
    displayName: name,
    password,
    confirmPassword: z.string().trim().min(1, "Confirm your password"),
    townId: z.string().uuid().min(1, "Select your town"),
    interestSlugs: z.array(z.string()).default([]),
    newsletterOptIn: z.boolean().default(false),
    consentVersion: z.string().min(1),
    acceptPrivacy: z.literal(true, {
      message: "You must accept the privacy notice",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type BusinessInterestInput = z.infer<typeof businessInterestSchema>;
export type CallbackRequestInput = z.infer<typeof callbackRequestSchema>;
export type FoundingApplicationInput = z.infer<typeof foundingApplicationSchema>;
export type ResidentSignupInput = z.infer<typeof residentSignupSchema>;
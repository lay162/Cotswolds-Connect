export type UserRole =
  | "super_admin"
  | "regional_admin"
  | "moderator"
  | "business_owner"
  | "resident";

export type PlatformUser = {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  homeTownSlug?: string;
  interests?: string[];
  businessId?: string;
  /** scrypt hash — never store plaintext passwords */
  passwordHash?: string;
  notificationPreferences?: NotificationPreferences;
  /** Regional administrators — slugs from `lib/admin/regions` ADMIN_REGIONS */
  adminRegionSlugs?: string[];
  createdAt: string;
  updatedAt?: string;
  /** Incremented on password change to invalidate older session cookies. */
  sessionEpoch?: number;
};

export type MembershipCode = "free" | "local" | "growth" | "premium";

export type PlatformCategory = {
  slug: string;
  name: string;
  parentSlug?: string;
};

export type PlatformBusiness = {
  isSample?: boolean;
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  categorySlugs: string[];
  primaryTownSlug: string;
  serviceTownSlugs: string[];
  countySlug: string;
  addressLine?: string;
  postcode?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  coverUrl?: string;
  galleryUrls: string[];
  openingHours?: string;
  membershipCode: MembershipCode;
  verified: boolean;
  /** Separate from `verified` display — tracks verification workflow */
  verificationStatus: "unverified" | "pending" | "verified";
  verificationCheckedAt?: string;
  verificationCheckedByUserId?: string;
  /** Independent public badges (automated verification scheme) */
  badgeVerifiedBusiness?: boolean;
  badgeVerifiedOwner?: boolean;
  badgeInsuranceVerified?: boolean;
  ownerUserId?: string;
  featured: boolean;
  status: "approved" | "pending" | "suspended";
  social?: { facebook?: string; instagram?: string };
  createdAt: string;
  /** Founding programme — retained for display and price protection window */
  foundingMember?: boolean;
  foundingAcceptedAt?: string;
  foundingPriceProtectedUntil?: string;
  foundingApplicationId?: string;
};

export type LeadStatus =
  | "new"
  | "assigned"
  | "contacted"
  | "quoted"
  | "won"
  | "lost"
  | "closed";

export type PlatformLead = {
  id: string;
  serviceCategorySlug: string;
  townSlug: string;
  description: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  consentVersion: string;
  consentAt: string;
  sharedDistribution: boolean;
  status: LeadStatus;
  assignedBusinessIds: string[];
  residentUserId?: string;
  createdAt: string;
  updatedAt: string;
  audit: { at: string; action: string; byUserId?: string }[];
};

export type NewsStatus = "draft" | "pending" | "published" | "rejected";

export type PlatformNews = {
  isSample?: boolean;
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  townSlug?: string;
  imageUrl?: string;
  featured: boolean;
  publishedAt: string;
  authorName: string;
  status: NewsStatus;
  authorUserId?: string;
  expiresAt?: string;
  rejectedReason?: string;
  createdAt: string;
  updatedAt: string;
};

export type PlatformMessageThread = {
  id: string;
  businessId: string;
  residentUserId: string;
  leadId?: string;
  subject: string;
  status: "open" | "closed";
  createdAt: string;
  updatedAt: string;
};

export type PlatformMessage = {
  id: string;
  threadId: string;
  senderUserId: string;
  body: string;
  createdAt: string;
  readAt?: string;
};

export type NotificationCategory = "lead" | "message" | "moderation" | "system";

/** In-app notification opt-in keys (all default to enabled). */
export type NotificationPreferenceKey =
  | "messages"
  | "enquiry_updates"
  | "job_updates"
  | "review_moderation"
  | "founding"
  | "community";

export type NotificationPreferences = Partial<Record<NotificationPreferenceKey, boolean>>;

export type PlatformNotification = {
  id: string;
  userId: string;
  title: string;
  body: string;
  href?: string;
  category: NotificationCategory;
  readAt?: string;
  createdAt: string;
};

export type PlatformReview = {
  id: string;
  businessId: string;
  authorUserId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  body: string;
  status: "pending" | "published" | "rejected" | "reported";
  businessResponse?: string;
  businessResponseAt?: string;
  businessResponseByUserId?: string;
  businessResponseStatus?: "pending" | "published" | "rejected";
  rejectedReason?: string;
  createdAt: string;
  updatedAt: string;
};

export type PlatformEvent = {
  isSample?: boolean;
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  townSlug: string;
  venue: string;
  startsAt: string;
  endsAt?: string;
  organiser: string;
  bookingUrl?: string;
  imageUrl?: string;
  status: "approved" | "pending" | "rejected" | "expired";
  businessId?: string;
  createdAt?: string;
  updatedAt?: string;
  rejectedReason?: string;
};

export type PlatformOffer = {
  isSample?: boolean;
  id: string;
  slug: string;
  title: string;
  description: string;
  businessId: string;
  townSlug: string;
  expiresAt: string;
  redemptionHint: string;
  featured: boolean;
  sponsored: boolean;
  status: "pending" | "approved" | "rejected" | "expired";
  createdAt: string;
  updatedAt: string;
  rejectedReason?: string;
};

export type PlatformJob = {
  id: string;
  slug: string;
  title: string;
  employer: string;
  businessId?: string;
  townSlug: string;
  employmentType: string;
  description: string;
  salaryHint?: string;
  applyUrl?: string;
  applyEmail?: string;
  closesAt: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
  rejectedReason?: string;
};

export type PlatformProperty = {
  id: string;
  slug: string;
  title: string;
  listingType: "sale" | "rent";
  townSlug: string;
  priceLabel: string;
  bedrooms: number;
  description: string;
  imageUrl?: string;
  enquiryEmail: string;
  status: "approved" | "pending";
};

export type CommunityCategory =
  | "general"
  | "recommendations"
  | "questions"
  | "notices"
  | "help"
  | "lost-found"
  | "family"
  | "events"
  | "business-rec";

export type PlatformCommunityPost = {
  isSample?: boolean;
  id: string;
  category: CommunityCategory;
  title: string;
  body: string;
  authorUserId: string;
  townSlug?: string;
  createdAt: string;
  status: "approved" | "pending" | "reported";
  reactions: number;
};

export type PlatformComment = {
  id: string;
  postId: string;
  authorUserId: string;
  body: string;
  createdAt: string;
  status: "approved" | "reported";
};

export type CommunityReportReason =
  | "spam"
  | "harassment"
  | "misinformation"
  | "inappropriate"
  | "other";

export type CommunityReport = {
  id: string;
  targetType: "post" | "comment";
  targetId: string;
  reporterUserId: string;
  reason: CommunityReportReason;
  detail?: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
  resolvedAt?: string;
  resolvedByUserId?: string;
  resolution?: "content_removed" | "no_action";
};

export type CommunityPostReaction = {
  postId: string;
  userId: string;
  createdAt: string;
};

export type MembershipPlan = {
  code: MembershipCode;
  name: string;
  description: string;
  priceMonthlyPence: number;
  features: string[];
  sortOrder: number;
  leadEligible: boolean;
};

export type BusinessApplicationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "info_requested";

export type BusinessStructureType =
  | "limited_company"
  | "sole_trader"
  | "self_employed"
  | "partnership"
  | "other";

export type BusinessApplication = {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  townSlug: string;
  categorySlug: string;
  businessStructure?: BusinessStructureType;
  companyNumber?: string;
  message?: string;
  wantsFounding: boolean;
  status: BusinessApplicationStatus;
  applicantUserId?: string;
  evidenceSummary?: string;
  evidenceUrls?: string[];
  adminMessage?: string;
  reviewedAt?: string;
  reviewedByUserId?: string;
  createdBusinessId?: string;
  createdAt: string;
};

export type BusinessClaimRole = "owner" | "authorized_rep";

export type BusinessClaimStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "info_requested";

export type BusinessClaim = {
  id: string;
  businessId: string;
  applicantUserId: string;
  claimantName: string;
  claimantEmail: string;
  role: BusinessClaimRole;
  businessStructure?: BusinessStructureType;
  companyNumber?: string;
  evidenceSummary: string;
  evidenceUrls: string[];
  status: BusinessClaimStatus;
  adminMessage?: string;
  reviewedAt?: string;
  reviewedByUserId?: string;
  createdAt: string;
};

export type FoundingApplication = {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  townSlug: string;
  status: "pending" | "invited" | "accepted" | "rejected";
  createdAt: string;
  reviewedAt?: string;
  reviewedByUserId?: string;
  acceptedAt?: string;
  /** Twelve months of founding price protection from acceptance */
  priceProtectedUntil?: string;
  linkedBusinessId?: string;
};

export type AuditLogEntry = {
  id: string;
  at: string;
  actorUserId?: string;
  action: string;
  entity: string;
  entityId: string;
  detail?: string;
  regionSlug?: string;
  beforeState?: string;
  afterState?: string;
};

export type TownOverride = {
  adminNotes?: string;
  updatedAt: string;
  updatedByUserId?: string;
};

export type PlatformStore = {
  version: 1;
  updatedAt: string;
  /** Per-settlement admin notes layered over bundled geography data. */
  townOverrides: Record<string, TownOverride>;
  users: PlatformUser[];
  membershipPlans: MembershipPlan[];
  categories: PlatformCategory[];
  businesses: PlatformBusiness[];
  leads: PlatformLead[];
  news: PlatformNews[];
  events: PlatformEvent[];
  offers: PlatformOffer[];
  jobs: PlatformJob[];
  properties: PlatformProperty[];
  communityPosts: PlatformCommunityPost[];
  comments: PlatformComment[];
  communityPostReactions: CommunityPostReaction[];
  communityReports: CommunityReport[];
  businessApplications: BusinessApplication[];
  businessClaims: BusinessClaim[];
  foundingApplications: FoundingApplication[];
  messageThreads: PlatformMessageThread[];
  messages: PlatformMessage[];
  notifications: PlatformNotification[];
  reviews: PlatformReview[];
  verificationCases: import("@/lib/verification/types").BusinessVerificationCase[];
  auditLog: AuditLogEntry[];
  foundingSlotsUsed: number;
  foundingWindowStartsAt?: string;
  foundingWindowEndsAt: string;
};
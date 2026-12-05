export type SubscriptionTierId = "basic" | "growth" | "premium";

export type SubscriptionPlan = {
  id: SubscriptionTierId;
  name: string;
  monthlyPriceBDT: number;
  tagline: string;
  pricingNote: string;
  highlighted?: boolean;
  entitlements: {
    digitalInventory: boolean;
    reservationSync: boolean;
    basicReports: boolean;
    offlineBarcodeAndQrSales: boolean;
    lowStockAndExpiryAlerts: boolean;
    advancedAnalytics: boolean;
    aiRestockingIntelligence: boolean;
  };
  features: string[];
};

export type PharmacyInventoryMode = "digital" | "manual_transition";

export type StaffMember = {
  id: string;
  name: string;
  role: string;
};

export type Pharmacy = {
  id: string;
  name: string;
  banglaName: string;
  area: string;
  distanceKm: number;
  inventoryMode: PharmacyInventoryMode;
  verificationStatus: "verified" | "under_review";
  onboardingWeek: number;
  licenseCode: string;
  responsiblePharmacist: string;
  subscriptionTier: SubscriptionTierId;
  hours: string;
  staffAccounts: StaffMember[];
};

export type DosageForm =
  | "Tablet"
  | "Capsule"
  | "Oral Saline Sachet"
  | "Syrup"
  | "Suspension";

export type MedicineCatalogueItem = {
  id: string;
  name: string;
  genericName: string;
  strength: string;
  dosageForm: DosageForm;
  packLabel: string;
  manufacturer: string;
  sku: string;
  indicativePriceBDT: number;
  requiresPrescriptionReview: boolean;
  searchKeywords: string[];
};

export type Medicine = {
  id: string;
  pharmacyId: string;
  medicineId: string;
  name: string;
  genericName: string;
  strength: string;
  dosageForm: DosageForm;
  packLabel: string;
  manufacturer: string;
  sku: string;
  batchNumber: string;
  price: number;
  availableStock: number;
  reservedStock: number;
  physicalStock: number;
  lowStockThreshold: number;
  expiryDate: string;
  lastUpdatedAt: string;
  source: "digital_verified" | "digitized_register";
  requiresPrescriptionReview: boolean;
};

export type ManualConfirmationStatus =
  | "pending"
  | "available_confirmed"
  | "unavailable";

export type ManualStockRequest = {
  id: string;
  customerName: string;
  pharmacyId: string;
  pharmacyName: string;
  medicineId: string;
  medicineName: string;
  genericName: string;
  packLabel: string;
  requestedQuantity: number;
  requestType: "manual_check" | "smart_request";
  status: ManualConfirmationStatus;
  confirmedAvailableQty?: number;
  confirmedUnitPrice?: number;
  confirmedByStaff?: string;
  note?: string;
  createdAt: string;
  respondedAt?: string;
};

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "failed"
  | "collected";

export type Reservation = {
  id: string;
  customerName: string;
  customerPhoneMasked: string;
  medicineId: string;
  medicineName: string;
  genericName: string;
  strength: string;
  packLabel: string;
  pharmacyId: string;
  pharmacyName: string;
  pharmacyArea: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  availabilitySource: "digital" | "manual_confirmed";
  status: ReservationStatus;
  stockReserved: boolean;
  stockConsumed: boolean;
  requiresPrescriptionReview: boolean;
  pickupCode: string;
  createdAt: string;
  updatedAt: string;
  rejectionReason?: string;
};

export type SaleChannel =
  | "shebasetu_pickup"
  | "offline_barcode"
  | "offline_qr";

export type SaleTransaction = {
  id: string;
  pharmacyId: string;
  medicineId: string;
  medicineName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  channel: SaleChannel;
  staffName: string;
  reservationId?: string;
  createdAt: string;
  status: "completed";
};

export type StockAuditEventType =
  | "reservation_confirmed"
  | "reservation_cancelled"
  | "reservation_collected"
  | "offline_sale"
  | "manual_adjustment"
  | "register_digitized"
  | "medicine_added";

export type StockAuditEntry = {
  id: string;
  pharmacyId: string;
  medicineId: string;
  medicineName: string;
  eventType: StockAuditEventType;
  deltaAvailable: number;
  deltaReserved: number;
  deltaPhysical: number;
  afterAvailable: number;
  afterReserved: number;
  afterPhysical: number;
  actor: string;
  note: string;
  createdAt: string;
};

export type RegisterDraftRow = {
  id: string;
  rawRegisterEntry: string;
  medicineId?: string;
  name: string;
  genericName: string;
  strength: string;
  dosageForm: DosageForm;
  packLabel: string;
  manufacturer: string;
  sku: string;
  batchNumber: string;
  quantity: number;
  price: number;
  lowStockThreshold: number;
  expiryDate: string;
  legibility: "clear" | "needs_review";
  flagReason?: string;
  verifiedByStaff: boolean;
};

export type DemoNotification = {
  id: string;
  audience: "customer" | "pharmacy";
  title: string;
  message: string;
  tone: "success" | "warning" | "danger" | "info";
  createdAt: string;
  read: boolean;
  relatedReservationId?: string;
};

export type SimulatedAiRecommendation = {
  medicineId: string;
  medicineName: string;
  genericName: string;
  sku: string;
  availableStock: number;
  reservedStock: number;
  physicalStock: number;
  lowStockThreshold: number;
  expiryDate: string;
  onlineUnits7d: number;
  offlineUnits7d: number;
  totalUnits7d: number;
  demandTrendLabel: "Rising demand" | "Steady counter velocity" | "Watch expiry window";
  riskLevel: "high" | "medium" | "low";
  suggestedRestockQty: number;
  rationale: string;
};

/* ShebaSetu Blood (Community Service Module Preview) */
export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "O+"
  | "O-"
  | "AB+"
  | "AB-";

export type BloodRequestStatus =
  | "Submitted"
  | "Verification pending"
  | "Verified"
  | "Searching"
  | "Responses received"
  | "Coordination underway"
  | "Fulfilled"
  | "Cancelled"
  | "Expired";

export type UserRole = "patient" | "pharmacy" | "hospital" | "admin";

export type DemoAccount = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  roleLabel: string;
  subtitle: string;
  area?: string;
  pharmacyId?: string;
  hospitalName?: string;
  phoneMasked: string;
};

export type DonorDonationRecord = {
  id: string;
  date: string;
  facility: string;
  verified: boolean;
};

export type BloodDonor = {
  id: string;
  userId?: string;
  displayName: string;
  bloodGroup: BloodGroup;
  verificationSource: "Facility-verified" | "Self-reported";
  generalArea: string;
  distanceKm: number;
  availabilityStatus:
    | "Available for requests"
    | "Temporarily unavailable"
    | "Taking a break"
    | "Inactive";
  cooldownUntil?: string;
  daysSinceLastDonation?: number;
  donationHistory?: DonorDonationRecord[];
  lastVerifiedDonation?: {
    date: string;
    facility: string;
  };
  lastSelfReportedDonation?: string;
  willingToCommunicate: boolean;
  maskedPhone: string;
  revealedPhone: string;
};

export type BloodBankResponse = {
  id: string;
  facilityName: string;
  area: string;
  bloodGroup: BloodGroup;
  component: string;
  updateMethod: "Digital update" | "Manual confirmation";
  reportedUnits: number;
  screeningNotice: string;
  lastUpdated: string;
};

export type PrivateConnectMessage = {
  id: string;
  sender: "requester" | "donor" | "system";
  senderLabel: string;
  text: string;
  timestamp: string;
};

/** One donor-specific conversation linked to a blood request. */
export type PrivateConnectConversation = {
  id: string;
  requestId: string;
  donorId: string;
  requesterConsentToSharePhone: boolean;
  donorConsentToSharePhone: boolean;
  messages: PrivateConnectMessage[];
  createdAt: string;
  updatedAt: string;
};

export type BloodEmergencyRequest = {
  id: string;
  referenceCode: string;
  bloodGroup: BloodGroup;
  component: string;
  unitsRequired: number;
  hospitalName: string;
  hospitalArea: string;
  verificationStatus: "Verification pending" | "Hospital-verified";
  verifiedBy?: string;
  verifiedAt?: string;
  status: BloodRequestStatus;
  activeDonorId: string;
  requesterConsentToSharePhone: boolean;
  donorConsentToSharePhone: boolean;
  messages: PrivateConnectMessage[];
  /** Optional for compatibility with previously saved demo states. */
  conversations?: PrivateConnectConversation[];
  createdAt: string;
};

export type DemoState = {
  activePharmacyId: string;
  customerLocation: string;
  pharmacies: Pharmacy[];
  catalogue: MedicineCatalogueItem[];
  inventory: Medicine[];
  manualRequests: ManualStockRequest[];
  reservations: Reservation[];
  sales: SaleTransaction[];
  auditLog: StockAuditEntry[];
  notifications: DemoNotification[];
  bloodDonors: BloodDonor[];
  bloodBankResponses: BloodBankResponse[];
  bloodRequest: BloodEmergencyRequest;
};

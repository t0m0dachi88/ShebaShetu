import type { DemoAccount, UserRole } from "@/types/shebasetu";

export const SEEDED_DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "usr-patient-1",
    name: "Tanvir Ahmed",
    email: "tanvir@demo.shebasetu.bd",
    password: "demo1234",
    role: "patient",
    roleLabel: "Patient / Customer",
    subtitle: "Search medicines, scan prescriptions, reserve & join Blood network",
    area: "Dhanmondi, Dhaka",
    phoneMasked: "+880 17••-••4812",
  },
  {
    id: "usr-pharma-1",
    name: "Md. Rafiqul Islam",
    email: "shifa@demo.shebasetu.bd",
    password: "demo1234",
    role: "pharmacy",
    roleLabel: "Pharmacist · Digital (Premium)",
    subtitle: "Shifa Seba Pharmacy — Live inventory, sales, AI insights",
    area: "Dhanmondi Rd 15, Dhaka",
    pharmacyId: "pharma-1",
    phoneMasked: "+880 17••-••1104",
  },
  {
    id: "usr-pharma-3",
    name: "Abdul Karim Mia",
    email: "janata@demo.shebasetu.bd",
    password: "demo1234",
    role: "pharmacy",
    roleLabel: "Pharmacist · Paper Transition",
    subtitle: "Janata Mayer Doa Pharmacy — Manual shelf checks & register AI",
    area: "Mohammadpur Town Hall, Dhaka",
    pharmacyId: "pharma-3",
    phoneMasked: "+880 18••-••2290",
  },
  {
    id: "usr-hospital-1",
    name: "Dr. Farzana Kabir",
    email: "hospital@demo.shebasetu.bd",
    password: "demo1234",
    role: "hospital",
    roleLabel: "Hospital Verification Officer",
    subtitle: "City General Teaching Hospital — Verify blood requests & log donations",
    area: "Dhanmondi, Dhaka",
    hospitalName: "City General Teaching Hospital (Demo Facility)",
    phoneMasked: "+880 19••-••7740",
  },
  {
    id: "usr-admin-1",
    name: "Nafisa Rahman",
    email: "admin@demo.shebasetu.bd",
    password: "demo1234",
    role: "admin",
    roleLabel: "Platform Administrator",
    subtitle: "Provider verification, digitisation funnel & SDG 3.8 metrics",
    area: "Dhaka Operations",
    phoneMasked: "+880 17••-••0091",
  },
];

export function getHomeRouteForRole(role: UserRole): string {
  switch (role) {
    case "patient":
      return "/app";
    case "pharmacy":
      return "/pharmacy";
    case "hospital":
      return "/hospital";
    case "admin":
      return "/admin";
  }
}

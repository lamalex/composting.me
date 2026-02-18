export type LegalStatus = "legal" | "pending" | "not_legal";

export interface StateInfo {
  name: string;
  abbreviation: string;
  status: LegalStatus;
  year?: number; // year legalized
  notes?: string;
  providers?: string[];
}

export interface ProvinceInfo {
  name: string;
  abbreviation: string;
  status: LegalStatus;
  notes?: string;
}

export const usStates: StateInfo[] = [
  { name: "Alabama", abbreviation: "AL", status: "not_legal" },
  { name: "Alaska", abbreviation: "AK", status: "not_legal" },
  { name: "Arizona", abbreviation: "AZ", status: "legal", year: 2024, notes: "Legalized in 2024." },
  { name: "Arkansas", abbreviation: "AR", status: "not_legal" },
  { name: "California", abbreviation: "CA", status: "legal", year: 2023, notes: "AB 351 signed into law by Governor Newsom. Effective 2027 for operations." },
  { name: "Colorado", abbreviation: "CO", status: "legal", year: 2021, notes: "HB21-1007 permits natural reduction. The Natural Funeral company operates here." },
  { name: "Connecticut", abbreviation: "CT", status: "not_legal" },
  { name: "Delaware", abbreviation: "DE", status: "legal", year: 2024, notes: "Legalized in 2024." },
  { name: "Florida", abbreviation: "FL", status: "not_legal" },
  { name: "Georgia", abbreviation: "GA", status: "not_legal" },
  { name: "Hawaii", abbreviation: "HI", status: "not_legal" },
  { name: "Idaho", abbreviation: "ID", status: "not_legal" },
  { name: "Illinois", abbreviation: "IL", status: "legal", year: 2023, notes: "Legalized through HB 3158." },
  { name: "Indiana", abbreviation: "IN", status: "not_legal" },
  { name: "Iowa", abbreviation: "IA", status: "not_legal" },
  { name: "Kansas", abbreviation: "KS", status: "not_legal" },
  { name: "Kentucky", abbreviation: "KY", status: "not_legal" },
  { name: "Louisiana", abbreviation: "LA", status: "not_legal" },
  { name: "Maine", abbreviation: "ME", status: "not_legal" },
  { name: "Maryland", abbreviation: "MD", status: "legal", year: 2024, notes: "Legalized in 2024." },
  { name: "Massachusetts", abbreviation: "MA", status: "not_legal" },
  { name: "Michigan", abbreviation: "MI", status: "not_legal" },
  { name: "Minnesota", abbreviation: "MN", status: "legal", year: 2024, notes: "Legalized in 2024." },
  { name: "Mississippi", abbreviation: "MS", status: "not_legal" },
  { name: "Missouri", abbreviation: "MO", status: "not_legal" },
  { name: "Montana", abbreviation: "MT", status: "not_legal" },
  { name: "Nebraska", abbreviation: "NE", status: "not_legal" },
  { name: "Nevada", abbreviation: "NV", status: "legal", year: 2024, notes: "Legalized in 2024." },
  { name: "New Hampshire", abbreviation: "NH", status: "not_legal" },
  { name: "New Jersey", abbreviation: "NJ", status: "not_legal" },
  { name: "New Mexico", abbreviation: "NM", status: "legal", year: 2024, notes: "Legalized in 2024." },
  { name: "New York", abbreviation: "NY", status: "legal", year: 2023, notes: "Legalized in 2023. Legislation championed by multiple advocacy groups." },
  { name: "North Carolina", abbreviation: "NC", status: "not_legal" },
  { name: "North Dakota", abbreviation: "ND", status: "not_legal" },
  { name: "Ohio", abbreviation: "OH", status: "not_legal" },
  { name: "Oklahoma", abbreviation: "OK", status: "not_legal" },
  { name: "Oregon", abbreviation: "OR", status: "legal", year: 2021, notes: "SB 592 legalized natural organic reduction. Recompose operates here." },
  { name: "Pennsylvania", abbreviation: "PA", status: "not_legal" },
  { name: "Rhode Island", abbreviation: "RI", status: "not_legal" },
  { name: "South Carolina", abbreviation: "SC", status: "not_legal" },
  { name: "South Dakota", abbreviation: "SD", status: "not_legal" },
  { name: "Tennessee", abbreviation: "TN", status: "not_legal" },
  { name: "Texas", abbreviation: "TX", status: "not_legal" },
  { name: "Utah", abbreviation: "UT", status: "not_legal" },
  { name: "Vermont", abbreviation: "VT", status: "legal", year: 2022, notes: "S.20 signed into law. Effective January 2023." },
  { name: "Virginia", abbreviation: "VA", status: "not_legal" },
  { name: "Washington", abbreviation: "WA", status: "legal", year: 2019, notes: "The first state to legalize human composting. SB 5001 signed by Governor Inslee. Home to Recompose, the pioneering facility." },
  { name: "West Virginia", abbreviation: "WV", status: "not_legal" },
  { name: "Wisconsin", abbreviation: "WI", status: "not_legal" },
  { name: "Wyoming", abbreviation: "WY", status: "not_legal" },
];

export const canadianProvinces: ProvinceInfo[] = [
  { name: "Alberta", abbreviation: "AB", status: "not_legal", notes: "Not currently permitted under provincial regulations." },
  { name: "British Columbia", abbreviation: "BC", status: "not_legal", notes: "Advocacy efforts are underway." },
  { name: "Manitoba", abbreviation: "MB", status: "not_legal" },
  { name: "New Brunswick", abbreviation: "NB", status: "not_legal" },
  { name: "Newfoundland and Labrador", abbreviation: "NL", status: "not_legal" },
  { name: "Northwest Territories", abbreviation: "NT", status: "not_legal" },
  { name: "Nova Scotia", abbreviation: "NS", status: "not_legal" },
  { name: "Nunavut", abbreviation: "NU", status: "not_legal" },
  { name: "Ontario", abbreviation: "ON", status: "not_legal", notes: "Discussion has begun at the provincial level." },
  { name: "Prince Edward Island", abbreviation: "PE", status: "not_legal" },
  { name: "Quebec", abbreviation: "QC", status: "not_legal" },
  { name: "Saskatchewan", abbreviation: "SK", status: "not_legal" },
  { name: "Yukon", abbreviation: "YT", status: "not_legal" },
];

export function getStatusLabel(status: LegalStatus): string {
  switch (status) {
    case "legal":
      return "Legal";
    case "pending":
      return "Legislation Pending";
    case "not_legal":
      return "Not Yet Legal";
  }
}

export function getLegalStates(): StateInfo[] {
  return usStates.filter((s) => s.status === "legal");
}

export function getNotLegalStates(): StateInfo[] {
  return usStates.filter((s) => s.status === "not_legal");
}

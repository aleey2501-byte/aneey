/**
 * @fileOverview Centralized mock data service for jobs and institutional issues.
 * Shared between the UI and AI tools.
 */

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  field: string;
  type: string;
  posted: string;
  description: string;
}

export interface InstitutionalIssue {
  id: string;
  institution: string;
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface Institution {
  id: string;
  name: string;
  location: string;
  sector: string;
  description: string;
  imageSeed: string;
}

export const JOBS: Job[] = [
  { id: '1', title: "Financial Analyst", company: "Equity Bank", location: "Nairobi", field: "Banking", type: "Full-time", posted: "2h ago", description: "Analyzing market trends and fiscal reports." },
  { id: '2', title: "Registered Nurse", company: "Nairobi Hospital", location: "Nairobi", field: "Medicine", type: "Shift-based", posted: "5h ago", description: "Providing high-quality patient care in the ER." },
  { id: '3', title: "Senior Developer", company: "Safaricom PLC", location: "Nairobi", field: "IT", type: "Remote", posted: "1d ago", description: "Leading the transition to cloud-native microservices." },
  { id: '4', title: "Logistics Manager", company: "Kenya Airways", location: "Mombasa", field: "Aviation", type: "Full-time", posted: "3h ago", description: "Managing supply chain operations for international cargo." },
  { id: '5', title: "Audit Associate", company: "KPMG Kenya", location: "Nairobi", field: "Accounting", type: "Hybrid", posted: "1w ago", description: "Conducting financial audits for corporate clients." },
  { id: '6', title: "Legal Consultant", company: "Bowmans", location: "Nairobi", field: "Law", type: "Contract", posted: "2d ago", description: "Advising on corporate mergers and acquisitions." },
];

export const INSTITUTIONAL_ISSUES: InstitutionalIssue[] = [
  { id: 'i1', institution: "Equity Bank", title: "Cyber Staffing Shortage", description: "Seeking temporary secondment of mid-level analysts.", priority: 'High' },
  { id: 'i2', institution: "Safaricom", title: "API Standardization", description: "Looking for partners to discuss regional telecom API standards.", priority: 'Medium' },
  { id: 'i3', institution: "KCB Bank", title: "Rural Branch Tech", description: "Issues with satellite connectivity in northern frontier branches.", priority: 'Medium' },
];

export const INSTITUTIONS: Institution[] = [
  { id: 'inst1', name: "Equity Bank Kenya Ltd.", location: "Nairobi", sector: "Banking", description: "A leading financial services group in East Africa.", imageSeed: "bank" },
  { id: 'inst2', name: "Safaricom PLC", location: "Nairobi", sector: "IT", description: "Kenya's largest telecommunications provider.", imageSeed: "tech" },
  { id: 'inst3', name: "Nairobi Hospital", location: "Nairobi", sector: "Medicine", description: "A top-tier medical facility providing world-class healthcare.", imageSeed: "medical" },
  { id: 'inst4', name: "Kenya Airways", location: "Mombasa", sector: "Aviation", description: "The flag carrier of Kenya.", imageSeed: "plane" },
  { id: 'inst5', name: "KCB Bank Kenya", location: "Nairobi", sector: "Banking", description: "One of the oldest and largest banks in East Africa.", imageSeed: "finance" },
];

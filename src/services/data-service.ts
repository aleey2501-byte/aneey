/**
 * @fileOverview Centralized mock data service for jobs, institutions, and counties.
 * Updated to include skills, county data, and more robust relationships.
 */

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  county: string;
  field: string;
  type: string;
  posted: string;
  description: string;
  skills: string[];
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
  county: string;
  sector: string;
  description: string;
  imageSeed: string;
}

export const COUNTIES = [
  "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo-Marakwet", "Embu", "Garissa", "Homa Bay", 
  "Isiolo", "Kajiado", "Kakamega", "Kericho", "Kiambu", "Kilifi", "Kirinyaga", "Kisii", 
  "Kisumu", "Kitui", "Kwale", "Laikipia", "Lamu", "Machakos", "Makueni", "Mandera", 
  "Marsabit", "Meru", "Migori", "Mombasa", "Murang'a", "Nairobi", "Nakuru", "Nandi", 
  "Narok", "Nyamira", "Nyandarua", "Nyeri", "Samburu", "Siaya", "Taita-Taveta", "Tana River", 
  "Tharaka-Nithi", "Trans Nzoia", "Turkana", "Uasin Gishu", "Vihiga", "Wajir", "West Pokot"
];

export const JOBS: Job[] = [
  { 
    id: '1', 
    title: "Financial Analyst", 
    company: "Equity Bank", 
    location: "Nairobi", 
    county: "Nairobi",
    field: "Banking", 
    type: "Full-time", 
    posted: "2h ago", 
    description: "Analyzing market trends and fiscal reports.",
    skills: ["Financial Modeling", "Data Analysis", "Risk Assessment", "Excel Mastery"]
  },
  { 
    id: '2', 
    title: "Registered Nurse", 
    company: "Nairobi Hospital", 
    location: "Nairobi", 
    county: "Nairobi",
    field: "Medicine", 
    type: "Shift-based", 
    posted: "5h ago", 
    description: "Providing high-quality patient care in the ER.",
    skills: ["Emergency Care", "Patient Monitoring", "ACLS Certification", "Compassion"]
  },
  { 
    id: '3', 
    title: "Senior Developer", 
    company: "Safaricom PLC", 
    location: "Nairobi", 
    county: "Nairobi",
    field: "IT", 
    type: "Remote", 
    posted: "1d ago", 
    description: "Leading the transition to cloud-native microservices.",
    skills: ["React", "Next.js", "Node.js", "AWS Architecture"]
  },
  { 
    id: '4', 
    title: "Logistics Manager", 
    company: "Kenya Airways", 
    location: "Mombasa", 
    county: "Mombasa",
    field: "Aviation", 
    type: "Full-time", 
    posted: "3h ago", 
    description: "Managing supply chain operations for international cargo.",
    skills: ["Supply Chain", "Warehouse Management", "Freight Regulations", "Team Leadership"]
  },
  { 
    id: '7', 
    title: "Agricultural Extension Officer", 
    company: "Kenya Tea Development Agency", 
    location: "Kericho", 
    county: "Kericho",
    field: "Agriculture", 
    type: "Full-time", 
    posted: "4h ago", 
    description: "Supporting farmers in optimizing tea production and quality.",
    skills: ["Agronomy", "Farmer Education", "Soil Analysis", "Sustainability"]
  },
  { 
    id: '8', 
    title: "Civil Engineer", 
    company: "Hayer Bishan Singh", 
    location: "Kisumu", 
    county: "Kisumu",
    field: "Engineering", 
    type: "Full-time", 
    posted: "6h ago", 
    description: "Supervising infrastructure development and road construction.",
    skills: ["Structural Design", "AutoCAD", "Project Management", "Site Supervision"]
  },
  { 
    id: '9', 
    title: "Secondary School Teacher", 
    company: "TSC Kenya", 
    location: "Nyeri", 
    county: "Nyeri",
    field: "Education", 
    type: "Permanent", 
    posted: "1d ago", 
    description: "Teaching STEM subjects to high school students.",
    skills: ["Pedagogy", "Curriculum Planning", "Classroom Management", "Mentorship"]
  },
  { 
    id: '10', 
    title: "Content Creator / Editor", 
    company: "Nation Media Group", 
    location: "Nairobi", 
    county: "Nairobi",
    field: "Media", 
    type: "Contract", 
    posted: "12h ago", 
    description: "Producing engaging digital content and investigative journalism.",
    skills: ["Journalism", "Video Editing", "Social Media Strategy", "Copywriting"]
  },
  { 
    id: '11', 
    title: "Executive Chef", 
    company: "Serena Hotels", 
    location: "Nairobi", 
    county: "Nairobi",
    field: "Hospitality", 
    type: "Full-time", 
    posted: "2d ago", 
    description: "Overseeing kitchen operations and menu innovation.",
    skills: ["Culinary Arts", "Menu Design", "Food Safety", "Kitchen Management"]
  }
];

export const INSTITUTIONAL_ISSUES: InstitutionalIssue[] = [
  { id: 'i1', institution: "Equity Bank", title: "Cyber Staffing Shortage", description: "Seeking temporary secondment of mid-level analysts.", priority: 'High' },
  { id: 'i2', institution: "Safaricom", title: "API Standardization", description: "Looking for partners to discuss regional telecom API standards.", priority: 'Medium' },
  { id: 'i3', institution: "KCB Bank", title: "Rural Branch Tech", description: "Issues with satellite connectivity in northern frontier branches.", priority: 'Medium' },
];

export const INSTITUTIONS: Institution[] = [
  { id: 'inst1', name: "Equity Bank Kenya Ltd.", location: "Nairobi", county: "Nairobi", sector: "Banking", description: "A leading financial services group in East Africa.", imageSeed: "bank" },
  { id: 'inst2', name: "Safaricom PLC", location: "Nairobi", county: "Nairobi", sector: "IT", description: "Kenya's largest telecommunications provider.", imageSeed: "tech" },
  { id: 'inst3', name: "Nairobi Hospital", location: "Nairobi", county: "Nairobi", sector: "Medicine", description: "A top-tier medical facility providing world-class healthcare.", imageSeed: "medical" },
  { id: 'inst4', name: "Kenya Airways", location: "Mombasa", county: "Mombasa", sector: "Aviation", description: "The flag carrier of Kenya.", imageSeed: "plane" },
  { id: 'inst5', name: "KCB Bank Kenya", location: "Nairobi", county: "Nairobi", sector: "Banking", description: "One of the oldest and largest banks in East Africa.", imageSeed: "finance" },
  { id: 'inst6', name: "KTDA", location: "Kericho", county: "Kericho", sector: "Agriculture", description: "Empowering smallholder tea farmers.", imageSeed: "tea" },
  { id: 'inst7', name: "TSC Kenya", location: "Nairobi", county: "Nairobi", sector: "Education", description: "Teacher management and education standards.", imageSeed: "school" },
  { id: 'inst8', name: "Serena Hotels", location: "Nairobi", county: "Nairobi", sector: "Hospitality", description: "Premium hospitality and tourism services.", imageSeed: "hotel" }
];

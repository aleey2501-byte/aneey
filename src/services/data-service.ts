
/**
 * @fileOverview Centralized mock data service for jobs, institutions, and counties.
 * Updated to include exhaustive discipline mapping for all career fields and a comprehensive list of Universities.
 */

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  county: string;
  field: string;
  discipline?: string;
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

export interface UniversityData {
  id: string;
  name: string;
  category: 'Public' | 'Private' | 'Constituent';
  location: string;
  county: string;
}

export const COUNTIES = [
  "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo-Marakwet", "Embu", "Garissa", "Homa Bay", 
  "Isiolo", "Kajiado", "Kakamega", "Kericho", "Kiambu", "Kilifi", "Kirinyaga", "Kisii", 
  "Kisumu", "Kitui", "Kwale", "Laikipia", "Lamu", "Machakos", "Makueni", "Mandera", 
  "Marsabit", "Meru", "Migori", "Mombasa", "Murang'a", "Nairobi", "Nakuru", "Nandi", 
  "Narok", "Nyamira", "Nyandarua", "Nyeri", "Samburu", "Siaya", "Taita-Taveta", "Tana River", 
  "Tharaka-Nithi", "Trans Nzoia", "Turkana", "Uasin Gishu", "Vihiga", "Wajir", "West Pokot"
];

export const CAREER_FIELDS = [
  "Banking & Finance", 
  "Agriculture & Natural Resources", 
  "Health & Medical Sciences", 
  "Engineering & Technical Fields", 
  "IT & Computer Science", 
  "Law & Public Administration", 
  "Education & Training", 
  "Arts & Media", 
  "Hospitality & Tourism", 
  "Security & Defense", 
  "Construction & Built Environment", 
  "Transport & Logistics", 
  "Science & Research", 
  "Social Sciences & Humanities", 
  "Creative & Emerging Fields"
];

export const DISCIPLINE_MAPPING: Record<string, string[]> = {
  "Banking & Finance": ["Accounting", "Finance", "Banking", "Economics", "Actuarial Science", "Business Administration", "Entrepreneurship", "Procurement & Supply Chain Management", "Human Resource Management", "Marketing", "Insurance", "International Business"],
  "Agriculture & Natural Resources": ["Agronomy", "Agricultural Engineering", "Horticulture", "Animal Production", "Veterinary Medicine", "Dairy Technology", "Fisheries & Aquaculture", "Forestry", "Wildlife Management", "Environmental Conservation", "Agricultural Economics"],
  "Health & Medical Sciences": ["Medicine (Doctors)", "Nursing", "Clinical Medicine", "Pharmacy", "Dentistry", "Public Health", "Medical Laboratory Science", "Radiography", "Physiotherapy", "Occupational Therapy", "Nutrition & Dietetics", "Community Health", "Biomedical Engineering", "Health Records & Information"],
  "Engineering & Technical Fields": ["Civil Engineering", "Mechanical Engineering", "Electrical & Electronic Engineering", "Mechatronics", "Chemical Engineering", "Petroleum Engineering", "Geospatial Engineering", "Environmental Engineering", "Marine Engineering", "Aeronautical Engineering", "Automotive Engineering", "Renewable Energy Engineering"],
  "IT & Computer Science": ["Software Development", "Data Science", "Cybersecurity", "Cloud Computing", "Artificial Intelligence", "Web Development", "Mobile App Development", "IT Support & Networking", "Systems Administration", "Blockchain Technology", "Game Development"],
  "Law & Public Administration": ["Law (Advocate, Magistrate, Judge)", "Criminology", "Political Science", "Public Administration", "International Relations", "Diplomacy", "Governance & Policy Analysis", "County Government Administration"],
  "Education & Training": ["Early Childhood Education", "Primary Education", "Secondary Education", "Special Needs Education", "Technical & Vocational Training (TVET)", "Educational Administration", "Curriculum Development"],
  "Arts & Media": ["Journalism", "Mass Communication", "Public Relations", "Film & Television Production", "Digital Media", "Graphic Design", "Music Production", "Performing Arts", "Fine Art", "Creative Writing"],
  "Hospitality & Tourism": ["Hotel Management", "Tourism Management", "Travel & Tour Operations", "Culinary Arts", "Event Management", "Aviation Management", "Cabin Crew"],
  "Security & Defense": ["Kenya Defence Forces", "National Police Service", "Kenya Prisons Service", "National Intelligence Service", "Private Security", "Criminology & Forensics"],
  "Construction & Built Environment": ["Architecture", "Quantity Surveying", "Construction Management", "Urban & Regional Planning", "Real Estate", "Interior Design", "Building Technology"],
  "Transport & Logistics": ["Logistics & Supply Chain", "Maritime Studies", "Aviation (Pilots, Air Traffic Control)", "Railway Operations", "Automotive Technology"],
  "Science & Research": ["Biotechnology", "Microbiology", "Chemistry", "Physics", "Mathematics", "Statistics", "Meteorology", "Geological Sciences"],
  "Social Sciences & Humanities": ["Sociology", "Psychology", "Anthropology", "Social Work", "Theology", "History", "Linguistics"],
  "Creative & Emerging Fields": ["Digital Marketing", "E-commerce", "Content Creation", "Influencer Marketing", "Esports", "Renewable Energy Solutions", "Climate Change & Sustainability", "UX/UI Design"]
};

export const UNIVERSITIES: UniversityData[] = [
  // Public Universities
  { id: 'u1', name: 'Alupe University', category: 'Public', location: 'Busia', county: 'Busia' },
  { id: 'u2', name: 'Chuka University', category: 'Public', location: 'Chuka', county: 'Tharaka-Nithi' },
  { id: 'u3', name: 'Dedan Kimathi University of Technology', category: 'Public', location: 'Nyeri', county: 'Nyeri' },
  { id: 'u4', name: 'Egerton University', category: 'Public', location: 'Njoro', county: 'Nakuru' },
  { id: 'u5', name: 'Garissa University', category: 'Public', location: 'Garissa', county: 'Garissa' },
  { id: 'u6', name: 'Jaramogi Oginga Odinga University of Science and Technology', category: 'Public', location: 'Bondo', county: 'Siaya' },
  { id: 'u7', name: 'Jomo Kenyatta University of Agriculture & Technology', category: 'Public', location: 'Juja', county: 'Kiambu' },
  { id: 'u8', name: 'Kaimosi Friends University', category: 'Public', location: 'Kaimosi', county: 'Vihiga' },
  { id: 'u9', name: 'Karatina University', category: 'Public', location: 'Karatina', county: 'Nyeri' },
  { id: 'u10', name: 'Kenyatta University', category: 'Public', location: 'Nairobi', county: 'Nairobi' },
  { id: 'u11', name: 'Kibabii University', category: 'Public', location: 'Bungoma', county: 'Bungoma' },
  { id: 'u12', name: 'Kirinyaga University', category: 'Public', location: 'Kutus', county: 'Kirinyaga' },
  { id: 'u13', name: 'Kisii University', category: 'Public', location: 'Kisii', county: 'Kisii' },
  { id: 'u14', name: 'Laikipia University', category: 'Public', location: 'Nyahururu', county: 'Laikipia' },
  { id: 'u15', name: 'Machakos University', category: 'Public', location: 'Machakos', county: 'Machakos' },
  { id: 'u16', name: 'Maasai Mara University', category: 'Public', location: 'Narok', county: 'Narok' },
  { id: 'u17', name: 'Maseno University', category: 'Public', location: 'Maseno', county: 'Kisumu' },
  { id: 'u18', name: 'Masinde Muliro University of Science and Technology', category: 'Public', location: 'Kakamega', county: 'Kakamega' },
  { id: 'u19', name: 'Meru University of Science and Technology', category: 'Public', location: 'Meru', county: 'Meru' },
  { id: 'u20', name: 'Moi University', category: 'Public', location: 'Eldoret', county: 'Uasin Gishu' },
  { id: 'u21', name: 'Multimedia University of Kenya', category: 'Public', location: 'Nairobi', county: 'Nairobi' },
  { id: 'u22', name: 'Murang’a University of Technology', category: 'Public', location: 'Murang’a', county: "Murang'a" },
  { id: 'u23', name: 'National Defence University-Kenya', category: 'Public', location: 'Lanet', county: 'Nakuru' },
  { id: 'u24', name: 'National Intelligence Research University', category: 'Public', location: 'Nairobi', county: 'Nairobi' },
  { id: 'u25', name: 'Open University of Kenya', category: 'Public', location: 'Konza', county: 'Machakos' },
  { id: 'u26', name: 'Pwani University', category: 'Public', location: 'Kilifi', county: 'Kilifi' },
  { id: 'u27', name: 'Rongo University', category: 'Public', location: 'Rongo', county: 'Migori' },
  { id: 'u28', name: 'South Eastern Kenya University', category: 'Public', location: 'Kitui', county: 'Kitui' },
  { id: 'u29', name: 'Taita Taveta University', category: 'Public', location: 'Voi', county: 'Taita-Taveta' },

  // Private Chartered Universities
  { id: 'p1', name: 'Africa International University', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p2', name: 'Africa Nazarene University', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p3', name: 'Amref International University', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p4', name: 'Catholic University of Eastern Africa (CUEA)', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p5', name: 'Daystar University', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p6', name: 'Great Lakes University of Kisumu', category: 'Private', location: 'Kisumu', county: 'Kisumu' },
  { id: 'p7', name: 'GretSA University', category: 'Private', location: 'Thika', county: 'Kiambu' },
  { id: 'p8', name: 'International Leadership University', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p9', name: 'Kenya Methodist University', category: 'Private', location: 'Meru', county: 'Meru' },
  { id: 'p10', name: 'Kabarak University', category: 'Private', location: 'Nakuru', county: 'Nakuru' },
  { id: 'p11', name: 'KCA University', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p12', name: 'Kenya Highlands University', category: 'Private', location: 'Kericho', county: 'Kericho' },
  { id: 'p13', name: 'Scott Christian University', category: 'Private', location: 'Machakos', county: 'Machakos' },
  { id: 'p14', name: 'St. Paul’s University', category: 'Private', location: 'Limuru', county: 'Kiambu' },
  { id: 'p15', name: 'Tangaza University College', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p16', name: 'United States International University (USIU)', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p17', name: 'Zetech University', category: 'Private', location: 'Ruiru', county: 'Kiambu' },
  { id: 'p18', name: 'Aga Khan University', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p19', name: 'Adventist University of Africa', category: 'Private', location: 'Nairobi', county: 'Nairobi' },
  { id: 'p20', name: 'Kenya Assemblies of God East University', category: 'Private', location: 'Nairobi', county: 'Nairobi' },

  // Constituent Colleges / Interim Authority
  { id: 'c1', name: 'Bomet University College', category: 'Constituent', location: 'Bomet', county: 'Bomet' },
  { id: 'c2', name: 'Turkana University College', category: 'Constituent', location: 'Lodwar', county: 'Turkana' },
  { id: 'c3', name: 'Koitaleel University College', category: 'Constituent', location: 'Nandi Hills', county: 'Nandi' },
  { id: 'c4', name: 'Mama Ngina University College', category: 'Constituent', location: 'Gatundu', county: 'Kiambu' },
  { id: 'c5', name: 'Kenya Advanced Institute of Science and Technology', category: 'Constituent', location: 'Konza', county: 'Machakos' },
  { id: 'c6', name: 'Hekima University College', category: 'Constituent', location: 'Nairobi', county: 'Nairobi' },
  { id: 'c7', name: 'Marist International University College', category: 'Constituent', location: 'Nairobi', county: 'Nairobi' },
];

export const JOBS: Job[] = [
  { 
    id: '1', 
    title: "Financial Analyst", 
    company: "Equity Bank", 
    location: "Nairobi", 
    county: "Nairobi",
    field: "Banking & Finance", 
    discipline: "Finance",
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
    field: "Health & Medical Sciences", 
    discipline: "Nursing",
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
    field: "IT & Computer Science", 
    discipline: "Software Development",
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
    field: "Transport & Logistics", 
    discipline: "Logistics & Supply Chain",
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
    field: "Agriculture & Natural Resources", 
    discipline: "Agronomy",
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
    field: "Engineering & Technical Fields", 
    discipline: "Civil Engineering",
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
    field: "Education & Training", 
    discipline: "Secondary Education",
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
    field: "Arts & Media", 
    discipline: "Journalism",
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
    field: "Hospitality & Tourism", 
    discipline: "Culinary Arts",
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
  { id: 'inst1', name: "Equity Bank Kenya Ltd.", location: "Nairobi", county: "Nairobi", sector: "Banking & Finance", description: "A leading financial services group in East Africa.", imageSeed: "bank" },
  { id: 'inst2', name: "Safaricom PLC", location: "Nairobi", county: "Nairobi", sector: "IT & Computer Science", description: "Kenya's largest telecommunications provider.", imageSeed: "tech" },
  { id: 'inst3', name: "Nairobi Hospital", location: "Nairobi", county: "Nairobi", sector: "Health & Medical Sciences", description: "A top-tier medical facility providing world-class healthcare.", imageSeed: "medical" },
  { id: 'inst4', name: "Kenya Airways", location: "Mombasa", county: "Mombasa", sector: "Transport & Logistics", description: "The flag carrier of Kenya.", imageSeed: "plane" },
  { id: 'inst5', name: "KCB Bank Kenya", location: "Nairobi", county: "Nairobi", sector: "Banking & Finance", description: "One of the oldest and largest banks in East Africa.", imageSeed: "finance" },
  { id: 'inst6', name: "KTDA", location: "Kericho", county: "Kericho", sector: "Agriculture & Natural Resources", description: "Empowering smallholder tea farmers.", imageSeed: "tea" },
  { id: 'inst7', name: "TSC Kenya", location: "Nairobi", county: "Nairobi", sector: "Education & Training", description: "Teacher management and education standards.", imageSeed: "school" },
  { id: 'inst8', name: "Serena Hotels", location: "Nairobi", county: "Nairobi", sector: "Hospitality & Tourism", description: "Premium hospitality and tourism services.", imageSeed: "hotel" }
];

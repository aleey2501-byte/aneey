/**
 * @fileOverview Centralized mock data service for jobs, institutions, and counties.
 * Updated to include exhaustive university specialized fields and contact emails.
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
  email: string;
}

export interface UniversityData {
  id: string;
  name: string;
  category: 'Public' | 'Private' | 'Constituent';
  location: string;
  county: string;
  specializedFields: string[];
  email: string;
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
  { id: 'u1', name: 'Alupe University', category: 'Public', location: 'Busia', county: 'Busia', specializedFields: ["Education", "Arts & Social Sciences", "Business", "Health Sciences", "Science"], email: "admin@alupe.ac.ke" },
  { id: 'u2', name: 'Chuka University', category: 'Public', location: 'Chuka', county: 'Tharaka-Nithi', specializedFields: ["Agriculture", "Environmental Studies", "Education", "Business", "Law", "Engineering", "Health Sciences"], email: "info@chuka.ac.ke" },
  { id: 'u3', name: 'Dedan Kimathi University of Technology', category: 'Public', location: 'Nyeri', county: 'Nyeri', specializedFields: ["Engineering", "Computer Science & IT", "Built Environment", "Business", "Industrial Technology"], email: "vc@dkut.ac.ke" },
  { id: 'u4', name: 'Egerton University', category: 'Public', location: 'Njoro', county: 'Nakuru', specializedFields: ["Agriculture & Agribusiness", "Veterinary Medicine", "Environmental Science", "Education", "Business", "Engineering"], email: "info@egerton.ac.ke" },
  { id: 'u5', name: 'Garissa University', category: 'Public', location: 'Garissa', county: 'Garissa', specializedFields: ["Education", "Islamic Studies", "Business", "Community Development"], email: "info@gau.ac.ke" },
  { id: 'u6', name: 'Jaramogi Oginga Odinga University of Science and Technology', category: 'Public', location: 'Bondo', county: 'Siaya', specializedFields: ["Engineering", "Health Sciences", "Agriculture", "Environmental Science", "Business", "Education"], email: "vc@jooust.ac.ke" },
  { id: 'u7', name: 'Jomo Kenyatta University of Agriculture and Technology', category: 'Public', location: 'Juja', county: 'Kiambu', specializedFields: ["Engineering", "Agriculture", "Medicine", "Pharmacy", "IT & Computing", "Architecture", "Business"], email: "vc@jkuat.ac.ke" },
  { id: 'u8', name: 'Kaimosi Friends University', category: 'Public', location: 'Kaimosi', county: 'Vihiga', specializedFields: ["Education", "Science", "Business", "Theology"], email: "info@kafu.ac.ke" },
  { id: 'u9', name: 'Karatina University', category: 'Public', location: 'Karatina', county: 'Nyeri', specializedFields: ["Agriculture", "Environmental Science", "Business", "Education", "Computer Science"], email: "vc@karu.ac.ke" },
  { id: 'u10', name: 'Kenyatta University', category: 'Public', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Education", "Medicine", "Pharmacy", "Engineering", "Business", "Law", "Performing Arts", "IT"], email: "vc@ku.ac.ke" },
  { id: 'u11', name: 'Kibabii University', category: 'Public', location: 'Bungoma', county: 'Bungoma', specializedFields: ["Education", "IT", "Journalism", "Business", "Science"], email: "info@kibabii.ac.ke" },
  { id: 'u12', name: 'Kirinyaga University', category: 'Public', location: 'Kutus', county: 'Kirinyaga', specializedFields: ["Engineering", "ICT", "Business", "Health Sciences"], email: "info@kyu.ac.ke" },
  { id: 'u13', name: 'Kisii University', category: 'Public', location: 'Kisii', county: 'Kisii', specializedFields: ["Education", "Law", "Nursing", "Business", "IT", "Agriculture"], email: "vc@kisiiuniversity.ac.ke" },
  { id: 'u14', name: 'Laikipia University', category: 'Public', location: 'Nyahururu', county: 'Laikipia', specializedFields: ["Education", "Wildlife Management", "Tourism", "Business", "Environmental Studies"], email: "info@laikipia.ac.ke" },
  { id: 'u15', name: 'Machakos University', category: 'Public', location: 'Machakos', county: 'Machakos', specializedFields: ["Education", "Engineering", "Business", "Hospitality", "IT"], email: "vc@mksu.ac.ke" },
  { id: 'u16', name: 'Maasai Mara University', category: 'Public', location: 'Narok', county: 'Narok', specializedFields: ["Tourism & Wildlife", "Business", "Education", "Environmental Science"], email: "vc@mmarau.ac.ke" },
  { id: 'u17', name: 'Maseno University', category: 'Public', location: 'Maseno', county: 'Kisumu', specializedFields: ["Communication & Media", "Education", "Business", "Public Health", "IT", "Arts"], email: "vc@maseno.ac.ke" },
  { id: 'u18', name: 'Masinde Muliro University of Science and Technology', category: 'Public', location: 'Kakamega', county: 'Kakamega', specializedFields: ["Engineering", "Disaster Management", "Science", "Agriculture", "Education"], email: "vc@mmust.ac.ke" },
  { id: 'u19', name: 'Meru University of Science and Technology', category: 'Public', location: 'Meru', county: 'Meru', specializedFields: ["Engineering", "IT", "Agriculture", "Business", "Nursing"], email: "vc@must.ac.ke" },
  { id: 'u20', name: 'Moi University', category: 'Public', location: 'Eldoret', county: 'Uasin Gishu', specializedFields: ["Medicine", "Aerospace Engineering", "Law", "Business", "Forestry", "Communication"], email: "vc@mu.ac.ke" },
  { id: 'u21', name: 'Multimedia University of Kenya', category: 'Public', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Telecommunication Engineering", "Media & Film", "IT", "Business"], email: "vc@mmu.ac.ke" },
  { id: 'u22', name: 'Murang’a University of Technology', category: 'Public', location: 'Murang’a', county: "Murang'a", specializedFields: ["Engineering", "ICT", "Hospitality", "Business"], email: "vc@mut.ac.ke" },
  { id: 'u23', name: 'National Defence University-Kenya', category: 'Public', location: 'Lanet', county: 'Nakuru', specializedFields: ["Defence Studies", "Strategic Security", "Military Science", "International Security"], email: "vc@ndu.ac.ke" },
  { id: 'u24', name: 'National Intelligence Research University', category: 'Public', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Intelligence Studies", "Security Studies", "Cyber Security", "Strategic Studies"], email: "vc@niru.ac.ke" },
  { id: 'u25', name: 'Open University of Kenya', category: 'Public', location: 'Konza', county: 'Machakos', specializedFields: ["Open & Distance Learning Programs", "Business", "Education", "IT"], email: "info@ouk.ac.ke" },
  { id: 'u26', name: 'Pwani University', category: 'Public', location: 'Kilifi', county: 'Kilifi', specializedFields: ["Marine Sciences", "Environmental Science", "Tourism", "Business", "Education"], email: "vc@pu.ac.ke" },
  { id: 'u27', name: 'Rongo University', category: 'Public', location: 'Rongo', county: 'Migori', specializedFields: ["Education", "Agriculture", "Business", "IT"], email: "vc@rongovarsity.ac.ke" },
  { id: 'u28', name: 'South Eastern Kenya University', category: 'Public', location: 'Kitui', county: 'Kitui', specializedFields: ["Mining Engineering", "Environmental Science", "Business", "Education", "IT"], email: "vc@seku.ac.ke" },
  { id: 'u29', name: 'Taita Taveta University', category: 'Public', location: 'Voi', county: 'Taita-Taveta', specializedFields: ["Mining & Mineral Processing Engineering", "Agriculture", "Business", "IT", "Education"], email: "vc@ttu.ac.ke" },

  // Private Chartered Universities
  { id: 'p1', name: 'Africa International University', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Theology", "Counseling Psychology", "Development Studies"], email: "info@aiu.ac.ke" },
  { id: 'p2', name: 'Africa Nazarene University', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Business", "IT", "Education", "Law"], email: "info@anu.ac.ke" },
  { id: 'p3', name: 'Amref International University', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Public Health", "Nursing", "Health Systems Management"], email: "info@amref.ac.ke" },
  { id: 'p4', name: 'Catholic University of Eastern Africa (CUEA)', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Law", "Business", "Theology", "Education", "Social Sciences"], email: "vc@cuea.edu" },
  { id: 'p5', name: 'Daystar University', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Communication", "Media", "Business", "IT"], email: "vc@daystar.ac.ke" },
  { id: 'p6', name: 'Great Lakes University of Kisumu', category: 'Private', location: 'Kisumu', county: 'Kisumu', specializedFields: ["Public Health", "Community Development", "Business"], email: "info@gluk.ac.ke" },
  { id: 'p7', name: 'GretSA University', category: 'Private', location: 'Thika', county: 'Kiambu', specializedFields: ["Business", "Hospitality", "Education"], email: "info@gretsa.ac.ke" },
  { id: 'p8', name: 'International Leadership University', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Theology", "Leadership", "Education"], email: "info@ilu.ac.ke" },
  { id: 'p9', name: 'Kenya Methodist University', category: 'Private', location: 'Meru', county: 'Meru', specializedFields: ["Medicine", "Nursing", "Business", "Education", "IT"], email: "vc@kemu.ac.ke" },
  { id: 'p10', name: 'Kabarak University', category: 'Private', location: 'Nakuru', county: 'Nakuru', specializedFields: ["Law", "Medicine", "Business", "Education", "IT"], email: "vc@kabarak.ac.ke" },
  { id: 'p11', name: 'KCA University', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Accounting", "Finance", "IT", "Business"], email: "vc@kca.ac.ke" },
  { id: 'p12', name: 'Kenya Highlands University', category: 'Private', location: 'Kericho', county: 'Kericho', specializedFields: ["Education", "Theology", "Business"], email: "info@khu.ac.ke" },
  { id: 'p13', name: 'Scott Christian University', category: 'Private', location: 'Machakos', county: 'Machakos', specializedFields: ["Theology", "Business", "Counseling"], email: "info@scott.ac.ke" },
  { id: 'p14', name: 'St. Paul’s University', category: 'Private', location: 'Limuru', county: 'Kiambu', specializedFields: ["Theology", "Communication", "Business", "Education"], email: "vc@spu.ac.ke" },
  { id: 'p15', name: 'Tangaza University College', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Theology", "Social Transformation", "Leadership"], email: "info@tangaza.ac.ke" },
  { id: 'p16', name: 'United States International University (USIU)', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["International Relations", "Business", "IT", "Psychology", "Film"], email: "vc@usiu.ac.ke" },
  { id: 'p17', name: 'Zetech University', category: 'Private', location: 'Ruiru', county: 'Kiambu', specializedFields: ["Business", "IT", "Hospitality"], email: "info@zetech.ac.ke" },
  { id: 'p18', name: 'Aga Khan University', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Medicine", "Nursing", "Media & Communication", "Education"], email: "info@aku.edu" },
  { id: 'p19', name: 'Adventist University of Africa', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Theology", "Leadership", "Business"], email: "info@aua.ac.ke" },
  { id: 'p20', name: 'Kenya Assemblies of God East University', category: 'Private', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Theology", "Education", "Business"], email: "info@kageu.ac.ke" },

  // Constituent Colleges / Interim Authority
  { id: 'c1', name: 'Bomet University College', category: 'Constituent', location: 'Bomet', county: 'Bomet', specializedFields: ["Education", "Business", "IT", "Social Sciences"], email: "info@buc.ac.ke" },
  { id: 'c2', name: 'Turkana University College', category: 'Constituent', location: 'Lodwar', county: 'Turkana', specializedFields: ["Dryland Agriculture", "Environmental Studies", "Education"], email: "info@tuc.ac.ke" },
  { id: 'c3', name: 'Koitaleel University College', category: 'Constituent', location: 'Nandi Hills', county: 'Nandi', specializedFields: ["Education", "IT", "Business"], email: "info@ku.ac.ke" },
  { id: 'c4', name: 'Mama Ngina University College', category: 'Constituent', location: 'Gatundu', county: 'Kiambu', specializedFields: ["Maritime Studies", "Engineering", "Business"], email: "info@mnuc.ac.ke" },
  { id: 'c5', name: 'Kenya Advanced Institute of Science and Technology', category: 'Constituent', location: 'Konza', county: 'Machakos', specializedFields: ["Advanced Science", "Engineering", "Technology Research"], email: "info@kaist.ac.ke" },
  { id: 'c6', name: 'Hekima University College', category: 'Constituent', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Philosophy", "Theology", "Ethics"], email: "info@hekima.ac.ke" },
  { id: 'c7', name: 'Marist International University College', category: 'Constituent', location: 'Nairobi', county: 'Nairobi', specializedFields: ["Theology", "Education", "Social Work"], email: "info@miuc.ac.ke" },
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
  { id: 'inst1', name: "Equity Bank Kenya Ltd.", location: "Nairobi", county: "Nairobi", sector: "Banking & Finance", description: "A leading financial services group in East Africa.", imageSeed: "bank", email: "hr@equitybank.co.ke" },
  { id: 'inst2', name: "Safaricom PLC", location: "Nairobi", county: "Nairobi", sector: "IT & Computer Science", description: "Kenya's largest telecommunications provider.", imageSeed: "tech", email: "careers@safaricom.co.ke" },
  { id: 'inst3', name: "Nairobi Hospital", location: "Nairobi", county: "Nairobi", sector: "Health & Medical Sciences", description: "A top-tier medical facility providing world-class healthcare.", imageSeed: "medical", email: "info@nairobihospital.org" },
  { id: 'inst4', name: "Kenya Airways", location: "Mombasa", county: "Mombasa", sector: "Transport & Logistics", description: "The flag carrier of Kenya.", imageSeed: "plane", email: "recruitment@kenya-airways.com" },
  { id: 'inst5', name: "KCB Bank Kenya", location: "Nairobi", county: "Nairobi", sector: "Banking & Finance", description: "One of the oldest and largest banks in East Africa.", imageSeed: "finance", email: "contact@kcbgroup.com" },
  { id: 'inst6', name: "KTDA", location: "Kericho", county: "Kericho", sector: "Agriculture & Natural Resources", description: "Empowering smallholder tea farmers.", imageSeed: "tea", email: "info@ktdateas.com" },
  { id: 'inst7', name: "TSC Kenya", location: "Nairobi", county: "Nairobi", sector: "Education & Training", description: "Teacher management and education standards.", imageSeed: "school", email: "info@tsc.go.ke" },
  { id: 'inst8', name: "Serena Hotels", location: "Nairobi", county: "Nairobi", sector: "Hospitality & Tourism", description: "Premium hospitality and tourism services.", imageSeed: "hotel", email: "reservations@serenahotels.com" }
];

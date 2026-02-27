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
  websiteUrl?: string;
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
  { id: 'j1', title: "Senior Agricultural Researcher", company: "KALRO", location: "Kabete", county: "Nairobi", field: "Agriculture & Natural Resources", type: "Full-time", posted: "1d ago", description: "Leading research in drought-resistant crop varieties.", skills: ["Agronomy", "Data Science", "Research"] },
  { id: 'j2', title: "Medical Officer", company: "Kenyatta National Hospital", location: "Upper Hill", county: "Nairobi", field: "Health & Medical Sciences", type: "Shift-based", posted: "4h ago", description: "Providing specialized clinical care in the emergency wing.", skills: ["Medicine", "Emergency Care"] },
  { id: 'j3', title: "Structural Engineer", company: "KeNHA", location: "Nairobi", county: "Nairobi", field: "Engineering & Technical Fields", type: "Full-time", posted: "2d ago", description: "Supervising multi-billion shilling highway expansions.", skills: ["Civil Engineering", "Project Management"] },
  { id: 'j4', title: "Cloud Solutions Architect", company: "Safaricom", location: "Westlands", county: "Nairobi", field: "IT & Computer Science", type: "Full-time", posted: "12h ago", description: "Designing enterprise cloud infrastructure for regional expansion.", skills: ["AWS/Azure", "Enterprise Architecture"] },
  { id: 'j5', title: "Head of Corporate Banking", company: "KCB Bank", location: "Nairobi", county: "Nairobi", field: "Banking & Finance", type: "Full-time", posted: "1d ago", description: "Managing institutional portfolios and commercial lending.", skills: ["Banking", "Strategic Finance"] },
  { id: 'j6', title: "Judicial Researcher", company: "Judiciary of Kenya", location: "Nairobi", county: "Nairobi", field: "Law & Public Administration", type: "Contract", posted: "3d ago", description: "Supporting High Court judges with legal analysis and precedent review.", skills: ["Law", "Legal Research"] },
  { id: 'j7', title: "Curriculum Developer", company: "KICD", location: "Ngara", county: "Nairobi", field: "Education & Training", type: "Permanent", posted: "5d ago", description: "Developing CBC materials for digital learning platforms.", skills: ["Pedagogy", "Content Development"] },
  { id: 'j8', title: "Investigative Journalist", company: "KBC", location: "Nairobi", county: "Nairobi", field: "Arts & Media", type: "Full-time", posted: "1d ago", description: "Leading the special reports desk for national broadcast.", skills: ["Journalism", "Storytelling"] },
  { id: 'j9', title: "Operations Manager", company: "DHL Kenya", location: "JKIA", county: "Nairobi", field: "Transport & Logistics", type: "Full-time", posted: "2h ago", description: "Optimizing last-mile delivery and regional logistics hubs.", skills: ["Logistics", "Operations"] },
  { id: 'j10', title: "UX/UI Designer", company: "iHub", location: "Kilimani", county: "Nairobi", field: "Creative & Emerging Fields", type: "Contract", posted: "6h ago", description: "Designing interfaces for high-growth tech startups.", skills: ["UX Design", "Figma"] }
];

export const INSTITUTIONAL_ISSUES: InstitutionalIssue[] = [
  { id: 'i1', institution: "KALRO", title: "Smart Irrigation Tech", description: "Seeking engineering partners for low-cost solar irrigation solutions.", priority: 'High' },
  { id: 'i2', institution: "KCB Bank", title: "Fintech Sandbox", description: "Inviting startups to test blockchain solutions for cross-border trade.", priority: 'Medium' },
  { id: 'i3', institution: "Ministry of Health", title: "Regional Blood Bank Logistics", description: "Looking for logistics optimization for remote healthcare facilities.", priority: 'High' },
];

export const INSTITUTIONS: Institution[] = [
  // 1. Agriculture & Natural Resources
  { id: 'inst-ag1', name: "Kenya Agricultural and Livestock Research Organization (KALRO)", location: "Kabete", county: "Nairobi", sector: "Agriculture & Natural Resources", description: "The premier national research body for agriculture.", imageSeed: "agri", email: "info@kalro.org", websiteUrl: "https://www.kalro.org" },
  { id: 'inst-ag2', name: "Kenya Tea Development Agency (KTDA)", location: "Nairobi", county: "Nairobi", sector: "Agriculture & Natural Resources", description: "Managing smallholder tea production and marketing.", imageSeed: "tea", email: "info@ktdateas.com", websiteUrl: "https://www.ktda.co.ke" },
  { id: 'inst-ag3', name: "Ministry of Agriculture", location: "Kilimo House", county: "Nairobi", sector: "Agriculture & Natural Resources", description: "National policy and governance for the agricultural sector.", imageSeed: "ministry", email: "info@agriculture.go.ke", websiteUrl: "https://www.kilimo.go.ke" },
  { id: 'inst-ag4', name: "Fresh Produce Exporters Association of Kenya (FPEAK)", location: "Nairobi", county: "Nairobi", sector: "Agriculture & Natural Resources", description: "Supporting horticulture exports and standards.", imageSeed: "fruit", email: "info@fpeak.org", websiteUrl: "https://www.fpeak.org" },
  { id: 'inst-ag5', name: "Brookside Dairy", location: "Ruiru", county: "Kiambu", sector: "Agriculture & Natural Resources", description: "Leaders in dairy production and processing.", imageSeed: "milk", email: "info@brookside.co.ke", websiteUrl: "https://www.brookside.co.ke" },
  { id: 'inst-ag6', name: "New Kenya Co-operative Creameries (New KCC)", location: "Nairobi", county: "Nairobi", sector: "Agriculture & Natural Resources", description: "State-owned dairy processing and marketing.", imageSeed: "dairy", email: "info@newkcc.co.ke", websiteUrl: "https://www.newkcc.co.ke" },
  { id: 'inst-ag7', name: "Directorate of Veterinary Services Kenya", location: "Kabete", county: "Nairobi", sector: "Agriculture & Natural Resources", description: "Oversight of animal health and veterinary standards.", imageSeed: "vet", email: "info@dvskenya.go.ke", websiteUrl: "https://www.dvskenya.go.ke" },
  { id: 'inst-ag8', name: "Kenya Marine and Fisheries Research Institute (KMFRI)", location: "Mombasa", county: "Mombasa", sector: "Agriculture & Natural Resources", description: "Research in marine and freshwater fisheries.", imageSeed: "fish", email: "info@kmfri.go.ke", websiteUrl: "https://www.kmfri.go.ke" },
  { id: 'inst-ag9', name: "Kenya Forest Service (KFS)", location: "Nairobi", county: "Nairobi", sector: "Agriculture & Natural Resources", description: "Management and conservation of national forests.", imageSeed: "forest", email: "info@kenyaforestservice.org", websiteUrl: "https://www.kenyaforestservice.org" },
  { id: 'inst-ag10', name: "Kenya Wildlife Service (KWS)", location: "Nairobi", county: "Nairobi", sector: "Agriculture & Natural Resources", description: "Conserving and managing Kenya's wildlife.", imageSeed: "wildlife", email: "info@kws.go.ke", websiteUrl: "https://www.kws.go.ke" },
  
  // 2. Health & Medical Sciences
  { id: 'inst-h1', name: "Kenyatta National Hospital (KNH)", location: "Upper Hill", county: "Nairobi", sector: "Health & Medical Sciences", description: "The largest referral and teaching hospital in Kenya.", imageSeed: "hospital", email: "info@knh.or.ke", websiteUrl: "https://www.knh.or.ke" },
  { id: 'inst-h2', name: "Moi Teaching and Referral Hospital (MTRH)", location: "Eldoret", county: "Uasin Gishu", sector: "Health & Medical Sciences", description: "Regional medical excellence hub.", imageSeed: "medical", email: "info@mtrh.go.ke", websiteUrl: "https://www.mtrh.go.ke" },
  { id: 'inst-h3', name: "Kenya Medical Training College (KMTC)", location: "Nairobi", county: "Nairobi", sector: "Health & Medical Sciences", description: "Training the backbone of Kenya's medical workforce.", imageSeed: "college", email: "info@kmtc.ac.ke", websiteUrl: "https://www.kmtc.ac.ke" },
  { id: 'inst-h4', name: "Pharmacy and Poisons Board (PPB)", location: "Nairobi", county: "Nairobi", sector: "Health & Medical Sciences", description: "Regulating pharmacy and medications in Kenya.", imageSeed: "pharmacy", email: "info@ppb.go.ke", websiteUrl: "https://www.ppb.go.ke" },
  { id: 'inst-h5', name: "Kenya Medical Practitioners and Dentists Council (KMPDC)", location: "Nairobi", county: "Nairobi", sector: "Health & Medical Sciences", description: "Licensing and regulation of medical professionals.", imageSeed: "dentist", email: "info@kmpdc.go.ke", websiteUrl: "https://www.kmpdc.go.ke" },
  { id: 'inst-h6', name: "Aga Khan University Hospital", location: "Parklands", county: "Nairobi", sector: "Health & Medical Sciences", description: "Premium private healthcare and research.", imageSeed: "aku", email: "info@aku.edu", websiteUrl: "https://www.aku.edu" },
  
  // 3. Engineering & Technical Fields
  { id: 'inst-e1', name: "Kenya National Highways Authority (KeNHA)", location: "Nairobi", county: "Nairobi", sector: "Engineering & Technical Fields", description: "Management of Kenya's national highway network.", imageSeed: "road", email: "info@kenha.co.ke", websiteUrl: "https://www.kenha.co.ke" },
  { id: 'inst-e2', name: "Kenya Railways Corporation", location: "Nairobi", county: "Nairobi", sector: "Engineering & Technical Fields", description: "Development and management of rail infrastructure.", imageSeed: "rail", email: "info@krc.co.ke", websiteUrl: "https://www.krc.co.ke" },
  { id: 'inst-e3', name: "Kenya Power (KPLC)", location: "Nairobi", county: "Nairobi", sector: "Engineering & Technical Fields", description: "The national electric utility company.", imageSeed: "power", email: "info@kplc.co.ke", websiteUrl: "https://www.kplc.co.ke" },
  { id: 'inst-e4', name: "Bamburi Cement", location: "Mombasa", county: "Mombasa", sector: "Engineering & Technical Fields", description: "Leaders in construction materials and engineering.", imageSeed: "cement", email: "info@lafarge.com", websiteUrl: "https://www.bamburicement.com" },
  { id: 'inst-e5', name: "KenGen", location: "Nairobi", county: "Nairobi", sector: "Engineering & Technical Fields", description: "Generating sustainable energy for Kenya.", imageSeed: "energy", email: "info@kengen.co.ke", websiteUrl: "https://www.kengen.co.ke" },
  
  // 4. Information Technology
  { id: 'inst-it1', name: "Safaricom PLC", location: "Westlands", county: "Nairobi", sector: "IT & Computer Science", description: "Kenya's leading tech and telecom provider.", imageSeed: "tech", email: "careers@safaricom.co.ke", websiteUrl: "https://www.safaricom.co.ke" },
  { id: 'inst-it2', name: "Microsoft Kenya", location: "Nairobi", county: "Nairobi", sector: "IT & Computer Science", description: "Global innovation and software excellence.", imageSeed: "software", email: "info@microsoft.co.ke", websiteUrl: "https://www.microsoft.com/en-ke" },
  { id: 'inst-it3', name: "Communications Authority of Kenya (CAK)", location: "Nairobi", county: "Nairobi", sector: "IT & Computer Science", description: "Regulating the ICT sector and cybersecurity.", imageSeed: "comm", email: "info@ca.go.ke", websiteUrl: "https://www.ca.go.ke" },
  { id: 'inst-it4', name: "Andela Kenya", location: "Nairobi", county: "Nairobi", sector: "IT & Computer Science", description: "Accelerating remote engineering talent.", imageSeed: "code", email: "info@andela.com", websiteUrl: "https://andela.com" },
  
  // 5. Banking & Finance
  { id: 'inst-f1', name: "KCB Bank Kenya", location: "Nairobi", county: "Nairobi", sector: "Banking & Finance", description: "A top financial institution in East Africa.", imageSeed: "bank", email: "contact@kcb.co.ke", websiteUrl: "https://www.kcbgroup.com" },
  { id: 'inst-f2', name: "Equity Bank Kenya", location: "Nairobi", county: "Nairobi", sector: "Banking & Finance", description: "Empowering the region through financial inclusion.", imageSeed: "finance", email: "info@equitybank.co.ke", websiteUrl: "https://equitygroupholdings.com" },
  { id: 'inst-f3', name: "Jubilee Insurance", location: "Nairobi", county: "Nairobi", sector: "Banking & Finance", description: "Kenya's largest and oldest composite insurer.", imageSeed: "insure", email: "info@jubileekenya.com", websiteUrl: "https://jubileeinsurance.com" },
  
  // 6. Law, Governance & Public Administration
  { id: 'inst-l1', name: "Judiciary of Kenya", location: "Nairobi", county: "Nairobi", sector: "Law & Public Administration", description: "The guardian of justice and law in Kenya.", imageSeed: "law", email: "info@judiciary.go.ke", websiteUrl: "https://www.judiciary.go.ke" },
  { id: 'inst-l2', name: "National Police Service", location: "Nairobi", county: "Nairobi", sector: "Law & Public Administration", description: "Upholding security and safety for all Kenyans.", imageSeed: "police", email: "info@nps.go.ke", websiteUrl: "https://www.nps.go.ke" },
  { id: 'inst-l3', name: "Ministry of Foreign and Diaspora Affairs", location: "Nairobi", county: "Nairobi", sector: "Law & Public Administration", description: "Managing Kenya's international relations.", imageSeed: "globe", email: "info@mfa.go.ke", websiteUrl: "https://www.mfa.go.ke" },
  
  // 7. Education & Training
  { id: 'inst-ed1', name: "Teachers Service Commission (TSC)", location: "Nairobi", county: "Nairobi", sector: "Education & Training", description: "Managing teaching standards and recruitment.", imageSeed: "teacher", email: "info@tsc.go.ke", websiteUrl: "https://www.tsc.go.ke" },
  { id: 'inst-ed2', name: "Kenya Institute of Curriculum Development (KICD)", location: "Nairobi", county: "Nairobi", sector: "Education & Training", description: "Shaping the future of Kenyan learning.", imageSeed: "book", email: "info@kicd.ac.ke", websiteUrl: "https://www.kicd.ac.ke" },
  
  // 8. Arts, Media & Communication
  { id: 'inst-a1', name: "Kenya Broadcasting Corporation (KBC)", location: "Nairobi", county: "Nairobi", sector: "Arts & Media", description: "The national broadcaster of Kenya.", imageSeed: "radio", email: "info@kbc.co.ke", websiteUrl: "https://www.kbc.co.ke" },
  { id: 'inst-a2', name: "Kenya Film Commission", location: "Nairobi", county: "Nairobi", sector: "Arts & Media", description: "Promoting Kenyan talent in the film industry.", imageSeed: "film", email: "info@kenyafilmcommission.go.ke", websiteUrl: "https://www.kenyafilmcommission.go.ke" },
  
  // 10. Security & Defence
  { id: 'inst-s1', name: "Kenya Defence Forces (KDF)", location: "Hurlingham", county: "Nairobi", sector: "Security & Defense", description: "National sovereignty and security.", imageSeed: "military", email: "info@mod.go.ke", websiteUrl: "https://www.mod.go.ke" },
  { id: 'inst-s2', name: "National Intelligence Service (NIS)", location: "Nairobi", county: "Nairobi", sector: "Security & Defense", description: "Ensuring national stability and intelligence.", imageSeed: "shield", email: "info@nis.go.ke", websiteUrl: "https://www.nis.go.ke" },
  
  // 15. Creative & Emerging Fields
  { id: 'inst-cr1', name: "Jumia Kenya", location: "Nairobi", county: "Nairobi", sector: "Creative & Emerging Fields", description: "The leading e-commerce platform in Africa.", imageSeed: "cart", email: "info@jumia.co.ke", websiteUrl: "https://www.jumia.co.ke" },
  { id: 'inst-cr2', name: "Kenya Climate Innovation Center (KCIC)", location: "Nairobi", county: "Nairobi", sector: "Creative & Emerging Fields", description: "Supporting startups in the climate change space.", imageSeed: "green", email: "info@kenyacic.org", websiteUrl: "https://www.kenyacic.org" },
];

export const INSTITUTIONS_BY_FIELD = (field: string) => INSTITUTIONS.filter(i => i.sector === field);

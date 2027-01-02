// Platform content for Sustainability Pathfinder 2.0 — career paths, skills, certifications, resources.
// IDs/slugs for careers match existing careerPaths IDs so assessment results deep-link cleanly.

export type Difficulty = "beginner" | "intermediate" | "advanced";
export type DemandLevel = "high" | "very-high" | "growing";

export interface Certification {
  id: string;
  name: string;
  provider: string;
  level: Difficulty;
  cost: "free" | "paid" | "freemium";
  costNote?: string;
  timeCommitment: string;
  description: string;
  careerPaths: string[]; // career slugs
  url?: string;
}

export interface Resource {
  id: string;
  title: string;
  type: "course" | "article" | "guide" | "book" | "podcast" | "community" | "fellowship";
  provider: string;
  description: string;
  careerPaths: string[];
  url?: string;
  cost?: "free" | "paid" | "freemium";
  deadline?: string;
}

export interface Skill {
  slug: string;
  name: string;
  category: SkillCategory;
  kind: "soft" | "technical";
  whatItIs: string;
  whyItMatters: string;
  careerPaths: string[];
  beginnerResources: string[]; // resource ids
}

export type SkillCategory =
  | "esg-reporting"
  | "climate-finance"
  | "carbon-markets"
  | "renewable-energy"
  | "data-analytics"
  | "policy-governance"
  | "communications"
  | "supply-chain"
  | "circular-economy"
  | "biodiversity"
  | "agriculture"
  | "impact-measurement"
  | "education"
  | "research"
  | "fundraising"
  | "water";

export const skillCategoryLabels: Record<SkillCategory, string> = {
  "esg-reporting": "ESG & Reporting",
  "climate-finance": "Climate Finance",
  "carbon-markets": "Carbon Markets",
  "renewable-energy": "Renewable Energy",
  "data-analytics": "Data & Analytics",
  "policy-governance": "Policy & Governance",
  communications: "Climate Communications",
  "supply-chain": "Supply Chains",
  "circular-economy": "Circular Economy",
  biodiversity: "Biodiversity",
  agriculture: "Sustainable Agriculture",
  "impact-measurement": "Impact Measurement",
  education: "Education & Capacity Building",
  research: "Research & Knowledge",
  fundraising: "Fundraising & Grants",
  water: "Water & Ocean",
};


export interface CareerPathV2 {
  slug: string;
  name: string;
  icon: string;
  tagline: string;
  overview: {
    what: string;
    why: string;
    demand: DemandLevel;
    growth: string;
  };
  jobTitles: { entry: string[]; mid: string[]; senior: string[] };
  skills: {
    beginner: { soft: string[]; technical: string[] };
    intermediate: { soft: string[]; technical: string[] };
    advanced: { soft: string[]; technical: string[] };
  };
  tools: string[];
  certifications: { beginner: string[]; intermediate: string[]; advanced: string[] }; // certification ids
  projects: { title: string; description: string }[];
  roadmap: {
    days1to30: string[];
    days31to60: string[];
    days61to90: string[];
  };
  related: string[]; // slugs
}

// --- Certifications (seeded credible starter set) -----------------------------
export const certifications: Certification[] = [
  { id: "gri-cert", name: "GRI Sustainability Reporting Standards", provider: "Global Reporting Initiative", level: "intermediate", cost: "paid", costNote: "~$700", timeCommitment: "30-40 hours", description: "Industry-standard ESG and sustainability reporting framework certification.", careerPaths: ["esg-reporting", "environmental-consulting"] },
  { id: "sasb-fsa", name: "FSA Credential", provider: "IFRS / SASB", level: "advanced", cost: "paid", costNote: "~$1,500", timeCommitment: "100+ hours", description: "Fundamentals of Sustainability Accounting for investors and ESG analysts.", careerPaths: ["esg-reporting", "carbon-markets"] },
  { id: "tcfd-foundation", name: "TCFD Foundation Course", provider: "CFA Institute", level: "intermediate", cost: "freemium", timeCommitment: "10-15 hours", description: "Task Force on Climate-related Financial Disclosures essentials.", careerPaths: ["esg-reporting", "carbon-markets"] },
  { id: "cdp-disclosure", name: "CDP Disclosure Training", provider: "CDP", level: "beginner", cost: "free", timeCommitment: "4-6 hours", description: "Learn to complete corporate climate disclosure questionnaires.", careerPaths: ["esg-reporting"] },
  { id: "leed-ga", name: "LEED Green Associate", provider: "USGBC", level: "beginner", cost: "paid", costNote: "~$250", timeCommitment: "40 hours", description: "Foundational green building credential, widely recognized.", careerPaths: ["green-building"] },
  { id: "leed-ap", name: "LEED AP BD+C", provider: "USGBC", level: "advanced", cost: "paid", costNote: "~$350", timeCommitment: "80+ hours", description: "Advanced green building design and construction credential.", careerPaths: ["green-building"] },
  { id: "well-ap", name: "WELL AP", provider: "IWBI", level: "intermediate", cost: "paid", costNote: "~$300", timeCommitment: "60 hours", description: "Health and wellness in the built environment.", careerPaths: ["green-building"] },
  { id: "chmm", name: "ISSP Sustainability Associate (ISSP-SA)", provider: "ISSP", level: "intermediate", cost: "paid", costNote: "~$300", timeCommitment: "40 hours", description: "Broad sustainability practitioner credential.", careerPaths: ["esg-reporting", "environmental-consulting", "climate-policy"] },
  { id: "issp-csp", name: "ISSP Certified Sustainability Professional", provider: "ISSP", level: "advanced", cost: "paid", costNote: "~$500", timeCommitment: "100+ hours", description: "Senior practitioner certification for sustainability leaders.", careerPaths: ["esg-reporting", "environmental-consulting"] },
  { id: "carbon-literacy", name: "Carbon Literacy Project", provider: "Carbon Literacy Trust", level: "beginner", cost: "freemium", timeCommitment: "8 hours", description: "Foundational climate science and action literacy.", careerPaths: ["climate-communications", "climate-policy", "climate-education"] },
  { id: "vcmi-claims", name: "VCMI Claims Code Training", provider: "VCMI", level: "advanced", cost: "free", timeCommitment: "10 hours", description: "Voluntary carbon market claims standards and integrity.", careerPaths: ["carbon-markets"] },
  { id: "icroa-fund", name: "ICROA Carbon Markets Fundamentals", provider: "ICROA", level: "intermediate", cost: "paid", costNote: "~$400", timeCommitment: "25 hours", description: "Voluntary carbon markets, project types, and standards.", careerPaths: ["carbon-markets"] },
  { id: "cfa-esg", name: "Sustainable Investing Certificate", provider: "CFA Institute", level: "intermediate", cost: "paid", costNote: "$890", timeCommitment: "100+ hours", description: "CFA Institute certificate in sustainable investing, formerly the ESG Investing certificate.", careerPaths: ["carbon-markets", "esg-reporting"], url: "https://www.cfainstitute.org/programs/sustainable-investing-certificate/exam-info" },
  { id: "nebim", name: "PRI Academy: ESG Investing Foundations", provider: "PRI", level: "beginner", cost: "paid", costNote: "~$500", timeCommitment: "10 hours", description: "Principles of responsible investment for new ESG investors.", careerPaths: ["carbon-markets", "esg-reporting"] },
  { id: "google-da", name: "Google Data Analytics Certificate", provider: "Coursera / Google", level: "beginner", cost: "paid", costNote: "~$49/mo", timeCommitment: "6 months", description: "Foundational data analysis with spreadsheets, SQL, R, and Tableau.", careerPaths: ["sustainability-data", "esg-reporting", "carbon-markets"] },
  { id: "powerbi-mc", name: "Microsoft PL-300: Power BI Data Analyst", provider: "Microsoft", level: "intermediate", cost: "paid", costNote: "~$165 exam", timeCommitment: "40-60 hours", description: "Industry-standard BI tool certification.", careerPaths: ["sustainability-data", "esg-reporting"] },
  { id: "gis-esri", name: "Esri GIS Fundamentals", provider: "Esri", level: "beginner", cost: "freemium", timeCommitment: "20 hours", description: "Spatial analysis basics widely used in conservation and planning.", careerPaths: ["biodiversity-conservation", "green-building", "water-ocean"] },
  { id: "renewable-100", name: "Renewable Energy 100 (edX)", provider: "edX / TU Delft", level: "beginner", cost: "freemium", timeCommitment: "30 hours", description: "Fundamentals of solar, wind, and energy systems.", careerPaths: ["renewable-energy"] },
  { id: "circular-elen", name: "Circular Economy in Cities", provider: "Ellen MacArthur Foundation", level: "beginner", cost: "free", timeCommitment: "15 hours", description: "Principles and applications of circular economy.", careerPaths: ["circular-economy", "sustainable-supply-chain"] },
  { id: "cipsx", name: "CIPS Sustainable Procurement", provider: "CIPS", level: "intermediate", cost: "paid", costNote: "~$600", timeCommitment: "40 hours", description: "Sustainable procurement and supply chain practices.", careerPaths: ["sustainable-supply-chain"] },

  // --- Non-technical / inclusive pathways ---
  { id: "unitar-ccl", name: "UN CC:Learn Climate Change Teacher Academy", provider: "UN CC:Learn / UNESCO", level: "beginner", cost: "free", timeCommitment: "20 hours", description: "Free UN training for educators to teach climate change confidently.", careerPaths: ["education-capacity-building", "climate-education"], url: "https://unccelearn.org/course/view.php?id=98" },
  { id: "atd-facilitator", name: "ATD Training Certificate", provider: "Association for Talent Development", level: "intermediate", cost: "paid", costNote: "~$1,600", timeCommitment: "30 hours", description: "Instructional design and facilitation credential for adult learning.", careerPaths: ["education-capacity-building"], url: "https://www.td.org/education-courses/atd-training-certificate" },
  { id: "pmp", name: "PMP — Project Management Professional", provider: "PMI", level: "advanced", cost: "paid", costNote: "~$555", timeCommitment: "180 hours", description: "Global standard for managing complex projects, widely used in climate programs.", careerPaths: ["programs-project-management", "renewable-energy", "environmental-consulting"], url: "https://www.pmi.org/certifications/project-management-pmp" },
  { id: "prince2", name: "PRINCE2 Foundation", provider: "AXELOS", level: "beginner", cost: "paid", costNote: "~$400", timeCommitment: "20 hours", description: "Structured project management method used across UN, EU and DFID programs.", careerPaths: ["programs-project-management"], url: "https://www.axelos.com/certifications/propath/prince2-project-management/prince2-foundation" },
  { id: "google-pm", name: "Google Project Management Certificate", provider: "Coursera / Google", level: "beginner", cost: "paid", costNote: "~$49/mo", timeCommitment: "6 months", description: "Practical project management foundations with Agile and traditional methods.", careerPaths: ["programs-project-management", "partnerships-stakeholder-engagement"], url: "https://www.coursera.org/professional-certificates/google-project-management" },
  { id: "aa-iap2", name: "IAP2 Foundations in Public Participation", provider: "IAP2", level: "intermediate", cost: "paid", costNote: "~$1,500", timeCommitment: "35 hours", description: "Global gold standard for stakeholder and community engagement.", careerPaths: ["partnerships-stakeholder-engagement", "community-sustainability"], url: "https://iap2.org/page/Foundations" },
  { id: "cfre", name: "CFRE — Certified Fund Raising Executive", provider: "CFRE International", level: "advanced", cost: "paid", costNote: "~$875", timeCommitment: "120 hours", description: "The global credential for professional fundraisers.", careerPaths: ["grant-writing-mobilization"], url: "https://www.cfre.org/certification/" },
  { id: "philanthropy-grantwriting", name: "Grant Writing Specialization", provider: "UC Davis (Coursera)", level: "beginner", cost: "freemium", timeCommitment: "40 hours", description: "End-to-end grant writing from prospect research to proposal submission.", careerPaths: ["grant-writing-mobilization"], url: "https://www.coursera.org/specializations/grant-writing" },
  { id: "gcf-readiness", name: "GCF Readiness & Preparatory Support", provider: "Green Climate Fund", level: "advanced", cost: "free", timeCommitment: "15 hours", description: "Official training on accessing Green Climate Fund resources.", careerPaths: ["grant-writing-mobilization", "climate-policy"], url: "https://www.greenclimate.fund/readiness" },
  { id: "km4dev", name: "Knowledge Management for Development", provider: "FAO / KM4Dev", level: "beginner", cost: "free", timeCommitment: "12 hours", description: "Free UN-hosted training on knowledge management for development and climate programs.", careerPaths: ["research-knowledge-management"], url: "https://elearning.fao.org/course/view.php?id=685" },
  { id: "research-methods-lse", name: "Research Methods for Business", provider: "LSE / edX", level: "intermediate", cost: "freemium", timeCommitment: "30 hours", description: "Applied qualitative and quantitative research methods for policy and program research.", careerPaths: ["research-knowledge-management"], url: "https://www.edx.org/learn/research-methods" },

  // --- Additional verified certifications ---
  { id: "pmi-cspp", name: "PMI Construction Sustainability & Practices (CSPP) Bundle", provider: "PMI", level: "intermediate", cost: "paid", costNote: "exam + course bundle", timeCommitment: "30-40 hours", description: "PMI credential covering sustainable practices in construction and infrastructure projects.", careerPaths: ["programs-project-management", "green-building", "sustainable-supply-chain"], url: "https://www.pmi.org/certifications/cspp-bundle-exam-course" },
  { id: "oecd-rbc-academy", name: "OECD e-Learning Academy on Responsible Business Conduct", provider: "OECD", level: "intermediate", cost: "free", timeCommitment: "10-15 hours", description: "Official OECD training on due diligence and responsible business conduct across supply chains.", careerPaths: ["sustainable-supply-chain", "esg-reporting", "environmental-consulting", "climate-policy"], url: "https://www.oecd.org/en/topics/sub-issues/due-diligence-guidance-for-responsible-business-conduct/oecd-e-learning-academy-on-responsible-business-conduct.html" },
  { id: "informea-env-governance", name: "Introduction to Environmental Governance", provider: "InforMEA / UNEP", level: "beginner", cost: "free", timeCommitment: "8 hours", description: "UN course on multilateral environmental agreements and how environmental governance works.", careerPaths: ["climate-policy", "biodiversity-conservation", "environmental-consulting"], url: "https://elearning.informea.org/course/info.php?id=33" },
  { id: "unccl-net-zero-101", name: "Net Zero 101: What, Why and How", provider: "UN CC:Learn", level: "beginner", cost: "free", timeCommitment: "4-6 hours", description: "Free UN certified course explaining net zero targets and how organisations deliver them.", careerPaths: ["esg-reporting", "carbon-markets", "climate-policy"], url: "https://unccelearn.org/course/view.php?id=185&lang=en&page=overview" },
  { id: "unccl-sustainable-finance", name: "Introduction to Sustainable Finance", provider: "UN CC:Learn", level: "beginner", cost: "free", timeCommitment: "6 hours", description: "Free UN certified introduction to green bonds, climate finance and sustainable investment.", careerPaths: ["carbon-markets", "esg-reporting", "grant-writing-mobilization"], url: "https://unccelearn.org/course/view.php?id=139&lang=en&page=overview" },
  { id: "unccl-green-fiscal", name: "Green Fiscal Policy", provider: "UN CC:Learn", level: "intermediate", cost: "free", timeCommitment: "8 hours", description: "Free UN certified course on carbon pricing, subsidy reform and green budgeting.", careerPaths: ["climate-policy", "carbon-markets"], url: "https://unccelearn.org/course/view.php?id=112&lang=en&page=overview" },
  { id: "edge-expert", name: "EDGE Expert", provider: "IFC / GBCI", level: "intermediate", cost: "paid", costNote: "$150 training + $100 exam", timeCommitment: "Self-paced training + exam", description: "Green building credential from the IFC, focused on emerging markets.", careerPaths: ["green-building"], url: "https://edgebuildings.com/online-training" },
  { id: "garp-scr", name: "Sustainability and Climate Risk (SCR)", provider: "GARP", level: "advanced", cost: "paid", costNote: "$650–$750", timeCommitment: "100-150 hours", description: "Certificate in climate risk and sustainability for finance and risk professionals.", careerPaths: ["carbon-markets", "esg-reporting"], url: "https://www.garp.org/scr" },
  { id: "aws-credential", name: "AWS Professional Credential", provider: "Alliance for Water Stewardship", level: "intermediate", cost: "paid", costNote: "training + annual fee", timeCommitment: "Training + 3-year commitment", description: "Water stewardship credential for people who pass the AWS Standard System Training.", careerPaths: ["water-ocean"], url: "https://a4ws.org/training/professional-credentialing-system/" },
];



// --- Resources ---------------------------------------------------------------
export const resources: Resource[] = [
  { id: "r1", title: "Sustainability Reporting: From Regulation to Implementation", type: "course", provider: "University of Illinois (Coursera)", description: "Intermediate course on sustainability reporting rules and practice. The certificate is paid.", careerPaths: ["esg-reporting"], cost: "freemium", url: "https://www.coursera.org/learn/sustainability-reporting-from-regulation-to-implementation" },
  { id: "r2", title: "Project Drawdown", type: "guide", provider: "Drawdown", description: "Comprehensive guide to climate solutions ranked by impact.", careerPaths: ["climate-policy", "renewable-energy"], cost: "free", url: "https://drawdown.org/solutions" },
  { id: "r3", title: "Outrage + Optimism", type: "podcast", provider: "Global Optimism", description: "Leading climate podcast hosted by Christiana Figueres.", careerPaths: ["climate-policy", "climate-communications"], cost: "free", url: "https://www.outrageandoptimism.org/" },
  { id: "r4", title: "A Matter of Degrees", type: "podcast", provider: "Dr. Leah Stokes & Dr. Katharine Wilkinson", description: "Bite-sized climate science and policy explainers.", careerPaths: ["climate-communications", "climate-education"], cost: "free", url: "https://www.degreespod.com/" },
  { id: "r5", title: "Doughnut Economics", type: "book", provider: "Kate Raworth", description: "Reframing economics for sustainability.", careerPaths: ["circular-economy", "climate-policy"], cost: "paid", url: "https://doughnuteconomics.org/book" },
  { id: "r6", title: "Drawdown (Book)", type: "book", provider: "Paul Hawken", description: "100 solutions to reverse global warming.", careerPaths: ["climate-policy", "renewable-energy", "circular-economy"], cost: "paid", url: "https://drawdown.org/the-book" },
  { id: "r7", title: "Cradle to Cradle", type: "book", provider: "McDonough & Braungart", description: "Foundational circular economy text.", careerPaths: ["circular-economy"], cost: "paid", url: "https://mcdonough.com/cradle-to-cradle/" },
  { id: "r8", title: "Terra.do Climate Change: Learning for Action", type: "fellowship", provider: "Terra.do", description: "12-week climate change fellowship for career switchers.", careerPaths: ["climate-policy", "renewable-energy", "esg-reporting"], cost: "paid", url: "https://www.terra.do/climate-change-learning-for-action-bootcamp/" },
  { id: "r10", title: "Work on Climate Slack", type: "community", provider: "Work on Climate", description: "Active community for climate career switchers.", careerPaths: ["climate-policy", "renewable-energy", "esg-reporting"], cost: "free", url: "https://workonclimate.org/" },
  { id: "r11", title: "ClimateBase Jobs", type: "community", provider: "ClimateBase", description: "Largest climate jobs board and community.", careerPaths: ["climate-policy", "renewable-energy", "sustainability-data"], cost: "free", url: "https://climatebase.org/" },
  { id: "r12", title: "GHG Protocol Standards", type: "guide", provider: "WRI", description: "Authoritative GHG accounting standards and guidance.", careerPaths: ["esg-reporting", "sustainable-supply-chain", "sustainability-data"], cost: "free", url: "https://ghgprotocol.org/standards" },
  { id: "r13", title: "IPCC AR6 Synthesis Report", type: "guide", provider: "IPCC", description: "The definitive climate science synthesis.", careerPaths: ["climate-policy", "climate-communications", "climate-education"], cost: "free", url: "https://www.ipcc.ch/report/ar6/syr/" },
  { id: "r14", title: "MyClimate Carbon Markets 101", type: "article", provider: "MyClimate", description: "Beginner-friendly guide to voluntary carbon markets.", careerPaths: ["carbon-markets"], cost: "free", url: "https://www.myclimate.org/en/information/faq/" },
  { id: "r15", title: "How to Save a Planet", type: "podcast", provider: "Spotify / Gimlet", description: "Solutions-focused climate podcast.", careerPaths: ["climate-communications", "climate-education"], cost: "free", url: "https://gimletmedia.com/shows/howtosaveaplanet" },
  { id: "r16", title: "Power BI for Sustainability Dashboards", type: "course", provider: "Udemy", description: "Build ESG and emissions dashboards in Power BI.", careerPaths: ["sustainability-data", "esg-reporting"], cost: "paid", url: "https://www.udemy.com/topic/power-bi/" },
  { id: "r17", title: "Ellen MacArthur Foundation Learning Hub", type: "course", provider: "EMF", description: "Free courses on circular economy across industries.", careerPaths: ["circular-economy", "sustainable-supply-chain", "sustainable-fashion"], cost: "free", url: "https://ellenmacarthurfoundation.org/learning-hub" },
  { id: "r18", title: "Nature Positive Initiative", type: "guide", provider: "Nature Positive", description: "Standards and guidance for nature-positive business.", careerPaths: ["biodiversity-conservation"], cost: "free", url: "https://www.naturepositive.org/" },

  // --- UN, climate, sustainability & conservation courses ---
  { id: "r19", title: "UN CC:Learn — Introduction to Climate Change", type: "course", provider: "UN CC:Learn", description: "Free self-paced UN course covering climate science, policy, finance and the UNFCCC process. Certificate on completion.", careerPaths: ["climate-policy", "climate-education", "climate-communications"], cost: "free", url: "https://unccelearn.org/course/view.php?id=10" },
  { id: "r20", title: "UN SDG Academy — Sustainable Development Goals", type: "course", provider: "SDG Academy (edX)", description: "Flagship course from Jeffrey Sachs explaining the SDGs and how to deliver them in practice.", careerPaths: ["climate-policy", "community-sustainability", "esg-reporting"], cost: "free", url: "https://www.edx.org/learn/sustainable-development/sdg-academy-the-sustainable-development-goals-a-global-transdisciplinary-vision-for-the-future" },
  { id: "r21", title: "UNEP — Introduction to Environmental Law & Governance", type: "course", provider: "UN Environment Programme", description: "Free UNEP course on the principles and instruments of international environmental law.", careerPaths: ["climate-policy", "environmental-consulting"], cost: "free", url: "https://unccelearn.org/course/view.php?id=49" },
  { id: "r22", title: "UNITAR — Climate Change Diplomacy", type: "course", provider: "UNITAR", description: "Introduction to multilateral climate negotiations, the Paris Agreement and the COP process.", careerPaths: ["climate-policy", "climate-communications"], cost: "free", url: "https://unccelearn.org/course/view.php?id=20" },
  { id: "r23", title: "Climate Change: The Science and Global Impact", type: "course", provider: "SDG Academy (edX) — Michael Mann", description: "University-level climate science course from one of the world's leading climatologists.", careerPaths: ["climate-education", "climate-communications", "climate-policy"], cost: "free", url: "https://www.edx.org/learn/climate-change/sdg-academy-climate-change-the-science-and-global-impact" },
  { id: "r24", title: "Climate Solutions", type: "course", provider: "SDG Academy (edX)", description: "Survey of mitigation and adaptation solutions across energy, land, cities and finance.", careerPaths: ["climate-policy", "renewable-energy", "circular-economy"], cost: "free", url: "https://www.edx.org/learn/sustainability/sdg-academy-climate-solutions" },
  { id: "r25", title: "Sustainable Cities", type: "course", provider: "SDG Academy (edX)", description: "How urban planning, transport and infrastructure can deliver low-carbon, equitable cities.", careerPaths: ["green-building", "community-sustainability"], cost: "free", url: "https://www.edx.org/learn/sustainability/sdg-academy-sustainable-cities" },
  { id: "r26", title: "Conservation of Biodiversity (NPTEL)", type: "course", provider: "NPTEL / IIT", description: "Comprehensive university course on biodiversity, ecosystems and conservation strategies.", careerPaths: ["biodiversity-conservation"], cost: "free", url: "https://onlinecourses.nptel.ac.in/noc23_bt23/preview" },
  { id: "r27", title: "Wildlife Conservation", type: "course", provider: "American Museum of Natural History (Coursera)", description: "Free course on conservation biology, threats to wildlife and protected-area management.", careerPaths: ["biodiversity-conservation"], cost: "free", url: "https://www.coursera.org/learn/wildlife-conservation" },
  { id: "r28", title: "Oceanography: A Key to Better Understand Our World", type: "course", provider: "Universitat de Barcelona (Coursera)", description: "Introduction to how the ocean works and why it matters.", careerPaths: ["water-ocean"], cost: "freemium", url: "https://www.coursera.org/learn/oceanography" },
  { id: "r29", title: "FAO elearning Academy", type: "course", provider: "Food and Agriculture Organization (UN)", description: "Hundreds of free UN courses on food systems, climate-smart agriculture, forestry and land use.", careerPaths: ["community-sustainability", "biodiversity-conservation"], cost: "free", url: "https://elearning.fao.org/" },
  { id: "r30", title: "Renewable Energy and Green Building Entrepreneurship", type: "course", provider: "Duke University (Coursera)", description: "Business and technical foundations of renewables and sustainable buildings.", careerPaths: ["renewable-energy", "green-building"], cost: "freemium", url: "https://www.coursera.org/learn/green-building-entrepreneur" },
  { id: "r31", title: "Energy Within Environmental Constraints", type: "course", provider: "Harvard University (edX)", description: "Rigorous look at the energy system and the climate constraints shaping its transformation.", careerPaths: ["renewable-energy", "climate-policy"], cost: "free", url: "https://www.edx.org/learn/energy/harvard-university-energy-within-environmental-constraints" },
  { id: "r32", title: "Circular Economy: An Introduction", type: "course", provider: "TU Delft (edX)", description: "Foundational course on circular business models, design and material flows.", careerPaths: ["circular-economy", "sustainable-fashion", "sustainable-supply-chain"], cost: "free", url: "https://www.edx.org/learn/sustainability/delft-university-of-technology-circular-economy-an-introduction" },
  { id: "r33", title: "Sustainable Fashion", type: "course", provider: "Copenhagen Business School (Coursera)", description: "Industry-leading course on sustainability challenges and solutions in fashion.", careerPaths: ["sustainable-fashion", "circular-economy"], cost: "free", url: "https://www.coursera.org/learn/sustainable-fashion" },
  { id: "r34", title: "Business Sustainability Management", type: "course", provider: "University of Cambridge Institute for Sustainability Leadership", description: "Practical 8-week course on embedding sustainability into business strategy.", careerPaths: ["esg-reporting", "environmental-consulting"], cost: "paid", url: "https://www.cisl.cam.ac.uk/education/online-courses/business-sustainability-management" },
  { id: "r35", title: "Sustainable Investing Certificate", type: "course", provider: "CFA Institute", description: "CFA Institute certificate on integrating sustainability into investment analysis.", careerPaths: ["carbon-markets", "esg-reporting"], cost: "paid", url: "https://www.cfainstitute.org/programs/sustainable-investing-certificate/exam-info" },
  { id: "r36", title: "Climate Change: From Learning to Action", type: "course", provider: "UN CC:Learn", description: "UN flagship course on translating climate knowledge into action across sectors.", careerPaths: ["climate-policy", "climate-education", "esg-reporting"], cost: "free", url: "https://unccelearn.org/course/view.php?id=43" },
  { id: "r37", title: "Human Rights, Human Wrongs", type: "course", provider: "UN OHCHR / SDG Academy", description: "Connects human rights to environmental justice and the sustainability agenda.", careerPaths: ["community-sustainability", "climate-policy"], cost: "free", url: "https://sdgacademy.org/course/human-rights-human-wrongs/" },

  // --- Books ---
  { id: "r38", title: "The Sixth Extinction", type: "book", provider: "Elizabeth Kolbert", description: "Pulitzer-winning account of human-driven biodiversity loss.", careerPaths: ["biodiversity-conservation", "climate-education"], cost: "paid", url: "https://www.elizabethkolbert.com/the-sixth-extinction" },
  { id: "r39", title: "Braiding Sweetgrass", type: "book", provider: "Robin Wall Kimmerer", description: "Indigenous wisdom and ecological science woven into a powerful sustainability lens.", careerPaths: ["biodiversity-conservation", "community-sustainability"], cost: "paid", url: "https://milkweed.org/book/braiding-sweetgrass" },
  { id: "r40", title: "The Uninhabitable Earth", type: "book", provider: "David Wallace-Wells", description: "Unflinching look at climate change impacts across society.", careerPaths: ["climate-policy", "climate-communications"], cost: "paid", url: "https://www.penguinrandomhouse.com/books/586541/the-uninhabitable-earth-by-david-wallace-wells/" },
  { id: "r41", title: "Speed & Scale", type: "book", provider: "John Doerr", description: "An OKR-based action plan to solve the climate crisis by 2050.", careerPaths: ["climate-policy", "renewable-energy", "carbon-markets"], cost: "paid", url: "https://speedandscale.com/" },
  { id: "r42", title: "Regeneration", type: "book", provider: "Paul Hawken", description: "Practical roadmap for ending the climate crisis in one generation.", careerPaths: ["climate-policy", "circular-economy", "community-sustainability"], cost: "paid", url: "https://regeneration.org/" },
  { id: "r43", title: "All We Can Save", type: "book", provider: "Ayana Elizabeth Johnson & Katharine Wilkinson", description: "Anthology of women leading climate solutions.", careerPaths: ["climate-communications", "climate-education"], cost: "paid", url: "https://www.allwecansave.earth/anthology" },
  { id: "r44", title: "How to Avoid a Climate Disaster", type: "book", provider: "Bill Gates", description: "Plain-spoken overview of the technologies needed to reach net zero.", careerPaths: ["renewable-energy", "climate-policy"], cost: "paid", url: "https://www.gatesnotes.com/Climate-and-energy/My-new-climate-book-is-finally-here" },

  // --- Articles ---
  { id: "r45", title: "Our World in Data — CO₂ & Greenhouse Gas Emissions", type: "article", provider: "Our World in Data", description: "Continuously updated data and explainers on global emissions.", careerPaths: ["climate-education", "climate-policy", "sustainability-data"], cost: "free", url: "https://ourworldindata.org/co2-and-greenhouse-gas-emissions" },
  { id: "r46", title: "MIT Climate Portal — Explainers", type: "article", provider: "MIT", description: "Short, expert-reviewed explainers on every major climate topic.", careerPaths: ["climate-education", "climate-communications"], cost: "free", url: "https://climate.mit.edu/explainers" },
  { id: "r47", title: "Carbon Brief — Daily Climate Briefing", type: "article", provider: "Carbon Brief", description: "In-depth journalism on climate science, policy and energy.", careerPaths: ["climate-policy", "climate-communications"], cost: "free", url: "https://www.carbonbrief.org/" },
  { id: "r48", title: "WRI Insights", type: "article", provider: "World Resources Institute", description: "Analysis on climate, energy, food, forests and cities.", careerPaths: ["climate-policy", "esg-reporting", "biodiversity-conservation"], cost: "free", url: "https://www.wri.org/insights" },

  // --- Guides ---
  { id: "r49", title: "SBTi Net-Zero Standard", type: "guide", provider: "Science Based Targets initiative", description: "The leading corporate standard for setting science-based net-zero targets.", careerPaths: ["esg-reporting", "sustainable-supply-chain"], cost: "free", url: "https://sciencebasedtargets.org/net-zero" },
  { id: "r50", title: "TNFD Recommendations", type: "guide", provider: "Taskforce on Nature-related Financial Disclosures", description: "Framework for nature-related risk and impact disclosure.", careerPaths: ["biodiversity-conservation", "esg-reporting"], cost: "free", url: "https://tnfd.global/publication/recommendations-of-the-taskforce-on-nature-related-financial-disclosures/" },
  { id: "r51", title: "IEA World Energy Outlook", type: "guide", provider: "International Energy Agency", description: "Authoritative annual outlook on the global energy transition.", careerPaths: ["renewable-energy", "climate-policy"], cost: "free", url: "https://www.iea.org/reports/world-energy-outlook-2024" },
  { id: "r52", title: "UNEP Emissions Gap Report", type: "guide", provider: "UN Environment Programme", description: "Yearly UN assessment of the gap between pledges and 1.5°C pathways.", careerPaths: ["climate-policy", "esg-reporting"], cost: "free", url: "https://www.unep.org/resources/emissions-gap-report-2024" },

  // --- Podcasts ---
  { id: "r53", title: "Volts", type: "podcast", provider: "David Roberts", description: "Deep-dive podcast on clean energy, climate policy and politics.", careerPaths: ["renewable-energy", "climate-policy"], cost: "free", url: "https://www.volts.wtf/" },
  { id: "r54", title: "The Energy Gang", type: "podcast", provider: "Wood Mackenzie", description: "Weekly debate on energy markets, climate and cleantech.", careerPaths: ["renewable-energy", "carbon-markets"], cost: "free", url: "https://www.woodmac.com/podcasts/the-energy-gang/" },
  { id: "r55", title: "My Climate Journey", type: "podcast", provider: "MCJ Collective", description: "Conversations with founders, investors and operators fighting climate change.", careerPaths: ["renewable-energy", "carbon-markets", "sustainability-data"], cost: "free", url: "https://www.mcjcollective.com/podcast" },
  { id: "r56", title: "Catalyst with Shayle Kann", type: "podcast", provider: "Latitude Media", description: "Climate-tech focused interviews on the technologies decarbonizing the economy.", careerPaths: ["renewable-energy", "sustainability-data"], cost: "free", url: "https://www.latitudemedia.com/podcasts/catalyst" },
  { id: "r57", title: "Mongabay Newscast", type: "podcast", provider: "Mongabay", description: "Conservation, biodiversity and tropical ecosystems reporting.", careerPaths: ["biodiversity-conservation", "water-ocean"], cost: "free", url: "https://news.mongabay.com/podcast/" },

  // --- Communities ---
  { id: "r58", title: "MCJ Collective Community", type: "community", provider: "My Climate Journey", description: "Member community for climate operators, investors and founders.", careerPaths: ["renewable-energy", "carbon-markets", "sustainability-data"], cost: "paid", url: "https://www.mcjcollective.com/membership" },
  { id: "r59", title: "Climatebase Fellowship Network", type: "community", provider: "Climatebase", description: "Global network of climate professionals and alumni.", careerPaths: ["climate-policy", "renewable-energy", "esg-reporting"], cost: "free", url: "https://climatebase.org/fellowship" },
  { id: "r60", title: "Women in Climate", type: "community", provider: "Women in Climate", description: "Global community supporting women working on climate.", careerPaths: ["climate-communications", "climate-policy"], cost: "free", url: "https://www.womeninclimate.co/" },
  { id: "r61", title: "Sustainability Professionals (LinkedIn)", type: "community", provider: "LinkedIn", description: "Largest peer group for sustainability practitioners worldwide.", careerPaths: ["esg-reporting", "environmental-consulting"], cost: "free", url: "https://www.linkedin.com/groups/47373/" },
  { id: "r62", title: "Conservation Careers Community", type: "community", provider: "Conservation Careers", description: "Network, jobs board and advice hub for conservation professionals.", careerPaths: ["biodiversity-conservation", "water-ocean"], cost: "freemium", url: "https://www.conservation-careers.com/" },

  // --- Fellowships ---
  { id: "r63", title: "Climatebase Fellowship", type: "fellowship", provider: "Climatebase", description: "12-week cohort program to launch a career in climate.", careerPaths: ["climate-policy", "renewable-energy", "esg-reporting"], cost: "paid", url: "https://climatebase.org/fellowship" },
  { id: "r64", title: "Acumen Climate Fellowship", type: "fellowship", provider: "Acumen Academy", description: "Leadership fellowship for climate changemakers in the Global South.", careerPaths: ["community-sustainability", "climate-policy"], cost: "free", url: "https://acumenacademy.org/foundry/climate" },
  { id: "r65", title: "Echoing Green Climate Fellowship", type: "fellowship", provider: "Echoing Green", description: "Seed funding and support for early-stage climate social entrepreneurs.", careerPaths: ["community-sustainability", "climate-policy"], cost: "free", url: "https://echoinggreen.org/fellowship/" },
  { id: "r66", title: "ClimateScience Olympiad & Fellowship", type: "fellowship", provider: "ClimateScience", description: "Global learning and project fellowship for young climate leaders.", careerPaths: ["climate-education", "climate-communications"], cost: "free", url: "https://climatescience.org/" },
  { id: "r67", title: "WWF EFN Fellowship", type: "fellowship", provider: "WWF Education for Nature", description: "Funding for conservation leaders pursuing graduate study.", careerPaths: ["biodiversity-conservation"], cost: "free", url: "https://www.worldwildlife.org/projects/russell-e-train-fellowships" },
  { id: "r68", title: "Careers in Sustainability: Your Step-by-Step Guide", type: "book", provider: "Francisc Fort", description: "No-fluff ebook for beginners who want real careers in sustainability without a fancy degree or years of experience.", careerPaths: ["climate-policy", "esg-reporting", "carbon-markets", "renewable-energy", "biodiversity-conservation", "environmental-consulting"], cost: "paid", url: "https://nestuge.com/kl8oyapok" },
  { id: "r69", title: "Africa Carbon Market Career Roadmap", type: "guide", provider: "Francisc Fort", description: "Focused roadmap to building a career in Africa's growing carbon markets.", careerPaths: ["carbon-markets", "climate-policy", "community-sustainability"], cost: "paid", url: "https://nestuge.com/lki3emsce" },

  // --- Education & Capacity Building ---
  { id: "r70", title: "UNESCO Education for Sustainable Development", type: "guide", provider: "UNESCO", description: "Global framework and toolkits for embedding sustainability in education.", careerPaths: ["education-capacity-building", "climate-education"], cost: "free", url: "https://www.unesco.org/en/sustainable-development/education" },
  { id: "r71", title: "Teaching Climate Change (NOAA CLEAN)", type: "guide", provider: "CLEAN Network", description: "Peer-reviewed climate and energy teaching resources for all grade levels.", careerPaths: ["education-capacity-building", "climate-education"], cost: "free", url: "https://cleanet.org/" },
  { id: "r72", title: "Design for Learning", type: "course", provider: "University of Illinois (Coursera)", description: "Instructional design fundamentals for building effective learning experiences.", careerPaths: ["education-capacity-building"], cost: "freemium", url: "https://www.coursera.org/learn/instructional-design-foundations" },

  // --- Programs & Project Management ---
  { id: "r73", title: "PM4NGOs — PMD Pro Guide", type: "guide", provider: "PM4NGOs", description: "Free open-source project management standard for development and climate NGOs.", careerPaths: ["programs-project-management"], cost: "free", url: "https://pm4ngos.org/methodology/pmd-pro/" },
  { id: "r74", title: "Foundations of Project Management", type: "course", provider: "Google (Coursera)", description: "Beginner-friendly PM course covering scope, schedule, budget, risk and stakeholders.", careerPaths: ["programs-project-management"], cost: "freemium", url: "https://www.coursera.org/learn/project-management-foundations" },
  { id: "r75", title: "Adaptive Management for Conservation & Climate", type: "guide", provider: "Conservation Measures Partnership", description: "Open Standards for the Practice of Conservation — the go-to adaptive PM framework.", careerPaths: ["programs-project-management", "biodiversity-conservation"], cost: "free", url: "https://conservationstandards.org/" },

  // --- Partnerships & Stakeholder Engagement ---
  { id: "r76", title: "IAP2 Spectrum of Public Participation", type: "guide", provider: "IAP2", description: "Global reference framework for designing meaningful stakeholder engagement.", careerPaths: ["partnerships-stakeholder-engagement", "community-sustainability"], cost: "free", url: "https://www.iap2.org/page/pillars" },
  { id: "r77", title: "AA1000 Stakeholder Engagement Standard", type: "guide", provider: "AccountAbility", description: "Widely used standard for planning and reporting on stakeholder engagement.", careerPaths: ["partnerships-stakeholder-engagement", "esg-reporting"], cost: "free", url: "https://www.accountability.org/standards/aa1000-stakeholder-engagement-standard/" },
  { id: "r78", title: "Partnering Initiative — Resources", type: "guide", provider: "The Partnering Initiative", description: "Toolkits and guides on multi-stakeholder partnerships for the SDGs.", careerPaths: ["partnerships-stakeholder-engagement"], cost: "free", url: "https://thepartneringinitiative.org/publications/" },

  // --- Research & Knowledge Management ---
  { id: "r79", title: "Our World in Data — Research on Environment", type: "article", provider: "Our World in Data", description: "Open, citable research and datasets on climate, energy and sustainability.", careerPaths: ["research-knowledge-management", "climate-communications"], cost: "free", url: "https://ourworldindata.org/environmental-change" },
  { id: "r80", title: "Introduction to Systematic Review & Meta-Analysis", type: "course", provider: "Johns Hopkins (Coursera)", description: "Rigorous evidence synthesis methods for research and policy analysts.", careerPaths: ["research-knowledge-management"], cost: "freemium", url: "https://www.coursera.org/learn/systematic-review" },
  { id: "r81", title: "KM4Dev Community", type: "community", provider: "KM4Dev", description: "Global community of practice for knowledge management in development and climate work.", careerPaths: ["research-knowledge-management"], cost: "free", url: "https://www.km4dev.org/" },

  // --- Grant Writing & Resource Mobilization ---
  { id: "r82", title: "Candid Learning — Grant Writing Courses", type: "course", provider: "Candid (formerly Foundation Center)", description: "Free and low-cost courses on proposal writing, prospect research and budgeting.", careerPaths: ["grant-writing-mobilization"], cost: "freemium", url: "https://learning.candid.org/" },
  { id: "r83", title: "Green Climate Fund Project Preparation Toolkit", type: "guide", provider: "Green Climate Fund", description: "Templates and guidance for developing GCF concept notes and full proposals.", careerPaths: ["grant-writing-mobilization", "climate-policy"], cost: "free", url: "https://www.greenclimate.fund/project-preparation" },
  { id: "r84", title: "Instrumentl Grant Writing Blog", type: "article", provider: "Instrumentl", description: "Practical, up-to-date articles on grant writing, funder research and fundraising strategy.", careerPaths: ["grant-writing-mobilization"], cost: "free", url: "https://www.instrumentl.com/blog" },
  { id: "r85", title: "AFP — Association of Fundraising Professionals", type: "community", provider: "AFP Global", description: "Largest professional community for fundraisers, with local chapters worldwide.", careerPaths: ["grant-writing-mobilization"], cost: "freemium", url: "https://afpglobal.org/" },

  // --- Additional verified UN & OECD courses ---
  { id: "r86", title: "Net Zero 101: What, Why and How", type: "course", provider: "UN CC:Learn", description: "Free UN course on what net zero means and how organisations set and deliver credible targets.", careerPaths: ["esg-reporting", "carbon-markets", "climate-policy"], cost: "free", url: "https://unccelearn.org/course/view.php?id=185&lang=en&page=overview" },
  { id: "r87", title: "Introduction to Sustainable Finance", type: "course", provider: "UN CC:Learn", description: "Free UN introduction to green bonds, climate finance instruments and sustainable investing.", careerPaths: ["carbon-markets", "esg-reporting", "grant-writing-mobilization"], cost: "free", url: "https://unccelearn.org/course/view.php?id=139&lang=en&page=overview" },
  { id: "r88", title: "Plastic Waste and the Basel Convention", type: "course", provider: "UN CC:Learn", description: "Free UN course on global plastic waste rules, trade controls and circular solutions.", careerPaths: ["circular-economy", "sustainable-supply-chain", "environmental-consulting"], cost: "free", url: "https://unccelearn.org/course/view.php?id=131&lang=en&page=overview" },
  { id: "r89", title: "Gender Equality and Human Rights in Climate Action and Renewable Energy", type: "course", provider: "UN CC:Learn", description: "Free UN course on integrating gender equality and human rights into climate and energy work.", careerPaths: ["climate-policy", "renewable-energy", "community-sustainability", "programs-project-management"], cost: "free", url: "https://unccelearn.org/course/view.php?id=142&lang=en&page=overview" },
  { id: "r90", title: "Green Fiscal Policy", type: "course", provider: "UN CC:Learn", description: "Free UN course on carbon pricing, fossil fuel subsidy reform and green budgeting.", careerPaths: ["climate-policy", "carbon-markets"], cost: "free", url: "https://unccelearn.org/course/view.php?id=112&lang=en&page=overview" },
  { id: "r91", title: "Advancing Sustainable Development in Practice", type: "course", provider: "UN CC:Learn", description: "Free UN course on turning the SDGs into practical programmes and projects.", careerPaths: ["programs-project-management", "community-sustainability", "education-capacity-building", "research-knowledge-management"], cost: "free", url: "https://unccelearn.org/course/view.php?id=181&lang=en&page=overview" },
  { id: "r92", title: "OECD e-Learning Academy on Responsible Business Conduct", type: "course", provider: "OECD", description: "Official OECD training on supply chain due diligence and responsible business conduct.", careerPaths: ["sustainable-supply-chain", "esg-reporting", "environmental-consulting", "climate-policy"], cost: "free", url: "https://www.oecd.org/en/topics/sub-issues/due-diligence-guidance-for-responsible-business-conduct/oecd-e-learning-academy-on-responsible-business-conduct.html" },
  { id: "r93", title: "Introduction to Environmental Governance", type: "course", provider: "InforMEA / UNEP", description: "Free UN course on multilateral environmental agreements and environmental governance.", careerPaths: ["climate-policy", "biodiversity-conservation", "environmental-consulting"], cost: "free", url: "https://elearning.informea.org/course/info.php?id=33" },
  { id: "r94", title: "Anticipatory Governance: Systems Thinking & Strategic Foresight for SDG-Aligned Integrated Planning", type: "course", provider: "UNITAR", description: "Free UN course on systems thinking and strategic foresight for SDG-aligned planning.", careerPaths: ["climate-policy", "programs-project-management", "research-knowledge-management"], cost: "free", url: "https://www.unsdglearn.org/courses/anticipatory-governance-systems-thinking-strategic-foresight-for-sdg-aligned-integrated-planning/" },
  { id: "r95", title: "Inclusive Learning Design", type: "course", provider: "UNITAR", description: "Free UN course on designing learning experiences that include every learner.", careerPaths: ["education-capacity-building", "climate-education"], cost: "free", url: "https://www.unsdglearn.org/courses/inclusive-learning-design/" },
  { id: "r96", title: "Practical Methods to Implement and Uphold the FPOS for Producers", type: "course", provider: "UNITAR", description: "Free UN course on applying the Fundamental Principles of Official Statistics in data production.", careerPaths: ["research-knowledge-management", "sustainable-supply-chain"], cost: "free", url: "https://statistics.unsdglearn.org/courses/practical-methods-to-implement-and-uphold-the-fpos-for-producers/" },
  { id: "r97", title: "Introduction to Official Statistics", type: "course", provider: "UNITAR", description: "Free UN introduction to official statistics and how they underpin evidence-based decisions.", careerPaths: ["research-knowledge-management", "sustainability-data", "esg-reporting"], cost: "free", url: "https://statistics.unsdglearn.org/courses/introduction-to-official-statistics/" },
  { id: "r98", title: "Insurance and the Sustainable Development Goals", type: "course", provider: "UNITAR", description: "Free UN course on how insurance and risk financing support the SDGs and climate resilience.", careerPaths: ["climate-finance", "esg-reporting"], cost: "free", url: "https://www.unsdglearn.org/courses/insurance-and-the-sustainable-development-goals/" },
  { id: "r99", title: "Developing Skills for Women Leadership in Climate Action", type: "course", provider: "UNITAR", description: "Free UN course building negotiation, communication and leadership skills for women climate leaders.", careerPaths: ["climate-policy", "community-sustainability", "partnerships-stakeholder-engagement"], cost: "free", url: "https://www.unsdglearn.org/courses/developing-skills-for-women-leadership-in-climate-action/" },
  { id: "r100", title: "Strengthening Stakeholder Engagement for the Implementation and Review of the 2030 Agenda", type: "course", provider: "UNITAR", description: "Free UN course on designing inclusive stakeholder engagement for SDG delivery and review.", careerPaths: ["partnerships-stakeholder-engagement", "programs-project-management", "community-sustainability"], cost: "free", url: "https://www.unsdglearn.org/courses/strengthening-stakeholder-engagement-for-the-implementation-and-review-of-the-2030-agenda/" },
  { id: "r101", title: "Introduction to Sports for Climate Action", type: "course", provider: "UNITAR", description: "Free UN course on how the sports sector can cut emissions and mobilise climate action.", careerPaths: ["climate-communications", "climate-education", "community-sustainability"], cost: "free", url: "https://www.unsdglearn.org/courses/introduction-to-sports-for-climate-action/" },
  { id: "r102", title: "SDG-aligned Budgeting", type: "course", provider: "UNITAR", description: "Free UN course on aligning public budgets and spending with the SDGs.", careerPaths: ["climate-policy", "climate-finance", "grant-writing-mobilization"], cost: "free", url: "https://www.unsdglearn.org/courses/sdg-aligned-budgeting/" },
  { id: "r103", title: "Geospatial Information Technology in Fragile Contexts", type: "course", provider: "UNITAR", description: "Free UN course on using satellite imagery and GIS in fragile and crisis settings.", careerPaths: ["sustainability-data", "biodiversity-conservation", "research-knowledge-management"], cost: "free", url: "https://www.unsdglearn.org/courses/geospatial-information-technology-in-fragile-contexts/" },
  { id: "r104", title: "Mainstreaming the 2030 Agenda for Sustainable Development", type: "course", provider: "UNITAR", description: "Free UN course on embedding the SDGs in national plans, policies and institutions.", careerPaths: ["climate-policy", "programs-project-management", "education-capacity-building"], cost: "free", url: "https://www.unsdglearn.org/courses/mainstreaming-the-2030-agenda-for-sustainable-development/" },
  { id: "r105", title: "Art and the Stewardship of the Ocean", type: "course", provider: "UNITAR", description: "Free UN course exploring ocean stewardship through art, culture and creative advocacy.", careerPaths: ["climate-communications", "climate-education", "water-ocean"], cost: "free", url: "https://www.unsdglearn.org/courses/art-and-the-stewardship-of-the-ocean/" },
  { id: "r106", title: "Infrastructure Asset Management for Sustainable Development", type: "course", provider: "UNITAR", description: "Free UN course on managing infrastructure assets sustainably across their lifecycle.", careerPaths: ["programs-project-management", "renewable-energy", "green-building"], cost: "free", url: "https://www.unsdglearn.org/courses/infrastructure-asset-management-for-sustainable-development/" },
  { id: "r107", title: "Mastering International Climate Negotiations: All You Need to Know", type: "course", provider: "UNITAR", description: "Free UN course on the UNFCCC process, COP negotiations and climate diplomacy.", careerPaths: ["climate-policy", "partnerships-stakeholder-engagement"], cost: "free", url: "https://www.unsdglearn.org/courses/mastering-international-climate-negotiations-all-you-need-to-know/" },
  { id: "r108", title: "Environmental SDG Indicators", type: "course", provider: "UNITAR", description: "Free UN course on measuring environmental progress with SDG indicators and data.", careerPaths: ["esg-reporting", "research-knowledge-management", "sustainability-data"], cost: "free", url: "https://www.unsdglearn.org/courses/environmental-sdg-indicators/" },
  { id: "r109", title: "Fundamental Principles of Official Statistics (FPOS) and their Relevance for Policymakers", type: "course", provider: "UNITAR", description: "Free UN course on why trustworthy official statistics matter for policymaking.", careerPaths: ["climate-policy", "research-knowledge-management"], cost: "free", url: "https://statistics.unsdglearn.org/courses/fundamental-principles-of-official-statistics-fpos-and-their-relevance-for-policymakers/" },
  { id: "r110", title: "Strengthening Climate Adaptation and Resilience", type: "course", provider: "UNITAR", description: "Free UN course on planning and delivering climate adaptation and resilience programmes.", careerPaths: ["climate-policy", "community-sustainability", "biodiversity-conservation"], cost: "free", url: "https://www.unsdglearn.org/courses/strengthening-climate-adaptation-and-resilience/" },
  { id: "r111", title: "Understanding Data and Statistics Better — for More Effective SDG Decision Making", type: "course", provider: "UNITAR", description: "Free UN course on interpreting data and statistics for smarter SDG decisions.", careerPaths: ["sustainability-data", "esg-reporting", "research-knowledge-management"], cost: "free", url: "https://www.unsdglearn.org/courses/understanding-data-and-statistics-better-for-more-effective-sdg-decision-making/" },
  { id: "r112", title: "IFRS Sustainability e-learning (IFRS S1 and S2)", type: "course", provider: "IFRS Foundation", description: "Four free self-paced modules on the global sustainability disclosure standards, with a certificate for each module.", careerPaths: ["esg-reporting"], cost: "free", url: "https://www.ifrs.org/sustainability/knowledge-hub/courses/" },
  { id: "r113", title: "TNFD Learning Lab", type: "course", provider: "Taskforce on Nature-related Financial Disclosures", description: "Nine free modules on assessing and disclosing nature-related risks. No certificate.", careerPaths: ["biodiversity-conservation", "esg-reporting"], cost: "free", url: "https://tnfd.global/knowledge-hub/learning-lab-landing/" },
  { id: "r114", title: "EFRAG ESRS Knowledge Hub", type: "guide", provider: "EFRAG", description: "Interactive reference for the European Sustainability Reporting Standards, including the 2026 revised version. Free starter plan.", careerPaths: ["esg-reporting"], cost: "freemium", url: "https://knowledgehub.efrag.org/" },
  { id: "r115", title: "LCA Beginner Course", type: "course", provider: "Ecochain", description: "Free 3-hour introduction to Life Cycle Assessment, with a certificate of completion.", careerPaths: ["circular-economy", "sustainable-supply-chain"], cost: "free", url: "https://academy.ecochain.com/course/lca-beginner-course" },
  { id: "r116", title: "Life Cycle Assessment", type: "course", provider: "University of Michigan (Coursera)", description: "Intermediate course of about 36 hours on measuring a product's environmental impact.", careerPaths: ["circular-economy", "sustainable-supply-chain"], url: "https://online.umich.edu/courses/life-cycle-assessment" },
  { id: "r117", title: "Designing MRV Systems for Entity-Level GHG Emissions", type: "course", provider: "World Bank / GHG Protocol", description: "Free self-paced course on measuring, reporting and verifying greenhouse gas emissions. No certificate.", careerPaths: ["carbon-markets", "sustainability-data"], cost: "free", url: "https://www.worldbank.org/en/olc/course/36602" },
  { id: "r118", title: "Scaling Climate Finance", type: "course", provider: "UN CC:Learn", description: "Self-paced UN course of about 7 hours. The certificate costs $30.", careerPaths: ["carbon-markets", "grant-writing-mobilization"], cost: "freemium", url: "https://unccelearn.org/course/view.php?id=205&page=overview" },
  { id: "r119", title: "Carbon Border Adjustment Mechanism (CBAM) e-learning", type: "course", provider: "European Commission", description: "Modules on the EU carbon border rules for cement, aluminium, fertilisers, iron and steel, hydrogen and electricity.", careerPaths: ["sustainable-supply-chain", "carbon-markets"], url: "https://customs-taxation.learning.europa.eu/local/mvpdgtaxud/pages/spots/view.php?key=44" },
  { id: "r120", title: "AI and Climate Change", type: "course", provider: "DeepLearning.AI (Coursera)", description: "Beginner course of about 20 hours on using AI in climate work. The certificate is paid.", careerPaths: ["sustainability-data"], cost: "freemium", url: "https://www.coursera.org/learn/ai-and-climate-change" },
  { id: "r121", title: "Managing Environmental and Social Performance", type: "course", provider: "International Finance Corporation (IFC)", description: "One-hour foundation course on managing environmental and social risks in projects.", careerPaths: ["environmental-consulting"], url: "https://academy.worldbank.org/en/planet/environment/managing-environmental-and-social-performance" },
  { id: "r122", title: "E-Learning Course on Distributed Photovoltaics", type: "course", provider: "World Bank", description: "Self-paced course on distributed solar, covering energy access, regulation and financing.", careerPaths: ["renewable-energy"], url: "https://www.worldbank.org/en/olc/course/83378" },
  { id: "r123", title: "Energy University", type: "course", provider: "Schneider Electric", description: "Free self-paced energy efficiency courses for buildings, industry and data centres.", careerPaths: ["renewable-energy", "green-building"], cost: "free", url: "https://www.se.com/au/en/work/services/training/energy-university/energy-university-free-online-training" },
  { id: "r124", title: "GHG Protocol Corporate Standard webinar", type: "course", provider: "GHG Protocol", description: "Free recorded introduction to measuring corporate emissions. No certificate.", careerPaths: ["esg-reporting", "sustainable-supply-chain", "sustainability-data", "environmental-consulting"], cost: "free", url: "https://ghgprotocol.org/online-training" },
  { id: "r125", title: "beVisioneers: The Mercedes-Benz Fellowship", type: "fellowship", provider: "The DO School / Mercedes-Benz", description: "12 months of training and mentoring for environmental innovators aged 18 to 28, with project scholarships of up to €15,000. Open to residents of selected countries, including Kenya, Rwanda, South Africa, Tanzania, Uganda and Zimbabwe.", careerPaths: ["climate-policy", "community-sustainability", "climate-education"], cost: "free", url: "https://applications.bevisioneers.world/courses/course/11-bevisioneers-mercedes-benz-fellowship", deadline: "2027-01-31" },
];



// --- Skills library -----------------------------------------------------------
export const skills: Skill[] = [
  { slug: "ghg-accounting", name: "GHG Accounting (Scope 1, 2, 3)", category: "esg-reporting", kind: "technical", whatItIs: "Quantifying an organization's greenhouse gas emissions across direct operations, purchased energy, and value chain.", whyItMatters: "Foundation for every climate target, disclosure, and carbon strategy.", careerPaths: ["esg-reporting", "sustainable-supply-chain", "sustainability-data"], beginnerResources: ["r12", "r124"] },
  { slug: "esg-frameworks", name: "ESG Reporting Frameworks (GRI, ISSB, CSRD)", category: "esg-reporting", kind: "technical", whatItIs: "Standards and frameworks that structure corporate sustainability disclosures.", whyItMatters: "Mandatory or expected reporting for most large companies globally.", careerPaths: ["esg-reporting"], beginnerResources: ["r1", "gri-cert"] },
  { slug: "materiality", name: "Materiality Assessment", category: "esg-reporting", kind: "soft", whatItIs: "Process to identify the ESG topics most important to a business and its stakeholders.", whyItMatters: "Anchors a credible sustainability strategy and report.", careerPaths: ["esg-reporting", "environmental-consulting"], beginnerResources: ["r1"] },
  { slug: "climate-finance", name: "Climate Finance Analysis", category: "climate-finance", kind: "technical", whatItIs: "Evaluating capital flows toward climate solutions, including blended finance and green bonds.", whyItMatters: "Unlocks the trillions needed for the transition.", careerPaths: ["carbon-markets"], beginnerResources: ["nebim"] },
  { slug: "carbon-markets", name: "Voluntary & Compliance Carbon Markets", category: "carbon-markets", kind: "technical", whatItIs: "Understanding carbon credit standards, pricing, and project types.", whyItMatters: "Rapidly growing market for climate action and corporate offsetting.", careerPaths: ["carbon-markets"], beginnerResources: ["r14", "icroa-fund"] },
  { slug: "lca", name: "Life Cycle Assessment (LCA)", category: "impact-measurement", kind: "technical", whatItIs: "Method to quantify environmental impacts across a product's full lifecycle.", whyItMatters: "Core to product sustainability, circular design, and Scope 3.", careerPaths: ["circular-economy", "sustainable-supply-chain", "sustainable-fashion"], beginnerResources: ["r17"] },
  { slug: "renewables", name: "Renewable Energy Systems", category: "renewable-energy", kind: "technical", whatItIs: "How solar, wind, storage, and grid systems work technically and financially.", whyItMatters: "Backbone of the energy transition.", careerPaths: ["renewable-energy"], beginnerResources: ["renewable-100"] },
  { slug: "data-viz", name: "Data Visualization (Power BI / Tableau)", category: "data-analytics", kind: "technical", whatItIs: "Turning sustainability data into clear, decision-grade dashboards.", whyItMatters: "Every sustainability team needs to communicate progress visually.", careerPaths: ["sustainability-data", "esg-reporting"], beginnerResources: ["r16", "powerbi-mc"] },
  { slug: "python", name: "Python for Sustainability Data", category: "data-analytics", kind: "technical", whatItIs: "Using Python (pandas, numpy) to analyze climate and ESG datasets.", whyItMatters: "Unlocks larger-scale analysis than spreadsheets allow.", careerPaths: ["sustainability-data"], beginnerResources: ["google-da"] },
  { slug: "gis", name: "GIS & Spatial Analysis", category: "biodiversity", kind: "technical", whatItIs: "Mapping and analyzing geographic data with tools like QGIS and ArcGIS.", whyItMatters: "Essential for conservation, climate risk and land-use work.", careerPaths: ["biodiversity-conservation", "green-building", "water-ocean"], beginnerResources: ["gis-esri"] },
  { slug: "policy-analysis", name: "Policy Analysis & Brief Writing", category: "policy-governance", kind: "soft", whatItIs: "Synthesizing evidence into clear policy options for decision-makers.", whyItMatters: "Drives systemic change at the regulatory level.", careerPaths: ["climate-policy"], beginnerResources: ["r13"] },
  { slug: "stakeholder-engagement", name: "Stakeholder Engagement", category: "policy-governance", kind: "soft", whatItIs: "Building trust and alignment across diverse groups affected by sustainability decisions.", whyItMatters: "Sustainability rarely succeeds without buy-in.", careerPaths: ["climate-policy", "community-sustainability"], beginnerResources: ["r10"] },
  { slug: "climate-storytelling", name: "Climate Storytelling", category: "communications", kind: "soft", whatItIs: "Translating complex climate science into narratives that move people.", whyItMatters: "Public understanding and behavior change depend on it.", careerPaths: ["climate-communications", "climate-education"], beginnerResources: ["r3", "r15"] },
  { slug: "campaign-strategy", name: "Campaign Strategy", category: "communications", kind: "soft", whatItIs: "Designing advocacy campaigns that achieve measurable change.", whyItMatters: "Translates climate concern into political and corporate action.", careerPaths: ["climate-communications"], beginnerResources: ["r3"] },
  { slug: "scope-3", name: "Scope 3 / Supplier Engagement", category: "supply-chain", kind: "technical", whatItIs: "Working with suppliers to measure and reduce value chain emissions.", whyItMatters: "Scope 3 is typically 70%+ of a company's footprint.", careerPaths: ["sustainable-supply-chain", "esg-reporting"], beginnerResources: ["r12", "cipsx"] },
  { slug: "circular-design", name: "Circular Design", category: "circular-economy", kind: "soft", whatItIs: "Designing products and systems that eliminate waste and keep materials in use.", whyItMatters: "Shifts business models from linear to regenerative.", careerPaths: ["circular-economy", "sustainable-fashion"], beginnerResources: ["circular-elen", "r17"] },
  { slug: "biodiversity-monitoring", name: "Biodiversity Monitoring & TNFD", category: "biodiversity", kind: "technical", whatItIs: "Tracking and reporting on nature impacts and dependencies.", whyItMatters: "Nature loss is the next ESG frontier.", careerPaths: ["biodiversity-conservation"], beginnerResources: ["r18"] },
  { slug: "regen-ag", name: "Regenerative Agriculture", category: "agriculture", kind: "technical", whatItIs: "Farming practices that restore soil, biodiversity, and water cycles.", whyItMatters: "Critical for food system resilience and carbon removals.", careerPaths: ["community-sustainability"], beginnerResources: ["r6"] },
  { slug: "impact-mgmt", name: "Impact Measurement & Management (IMM)", category: "impact-measurement", kind: "technical", whatItIs: "Frameworks like IRIS+ and SDGs to measure social and environmental outcomes.", whyItMatters: "Required for impact investing and credible nonprofit reporting.", careerPaths: ["carbon-markets", "community-sustainability"], beginnerResources: ["nebim"] },
  { slug: "project-mgmt", name: "Sustainability Project Management", category: "policy-governance", kind: "soft", whatItIs: "Planning and delivering cross-functional sustainability initiatives.", whyItMatters: "Sustainability work spans every department; PM skill is foundational.", careerPaths: ["esg-reporting", "renewable-energy", "environmental-consulting", "programs-project-management"], beginnerResources: ["google-pm", "r74"] },

  // --- Non-technical / inclusive pathway skills ---
  { slug: "curriculum-design", name: "Curriculum & Learning Design", category: "education", kind: "soft", whatItIs: "Designing training, workshops and courses that help learners build sustainability skills.", whyItMatters: "Every organization needs people who can turn climate knowledge into learning experiences.", careerPaths: ["education-capacity-building", "climate-education"], beginnerResources: ["r72", "atd-facilitator"] },
  { slug: "facilitation", name: "Facilitation & Workshop Design", category: "education", kind: "soft", whatItIs: "Leading interactive sessions that produce shared understanding and decisions.", whyItMatters: "Critical for capacity building, community work and multi-stakeholder processes.", careerPaths: ["education-capacity-building", "partnerships-stakeholder-engagement", "community-sustainability"], beginnerResources: ["aa-iap2"] },
  { slug: "climate-pedagogy", name: "Climate Change Pedagogy", category: "education", kind: "soft", whatItIs: "Teaching climate science, justice and solutions in age-appropriate, action-oriented ways.", whyItMatters: "Grows the next generation of climate-literate citizens and workers.", careerPaths: ["education-capacity-building", "climate-education"], beginnerResources: ["unitar-ccl", "r71"] },

  { slug: "program-mgmt", name: "Program Management for Climate Programs", category: "policy-governance", kind: "soft", whatItIs: "Managing portfolios of climate and sustainability projects across scope, budget, risk and impact.", whyItMatters: "Turns funded climate strategies into delivered outcomes.", careerPaths: ["programs-project-management"], beginnerResources: ["r73", "google-pm"] },
  { slug: "logframes", name: "Logframes & Theory of Change", category: "impact-measurement", kind: "technical", whatItIs: "Structured planning tools that link activities to outputs, outcomes and impact.", whyItMatters: "Required by nearly every major climate and development funder.", careerPaths: ["programs-project-management", "grant-writing-mobilization", "research-knowledge-management"], beginnerResources: ["r73"] },
  { slug: "me-l", name: "Monitoring, Evaluation & Learning (MEL)", category: "impact-measurement", kind: "technical", whatItIs: "Systems to track program performance and generate learning that improves delivery.", whyItMatters: "Essential for reporting to funders and demonstrating impact.", careerPaths: ["programs-project-management", "research-knowledge-management"], beginnerResources: ["r75"] },

  { slug: "partnerships", name: "Partnership Development", category: "policy-governance", kind: "soft", whatItIs: "Building and managing partnerships with governments, funders, communities and businesses.", whyItMatters: "No single actor can deliver the transition alone — partnerships are the delivery model.", careerPaths: ["partnerships-stakeholder-engagement", "community-sustainability"], beginnerResources: ["r78"] },
  { slug: "community-engagement", name: "Community & Stakeholder Engagement", category: "policy-governance", kind: "soft", whatItIs: "Co-designing sustainability initiatives with the people they affect.", whyItMatters: "Underpins social license, equity and long-term success.", careerPaths: ["partnerships-stakeholder-engagement", "community-sustainability", "climate-policy"], beginnerResources: ["r76", "r77"] },

  { slug: "research-methods", name: "Sustainability Research Methods", category: "research", kind: "technical", whatItIs: "Applying qualitative and quantitative methods to climate, environmental and social questions.", whyItMatters: "Credible research is the foundation of policy, strategy and funding decisions.", careerPaths: ["research-knowledge-management", "climate-policy"], beginnerResources: ["research-methods-lse", "r79"] },
  { slug: "knowledge-mgmt", name: "Knowledge Management", category: "research", kind: "soft", whatItIs: "Capturing, organizing and sharing what an organization knows so it can learn and improve.", whyItMatters: "Climate work moves fast — KM keeps hard-won lessons from getting lost.", careerPaths: ["research-knowledge-management", "programs-project-management"], beginnerResources: ["km4dev", "r81"] },

  { slug: "grant-writing", name: "Grant Writing & Proposal Development", category: "fundraising", kind: "soft", whatItIs: "Turning missions into fundable proposals that win grants and contracts.", whyItMatters: "Directly unlocks the money that makes climate and sustainability work possible.", careerPaths: ["grant-writing-mobilization"], beginnerResources: ["philanthropy-grantwriting", "r82"] },
  { slug: "donor-research", name: "Donor & Funder Research", category: "fundraising", kind: "technical", whatItIs: "Identifying and qualifying the right funders for a project or organization.", whyItMatters: "Great proposals still fail when sent to the wrong funder.", careerPaths: ["grant-writing-mobilization"], beginnerResources: ["r82", "r84"] },
  { slug: "climate-finance-access", name: "Climate Finance Access (GCF, GEF, AF)", category: "fundraising", kind: "technical", whatItIs: "Navigating the requirements of major multilateral climate funds.", whyItMatters: "Where the largest climate resource flows are — but hardest to access without expertise.", careerPaths: ["grant-writing-mobilization", "climate-policy"], beginnerResources: ["gcf-readiness", "r83"] },

  { slug: "ai-sustainability", name: "AI for Sustainability Work", category: "data-analytics", kind: "technical", whatItIs: "Using AI tools to analyze climate data, speed up research and improve reporting.", whyItMatters: "Green workers are adding AI skills quickly, and employers increasingly value the combination.", careerPaths: ["sustainability-data", "esg-reporting"], beginnerResources: ["r120"] },
  { slug: "energy-management", name: "Energy Management & Efficiency", category: "renewable-energy", kind: "technical", whatItIs: "Finding and cutting energy waste in buildings, industry and data centres.", whyItMatters: "It lowers costs and emissions at the same time.", careerPaths: ["renewable-energy", "green-building"], beginnerResources: ["r123"] },
  { slug: "climate-risk", name: "Climate Risk Analysis", category: "climate-finance", kind: "technical", whatItIs: "Assessing how physical climate impacts and the transition to net zero affect an organization.", whyItMatters: "Lenders, investors and reporting standards now ask for it.", careerPaths: ["carbon-markets", "esg-reporting"], beginnerResources: ["r112", "garp-scr"] },
  { slug: "mrv", name: "Measurement, Reporting & Verification (MRV)", category: "carbon-markets", kind: "technical", whatItIs: "Measuring emissions or reductions, reporting them and having them independently checked.", whyItMatters: "Carbon credits and climate targets depend on trusted numbers.", careerPaths: ["carbon-markets", "sustainability-data"], beginnerResources: ["r117"] },
  { slug: "esia", name: "Environmental & Social Impact Assessment", category: "impact-measurement", kind: "technical", whatItIs: "Predicting a project's effects on people and nature, and planning how to manage them.", whyItMatters: "Many large projects need one before they can get permits or finance.", careerPaths: ["environmental-consulting", "community-sustainability"], beginnerResources: ["r121"] },
  { slug: "water-stewardship", name: "Water Stewardship", category: "water", kind: "technical", whatItIs: "Managing water use fairly and sustainably at a site and across its catchment.", whyItMatters: "Water scarcity is a growing risk for communities and companies.", careerPaths: ["water-ocean"], beginnerResources: ["aws-credential"] },
  { slug: "cbam", name: "Carbon Border Rules (CBAM)", category: "supply-chain", kind: "technical", whatItIs: "Understanding the EU rules that put a carbon cost on certain imported goods.", whyItMatters: "Exporters to the EU need emissions data for the goods covered.", careerPaths: ["sustainable-supply-chain", "carbon-markets"], beginnerResources: ["r119"] },
];

// --- Career paths v2 ----------------------------------------------------------
// Slugs intentionally match existing IDs in src/data/careerPaths.ts.
function buildCareer(
  slug: string,
  name: string,
  icon: string,
  tagline: string,
  what: string,
  why: string,
  demand: DemandLevel,
  growth: string,
  jobTitles: CareerPathV2["jobTitles"],
  skills: CareerPathV2["skills"],
  tools: string[],
  certifications: CareerPathV2["certifications"],
  projects: CareerPathV2["projects"],
  roadmap: CareerPathV2["roadmap"],
  related: string[]
): CareerPathV2 {
  return { slug, name, icon, tagline, overview: { what, why, demand, growth }, jobTitles, skills, tools, certifications, projects, roadmap, related };
}

export const careerPathsV2: CareerPathV2[] = [
  buildCareer(
    "esg-reporting",
    "ESG & Sustainability Reporting",
    "📊",
    "Measure, disclose, and improve corporate sustainability performance.",
    "ESG and sustainability reporting professionals collect data, apply disclosure frameworks (GRI, ISSB, CSRD, SASB), and produce annual reports that show how a company manages environmental, social and governance risk.",
    "Mandatory disclosure regimes (CSRD, SEC, ISSB) are making this one of the fastest-growing functions inside companies of every size.",
    "very-high",
    "Strong demand at all levels; clear progression from analyst to head of sustainability.",
    {
      entry: ["Sustainability Analyst", "ESG Data Analyst", "CSR Coordinator"],
      mid: ["ESG Reporting Manager", "Sustainability Specialist", "ESG Program Lead"],
      senior: ["Head of Sustainability", "Chief Sustainability Officer", "Director, ESG Strategy"],
    },
    {
      beginner: { soft: ["Written communication", "Attention to detail"], technical: ["Excel", "Basic data analysis", "GHG Protocol literacy"] },
      intermediate: { soft: ["Stakeholder engagement", "Project management"], technical: ["GRI / ISSB reporting", "Materiality assessment", "Power BI"] },
      advanced: { soft: ["Strategy", "Executive communication"], technical: ["CSRD / ESRS implementation", "Assurance readiness", "Integrated reporting"] },
    },
    ["Excel", "Power BI", "Tableau", "Workiva", "Watershed", "Persefoni", "GHG Protocol toolkit"],
    {
      beginner: ["cdp-disclosure"],
      intermediate: ["gri-cert", "tcfd-foundation", "chmm"],
      advanced: ["sasb-fsa", "issp-csp", "cfa-esg", "garp-scr"],
    },
    [
      { title: "Build a sample sustainability report", description: "Pick a public company and reproduce a 20-page sustainability report using GRI Standards." },
      { title: "Run a materiality assessment", description: "Interview 5 stakeholders for a small business and produce a materiality matrix." },
      { title: "Design an ESG dashboard", description: "Build a Power BI or Tableau dashboard tracking key ESG KPIs for a mock company." },
    ],
    {
      days1to30: ["Read the GRI Universal Standards", "Complete CDP Disclosure training", "Study one public sustainability report end-to-end"],
      days31to60: ["Take a GHG accounting short course", "Draft a mock Scope 1+2 inventory in Excel", "Start the GRI Certified course"],
      days61to90: ["Build a sample sustainability dashboard", "Network with 5 ESG professionals", "Apply to 10 ESG analyst roles"],
    },
    ["carbon-markets", "sustainable-supply-chain", "environmental-consulting"]
  ),
  buildCareer(
    "climate-policy",
    "Climate Policy & Governance",
    "🏛️",
    "Shape the rules that drive systemic climate action.",
    "Climate policy professionals analyze regulations, draft policy briefs, and advise governments, NGOs and companies on how to design effective climate and environmental policy.",
    "Net-zero legislation, carbon pricing and adaptation policy are expanding fast in every region.",
    "high",
    "Steady demand in government, think tanks, NGOs and corporate government affairs.",
    {
      entry: ["Policy Research Assistant", "Climate Policy Analyst", "Government Affairs Associate"],
      mid: ["Policy Manager", "Senior Policy Analyst", "Regulatory Affairs Manager"],
      senior: ["Head of Climate Policy", "Director of Government Affairs", "Senior Advisor"],
    },
    {
      beginner: { soft: ["Research", "Written communication"], technical: ["Policy brief writing", "Literature review"] },
      intermediate: { soft: ["Stakeholder engagement", "Negotiation"], technical: ["Regulatory analysis", "Economic modeling basics"] },
      advanced: { soft: ["Coalition building", "Executive advisory"], technical: ["Policy design", "Cost-benefit analysis"] },
    },
    ["Excel", "Stata or R for analysis", "Climate Action Tracker", "IPCC reports"],
    { beginner: ["carbon-literacy"], intermediate: ["chmm"], advanced: ["issp-csp"] },
    [
      { title: "Write a policy brief", description: "Pick a current climate bill and write a 2-page brief on its strengths and gaps." },
      { title: "Compare two national NDCs", description: "Produce a comparison of two countries' climate commitments under the Paris Agreement." },
      { title: "Stakeholder map", description: "Map the actors influencing a specific climate policy and their positions." },
    ],
    {
      days1to30: ["Read the IPCC AR6 Synthesis Report", "Track 3 policy newsletters daily", "Complete Carbon Literacy training"],
      days31to60: ["Write 2 mock policy briefs", "Attend one policy webinar weekly", "Reach out to 5 policy professionals"],
      days61to90: ["Volunteer with an NGO on a policy submission", "Apply to research assistant and policy roles"],
    },
    ["climate-communications", "esg-reporting", "biodiversity-conservation"]
  ),
  buildCareer(
    "climate-communications",
    "Climate Communications & Advocacy",
    "📢",
    "Move audiences from awareness to action.",
    "Climate communicators translate science and policy into stories, campaigns, and content that change minds and behaviors across audiences.",
    "Every climate-active organization needs communicators who can cut through noise and inspire action.",
    "high",
    "Strong in NGOs, agencies, media, and increasingly in-house at corporates.",
    {
      entry: ["Communications Coordinator", "Content Producer", "Social Media Associate"],
      mid: ["Climate Campaign Manager", "Communications Manager", "Content Strategy Lead"],
      senior: ["Director of Communications", "Head of Advocacy", "Chief Storyteller"],
    },
    {
      beginner: { soft: ["Storytelling", "Empathy"], technical: ["Copywriting", "Social media basics"] },
      intermediate: { soft: ["Campaign strategy", "Media relations"], technical: ["Editorial planning", "Canva / Figma", "Analytics tools"] },
      advanced: { soft: ["Narrative strategy", "Crisis communication"], technical: ["Multi-channel campaign design", "Owned-media platforms"] },
    },
    ["Canva", "Figma", "WordPress", "Substack", "Notion", "Meta/X analytics", "Mailchimp"],
    { beginner: ["carbon-literacy"], intermediate: [], advanced: [] },
    [
      { title: "Build a climate campaign", description: "Design a 6-week campaign for a real local issue, including assets and KPIs." },
      { title: "Sustainability content calendar", description: "Produce a 3-month editorial calendar for a sustainability brand." },
      { title: "Create awareness materials", description: "Design 5 social posts and a 60-second video script on a single climate solution." },
    ],
    {
      days1to30: ["Read 'Don't Even Think About It' by Marshall", "Subscribe to 3 climate newsletters", "Start a personal climate writing or social channel"],
      days31to60: ["Complete a free copywriting or video editing course", "Publish 5 pieces of climate content", "Build a portfolio site"],
      days61to90: ["Pitch one piece to a climate publication", "Apply to communications roles in NGOs and climate startups"],
    },
    ["climate-policy", "climate-education", "community-sustainability"]
  ),
  buildCareer(
    "carbon-markets",
    "Carbon Markets & Climate Finance",
    "💹",
    "Channel capital into climate solutions.",
    "Professionals in this space develop, finance, trade and analyze carbon credits, climate funds, and green financial products.",
    "Carbon markets, climate funds and transition finance are projected to be among the highest-growth segments in finance this decade.",
    "very-high",
    "Excellent compensation; finance background is a plus but not required at entry.",
    {
      entry: ["Carbon Markets Analyst", "Sustainable Finance Associate", "Climate Investment Analyst"],
      mid: ["Carbon Project Manager", "Climate Finance Manager", "Transition Finance Specialist"],
      senior: ["Head of Carbon Strategy", "Managing Director, Climate Investing", "Chief Investment Officer, Climate Fund"],
    },
    {
      beginner: { soft: ["Quantitative reasoning"], technical: ["Excel", "Carbon markets vocabulary"] },
      intermediate: { soft: ["Negotiation", "Project management"], technical: ["Carbon credit standards (Verra, Gold Standard)", "Financial modeling"] },
      advanced: { soft: ["Investor communication"], technical: ["Project finance structuring", "Blended finance", "TCFD/ISSB"] },
    },
    ["Excel", "Bloomberg / Refinitiv", "Sylvera", "Verra Registry", "Carbon market data platforms"],
    { beginner: ["nebim"], intermediate: ["icroa-fund", "cfa-esg", "tcfd-foundation"], advanced: ["sasb-fsa", "vcmi-claims", "garp-scr"] },
    [
      { title: "Carbon credit deep-dive", description: "Analyze a specific carbon project (REDD+ or DAC) and write an investor memo." },
      { title: "Green bond comparison", description: "Compare 3 green bonds and assess their alignment with the Green Bond Principles." },
      { title: "Climate fund pitch", description: "Build a one-page thesis for a climate-focused fund." },
    ],
    {
      days1to30: ["Complete MyClimate Carbon Markets 101", "Read 'Net Zero' by Dieter Helm", "Follow 5 carbon market analysts"],
      days31to60: ["Take ICROA or PRI Academy course", "Build a simple project cashflow model", "Network with 5 climate finance professionals"],
      days61to90: ["Publish an analysis of one carbon project", "Apply to climate finance and carbon analyst roles"],
    },
    ["esg-reporting", "renewable-energy", "environmental-consulting"]
  ),
  buildCareer(
    "renewable-energy",
    "Renewable Energy & Clean Tech",
    "⚡",
    "Build and scale the technology of the energy transition.",
    "Professionals in renewables and clean tech develop, finance, deploy and operate solar, wind, storage, EV, hydrogen and grid solutions.",
    "Trillions of dollars are flowing into deployment and innovation through 2050.",
    "very-high",
    "Strong demand across technical, commercial, finance and policy roles.",
    {
      entry: ["Renewable Energy Analyst", "Project Coordinator", "Clean Tech Associate"],
      mid: ["Project Developer", "Energy Engineer", "Clean Tech Product Manager"],
      senior: ["Director of Development", "Head of Engineering", "VP, Clean Energy"],
    },
    {
      beginner: { soft: ["Curiosity", "Problem solving"], technical: ["Excel", "Energy systems literacy"] },
      intermediate: { soft: ["Project management", "Cross-functional collaboration"], technical: ["Project finance modeling", "PVsyst or WindPRO", "GIS basics"] },
      advanced: { soft: ["Strategy", "Negotiation"], technical: ["Power markets", "Grid integration", "Permitting"] },
    },
    ["Excel", "PVsyst", "WindPRO", "Homer Pro", "QGIS / ArcGIS", "AutoCAD"],
    { beginner: ["renewable-100"], intermediate: ["gis-esri"], advanced: [] },
    [
      { title: "Solar site pre-feasibility", description: "Pick a real location and produce a basic solar pre-feasibility study." },
      { title: "Levelized cost model", description: "Build an LCOE model for a solar or wind project." },
      { title: "EV charging plan", description: "Design a charging-network rollout plan for a mid-sized city." },
    ],
    {
      days1to30: ["Take edX 'Renewable Energy 100'", "Read 'Electrify' by Saul Griffith", "Map the renewables value chain"],
      days31to60: ["Build a basic LCOE model in Excel", "Learn QGIS basics", "Attend a renewables industry event or webinar"],
      days61to90: ["Complete one portfolio project", "Apply to developer, analyst, and engineer roles"],
    },
    ["sustainability-data", "carbon-markets", "green-building"]
  ),
  buildCareer(
    "sustainability-data",
    "Sustainability Data & Analytics",
    "🔬",
    "Turn sustainability data into decisions.",
    "Sustainability data professionals build datasets, dashboards, models and tools that help organizations measure and improve environmental and social performance.",
    "Disclosure regulation and AI are accelerating demand for technical sustainability talent.",
    "very-high",
    "Excellent for anyone with a data or engineering background looking to switch.",
    {
      entry: ["Sustainability Data Analyst", "ESG Data Engineer", "Climate Tech Analyst"],
      mid: ["Senior Data Scientist, Climate", "Product Manager, Climate Tech", "GHG Data Lead"],
      senior: ["Head of Sustainability Data", "Director, Climate Analytics", "VP Product, Climate Tech"],
    },
    {
      beginner: { soft: ["Problem decomposition"], technical: ["Excel", "SQL basics", "Power BI or Tableau"] },
      intermediate: { soft: ["Product thinking"], technical: ["Python or R", "GHG Protocol", "Data modeling"] },
      advanced: { soft: ["Technical leadership"], technical: ["ML / forecasting", "Data architecture", "Carbon software platforms"] },
    },
    ["Excel", "SQL", "Python", "Power BI", "Tableau", "Watershed", "Persefoni", "dbt", "Snowflake"],
    { beginner: ["google-da"], intermediate: ["powerbi-mc"], advanced: [] },
    [
      { title: "ESG data pipeline", description: "Build a small pipeline ingesting emissions data and producing a dashboard." },
      { title: "Open climate dataset analysis", description: "Analyze a public dataset (e.g. EDGAR or Climate TRACE) and publish insights." },
      { title: "Scope 3 estimator", description: "Build a simple Scope 3 spend-based emissions estimator in Python." },
    ],
    {
      days1to30: ["Complete Google Data Analytics intro modules", "Learn GHG Protocol basics", "Pick a climate dataset to explore"],
      days31to60: ["Build a Power BI sustainability dashboard", "Take a Python for data course", "Publish one analysis post"],
      days61to90: ["Build a portfolio repo on GitHub", "Apply to climate tech and ESG data roles"],
    },
    ["esg-reporting", "carbon-markets", "renewable-energy"]
  ),
  buildCareer(
    "sustainable-supply-chain",
    "Sustainable Supply Chains & Procurement",
    "🔗",
    "Decarbonize and ethicalize global value chains.",
    "Sustainable supply chain professionals work with suppliers to measure Scope 3 emissions, improve labor and environmental practices, and source responsibly.",
    "Scope 3 is the largest emissions bucket for most companies and is rapidly becoming a disclosure requirement.",
    "very-high",
    "Strong demand in consumer goods, fashion, food, tech, and industrial sectors.",
    {
      entry: ["Procurement Analyst", "Supply Chain Sustainability Analyst", "Supplier Engagement Associate"],
      mid: ["Sustainable Procurement Manager", "Scope 3 Lead", "Ethical Sourcing Manager"],
      senior: ["Director, Sustainable Supply Chain", "VP Procurement & Sustainability"],
    },
    {
      beginner: { soft: ["Relationship building"], technical: ["Excel", "Procurement basics"] },
      intermediate: { soft: ["Supplier negotiation"], technical: ["Scope 3 accounting", "Spend analysis", "EcoVadis or CDP Supply Chain"] },
      advanced: { soft: ["Strategic sourcing"], technical: ["Supply chain mapping platforms", "Audit & assurance"] },
    },
    ["Excel", "EcoVadis", "CDP Supply Chain", "SAP Ariba", "Sourcemap", "Power BI"],
    { beginner: ["circular-elen"], intermediate: ["cipsx", "gri-cert"], advanced: [] },
    [
      { title: "Supplier engagement plan", description: "Design a tiered engagement plan for a 200-supplier portfolio." },
      { title: "Scope 3 spend analysis", description: "Build a spend-based Scope 3 estimate and identify hotspots." },
      { title: "Supplier scorecard", description: "Design an ESG supplier scorecard with weighted criteria." },
    ],
    {
      days1to30: ["Read GHG Protocol Scope 3 standard", "Study EcoVadis methodology", "Map a real supply chain"],
      days31to60: ["Take CIPS Sustainable Procurement intro", "Build a spend-based Scope 3 model", "Network with 5 procurement professionals"],
      days61to90: ["Publish a supplier scorecard template", "Apply to procurement and supply chain roles"],
    },
    ["esg-reporting", "circular-economy", "sustainable-fashion"]
  ),
  buildCareer(
    "circular-economy",
    "Circular Economy & Waste Management",
    "♻️",
    "Design out waste — and design in regeneration.",
    "Circular economy professionals redesign products, business models and material flows to eliminate waste and keep resources in use at their highest value.",
    "Regulation (EU CEAP, EPR) and corporate strategy are converging on circular models.",
    "high",
    "Growing roles in design, packaging, materials, waste, and consulting.",
    {
      entry: ["Circular Economy Analyst", "Sustainability Consultant", "Packaging Sustainability Coordinator"],
      mid: ["Circular Design Lead", "EPR Compliance Manager", "Materials Innovation Manager"],
      senior: ["Head of Circularity", "Director, Sustainable Innovation"],
    },
    {
      beginner: { soft: ["Systems thinking"], technical: ["LCA basics", "Material flow literacy"] },
      intermediate: { soft: ["Cross-functional facilitation"], technical: ["LCA software (SimaPro, OpenLCA)", "EPR regulation"] },
      advanced: { soft: ["Strategy"], technical: ["Business model redesign", "Material passports"] },
    },
    ["SimaPro", "OpenLCA", "Ecochain", "Excel", "Figma"],
    { beginner: ["circular-elen"], intermediate: [], advanced: [] },
    [
      { title: "Circular redesign", description: "Redesign one everyday product using circular principles and document tradeoffs." },
      { title: "Mini LCA", description: "Run a streamlined LCA on a simple product with OpenLCA." },
      { title: "EPR readiness", description: "Assess a company's EPR readiness in one EU market." },
    ],
    {
      days1to30: ["Complete EMF 'Circular Economy in Cities'", "Read 'Cradle to Cradle'", "Map one product's material flow"],
      days31to60: ["Run a streamlined LCA", "Study EPR regulations in one region", "Reach out to 5 circular practitioners"],
      days61to90: ["Publish a circular redesign case study", "Apply to circular economy roles"],
    },
    ["sustainable-supply-chain", "sustainable-fashion", "environmental-consulting"]
  ),
  buildCareer(
    "biodiversity-conservation",
    "Nature, Biodiversity & Conservation",
    "🦋",
    "Protect and restore the living systems we depend on.",
    "Biodiversity and conservation professionals work on habitat protection, restoration, biodiversity credits, and the emerging TNFD nature disclosure framework.",
    "Nature is the next frontier of corporate sustainability and finance.",
    "growing",
    "Roles span NGOs, government, consultancies and increasingly corporates.",
    {
      entry: ["Conservation Officer", "Field Researcher", "Biodiversity Analyst"],
      mid: ["Program Manager", "Nature-Based Solutions Specialist", "TNFD Implementation Lead"],
      senior: ["Director of Conservation", "Head of Nature Strategy"],
    },
    {
      beginner: { soft: ["Field observation"], technical: ["Species ID basics", "GIS basics"] },
      intermediate: { soft: ["Community engagement"], technical: ["GIS / remote sensing", "Biodiversity monitoring"] },
      advanced: { soft: ["Program leadership"], technical: ["TNFD / SBTN", "Biodiversity credits"] },
    },
    ["QGIS", "ArcGIS", "Google Earth Engine", "iNaturalist", "Excel"],
    { beginner: ["gis-esri"], intermediate: [], advanced: [] },
    [
      { title: "Habitat baseline report", description: "Produce a baseline biodiversity report for a small site using public data." },
      { title: "TNFD pilot", description: "Apply the TNFD LEAP approach to one company in a high-impact sector." },
      { title: "Conservation grant proposal", description: "Draft a 5-page conservation project proposal." },
    ],
    {
      days1to30: ["Take Esri GIS Fundamentals", "Read TNFD framework summary", "Volunteer with a local conservation group"],
      days31to60: ["Learn QGIS basics", "Map a real habitat", "Connect with 5 conservation professionals"],
      days61to90: ["Publish a biodiversity case study", "Apply to NGO and consulting roles"],
    },
    ["climate-policy", "community-sustainability", "water-ocean"]
  ),
  buildCareer(
    "green-building",
    "Green Building & Urban Sustainability",
    "🏗️",
    "Design the buildings and cities of a low-carbon future.",
    "Green building professionals apply LEED, BREEAM, WELL and embodied-carbon practices to design, certify and operate sustainable buildings and urban developments.",
    "Cities account for ~70% of emissions; built environment decarbonization is non-negotiable.",
    "high",
    "Strong demand from architecture, engineering, real estate, and urban planning firms.",
    {
      entry: ["Sustainability Coordinator", "LEED Consultant", "Junior Energy Modeler"],
      mid: ["Senior Sustainability Consultant", "WELL AP", "Embodied Carbon Specialist"],
      senior: ["Director of Sustainability", "Principal Consultant"],
    },
    {
      beginner: { soft: ["Attention to detail"], technical: ["LEED Green Associate prep"] },
      intermediate: { soft: ["Client management"], technical: ["Energy modeling (IES, EnergyPlus)", "Embodied carbon (One Click LCA)"] },
      advanced: { soft: ["Project leadership"], technical: ["Net-zero retrofit", "Climate resilience"] },
    },
    ["AutoCAD", "Revit", "EnergyPlus", "One Click LCA", "IES VE", "QGIS"],
    { beginner: ["leed-ga"], intermediate: ["well-ap", "edge-expert"], advanced: ["leed-ap"] },
    [
      { title: "LEED Green Associate study plan", description: "Create and execute a 6-week LEED GA study plan." },
      { title: "Net-zero retrofit concept", description: "Develop a high-level net-zero retrofit concept for a real building." },
      { title: "Embodied carbon comparison", description: "Compare embodied carbon for two structural systems." },
    ],
    {
      days1to30: ["Study LEED Green Associate handbook", "Tour a certified green building", "Read 'Drawdown' chapters on buildings"],
      days31to60: ["Sit the LEED GA exam", "Learn One Click LCA basics", "Reach out to 5 sustainability consultants"],
      days61to90: ["Apply to sustainability consultant roles", "Add LEED GA badge to LinkedIn"],
    },
    ["renewable-energy", "circular-economy", "environmental-consulting"]
  ),
  buildCareer(
    "environmental-consulting",
    "Environmental Consulting",
    "🧭",
    "Advise clients across industries on sustainability strategy and compliance.",
    "Environmental consultants help companies design strategies, comply with regulation, measure impacts and improve performance across ESG topics.",
    "Consulting is one of the most common entry points into sustainability for early-career and switchers.",
    "very-high",
    "Big 4, boutique and specialist firms are all hiring aggressively.",
    {
      entry: ["Sustainability Consultant", "ESG Associate", "Research Analyst"],
      mid: ["Senior Consultant", "Engagement Manager", "Subject Matter Expert"],
      senior: ["Partner", "Director", "Practice Lead"],
    },
    {
      beginner: { soft: ["Structured thinking", "Client communication"], technical: ["Excel", "PowerPoint", "Research"] },
      intermediate: { soft: ["Project management"], technical: ["GHG accounting", "ESG frameworks", "Financial modeling"] },
      advanced: { soft: ["Business development"], technical: ["Strategy frameworks", "Sector specialization"] },
    },
    ["Excel", "PowerPoint", "Power BI", "Carbon software", "GRI/SASB"],
    { beginner: ["carbon-literacy"], intermediate: ["gri-cert", "chmm"], advanced: ["issp-csp", "sasb-fsa"] },
    [
      { title: "Sustainability strategy deck", description: "Build a 15-slide sustainability strategy for a mock client." },
      { title: "Net-zero roadmap", description: "Draft a net-zero roadmap for a mid-sized company." },
      { title: "ESG benchmarking", description: "Benchmark 3 peers on a sector ESG topic and present recommendations." },
    ],
    {
      days1to30: ["Study top 5 consulting frameworks", "Read 'Net Positive' by Polman & Winston", "Take Carbon Literacy"],
      days31to60: ["Practice 5 case interviews", "Build a sustainability strategy deck", "Network with 10 consultants"],
      days61to90: ["Apply to Big 4 and boutique sustainability consultancies", "Refresh CV with consulting framing"],
    },
    ["esg-reporting", "carbon-markets", "climate-policy"]
  ),
  buildCareer(
    "community-sustainability",
    "Sustainable Agriculture & Food Systems",
    "🌱",
    "Transform how we grow, distribute, and eat food.",
    "Sustainable food systems professionals work on regenerative agriculture, food security, sustainable sourcing, and community-led development.",
    "Food systems account for ~30% of emissions and are central to biodiversity, water and equity.",
    "growing",
    "Roles span NGOs, foundations, corporates, agri-startups and government.",
    {
      entry: ["Program Officer", "Sustainable Sourcing Analyst", "Field Coordinator"],
      mid: ["Regenerative Ag Specialist", "Food Systems Manager", "Impact Manager"],
      senior: ["Director of Food Systems", "Head of Sustainable Sourcing"],
    },
    {
      beginner: { soft: ["Community engagement"], technical: ["Agriculture literacy", "Excel"] },
      intermediate: { soft: ["Program design"], technical: ["MEL frameworks", "Supply chain mapping"] },
      advanced: { soft: ["Partnership building"], technical: ["Regenerative ag certification", "Agroforestry economics"] },
    },
    ["Excel", "QGIS", "KoboToolbox", "Power BI"],
    { beginner: ["circular-elen"], intermediate: ["gis-esri"], advanced: [] },
    [
      { title: "Regenerative farm case", description: "Profile a regenerative farm and quantify its outcomes." },
      { title: "Food systems map", description: "Map the food system of one city or region." },
      { title: "MEL framework", description: "Design a monitoring framework for a food security program." },
    ],
    {
      days1to30: ["Read 'Drawdown' food chapters", "Take EMF circularity course", "Volunteer with a food NGO"],
      days31to60: ["Complete a MEL or impact intro course", "Interview 5 practitioners", "Visit a farm or co-op"],
      days61to90: ["Publish a case study", "Apply to NGO and corporate food sustainability roles"],
    },
    ["biodiversity-conservation", "climate-policy", "circular-economy"]
  ),
  buildCareer(
    "education-capacity-building",
    "Sustainability Education & Capacity Building",
    "🎓",
    "Grow the talent and awareness the climate transition needs.",
    "Sustainability educators design curricula, workshops, and training programs that build climate and sustainability literacy across schools, universities, corporates, NGOs and communities.",
    "The green skills gap is one of the biggest blockers to the transition — education and capacity building are in massive demand across every sector.",
    "very-high",
    "Roles across schools, universities, NGOs, foundations, corporates, UN agencies and training providers.",
    {
      entry: ["Sustainability Educator", "Environmental Education Officer", "Learning & Development Coordinator", "Youth Engagement Officer"],
      mid: ["Climate Education Specialist", "Curriculum Manager", "Training Program Manager", "Capacity Building Lead"],
      senior: ["Director of Education & Learning", "Head of Capacity Building", "Chief Learning Officer"],
    },
    {
      beginner: { soft: ["Empathy", "Storytelling", "Active listening"], technical: ["Workshop facilitation basics", "PowerPoint / Canva", "Curriculum literacy"] },
      intermediate: { soft: ["Public speaking", "Group facilitation"], technical: ["Instructional design (ADDIE)", "LMS platforms (Moodle, Teachable)", "Assessment design"] },
      advanced: { soft: ["Executive facilitation", "Coaching"], technical: ["Program evaluation", "Blended learning strategy", "Train-the-trainer design"] },
    },
    ["Canva", "PowerPoint", "Notion", "Moodle", "Miro", "Zoom", "Kahoot", "Google Classroom"],
    { beginner: ["carbon-literacy"], intermediate: [], advanced: ["chmm"] },
    [
      { title: "Design a 4-week climate course", description: "Build a full outline, slides, and activities for a beginner climate course." },
      { title: "Run a workshop", description: "Deliver a 90-minute sustainability workshop and gather feedback." },
      { title: "Youth engagement toolkit", description: "Produce a downloadable toolkit for youth-led climate action." },
    ],
    {
      days1to30: ["Complete Carbon Literacy training", "Read 'Teaching Climate Change' resources", "Shadow or co-facilitate one workshop"],
      days31to60: ["Take an instructional design intro course", "Design a 4-week course outline", "Facilitate a small workshop"],
      days61to90: ["Publish a public workshop or webinar", "Apply to education officer and L&D roles"],
    },
    ["climate-communications", "partnerships-stakeholder-engagement", "programs-project-management"]
  ),
  buildCareer(
    "programs-project-management",
    "Sustainability Programs & Project Management",
    "🗂️",
    "Turn sustainability strategy into on-the-ground delivery.",
    "Program and project managers plan, coordinate, and deliver sustainability initiatives — ESG programs, climate projects, and development interventions — on time, on budget, and with measurable outcomes.",
    "As sustainability moves from strategy to execution, every organization needs people who can run the programs that deliver impact.",
    "very-high",
    "Highly transferable — strong demand across corporates, NGOs, foundations, government and UN agencies.",
    {
      entry: ["Program Assistant", "Sustainability Project Coordinator", "ESG Program Officer"],
      mid: ["Program Manager", "Sustainability Project Manager", "Climate Program Lead"],
      senior: ["Director of Programs", "Head of Sustainability Delivery", "Chief of Party"],
    },
    {
      beginner: { soft: ["Organization", "Written communication"], technical: ["Excel / Google Sheets", "Basic budgeting", "Workplan design"] },
      intermediate: { soft: ["Stakeholder management", "Facilitation"], technical: ["Logframe / Theory of Change", "M&E basics", "Project management (Asana, ClickUp)"] },
      advanced: { soft: ["Adaptive leadership", "Risk management"], technical: ["Portfolio management", "Donor reporting", "PMD Pro / PMP"] },
    },
    ["Asana", "ClickUp", "MS Project", "Notion", "Excel", "Power BI", "KoboToolbox"],
    { beginner: ["carbon-literacy"], intermediate: ["chmm"], advanced: ["issp-csp"] },
    [
      { title: "Build a project workplan", description: "Design a full workplan, budget and logframe for a mock climate project." },
      { title: "M&E framework", description: "Create indicators and a monitoring plan for a sustainability program." },
      { title: "Donor report", description: "Write a mock 6-month narrative and financial report to a donor." },
    ],
    {
      days1to30: ["Study Theory of Change and logframes", "Take a free project management basics course", "Read one real donor project report"],
      days31to60: ["Learn PMD Pro fundamentals", "Build a full workplan + logframe for a mock project", "Practice in Asana or ClickUp"],
      days61to90: ["Volunteer to coordinate a small NGO or community project", "Apply to program officer and project coordinator roles"],
    },
    ["partnerships-stakeholder-engagement", "grant-writing-mobilization", "esg-reporting"]
  ),
  buildCareer(
    "partnerships-stakeholder-engagement",
    "Sustainability Partnerships & Stakeholder Engagement",
    "🤝",
    "Build the coalitions that make sustainability work.",
    "Partnerships and engagement professionals connect companies, governments, NGOs and communities — designing collaborations, managing relationships, and enabling collective action on sustainability.",
    "No sustainability outcome happens alone — partnerships and stakeholder engagement are core capabilities for every serious organization.",
    "high",
    "Strong demand in NGOs, foundations, corporates, and multilateral organizations.",
    {
      entry: ["Engagement Coordinator", "Partnerships Associate", "Community Relations Officer"],
      mid: ["Sustainability Partnerships Manager", "Stakeholder Engagement Lead", "External Affairs Manager"],
      senior: ["Director of Partnerships", "Head of Stakeholder Engagement", "VP External Affairs"],
    },
    {
      beginner: { soft: ["Relationship building", "Active listening", "Written communication"], technical: ["CRM basics", "Meeting facilitation", "Stakeholder mapping"] },
      intermediate: { soft: ["Cross-cultural collaboration", "Negotiation"], technical: ["Partnership frameworks", "Community engagement methods", "MOU drafting"] },
      advanced: { soft: ["Coalition building", "Executive influence"], technical: ["Multi-stakeholder platform design", "Conflict resolution", "Public affairs strategy"] },
    },
    ["HubSpot / Salesforce", "Notion", "Slack", "Zoom", "Miro", "Google Workspace"],
    { beginner: ["carbon-literacy"], intermediate: [], advanced: [] },
    [
      { title: "Stakeholder map", description: "Map stakeholders around a real sustainability issue with influence/interest analysis." },
      { title: "Partnership brief", description: "Write a 2-page brief proposing a cross-sector partnership for one SDG." },
      { title: "Engagement plan", description: "Design a 6-month engagement plan for one target community or industry group." },
    ],
    {
      days1to30: ["Read UN Global Compact partnership guides", "Study 3 real corporate–NGO partnerships", "Learn stakeholder mapping"],
      days31to60: ["Draft a partnership brief", "Facilitate one small stakeholder meeting", "Network with 10 engagement professionals"],
      days61to90: ["Publish a partnership case study", "Apply to engagement and partnerships roles"],
    },
    ["programs-project-management", "climate-communications", "education-capacity-building"]
  ),
  buildCareer(
    "research-knowledge-management",
    "Sustainability Research & Knowledge Management",
    "🔎",
    "Turn evidence into insight that drives climate action.",
    "Researchers and knowledge managers generate, curate, and share evidence — running studies, producing briefs and reports, and building the knowledge systems that inform sustainability decisions.",
    "As sustainability decisions get bigger, so does the need for rigorous research and well-organized knowledge to back them.",
    "high",
    "Roles in think tanks, universities, NGOs, foundations, UN agencies and corporate strategy teams.",
    {
      entry: ["Research Assistant", "Knowledge Management Officer", "Junior Research Analyst"],
      mid: ["Sustainability Research Associate", "Policy Researcher", "Knowledge Manager"],
      senior: ["Head of Research", "Director of Knowledge Management", "Principal Researcher"],
    },
    {
      beginner: { soft: ["Curiosity", "Written communication"], technical: ["Literature review", "Excel", "Reference management (Zotero)"] },
      intermediate: { soft: ["Analytical thinking", "Editorial judgment"], technical: ["Qualitative & quantitative research methods", "Survey design", "Data visualization"] },
      advanced: { soft: ["Research leadership"], technical: ["Mixed-methods design", "Peer-review publishing", "Knowledge platform architecture"] },
    },
    ["Excel", "Zotero", "NVivo", "R / Stata / SPSS", "Notion", "Airtable", "Power BI"],
    { beginner: ["carbon-literacy"], intermediate: ["gri-cert"], advanced: ["issp-csp"] },
    [
      { title: "Policy brief", description: "Write a 4-page evidence-based brief on a climate or sustainability topic." },
      { title: "Literature synthesis", description: "Produce a synthesis of the last 10 key papers on one sustainability question." },
      { title: "Knowledge repository", description: "Design and populate a Notion/Airtable knowledge hub for a sustainability team." },
    ],
    {
      days1to30: ["Read 3 recent flagship sustainability reports (IPCC, UNEP, WRI)", "Learn Zotero and research methods basics", "Pick a research question"],
      days31to60: ["Write a literature synthesis", "Draft a policy brief", "Publish on LinkedIn or a blog"],
      days61to90: ["Build a knowledge repository for one topic", "Apply to research and knowledge management roles"],
    },
    ["climate-policy", "esg-reporting", "programs-project-management"]
  ),
  buildCareer(
    "grant-writing-mobilization",
    "Grant Writing & Climate Resource Mobilization",
    "💰",
    "Unlock the funding that makes climate work happen.",
    "Grant writers and resource mobilization specialists identify funders, craft proposals, and secure the grants, contracts and partnerships that finance sustainability and climate initiatives.",
    "Climate finance is scaling fast — organizations urgently need people who can turn missions into fundable proposals.",
    "very-high",
    "Highly in-demand in NGOs, foundations, social enterprises and climate startups worldwide.",
    {
      entry: ["Grants Assistant", "Fundraising Associate", "Development Officer"],
      mid: ["Grant Writer", "Resource Mobilization Officer", "Proposal Development Specialist"],
      senior: ["Director of Development", "Head of Resource Mobilization", "Chief Development Officer"],
    },
    {
      beginner: { soft: ["Written communication", "Attention to detail"], technical: ["Proposal writing basics", "Budgeting", "Donor research"] },
      intermediate: { soft: ["Storytelling", "Donor relations"], technical: ["Logframes / Theory of Change", "Budget narratives", "Compliance (USAID, EU, GEF)"] },
      advanced: { soft: ["Strategic partnerships"], technical: ["Blended finance", "Climate fund design (GCF, GEF, AF)", "Consortium proposals"] },
    },
    ["Excel", "Word", "Notion", "Instrumentl / Candid", "Salesforce / HubSpot"],
    { beginner: [], intermediate: ["chmm"], advanced: ["issp-csp", "cfa-esg"] },
    [
      { title: "Mock GCF concept note", description: "Draft a Green Climate Fund concept note for a climate project." },
      { title: "Funder landscape scan", description: "Map 20 relevant funders for a chosen thematic area with fit analysis." },
      { title: "Full proposal", description: "Write a full 10-page proposal with logframe and budget for a real call." },
    ],
    {
      days1to30: ["Study GCF, GEF and Adaptation Fund guidelines", "Read 3 successful public proposals", "Take a free grant writing intro"],
      days31to60: ["Draft a funder landscape scan", "Write a mock concept note", "Reach out to 5 fundraising professionals"],
      days61to90: ["Complete a full mock proposal", "Apply to grant writer and development officer roles"],
    },
    ["programs-project-management", "partnerships-stakeholder-engagement", "research-knowledge-management"]
  ),
];

export function getCareerBySlug(slug: string) {
  return careerPathsV2.find((c) => c.slug === slug);
}

export function getSkillBySlug(slug: string) {
  return skills.find((s) => s.slug === slug);
}

export function getCertById(id: string) {
  return certifications.find((c) => c.id === id);
}

export function getResourceById(id: string) {
  return resources.find((r) => r.id === id);
}

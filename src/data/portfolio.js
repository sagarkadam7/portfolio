export const profile = {
  name: "Sagar Kadam",
  email: "sagarkadam8081@gmail.com",
  github: "https://github.com/sagarkadam7",
  linkedin: "https://www.linkedin.com/in/sagar-kadam-engineer7",
  location: "Pune, India",
};

export const projects = [
  {
    name: "AED SmartX", category: "Health technology · SaaS", image: "/projects/aedsmartx.webp",
    color: "#dceee9", live: "https://aedsmartx.com", label: "Featured product",
    summary: "A multi-site platform for managing life-saving equipment, used by premium hotel teams across India.",
    role: "Product & full-stack engineering", result: "10,000+ registered accounts",
    challenge: "Hotel teams need a reliable way to track defibrillators, inspections, supplies, training and compliance across properties.",
    approach: "Built a single platform for inspections, expiry alerts, certificates and site-level oversight, with workflows designed for teams managing multiple locations.",
  },
  {
    name: "Think Health", category: "Web platform · SEO", image: "/projects/thinkhealth.webp",
    color: "#e2e7f3", live: "https://www.thinkhealth.in", label: "Platform rebuild",
    summary: "Rebuilt the company website in Next.js, improving search visibility and mobile performance.",
    role: "Full-stack engineering", result: "100 SEO score across pages",
    challenge: "The previous Wix site needed faster mobile pages and a stronger technical foundation for search.",
    approach: "Migrated the site to Next.js and rebuilt its page structure and technical SEO. Home-page mobile performance rose from 55 to 89 and load time fell from 13 to 3.6 seconds.",
  },
  {
    name: "AED Inspect", category: "AI vision · Reporting", image: "/projects/aed-inspect.webp",
    color: "#e5e3f5", live: "https://inspector.aedsmartx.com", label: "AI inspection",
    summary: "An AI-assisted inspection workflow that turns equipment photos into actionable reports.",
    role: "AI & full-stack engineering", result: "Reports in about three minutes",
    challenge: "Manual equipment checks make it difficult to identify missing or expired components quickly.",
    approach: "Created a photo-based workflow that reads labels across six components, generates an assessment and emails a PDF report.",
  },
  {
    name: "Call IQ", category: "Fintech · Agentic AI", image: "/projects/calliq.webp",
    color: "#eadff0", live: "https://witty-grass-0d70a0a10.6.azurestaticapps.net/", label: "AI intelligence",
    summary: "A call intelligence platform with live transcript insights and automated follow-ups on Azure.",
    role: "Full-stack & AI development", result: "Live on Microsoft Azure",
    challenge: "Teams needed to turn call conversations into useful insights and follow-up actions.",
    approach: "Built React screens, backend APIs and multi-step agent workflows for live transcript analysis and follow-up automation.",
  },
  {
    name: "GateSmartX", category: "Hospitality · Operations", image: "/projects/gatesmartx.webp",
    color: "#e9e9e3", live: "https://gatesmartx.com", label: "Visitor management",
    summary: "Digital gate passes and visitor approvals for a premium hotel, with WhatsApp in the workflow.",
    role: "Product & full-stack engineering", result: "Live at a premium hotel",
    challenge: "Paper gate registers made visitor, event and material passes difficult to coordinate.",
    approach: "Built a multi-tenant Next.js system for gate check-in and host approval through WhatsApp.",
  },
  {
    name: "CPRSeekho", category: "Education · Learning", image: "/projects/cprseekho.webp",
    color: "#ede5d6", href: "#contact", label: "Learning platform",
    summary: "A self-paced CPR course with rhythm practice, server-graded quizzes and certificates.",
    role: "Full-stack engineering", result: "English and Hinglish learning",
    challenge: "Learners needed accessible, self-paced CPR practice and reliable assessment.",
    approach: "Built a Next.js learning platform with interactive compression practice, server-side grading and a path to certification.",
  },
  {
    name: "ActionReadyX", category: "Emergency response", image: "/projects/actionreadyx.webp",
    color: "#f1d9d5", live: "https://www.thinkhealth.in/solutions", label: "Response operations",
    summary: "A live response-team board, evacuation alerts and muster tracking for hotel operations.",
    role: "Product & full-stack engineering", result: "Live at a premium hotel",
    challenge: "Teams need a clear view of available responders and evacuation status during an emergency.",
    approach: "Built a live team board, one-tap evacuation alerts and a muster count to track people at the assembly point.",
  },
  {
    name: "AI Mock Interview Platform", category: "AI · Full-stack SaaS", image: "/img/1552664730-d307ca884978.webp",
    live: "https://interviewai-web-h2ht.onrender.com", repo: "https://github.com/sagarkadam7/mock-interview-ai",
    summary: "Job-specific technical interviews with Gemini, scoring and PDF reports.",
  },
  {
    name: "Automated Media Pipeline", category: "Generative AI · Automation", image: "/img/pipeline-yt.svg",
    repo: "https://github.com/sagarkadam7", summary: "A script-to-video workflow with voiceover, AI avatars and human approval before YouTube publishing.",
  },
  {
    name: "React Commerce", category: "Commerce · React", image: "/img/1556742502-ec7c0e9f34b1.webp",
    live: "https://react-commerce-rose.vercel.app", repo: "https://github.com/sagarkadam7/React-commerce",
    summary: "A responsive storefront with product browsing and a working cart.",
  },
  {
    name: "Projects List", category: "Developer tools · React", image: "/img/1498050108023-c5249f4df085.webp",
    live: "https://projectslist-nine.vercel.app", repo: "https://github.com/sagarkadam7/projects-list",
    summary: "A single-page hub for public repositories and live demos.",
  },
  {
    name: "Learning Platform", category: "Education · React", image: "/img/1516321318423-f06f85e504b3.webp",
    live: "https://learning-bay-ten.vercel.app", repo: "https://github.com/sagarkadam7/learning",
    summary: "A responsive learning interface designed to make course content easy to find and read.",
  },
];

export const roles = [
  {
    company: "Think Health Care & Safety", role: "AI Full Stack Engineer", period: "Present",
    description: "Lead product and engineering across six products, from business scoping and architecture through delivery and production ownership.",
    tools: ["Product leadership", "Agentic AI", "Next.js", "SaaS"],
  },
  {
    company: "SageAlpha.ai", role: "Full Stack & AI Developer Intern", period: "Previous role",
    description: "Built Call IQ across the React frontend, backend APIs and agent workflows for live call insights and follow-ups on Azure.",
    tools: ["React", "Agentic AI", "Azure"],
  },
  {
    company: "Scalefull Technologies", role: "React Intern", period: "Internship",
    description: "Built responsive React screens and reusable interface components for the team.",
    tools: ["React", "JavaScript", "CSS"],
  },
  {
    company: "GirlScript Summer of Code", role: "Open Source Contributor", period: "2025",
    description: "Fixed bugs and improved frontend code through GitHub pull requests and reviews.",
    tools: ["Open source", "GitHub", "Frontend"],
  },
];

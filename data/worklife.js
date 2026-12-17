// Work life, shown on Home. Newest first; the first role opens by default.
// points: optional list of { k: bold label, t: sentence }, shown as bullets under text.
// logo: a small square company logo ("" shows the first letter instead).
// line: optional one-liner shown under the role on Home ("" or missing = title and dates only).
// Text is condensed from your APM resume (Nov 2026). Rewrite it in your own voice:
// a portfolio can say what you enjoyed or learned, not just what you shipped.
window.WORK_LIFE_INTRO = [
  "Besides working at ToolJet, I have pursued various professional roles that have shaped my skills and expertise.",
  "“Each step in my career has been a learning experience, driving me to grow and adapt in an ever-evolving industry.”"
];

window.WORK_LIFE = [
  {
    role: "Associate Product Marketing Manager",
    company: "ToolJet",
    logo: "assets/logos/tooljet.png",
    url: "https://www.tooljet.com",
    dates: "Nov 2025 – Now",
    text: "",
    // highlights: not shown now (Home and Work life both show points).
    line: "",
    highlights: [],
    points: [
      { k: "Product Strategy & Competitor Analysis", t: "Working directly with the founder, evaluated ToolJet against competitors on build quality, speed and AI credit cost, and found product gaps through hands-on use. Presented findings to leadership and the product team, which shaped the MCP roadmap." },
      { k: "Content Ownership & Automation", t: "Own ToolJet\u2019s content across the website, blog, X, Reddit and LinkedIn, and raise docs fixes. Developed an automation flow from scratch that audits pages against every product change." },
      { k: "AEO", t: "Own how AI answers cite ToolJet: find buyer questions, see why rivals win, fix pages, write guides, retest." },
      { k: "Product Launches & GTM", t: "Coordinated cross-functional launch work for ToolJet MCP and ToolJet 4.0, including email campaigns, newsletters, Product Hunt messaging and prospect demos." },
      { k: "Developer Education", t: "Co-authored ToolJet Academy\u2019s \u201cToolJet Admin\u201d course on enterprise deployment and governance." }
    ]
  },
  {
    role: "Business Technology Analyst, R&D Innovation",
    company: "Deloitte USI",
    logo: "assets/logos/deloitte.png",
    url: "https://www.deloitte.com/in/en.html",
    dates: "Jun 2024 – Sep 2025",
    line: "Helped secure claims on over £100M of R&D spend.",
    text: "Managed UK and Belgium R&D tax credit projects in the Global Investment & Innovation team. Worked as the link between technical and tax teams, from gathering requirements to delivering client reports. Helped secure claims on over £100M of R&D spend, bringing clients over £20M in benefits."
  },
  {
    role: "Software Engineering Intern",
    company: "Eikona Tech",
    logo: "",
    url: "https://www.eikona.tech/",
    dates: "Feb – Jun 2024",
    text: "Developed employee management system for facial recognition–based attendance."
  },
  {
    role: "Software Engineering Intern",
    company: "Pegasystems",
    logo: "assets/logos/pega.png",
    url: "https://www.pega.com/",
    dates: "May – Aug 2023",
    text: "Automated timesheet reminders within org & JWT-based onboarding authentication flows (+ data scraping) for contact enrichment from ZoomInfo."
  },
  {
    role: "Software Engineering Intern",
    company: "Gieom",
    logo: "assets/logos/gieom.svg",
    url: "https://www.gieom.com/",
    dates: "May – Jun 2022",
    text: "Built web pages for a doorstep banking kiosk (part of digitization initiative)."
  }
];

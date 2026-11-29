// Work life, shown on Home. Newest first; the first role opens by default.
// points: optional list of { k: bold label, t: sentence }, shown as bullets under text.
// logo: a small square company logo ("" shows the first letter instead).
// line: optional one-liner shown under the role on Home ("" or missing = title and dates only).
// Text is condensed from your APM resume (Nov 2026). Rewrite it in your own voice:
// a portfolio can say what you enjoyed or learned, not just what you shipped.
window.WORK_LIFE_INTRO = [
  "Besides working as a DevRel Engineer, I have pursued various professional roles that have shaped my skills and expertise.",
  "“Each step in my career has been a learning experience, driving me to grow and adapt in an ever-evolving industry.”"
];

window.WORK_LIFE = [
  {
    role: "DevRel Engineer",
    company: "ToolJet",
    logo: "assets/logos/tooljet.png",
    url: "https://www.tooljet.com",
    dates: "Nov 2025 – Now",
    text: "",
    // Home shows these 3; the Work life page shows every point below.
    line: "Built an AI pipeline that took tutorials from one every 5 days to 40 in 63 days.",
    highlights: [
      "Built an AI pipeline that turns one app build into ready-to-publish tutorials. Output went from one post every 5 days to 40 in 63 days.",
      "Tested ToolJet 4.0 before launch and logged 36 bugs, 7 of them critical or high.",
      "Benchmarked ToolJet's MCP against Retool's: tool calls took 41% less time."
    ],
    points: [
      { k: "Content pipeline", t: "Built an automated AI pipeline that turns one app build into ready-to-publish tutorials for multiple platforms, which sped up content delivery." },
      { k: "Community", t: "Posted and engaged with developers on X every day to learn what our target users need." },
      { k: "Competitor research", t: "Studied Lovable, Replit, Retool, Softr and ServiceNow to see where ToolJet stood on build speed, token use and cost. Helped close the gaps this found." },
      { k: "Pricing research", t: "Compared what the same AI credit budget can build on Lovable, Replit, Retool and Superblocks, using a real test app on each." },
      { k: "Product testing", t: "Tested ToolJet in depth and against competitors, and reported product gaps. Several have since been fixed." },
      { k: "MCP feedback", t: "Suggested features based on early versions of ToolJet's MCP. Some are now on the roadmap." },
      { k: "Product strategy", t: "Researched how ToolJet could get listed in AI tool marketplaces such as Cursor, GitHub Copilot and Microsoft Copilot, and mapped each platform's application steps." },
      { k: "SEO and AEO", t: "Improved how ToolJet content shows up in search engines and AI answers." },
      { k: "Launch", t: "Designed the ToolJet 4.0 launch email campaigns, wrote the newsletter, and worked with the designer on launch posters." },
      { k: "Academy", t: "Co-wrote the ToolJet Admin course on enterprise deployment, infrastructure and security with other DevRels." }
    ]
  },
  {
    role: "Business Technology Analyst, R&D Innovation",
    company: "Deloitte USI",
    logo: "assets/logos/deloitte.png",
    url: "",
    dates: "Jun 2024 – Sep 2025",
    line: "Helped secure claims on over £100M of R&D spend.",
    text: "Managed UK and Belgium R&D tax credit projects in the Global Investment & Innovation team. Worked as the link between technical and tax teams, from gathering requirements to delivering client reports. Helped secure claims on over £100M of R&D spend, bringing clients over £20M in benefits."
  },
  {
    role: "Software Developer Intern",
    company: "Eikona Tech",
    logo: "",
    url: "",
    dates: "Feb – Jun 2024",
    text: "Assisted in developing an employee management system for facial recognition–based attendance and shift management."
  },
  {
    role: "Software Engineering Intern",
    company: "Pegasystems",
    logo: "assets/logos/pega.png",
    url: "",
    dates: "May – Aug 2023",
    text: "Automated timesheet reminders and onboarding scripts using Python, reducing manual follow-ups. Automated JWT-based onboarding authentication flows (+ data scraping) for contact enrichment from ZoomInfo."
  },
  {
    role: "Project Intern",
    company: "Gieom",
    logo: "assets/logos/gieom.svg",
    url: "https://www.gieom.com/",
    dates: "May – Jun 2022",
    text: "Built web pages for a doorstep banking kiosk, part of a push to bring bank services online."
  }
];

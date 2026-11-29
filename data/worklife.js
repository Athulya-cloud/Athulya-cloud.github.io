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
    // highlights: not shown now (Home and Work life both show points).
    line: "Built an AI pipeline that took tutorials from one every 5 days to 40 in 63 days.",
    highlights: [
      "Built an AI pipeline that turns one app build into ready-to-publish tutorials. Output went from one post every 5 days to 40 in 63 days.",
      "Tested ToolJet 4.0 before launch and logged 36 bugs, 7 of them critical or high.",
      "Benchmarked ToolJet's MCP against Retool's: tool calls took 41% less time."
    ],
    points: [
      { k: "Product discovery & competitive intelligence", t: "Evaluated ToolJet against competing low-code platforms and AI app builders on app build quality, development speed, AI token use and cost, including AI credit benchmarking across platforms. Presented the findings to leadership and the product team, covering product strengths, gaps and opportunities." },
      { k: "Voice of customer & product strategy", t: "Found product gaps through hands-on use, competitive analysis and developer community engagement. Shared recommendations with the product team that contributed to product improvements and shaped the MCP feature roadmap. Evaluated distribution across 9 AI-tool marketplaces and identified the product and licensing changes needed to submit." },
      { k: "Product quality & release management", t: "Led pre-release validation of ToolJet 4.0 across the React Builder, the Visual Builder and MCP. Set bug severity guidelines and go/no-go criteria, and uncovered a large number of functional defects and usability issues before launch." },
      { k: "Product growth & user activation", t: "Improved ToolJet's content discoverability through SEO and AEO. Set up an onboarding email journey for new ToolJet Cloud users to improve product discovery and activation. Built an AI content pipeline with n8n, Python and Claude Code that produced 40 tutorials in 9 weeks and tripled publishing velocity." },
      { k: "Go-to-market & developer education", t: "Coordinated cross-functional launch work for ToolJet MCP and ToolJet 4.0, including email campaigns, newsletters, Product Hunt messaging and prospect demos. Co-authored the ToolJet Academy \u201cToolJet Admin\u201d course on enterprise deployment, infrastructure and governance." }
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

import showcaseLeads from "./showcase-leads.json";

export type ModuleId = "marketing" | "development" | "relationship" | "sales" | "care";
export type RecordKind =
  | "prospect"
  | "contact"
  | "opportunity"
  | "customer"
  | "request"
  | "campaign"
  | "content"
  | "task"
  | "renewal";
export type Priority = "High" | "Medium" | "Low";

export interface BusinessRecord {
  id: string;
  kind: RecordKind;
  title: string;
  organization: string;
  subtitle: string;
  status: string;
  owner: string;
  due: string;
  priority: Priority;
  amount: number;
  module: ModuleId;
  contact: string;
  lead?: (typeof showcaseLeads)[number];
}

const companies = [
  "Apex Industrial Solutions",
  "Lone Star Components",
  "Cedar Ridge Manufacturing",
  "Northstar Logistics",
  "Meridian Controls",
  "Prairie State Equipment",
  "Brightline Packaging",
  "Redwood Supply Co.",
  "Summit Process Systems",
  "Ironwood Fabrication",
  "Bluebonnet Energy",
  "Clearwater Distribution",
  "Pioneer Industrial Group",
  "Westward Automation",
  "Atlas Field Services",
];

const people = [
  "Maya Chen",
  "Jordan Blake",
  "Elena Ramirez",
  "Marcus Thompson",
  "Priya Shah",
  "Daniel Foster",
  "Olivia Brooks",
  "Ethan Miller",
  "Sofia Patel",
  "Noah Williams",
  "Ava Johnson",
  "Lucas Bennett",
  "Grace Kim",
  "Liam Carter",
  "Isabella Reed",
];

const priorities: Priority[] = ["High", "Medium", "Low"];
const dueDates = ["Today", "Tomorrow", "Dec 18", "Dec 20", "Dec 22", "Jan 05"];

function makeRecords(
  kind: RecordKind,
  module: ModuleId,
  titles: string[],
  statuses: string[],
  subtitles: string[],
  amountBase = 0,
): BusinessRecord[] {
  return titles.map((title, index) => ({
    id: `${kind}-${String(index + 1).padStart(2, "0")}`,
    kind,
    title,
    organization: companies[index % companies.length] ?? "Apex Industrial Solutions",
    subtitle: subtitles[index % subtitles.length] ?? "Business follow-up",
    status: statuses[index % statuses.length] ?? "Open",
    owner: ["Armando Rodriguez", "Taylor Reed", "Sam Rivera", "Jamie Park"][index % 4] ?? "Armando Rodriguez",
    due: dueDates[index % dueDates.length] ?? "Dec 20",
    priority: priorities[index % priorities.length] ?? "Medium",
    amount: amountBase > 0 ? amountBase + index * 2750 : 0,
    module,
    contact: people[index % people.length] ?? "Maya Chen",
  }));
}

export const initialRecords: BusinessRecord[] = [
  ...showcaseLeads.flatMap((lead, index): BusinessRecord[] => {
    const shared = {
      organization: lead["Business Name"],
      subtitle: lead["Lead Description"] ?? "No description supplied",
      status: lead["Status"],
      owner: lead["Assign To"],
      due: "Not specified",
      priority: "Medium" as const,
      amount: 0,
      contact: lead["Contact Person Name"],
      lead,
    };
    return [
      { ...shared, id: `showcase-prospect-${index + 1}`, kind: "prospect", module: "development", title: lead["Business Name"] },
      { ...shared, id: `showcase-contact-${index + 1}`, kind: "contact", module: "relationship", title: lead["Contact Person Name"] },
    ];
  }),
  ...makeRecords(
    "opportunity",
    "sales",
    [
      "Plant floor automation",
      "Customer service transformation",
      "Q1 operations assessment",
      "Supplier portal implementation",
      "Distribution visibility program",
      "Quality workflow redesign",
      "Maintenance analytics pilot",
      "Expansion planning engagement",
    ],
    ["Discovery", "Qualified", "Proposal Sent", "Negotiation", "New Inquiry", "Solution Proposed", "Won", "Discovery"],
    ["Discovery call · Dec 19", "Proposal review requested", "Decision expected this month", "Scope confirmation needed"],
    18500,
  ),
  ...makeRecords(
    "customer",
    "care",
    [
      "Apex Industrial Solutions",
      "Lone Star Components",
      "Cedar Ridge Manufacturing",
      "Northstar Logistics",
      "Meridian Controls",
      "Prairie State Equipment",
      "Brightline Packaging",
      "Redwood Supply Co.",
    ],
    ["Healthy", "Healthy", "At risk", "Healthy", "Expansion ready", "Healthy", "Onboarding", "Needs attention"],
    ["Growth account · $86k ARR", "Partner since 2023", "Renewal in 45 days", "New service engagement"],
  ),
  ...makeRecords(
    "request",
    "care",
    [
      "Update inventory sync rules",
      "Invoice reconciliation question",
      "Add two warehouse locations",
      "Quarterly service review",
      "Mobile access issue",
      "Revise delivery notifications",
      "Training for new supervisors",
      "Report export request",
      "Review renewal scope",
      "Investigate order status delay",
    ],
    ["In progress", "Waiting on customer", "New", "In progress", "Escalated"],
    ["Service request · 2h ago", "Response promised by 3pm", "Assigned to customer success", "Awaiting product clarification"],
  ),
  ...makeRecords(
    "campaign",
    "marketing",
    [
      "Operations leaders roundtable",
      "The resilient supply chain",
      "Q1 modernization briefing",
      "Texas manufacturing outlook",
      "Customer story: Cedar Ridge",
      "Process improvement checklist",
      "Field service leaders breakfast",
      "Automation readiness guide",
    ],
    ["In progress", "Scheduled", "Draft", "Completed", "Needs review"],
    ["Integrated campaign · 4 channels", "Newsletter · 1,840 subscribers", "LinkedIn series · 6 posts", "Event · Austin, TX"],
  ),
  ...makeRecords(
    "content",
    "marketing",
    [
      "A practical guide to plant modernization",
      "Q1 operations newsletter",
      "Customer story: Meridian Controls",
      "Supply chain resilience checklist",
      "Why maintenance visibility matters",
      "Texas manufacturing outlook 2027",
      "Roundtable invitation · operations leaders",
      "Service overview: process improvement",
      "Five questions for your next vendor review",
      "Field notes: reducing unplanned downtime",
      "New year, clearer operations",
      "Apex customer success snapshot",
      "Operations leader interview series",
      "From pilot to plant-wide adoption",
      "Quarterly market pulse",
    ],
    ["Ready for review", "Draft", "Approved", "Scheduled", "Needs edits"],
    ["Article · Website", "Newsletter · Email", "Customer story · Website", "Social post · LinkedIn"],
  ),
  ...makeRecords(
    "task",
    "relationship",
    [
      "Send Maya the supplier benchmark",
      "Confirm Cedar Ridge review agenda",
      "Follow up with Jordan after introduction",
      "Share plant modernization briefing",
      "Prepare Apex quarterly review",
      "Check in with Elena on hiring plan",
      "Confirm proposal review with Marcus",
      "Send event invitation to Priya",
      "Review open commitments from last week",
      "Reconnect with dormant accounts",
    ],
    ["Overdue", "Today", "Today", "Upcoming", "Today"],
    ["Relationship follow-up", "Customer review", "Sales next step", "Commitment · promised last Thursday"],
  ),
  ...makeRecords(
    "renewal",
    "care",
    [
      "Apex annual service agreement",
      "Cedar Ridge process support",
      "Northstar advisory retainer",
      "Meridian controls support",
      "Prairie State operations review",
    ],
    ["In 30 days", "In 45 days", "In 60 days", "In 75 days", "In 90 days"],
    ["Renewal decision due Jan 15", "Scope review scheduled", "Customer health: healthy"],
  ),
];

export const moduleCopy: Record<ModuleId, { label: string; shortLabel: string; description: string }> = {
  marketing: {
    label: "Marketing & Communications",
    shortLabel: "Marketing",
    description: "Build credibility and turn useful content into better business conversations.",
  },
  development: {
    label: "Business Development",
    shortLabel: "Business Development",
    description: "Research the right accounts, find a path in, and qualify the opportunity.",
  },
  relationship: {
    label: "Relationship Management",
    shortLabel: "Relationships",
    description: "Remember the details, keep your commitments, and stay meaningfully connected.",
  },
  sales: {
    label: "Sales Force",
    shortLabel: "Sales",
    description: "Move confirmed customer needs toward clear decisions and confident handoffs.",
  },
  care: {
    label: "Customer Care & Growth",
    shortLabel: "Customer Care",
    description: "Deliver reliable follow-through and find thoughtful ways to grow each account.",
  },
};

export const modulePages: Record<ModuleId, string[]> = {
  marketing: [
    "Marketing Dashboard",
    "Marketing Strategy & Planning",
    "Brand & Messaging",
    "Content Studio",
    "Website Content",
    "SEO Management",
    "Social Media",
    "Email Marketing",
    "Campaign Management",
    "Public Relations",
    "Events & Promotions",
    "Market Research",
    "Performance & Analytics",
  ],
  development: [
    "Business Development Dashboard",
    "Target Markets",
    "Company Research",
    "Account Intelligence",
    "Prospect Database",
    "Decision Makers",
    "Opportunity Research",
    "Prospecting",
    "Introductions",
    "Lead Qualification",
    "Opportunity Pipeline",
    "Market Intelligence",
    "Reports",
  ],
  relationship: [
    "Relationship Dashboard",
    "Contact Directory",
    "Relationship Intelligence",
    "Relationship Classification",
    "Meetings & Conversations",
    "Commitments",
    "Follow-Up Management",
    "Relationship History",
    "Top of Mind",
    "News & Content Sharing",
    "LinkedIn & Social Support",
    "Events & Invitations",
    "Dormant Relationships",
    "Relationship Reviews",
  ],
  sales: [
    "Sales Dashboard",
    "Sales Inquiries",
    "Customer Discovery",
    "Requirements",
    "Opportunities",
    "Sales Pipeline",
    "Proposals & Quotations",
    "Follow-Ups",
    "Objections & Concerns",
    "Commitments",
    "Purchase Decisions",
    "Sales Performance",
    "Post-Sale Handoff",
  ],
  care: [
    "Customer Care Dashboard",
    "Customer Directory",
    "Onboarding",
    "Customer Communication",
    "Service Requests",
    "Issue Management",
    "Service Commitments",
    "Resolution Tracking",
    "Customer Feedback",
    "Unmet Needs",
    "Renewals & Contracts",
    "Repeat Purchases",
    "Account Growth",
    "Retention",
    "Reports",
  ],
};

export const activityItems = [
  { title: "Discovery call completed", detail: "Marcus Thompson · Lone Star Components", time: "18 min ago", module: "sales" as ModuleId },
  { title: "Campaign inquiry received", detail: "Q1 modernization briefing · Meridian Controls", time: "52 min ago", module: "marketing" as ModuleId },
  { title: "Commitment marked complete", detail: "Send supplier benchmark · Maya Chen", time: "2 hours ago", module: "relationship" as ModuleId },
  { title: "New account qualified", detail: "Northstar Logistics · 82% fit", time: "Yesterday", module: "development" as ModuleId },
  { title: "Service request updated", detail: "Inventory sync rules · Apex Industrial", time: "Yesterday", module: "care" as ModuleId },
];

export function recordSearchText(record: BusinessRecord): string {
  return [record.title, record.organization, record.contact, record.owner, record.status, record.subtitle,
    ...Object.values(record.lead ?? {})].join(" ").toLowerCase();
}

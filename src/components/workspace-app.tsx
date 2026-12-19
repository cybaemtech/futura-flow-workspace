import { useMemo, useState, type DragEvent, type FormEvent } from "react";

import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock3,
  FileText,
  Filter,
  Handshake,
  Headphones,
  HelpCircle,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Megaphone,
  MoreHorizontal,
  Network,
  PanelLeftClose,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Target,
  TrendingUp,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  activityItems,
  initialRecords,
  recordSearchText,
  moduleCopy,
  modulePages,
  type BusinessRecord,
  type ModuleId,
  type Priority,
  type RecordKind,
} from "@/data/mock-data";

const moduleIcons: Record<ModuleId, LucideIcon> = {
  marketing: Megaphone,
  development: Target,
  relationship: Network,
  sales: BriefcaseBusiness,
  care: Headphones,
};

const moduleColors: Record<ModuleId, { text: string; soft: string; line: string; dot: string }> = {
  marketing: { text: "text-marketing", soft: "bg-marketing/10", line: "border-marketing", dot: "bg-marketing" },
  development: { text: "text-development", soft: "bg-development/10", line: "border-development", dot: "bg-development" },
  relationship: { text: "text-relationship", soft: "bg-relationship/10", line: "border-relationship", dot: "bg-relationship" },
  sales: { text: "text-sales", soft: "bg-sales/10", line: "border-sales", dot: "bg-sales" },
  care: { text: "text-care", soft: "bg-care/10", line: "border-care", dot: "bg-care" },
};

const kindByModule: Record<ModuleId, RecordKind> = {
  marketing: "campaign",
  development: "prospect",
  relationship: "contact",
  sales: "opportunity",
  care: "request",
};

const pipelineStages = [
  "New Inquiry",
  "Discovery",
  "Qualified",
  "Solution Proposed",
  "Proposal Sent",
  "Negotiation",
  "Won",
  "Lost",
];

const workspaceNav = [
  { label: "Overview", icon: LayoutDashboard, destination: "overview" },
  { label: "My Workspace", icon: CheckCheck, destination: "tasks" },
  { label: "All Solutions", icon: Sparkles, destination: "solutions" },
] as const;

const sharedNav = [
  { label: "Tasks & Activities", icon: CalendarDays, page: "Tasks & Activities" },
  { label: "Notifications", icon: Bell, page: "Notifications" },
  { label: "Reports & Analytics", icon: BarChart3, page: "Reports & Analytics" },
  { label: "Settings", icon: Settings2, page: "Settings" },
] as const;

type Destination = ModuleId | "overview" | "workspace" | "solutions";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function recordKindForPage(page: string, module: ModuleId | null): RecordKind {
  const normalized = page.toLowerCase();
  if (normalized.includes("task") || normalized.includes("commitment") || normalized.includes("follow-up")) return "task";
  if (normalized.includes("content") || normalized.includes("website") || normalized.includes("brand") || normalized.includes("seo")) return "content";
  if (normalized.includes("campaign") || normalized.includes("social") || normalized.includes("email") || normalized.includes("event") || normalized.includes("public relation") || normalized.includes("marketing strategy")) return "campaign";
  if (normalized.includes("service request") || normalized.includes("issue") || normalized.includes("resolution") || normalized.includes("unmet need") || normalized.includes("customer communication")) return "request";
  if (normalized.includes("renewal") || normalized.includes("contract") || normalized.includes("repeat purchase")) return "renewal";
  if (normalized.includes("customer directory") || normalized.includes("onboarding") || normalized.includes("retention") || normalized.includes("account growth") || normalized.includes("customer feedback")) return "customer";
  if (normalized.includes("contact") || normalized.includes("relationship") || normalized.includes("meeting") || normalized.includes("dormant") || normalized.includes("top of mind") || normalized.includes("social support") || normalized.includes("invitation") || normalized.includes("news & content")) return "contact";
  if (normalized.includes("prospect") || normalized.includes("company") || normalized.includes("target") || normalized.includes("account intelligence") || normalized.includes("decision maker") || normalized.includes("introduction") || normalized.includes("qualification") || normalized.includes("market intelligence") || normalized.includes("opportunity research") || normalized.includes("prospecting")) return "prospect";
  if (normalized.includes("opportunit") || normalized.includes("sales") || normalized.includes("proposal") || normalized.includes("purchase decision") || normalized.includes("inquiry") || normalized.includes("handoff") || normalized.includes("objection") || normalized.includes("requirement")) return "opportunity";
  if (module) return kindByModule[module];
  return "task";
}

function StatusBadge({ status }: { status: string }) {
  const value = status.toLowerCase();
  const tone = value.includes("won") || value.includes("healthy") || value.includes("approved") || value.includes("complete") || value.includes("active")
    ? "status-good"
    : value.includes("overdue") || value.includes("escalated") || value.includes("risk") || value.includes("attention") || value.includes("lost")
      ? "status-alert"
      : value.includes("draft") || value.includes("new") || value.includes("inquiry")
        ? "status-neutral"
        : "status-progress";
  return <span className={`status-badge ${tone}`}>{status}</span>;
}

function PriorityIndicator({ priority }: { priority: Priority }) {
  const tone = priority === "High" ? "priority-high" : priority === "Low" ? "priority-low" : "priority-medium";
  return <span className={`priority-indicator ${tone}`}><span />{priority}</span>;
}

function Avatar({ name, size = "normal" }: { name: string; size?: "normal" | "small" }) {
  return <span className={`profile-avatar ${size === "small" ? "profile-avatar-small" : ""}`} aria-label={name}>{initials(name)}</span>;
}

function MetricCard({
  label,
  value,
  trend,
  icon: Icon,
  accent,
  note,
}: {
  label: string;
  value: string;
  trend: string;
  icon: LucideIcon;
  accent: string;
  note: string;
}) {
  return (
    <div className="metric-card">
      <div className="metric-card-top">
        <span className="metric-label">{label}</span>
        <span className={`metric-icon ${accent}`}><Icon size={17} strokeWidth={1.8} /></span>
      </div>
      <div className="metric-value-row"><strong>{value}</strong><span className="metric-trend"><ArrowUpRight size={13} />{trend}</span></div>
      <div className="metric-note">{note}</div>
    </div>
  );
}

function SectionHeading({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {action && <button className="text-action" onClick={onAction}>{action}<ArrowRight size={14} /></button>}
    </div>
  );
}

function OverviewDashboard({ records, goTo }: { records: BusinessRecord[]; goTo: (destination: Destination, page?: string) => void }) {
  const openTasks = records.filter((record) => record.kind === "task" && record.status !== "Completed");
  const opportunities = records.filter((record) => record.kind === "opportunity");
  const openRequests = records.filter((record) => record.kind === "request" && record.status !== "Resolved");
  const modules = Object.keys(moduleCopy) as ModuleId[];
  const lifecycle = [
    { label: "Marketing", count: "1,284", detail: "audience reached", module: "marketing" as ModuleId, width: "91%" },
    { label: "Development", count: String(records.filter((record) => record.kind === "prospect").length), detail: "showcase accounts", module: "development" as ModuleId, width: "72%" },
    { label: "Relationships", count: "34", detail: "warm connections", module: "relationship" as ModuleId, width: "58%" },
    { label: "Sales", count: String(opportunities.length + 17), detail: "active opportunities", module: "sales" as ModuleId, width: "44%" },
    { label: "Customer Care", count: "42", detail: "active accounts", module: "care" as ModuleId, width: "32%" },
  ];
  const moduleMetrics: Record<ModuleId, { metric: string; value: string; pending: string }> = {
    marketing: { metric: "Campaign engagement", value: "8.4%", pending: "3 approvals" },
    development: { metric: "Qualified prospects", value: "24", pending: "6 follow-ups" },
    relationship: { metric: "Priority connections", value: "38", pending: "4 commitments" },
    sales: { metric: "Pipeline value", value: "$428k", pending: "5 next steps" },
    care: { metric: "Customer health", value: "92%", pending: "3 requests" },
  };
  return (
    <div className="page-stack">
      <div className="welcome-row">
        <div><p className="eyebrow">TUESDAY, DECEMBER 15, 2026</p><h1>Good morning, Armando</h1><p className="page-intro">Synthetic showcase: 150 uploaded leads from the USA and Mexico. All actions are local; other analytics are illustrative.</p></div>
        <label className="date-filter"><CalendarDays size={15} /><select aria-label="Dashboard date range" defaultValue="30"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select><ChevronDown size={14} /></label>
      </div>

      <section className="metric-grid" aria-label="Business performance">
        <MetricCard label="Showcase prospects" value={String(records.filter((record) => record.kind === "prospect").length)} trend="12.8%" note="vs. previous month" icon={Target} accent="metric-indigo" />
        <MetricCard label="Qualified opportunities" value={String(opportunities.length + 17)} trend="8.2%" note="across the pipeline" icon={BriefcaseBusiness} accent="metric-amber" />
        <MetricCard label="Sales pipeline" value="$428k" trend="14.6%" note="weighted opportunity value" icon={TrendingUp} accent="metric-green" />
        <MetricCard label="Open requests" value={String(openRequests.length + 12)} trend="3.1%" note="4 need a response today" icon={Headphones} accent="metric-teal" />
        <MetricCard label="Upcoming renewals" value="5" trend="Next 90 days" note="2 require a check-in" icon={CalendarDays} accent="metric-rose" />
        <MetricCard label="Marketing inquiries" value="32" trend="18.4%" note="this month · 9 qualified" icon={Megaphone} accent="metric-blue" />
      </section>

      <section className="dashboard-grid dashboard-grid-main">
        <div className="panel lifecycle-panel">
          <div className="panel-heading-row"><div><p className="eyebrow">CONNECTED WORKFLOWS</p><h2>Business lifecycle</h2></div><button className="icon-button" aria-label="Business lifecycle options" onClick={() => toast.message("Lifecycle view is ready to explore.")}><MoreHorizontal size={18} /></button></div>
          <p className="panel-subtitle">A single view from first conversation to long-term customer growth.</p>
          <div className="lifecycle-list">
            {lifecycle.map((stage, index) => {
              const colors = moduleColors[stage.module];
              const Icon = moduleIcons[stage.module];
              return <button className="lifecycle-stage" key={stage.module} onClick={() => goTo(stage.module, modulePages[stage.module][0] ?? "Dashboard")}>
                <span className={`lifecycle-icon ${colors.soft} ${colors.text}`}><Icon size={17} /></span>
                <span className="lifecycle-stage-copy"><span className="lifecycle-label-row"><strong>{stage.label}</strong><span>{stage.count}</span></span><span className="lifecycle-bar"><span className={colors.dot} style={{ width: stage.width }} /></span><small>{stage.detail}</small></span>
                {index < lifecycle.length - 1 && <ArrowRight className="lifecycle-arrow" size={14} />}
              </button>;
            })}
          </div>
          <div className="lifecycle-footer"><span><span className="legend-dot legend-green" /> Marketing → customer journey</span><button className="text-action" onClick={() => goTo("development", "Business Development Dashboard")}>Explore lifecycle<ArrowRight size={14} /></button></div>
        </div>

        <div className="panel priority-panel">
          <div className="panel-heading-row"><div><p className="eyebrow">YOUR NEXT BEST ACTIONS</p><h2>Priority action centre</h2></div><span className="count-pill">{Math.min(openTasks.length + 3, 8)} items</span></div>
          <div className="priority-list">
            {records.filter((record) => record.kind === "task").slice(0, 4).map((record, index) => <button className="priority-row" key={record.id} onClick={() => goTo(record.module, modulePages[record.module][0] ?? "Dashboard")}>
              <span className={`priority-mark ${index === 0 ? "priority-mark-alert" : ""}`}>{index === 0 ? <CircleAlert size={16} /> : <Clock3 size={16} />}</span>
              <span className="priority-copy"><strong>{record.title}</strong><small>{record.contact} · {record.organization}</small></span>
              <span className="priority-due">{record.due}</span>
            </button>)}
            <button className="priority-row" onClick={() => goTo("care", "Renewals & Contracts")}><span className="priority-mark priority-mark-care"><CalendarDays size={16} /></span><span className="priority-copy"><strong>Apex service agreement renewal</strong><small>Apex Industrial Solutions · customer care</small></span><span className="priority-due">Jan 15</span></button>
          </div>
          <button className="panel-bottom-link" onClick={() => goTo("workspace", "Tasks & Activities")}>View all actions<ArrowRight size={14} /></button>
        </div>
      </section>

      <section className="panel module-performance">
        <div className="panel-heading-row"><div><p className="eyebrow">FIVE CONNECTED PRODUCTS</p><h2>Module performance</h2></div><span className="live-indicator"><span /> This month</span></div>
        <div className="module-card-grid">
          {modules.map((module) => {
            const Icon = moduleIcons[module];
            const color = moduleColors[module];
            const metric = moduleMetrics[module];
            return <button className="module-summary-card" key={module} onClick={() => goTo(module, modulePages[module][0] ?? "Dashboard")}>
              <span className={`module-summary-icon ${color.soft} ${color.text}`}><Icon size={17} /></span><ArrowUpRight className="module-open-icon" size={15} />
              <span className="module-summary-title">{moduleCopy[module].shortLabel}</span><strong className="module-summary-value">{metric.value}</strong><span className="module-summary-metric">{metric.metric}</span><span className={`module-summary-pending ${color.text}`}><span className={color.dot} />{metric.pending}</span>
            </button>;
          })}
        </div>
      </section>

      <section className="dashboard-grid dashboard-grid-lower">
        <div className="panel activity-panel">
          <SectionHeading title="Recent activity" action="View activity" onAction={() => goTo("workspace", "Tasks & Activities")} />
          <div className="activity-feed">
            {activityItems.map((item, index) => {
              const color = moduleColors[item.module];
              const Icon = moduleIcons[item.module];
              return <button className="activity-row" key={item.title} onClick={() => goTo(item.module, modulePages[item.module][0] ?? "Dashboard")}><span className={`activity-icon ${color.soft} ${color.text}`}><Icon size={15} /></span><span className="activity-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><span className="activity-time">{item.time}</span>{index < activityItems.length - 1 && <span className="activity-line" />}</button>;
            })}
          </div>
        </div>
        <div className="panel insight-panel">
          <div className="panel-heading-row"><div><p className="eyebrow">SIGNALS WORTH A LOOK</p><h2>Business insights</h2></div><span className="insight-spark"><Sparkles size={16} /></span></div>
          <div className="insight-list">
            <button onClick={() => goTo("development", "Prospect Database")}><span className="insight-number">01</span><span><strong>8 prospects are showing active buying signals</strong><small>3 have a warm introduction path</small></span><ArrowRight size={14} /></button>
            <button onClick={() => goTo("care", "Account Growth")}><span className="insight-number">02</span><span><strong>Meridian Controls may be ready to expand</strong><small>New facility announcement · 2 days ago</small></span><ArrowRight size={14} /></button>
            <button onClick={() => goTo("marketing", "Performance & Analytics")}><span className="insight-number">03</span><span><strong>Modernization briefing is driving conversations</strong><small>9 inquiries · 4 qualified this month</small></span><ArrowRight size={14} /></button>
          </div>
        </div>
      </section>
    </div>
  );
}

function ModuleDashboard({ module, records, onNavigate, onCreate }: { module: ModuleId; records: BusinessRecord[]; onNavigate: (page: string) => void; onCreate: () => void }) {
  const config = moduleCopy[module];
  const Icon = moduleIcons[module];
  const moduleRecords = records.filter((record) => record.module === module);
  const kindRecords = records.filter((record) => record.kind === kindByModule[module]);
  const tasks = records.filter((record) => record.kind === "task" && record.module === module);
  const topStats: Record<ModuleId, Array<{ label: string; value: string; note: string; icon: LucideIcon }>> = {
    marketing: [
      { label: "Active campaigns", value: "8", note: "3 need approval", icon: Megaphone },
      { label: "Content in review", value: "6", note: "2 scheduled this week", icon: FileText },
      { label: "New inquiries", value: "32", note: "+18% this month", icon: MessageCircle },
      { label: "Audience engagement", value: "8.4%", note: "+1.2% vs. last month", icon: TrendingUp },
    ],
    development: [
      { label: "Target accounts", value: String(kindRecords.length), note: "Synthetic showcase records", icon: Target },
      { label: "Researched", value: "54", note: "63% coverage", icon: Search },
      { label: "Qualified prospects", value: "24", note: "6 follow-ups due", icon: CircleCheck },
      { label: "Introductions", value: "9", note: "3 awaiting a reply", icon: Handshake },
    ],
    relationship: [
      { label: "Known contacts", value: String(kindRecords.length), note: "Synthetic showcase records", icon: UsersRound },
      { label: "Priority relationships", value: "38", note: "92% recently touched", icon: Network },
      { label: "Due follow-ups", value: "7", note: "2 overdue", icon: CalendarDays },
      { label: "Open commitments", value: "4", note: "All with an owner", icon: Check },
    ],
    sales: [
      { label: "Open opportunities", value: "18", note: "5 need a next step", icon: BriefcaseBusiness },
      { label: "Qualified pipeline", value: "$428k", note: "+14.6% this month", icon: TrendingUp },
      { label: "Proposals shared", value: "7", note: "3 awaiting a decision", icon: FileText },
      { label: "Won this quarter", value: "6", note: "$126k closed value", icon: CircleCheck },
    ],
    care: [
      { label: "Active customers", value: "42", note: "3 onboarding", icon: UsersRound },
      { label: "Open requests", value: "10", note: "2 high priority", icon: Headphones },
      { label: "Renewals ahead", value: "5", note: "Next 90 days", icon: CalendarDays },
      { label: "Customer health", value: "92%", note: "+4% this quarter", icon: TrendingUp },
    ],
  };
  const featured = moduleRecords.slice(0, 4);
  const topPages = modulePages[module].slice(1, 5);
  return (
    <div className="page-stack">
      <div className="module-welcome">
        <div className={`module-welcome-icon ${moduleColors[module].soft} ${moduleColors[module].text}`}><Icon size={20} /></div>
        <div><p className="eyebrow">FUTURA-it BUSINESS MODULE</p><h1>{config.shortLabel}</h1><p className="page-intro">{config.description} Analytics are illustrative showcase figures.</p></div>
        <button className="button-primary module-create" onClick={onCreate}><Plus size={16} />Create new</button>
      </div>
      <div className="module-stat-grid">
        {topStats[module].map((stat, index) => <MetricCard key={stat.label} {...stat} trend={index === 1 ? "This month" : "On track"} accent={moduleColors[module].soft + " " + moduleColors[module].text} />)}
      </div>
      <div className="dashboard-grid module-dash-grid">
        <div className="panel module-focus-panel">
          <div className="panel-heading-row"><div><p className="eyebrow">WORK QUEUE</p><h2>{module === "care" ? "Needs attention" : module === "relationship" ? "Next best follow-ups" : "Recent work"}</h2></div><button className="text-action" onClick={() => onNavigate(modulePages[module][1] ?? modulePages[module][0] ?? "Dashboard")}>Open workspace<ArrowRight size={14} /></button></div>
          <div className="module-record-list">
            {(featured.length ? featured : kindRecords.slice(0, 4)).map((record) => <button key={record.id} className="module-record-row" onClick={() => onNavigate(modulePages[module][1] ?? modulePages[module][0] ?? "Dashboard")}><span className={`record-leading-icon ${moduleColors[module].soft} ${moduleColors[module].text}`}>{module === "care" ? <Headphones size={16} /> : module === "sales" ? <BriefcaseBusiness size={16} /> : module === "relationship" ? <UsersRound size={16} /> : module === "marketing" ? <FileText size={16} /> : <Target size={16} />}</span><span className="module-record-copy"><strong>{record.title}</strong><small>{record.organization} · {record.subtitle}</small></span><StatusBadge status={record.status} /><ArrowRight size={14} className="subtle-icon" /></button>)}
          </div>
        </div>
        <div className="panel module-side-panel">
          <div className="panel-heading-row"><div><p className="eyebrow">QUICK ACCESS</p><h2>Go to a workspace</h2></div><span className={`quick-access-icon ${moduleColors[module].soft} ${moduleColors[module].text}`}><Icon size={16} /></span></div>
          <div className="quick-access-list">{topPages.map((page, index) => <button key={page} onClick={() => onNavigate(page)}><span className="quick-access-number">0{index + 1}</span><span>{page}</span><ArrowRight size={14} /></button>)}</div>
          <div className="module-task-note"><span className="task-note-icon"><Clock3 size={16} /></span><span><strong>{tasks.length + (module === "sales" ? 5 : 2)} items need a next step</strong><small>Keep important work moving.</small></span></div>
        </div>
      </div>
      <div className="panel module-health-panel"><div className="panel-heading-row"><div><p className="eyebrow">THIS MONTH</p><h2>Module at a glance</h2></div><span className="live-indicator"><span /> Sample workspace</span></div><div className="module-health-stats"><div><span>Records in this workspace</span><strong>{moduleRecords.length + (module === "relationship" ? 236 : 0)}</strong></div><div><span>Open items</span><strong>{moduleRecords.filter((record) => !["Completed", "Won", "Resolved"].includes(record.status)).length + 4}</strong></div><div><span>Activity this week</span><strong>{moduleRecords.length + 18}</strong></div><div><span>Current focus</span><strong className="focus-value">{module === "care" ? "Renewals & retention" : module === "sales" ? "Proposal follow-through" : module === "relationship" ? "Meaningful follow-ups" : module === "marketing" ? "Campaign momentum" : "Qualified introductions"}</strong></div></div></div>
    </div>
  );
}

function RecordsTable({
  records,
  title,
  query,
  onQueryChange,
  onOpen,
  onCreate,
  onComplete,
}: {
  records: BusinessRecord[];
  title: string;
  query: string;
  onQueryChange: (value: string) => void;
  onOpen: (record: BusinessRecord) => void;
  onCreate: () => void;
  onComplete?: (record: BusinessRecord) => void;
}) {
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const [sortAscending, setSortAscending] = useState(true);
  const [page, setPage] = useState(0);
  const statuses = Array.from(new Set(records.map((record) => record.status)));
  const filtered = records
    .filter((record) => statusFilter === "All statuses" || record.status === statusFilter)
    .filter((record) => priorityFilter === "All priorities" || record.priority === priorityFilter)
    .filter((record) => recordSearchText(record).includes(query.toLowerCase()))
    .sort((a, b) => sortAscending ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title));
  const pageSize = 7;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);
  return (
    <div className="page-stack">
      <div className="page-title-row"><div><p className="eyebrow">WORKSPACE</p><h1>{title}</h1><p className="page-intro">Keep important details visible and move the next action forward. Prospects and contacts use your synthetic showcase data; changes reset on refresh.</p></div><button className="button-primary" onClick={onCreate}><Plus size={16} />Add record</button></div>
      <div className="panel table-panel">
        <div className="table-toolbar"><div className="table-toolbar-search"><Search size={16} /><input aria-label={`Search ${title}`} placeholder="Search records..." value={query} onChange={(event) => { onQueryChange(event.target.value); setPage(0); }} /></div><div className="toolbar-filters"><label className="select-filter"><Filter size={14} /><select aria-label="Filter by status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(0); }}><option>All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={13} /></label><label className="select-filter"><select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => { setPriorityFilter(event.target.value); setPage(0); }}><option>All priorities</option><option>High</option><option>Medium</option><option>Low</option></select><ChevronDown size={13} /></label><button className="icon-button filter-button" aria-label="More filters" onClick={() => toast.message("More filters are coming in this prototype workspace.")}><MoreHorizontal size={18} /></button></div></div>
        <div className="table-scroll"><table className="records-table"><thead><tr><th><button className="table-sort" onClick={() => setSortAscending((value) => !value)}>Record <ArrowDownRight size={13} /></button></th><th>Status</th><th>Owner</th><th>Next step</th><th>Priority</th><th className="align-right">Value</th></tr></thead><tbody>
          {visible.map((record) => <tr key={record.id} className="record-table-row"><td><button className="record-name-cell" onClick={() => onOpen(record)}><span className="record-kind-icon">{record.kind === "task" ? <Check size={15} /> : record.kind === "contact" || record.kind === "customer" ? <UsersRound size={15} /> : record.kind === "request" ? <Headphones size={15} /> : record.kind === "content" || record.kind === "campaign" ? <FileText size={15} /> : <BriefcaseBusiness size={15} />}</span><span><strong>{record.title}</strong><small>{record.organization}</small></span></button></td><td><StatusBadge status={record.status} /></td><td><span className="owner-cell"><Avatar name={record.owner} size="small" />{record.owner}</span></td><td><span className="next-step-cell"><CalendarDays size={13} />{record.due}</span></td><td><PriorityIndicator priority={record.priority} /></td><td className="align-right">{record.amount > 0 ? `$${record.amount.toLocaleString("en-US")}` : <span className="muted-dash">—</span>}</td></tr>)}
          {visible.length === 0 && <tr><td colSpan={6}><div className="empty-state"><span className="empty-state-icon"><Search size={20} /></span><strong>No matching records</strong><span>Try changing your search or filters.</span><button className="text-action" onClick={() => { onQueryChange(""); setStatusFilter("All statuses"); setPriorityFilter("All priorities"); }}>Clear filters<ArrowRight size={14} /></button></div></td></tr>}
        </tbody></table></div>
        <div className="table-footer"><span>Showing <strong>{filtered.length === 0 ? 0 : safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, filtered.length)}</strong> of <strong>{filtered.length}</strong> records</span><div className="pagination"><button aria-label="Previous page" disabled={safePage === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}><ChevronLeft size={16} /></button><span>Page {safePage + 1} of {pageCount}</span><button aria-label="Next page" disabled={safePage >= pageCount - 1} onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))}><ChevronRight size={16} /></button></div></div>
      </div>
      {onComplete && records.some((record) => record.kind === "task") && <div className="panel task-focus-panel"><div className="panel-heading-row"><div><p className="eyebrow">QUICK COMPLETION</p><h2>Tasks ready to close</h2></div><span className="count-pill">{records.filter((record) => record.kind === "task" && record.status !== "Completed").length} open</span></div><div className="task-focus-list">{records.filter((record) => record.kind === "task" && record.status !== "Completed").slice(0, 3).map((record) => <div key={record.id} className="task-focus-row"><span className="task-checkbox"><CircleCheck size={17} /></span><span><strong>{record.title}</strong><small>{record.contact} · due {record.due}</small></span><button className="button-secondary button-small" onClick={() => onComplete(record)}>Mark complete</button></div>)}</div></div>}
    </div>
  );
}

function ContentStudio({ records, onOpen, onCreate }: { records: BusinessRecord[]; onOpen: (record: BusinessRecord) => void; onCreate: () => void }) {
  const content = records.filter((record) => record.kind === "content");
  return <div className="page-stack">
    <div className="page-title-row"><div><p className="eyebrow">MARKETING & COMMUNICATIONS</p><h1>Content Studio</h1><p className="page-intro">A calm place to plan, shape and review the stories your customers need.</p></div><button className="button-primary" onClick={onCreate}><Plus size={16} />Create content</button></div>
    <div className="content-studio-layout"><div className="panel content-library-panel"><div className="panel-heading-row"><div><p className="eyebrow">YOUR LIBRARY</p><h2>Recent content</h2></div><button className="text-action" onClick={() => toast.message("Showing all content in this local prototype.")}>Browse library<ArrowRight size={14} /></button></div><div className="content-card-grid">{content.slice(0, 6).map((record, index) => <button key={record.id} className="content-preview-card" onClick={() => onOpen(record)}><span className={`content-cover content-cover-${index % 4}`}><span>{index % 2 === 0 ? "FIELD NOTES" : "FUTURA / INSIGHTS"}</span><strong>{record.title}</strong><small>FUTURA-it · 4 min read</small></span><span className="content-card-meta"><span>{record.subtitle.split(" · ")[0]}</span><StatusBadge status={record.status} /></span></button>)}</div></div>
      <div className="content-side-stack"><div className="panel calendar-card"><div className="panel-heading-row"><div><p className="eyebrow">EDITORIAL CALENDAR</p><h2>December 2026</h2></div><div className="calendar-controls"><button aria-label="Previous month" onClick={() => toast.message("Calendar moved to November 2026.")}><ChevronLeft size={15} /></button><button aria-label="Next month" onClick={() => toast.message("Calendar moved to January 2027.")}><ChevronRight size={15} /></button></div></div><div className="mini-calendar"><div className="calendar-day-labels">{["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div><div className="calendar-days">{Array.from({ length: 35 }, (_, index) => index < 1 ? <span className="calendar-day muted" key={index}>30</span> : index > 31 ? <span className="calendar-day muted" key={index}>{index - 31}</span> : <button className={`calendar-day ${index === 15 ? "selected" : ""} ${[4, 9, 15, 22, 27].includes(index) ? "has-content" : ""}`} key={index} onClick={() => toast.message(`December ${index}, 2026 selected.`)}>{index}</button>)}</div></div><div className="calendar-legend"><span><i className="legend-dot legend-teal" />Planned</span><span><i className="legend-dot legend-green" />Published</span></div></div>
        <div className="panel approvals-card"><div className="panel-heading-row"><div><p className="eyebrow">NEEDS YOUR EYES</p><h2>Pending approvals</h2></div><span className="count-pill">3</span></div><div className="approval-item"><span className="approval-dot" /><span><strong>Q1 operations newsletter</strong><small>Draft · Taylor Reed</small></span><button aria-label="Review newsletter" onClick={() => onOpen(content[1] ?? content[0] ?? initialRecords[0]!)}><ArrowRight size={15} /></button></div><div className="approval-item"><span className="approval-dot approval-dot-amber" /><span><strong>Modernization briefing</strong><small>Social post · Armando Rodriguez</small></span><button aria-label="Review briefing" onClick={() => onOpen(content[0] ?? initialRecords[0]!)}><ArrowRight size={15} /></button></div><button className="panel-bottom-link" onClick={() => toast.message("Approval queue opened.")}>Review all approvals<ArrowRight size={14} /></button></div>
      </div></div>
  </div>;
}

function SalesPipeline({ records, onOpen, onMove, onCreate }: { records: BusinessRecord[]; onOpen: (record: BusinessRecord) => void; onMove: (record: BusinessRecord, stage: string) => void; onCreate: () => void }) {
  const opportunities = records.filter((record) => record.kind === "opportunity");
  const [draggedId, setDraggedId] = useState("");
  const handleDrop = (event: DragEvent<HTMLDivElement>, stage: string) => {
    event.preventDefault();
    const record = opportunities.find((item) => item.id === draggedId);
    if (record) onMove(record, stage);
    setDraggedId("");
  };
  return <div className="page-stack">
    <div className="page-title-row"><div><p className="eyebrow">SALES FORCE</p><h1>Sales pipeline</h1><p className="page-intro">Move each opportunity forward with a clear next step and owner.</p></div><button className="button-primary" onClick={onCreate}><Plus size={16} />New opportunity</button></div>
    <div className="pipeline-summary"><div><span>Open pipeline</span><strong>$428,500</strong><small><TrendingUp size={13} /> 14.6% vs. last month</small></div><div><span>Weighted value</span><strong>$286,200</strong><small>18 active opportunities</small></div><div><span>Avg. sales cycle</span><strong>34 days</strong><small>Across won opportunities</small></div><div><span>Close rate</span><strong>31.8%</strong><small>+3.4% this quarter</small></div></div>
    <div className="pipeline-board" aria-label="Sales pipeline stages">{pipelineStages.map((stage) => {
      const laneRecords = opportunities.filter((record) => record.status === stage);
      const amount = laneRecords.reduce((sum, record) => sum + record.amount, 0);
      return <div className="pipeline-lane" key={stage} onDragOver={(event) => event.preventDefault()} onDrop={(event) => handleDrop(event, stage)}><div className="pipeline-lane-header"><span className="pipeline-stage-dot" /><strong>{stage}</strong><span className="lane-count">{laneRecords.length}</span><span className="lane-value">{amount > 0 ? `$${Math.round(amount / 1000)}k` : "—"}</span></div><div className="pipeline-lane-cards">{laneRecords.map((record) => <article draggable onDragStart={() => setDraggedId(record.id)} key={record.id} className="pipeline-card" onClick={() => onOpen(record)}><div className="pipeline-card-top"><span className="pipeline-company">{record.organization}</span><button aria-label={`More options for ${record.title}`} onClick={(event) => { event.stopPropagation(); onOpen(record); }}><MoreHorizontal size={15} /></button></div><strong>{record.title}</strong><p>{record.subtitle}</p><div className="pipeline-card-footer"><Avatar name={record.owner} size="small" /><span>{record.owner}</span><strong>${record.amount.toLocaleString("en-US")}</strong></div><div className="pipeline-card-bottom"><span><CalendarDays size={12} />{record.due}</span><PriorityIndicator priority={record.priority} /></div></article>)}{laneRecords.length === 0 && <div className="pipeline-empty">Drop an opportunity here</div>}</div></div>;
    })}</div><p className="pipeline-hint"><Menu size={14} />Drag a card to update its stage. Changes stay in this prototype.</p>
  </div>;
}

function CompanyResearch({ records, onOpen, onCreate }: { records: BusinessRecord[]; onOpen: (record: BusinessRecord) => void; onCreate: () => void }) {
  const prospects = records.filter((record) => record.kind === "prospect").slice(0, 9);
  return <div className="page-stack"><div className="page-title-row"><div><p className="eyebrow">BUSINESS DEVELOPMENT</p><h1>Company research</h1><p className="page-intro">Understand the account, its priorities and who could open the conversation.</p></div><button className="button-primary" onClick={onCreate}><Plus size={16} />Add company</button></div><div className="research-layout"><div className="research-company-grid">{prospects.map((record, index) => <button className="research-card" key={record.id} onClick={() => onOpen(record)}><div className="research-card-top"><span className={`company-monogram company-monogram-${index % 5}`}>{initials(record.organization).slice(0, 2)}</span><span className="fit-score"><span>{index % 3 === 0 ? "High fit" : index % 3 === 1 ? "Good fit" : "Review"}</span><ArrowUpRight size={13} /></span></div><strong>{record.organization}</strong><small>{record.lead ? `${record.lead["Industry"]} · ${record.lead["City"]}, ${record.lead["Country"]}` : "Sample company"}</small><p>{record.subtitle}</p><div className="research-card-footer"><span className="research-person"><Avatar name={record.contact} size="small" />{record.contact}</span><StatusBadge status={record.status} /></div></button>)}</div><aside className="panel research-insight"><div className="insight-spark"><Sparkles size={16} /></div><p className="eyebrow">ACCOUNT INTELLIGENCE</p><h2>Start with a useful signal.</h2><p>Bring together confirmed company details, a relevant business trigger, and the person best positioned to help.</p><div className="research-checklist"><span><Check size={14} />Company context</span><span><Check size={14} />Decision-maker path</span><span><Check size={14} />Evidence & confidence</span></div><button className="button-secondary" onClick={() => toast.message("Account research checklist opened.")}>View research checklist<ArrowRight size={14} /></button></aside></div></div>;
}

function NotificationPage({ onBack }: { onBack: () => void }) {
  const [unread, setUnread] = useState(true);
  const notifications = [
    { title: "A response is waiting from Jordan Blake", detail: "Introduction · Lone Star Components", time: "18 min ago", icon: MessageCircle, tone: "notify-blue" },
    { title: "A proposal is ready for your review", detail: "Plant floor automation · Sales", time: "1 hour ago", icon: FileText, tone: "notify-amber" },
    { title: "Service request needs an update", detail: "Inventory sync rules · Apex Industrial", time: "2 hours ago", icon: Headphones, tone: "notify-green" },
    { title: "A content draft was submitted", detail: "Q1 operations newsletter · Marketing", time: "Yesterday", icon: Megaphone, tone: "notify-purple" },
  ];
  return <div className="page-stack"><div className="page-title-row"><div><p className="eyebrow">WORKSPACE</p><h1>Notifications</h1><p className="page-intro">The updates that could use your attention.</p></div><button className="button-secondary" onClick={() => { setUnread(false); toast.success("All caught up", { description: "Notifications were marked as read in this prototype." }); }}>Mark all as read<CheckCheck size={15} /></button></div><div className="panel notification-page-panel"><div className="notification-filter-tabs"><button className="active">All updates <span>8</span></button><button onClick={() => setUnread(true)}>Unread <span>{unread ? "3" : "0"}</span></button><button onClick={() => toast.message("Notification preferences are available in Settings.")}>Preferences <Settings2 size={14} /></button></div>{notifications.map((item, index) => { const Icon = item.icon; return <button className={`notification-item ${unread && index < 3 ? "notification-unread" : ""}`} key={item.title} onClick={() => { setUnread(false); toast.message("Notification opened", { description: item.detail }); }}><span className={`notification-icon ${item.tone}`}><Icon size={17} /></span><span><strong>{item.title}</strong><small>{item.detail}</small></span><time>{item.time}</time>{unread && index < 3 && <i />}</button>; })}<button className="panel-bottom-link" onClick={onBack}>Return to overview<ArrowRight size={14} /></button></div></div>;
}

function ReportsPage({ records, onNavigate }: { records: BusinessRecord[]; onNavigate: (module: ModuleId, page: string) => void }) {
  const bars = [40, 54, 46, 65, 58, 76, 63, 84, 72, 92, 79, 100];
  return <div className="page-stack"><div className="page-title-row"><div><p className="eyebrow">WORKSPACE</p><h1>Reports & analytics</h1><p className="page-intro">A practical read on momentum across the full customer lifecycle.</p></div><button className="button-secondary" onClick={() => toast.success("Report prepared", { description: "This sample report has not been exported." })}><FileText size={15} />Prepare report</button></div><div className="report-metric-grid"><MetricCard label="Pipeline created" value="$428k" trend="14.6%" note="vs. previous quarter" icon={TrendingUp} accent="metric-green" /><MetricCard label="Marketing-sourced" value="32" trend="18.4%" note="inquiries this month" icon={Megaphone} accent="metric-teal" /><MetricCard label="Customer retention" value="94.2%" trend="2.1%" note="rolling 12 months" icon={UsersRound} accent="metric-indigo" /><MetricCard label="Open commitments" value={String(records.filter((record) => record.kind === "task" && record.status !== "Completed").length)} trend="4 due soon" note="across all modules" icon={CheckCheck} accent="metric-amber" /></div><div className="dashboard-grid report-grid"><div className="panel report-chart-panel"><div className="panel-heading-row"><div><p className="eyebrow">OPPORTUNITY MOMENTUM</p><h2>Pipeline created over time</h2></div><select className="report-select" aria-label="Report period"><option>Last 12 months</option><option>Last 6 months</option><option>This year</option></select></div><div className="report-chart"><div className="chart-y-labels"><span>$120k</span><span>$80k</span><span>$40k</span><span>$0</span></div><div className="chart-bars">{bars.map((height, index) => <div className="chart-bar-column" key={index}><span className="chart-bar" style={{ height: `${height}%` }} /><small>{["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][index] ?? ""}</small></div>)}</div></div></div><div className="panel report-lifecycle-panel"><div className="panel-heading-row"><div><p className="eyebrow">BY SOLUTION</p><h2>Module activity</h2></div><Activity size={17} className="subtle-icon" /></div>{(Object.keys(moduleCopy) as ModuleId[]).map((module) => { const Icon = moduleIcons[module]; const count = records.filter((record) => record.module === module).length; return <button className="report-module-row" key={module} onClick={() => onNavigate(module, modulePages[module][0] ?? "Dashboard")}><span className={`report-module-icon ${moduleColors[module].soft} ${moduleColors[module].text}`}><Icon size={15} /></span><span>{moduleCopy[module].shortLabel}</span><strong>{count + 18}</strong><span className="report-mini-bar"><i className={moduleColors[module].dot} style={{ width: `${45 + count * 2}%` }} /></span></button>; })}</div></div><div className="report-footer-note"><CircleAlert size={15} />Sample analytics are illustrative and reflect the prototype workspace.</div></div>;
}

function SolutionsPage({ onNavigate }: { onNavigate: (module: ModuleId, page: string) => void }) {
  return <div className="page-stack"><div className="page-title-row"><div><p className="eyebrow">FUTURA-it ECOSYSTEM</p><h1>All solutions</h1><p className="page-intro">Five focused products. One shared view of the customer lifecycle.</p></div><span className="prototype-badge"><span /> Interactive prototype</span></div><div className="solutions-grid">{(Object.keys(moduleCopy) as ModuleId[]).map((module, index) => { const Icon = moduleIcons[module]; const colors = moduleColors[module]; const descriptions = ["Plan thoughtful content, campaigns and communications that create relevant conversations.", "Research target companies, find the right people and validate promising opportunities.", "Capture relationship context, remember commitments and make follow-up feel personal.", "Organize discovery, proposals and next steps around each confirmed customer need.", "Coordinate dependable service, renewals and account growth after the sale."]; return <button className="solution-card" key={module} onClick={() => onNavigate(module, modulePages[module][0] ?? "Dashboard")}><span className={`solution-icon ${colors.soft} ${colors.text}`}><Icon size={20} /></span><span className="solution-card-top"><span className="eyebrow">SOLUTION 0{index + 1}</span><ArrowUpRight size={16} /></span><h2>{moduleCopy[module].label}</h2><p>{descriptions[index] ?? moduleCopy[module].description}</p><span className={`solution-card-link ${colors.text}`}>Explore solution<ArrowRight size={14} /></span></button>; })}</div><div className="solutions-footnote"><Sparkles size={16} /><span><strong>Built to work together.</strong> Move from first signal to long-term customer growth with shared context at every handoff.</span></div></div>;
}

function SettingsPage({ onReset }: { onReset: () => void }) {
  return <div className="page-stack"><div className="page-title-row"><div><p className="eyebrow">WORKSPACE</p><h1>Settings</h1><p className="page-intro">A few preferences for your FUTURA-it sample workspace.</p></div></div><div className="settings-layout"><div className="panel settings-panel"><div className="settings-section-heading"><span className="settings-icon"><UsersRound size={17} /></span><span><strong>Workspace profile</strong><small>How your company appears in this demo.</small></span><button className="text-action" onClick={() => toast.success("Profile changes saved in this prototype.")}>Edit profile<ArrowRight size={14} /></button></div><div className="settings-profile"><span className="company-logo-small">A</span><span><strong>Apex Industrial Solutions</strong><small>Industrial manufacturing & distribution · Texas, USA</small></span><StatusBadge status="Sample workspace" /></div><div className="settings-row"><span><strong>Workspace owner</strong><small>Armando Rodriguez · alex@apexindustrial.example</small></span><Avatar name="Armando Rodriguez" /></div><div className="settings-row"><span><strong>Prototype mode</strong><small>Actions are simulated locally and are not sent externally.</small></span><span className="prototype-badge"><span />On</span></div><div className="settings-row"><span><strong>Notifications</strong><small>Choose which reminders appear in your workspace.</small></span><button className="button-secondary button-small" onClick={() => toast.message("Notification preferences opened.")}>Manage</button></div></div><div className="panel settings-reset-panel"><span className="reset-icon"><Activity size={18} /></span><p className="eyebrow">SAMPLE DATA</p><h2>Reset the workspace</h2><p>Restore the uploaded synthetic leads and original sample customers, campaigns and activities. Your changes only exist in this browser session.</p><button className="button-secondary" onClick={onReset}>Reset sample data<ArrowRight size={14} /></button></div></div></div>;
}

function ShowcaseLeadDetails({ record }: { record: BusinessRecord }) {
  if (!record.lead) return null;
  const lead = record.lead;
  const details = [
    ["Email", lead["Email"]], ["Mobile", lead["Mobile"]],
    ["City", lead["City"]], ["State / Province", lead["State / Province"]],
    ["Country", lead["Country"]], ["Website", lead["Website"]],
    ["Industry", lead["Industry"]], ["Service category", lead["Service Category"]],
    ["Source", lead["Source"]], ["Notes", lead["Notes"]],
  ];
  return <div className="drawer-section"><p className="eyebrow">SYNTHETIC SHOWCASE DATA</p><p className="page-intro">Supplied for demonstration only. Contact details and lead statuses are not verified. Priority is a demo default.</p><dl className="detail-grid">{details.map(([label, value]) => <div key={label} style={{ display: "contents" }}><dt>{label}</dt><dd style={{ margin: 0, overflowWrap: "anywhere" }}>{value || "Not supplied"}</dd></div>)}</dl></div>;
}

function RecordDrawer({ record, onClose, onEdit, onDelete }: { record: BusinessRecord; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
  const [tab, setTab] = useState("Overview");
  const isRelationship = record.kind === "contact";
  const tabs = record.lead ? ["Overview"] : isRelationship ? ["Overview", "Activity", "Commitments"] : ["Overview", "People", "Opportunities", "Research", "Activity"];
  return <><button className="drawer-scrim" aria-label="Close record details" onClick={onClose} /><aside className="record-drawer" role="dialog" aria-modal="true" aria-label={`${record.title} details`}><div className="drawer-header"><span className="eyebrow">{record.kind.toUpperCase()} RECORD</span><div className="drawer-header-actions"><button className="icon-button" aria-label="Close details" onClick={onClose}><X size={18} /></button></div></div><div className="drawer-profile"><span className={`drawer-avatar ${moduleColors[record.module].soft} ${moduleColors[record.module].text}`}>{record.kind === "contact" ? initials(record.title) : record.kind === "customer" ? initials(record.organization) : <BriefcaseBusiness size={22} />}</span><div><h2>{record.title}</h2><p>{record.organization}</p></div><button className="icon-button" aria-label="More record actions" onClick={onEdit}><MoreHorizontal size={18} /></button></div><div className="drawer-status-row"><StatusBadge status={record.status} /><PriorityIndicator priority={record.priority} /><button className="button-secondary button-small" onClick={onEdit}>Edit record</button></div><div className="drawer-tabs" role="tablist">{tabs.map((item) => <button role="tab" aria-selected={tab === item} className={tab === item ? "active" : ""} key={item} onClick={() => setTab(item)}>{item}</button>)}</div><div className="drawer-body">{tab === "Overview" ? <><div className="drawer-section"><p className="eyebrow">RECORD DETAILS</p><div className="detail-grid"><span>Primary contact</span><strong>{record.contact}</strong><span>Owner</span><strong>{record.owner}</strong><span>Next step</span><strong>{record.due}</strong><span>Opportunity value</span><strong>{record.amount > 0 ? `$${record.amount.toLocaleString("en-US")}` : "Not specified"}</strong></div></div><ShowcaseLeadDetails record={record} /><div className="drawer-section"><p className="eyebrow">BUSINESS CONTEXT</p><div className="context-note"><Sparkles size={15} /><p>{record.subtitle}. Keep the next step clear, confirm details with the customer, and record any new commitments here.</p></div></div><div className="drawer-section"><p className="eyebrow">NEXT RECOMMENDED ACTION</p><div className="recommended-action"><span><CalendarDays size={16} /></span><div><strong>{record.kind === "contact" ? "Send a thoughtful follow-up" : record.kind === "request" ? "Share a progress update" : "Confirm the next step"}</strong><small>{record.contact} · {record.due}</small></div><button aria-label="Complete recommended action" onClick={() => toast.success("Action marked complete", { description: "This change is local to the prototype." })}><Check size={16} /></button></div></div></> : tab === "People" ? <div className="drawer-section"><p className="eyebrow">PEOPLE AT THIS ACCOUNT</p>{[record.contact, "Taylor Reed", "Morgan Ellis"].map((person, index) => <div className="drawer-person" key={person}><Avatar name={person} /><span><strong>{person}</strong><small>{["Primary relationship · Operations", "Finance · decision partner", "Operations · day-to-day contact"][index] ?? "Business contact"}</small></span><button className="icon-button" aria-label={`Open ${person}`} onClick={() => toast.message(`${person} contact profile opened.`)}><ArrowUpRight size={15} /></button></div>)}</div> : tab === "Opportunities" ? <div className="drawer-section"><p className="eyebrow">RELATED OPPORTUNITIES</p><div className="related-opportunity"><span className="record-kind-icon"><BriefcaseBusiness size={15} /></span><span><strong>Operations improvement program</strong><small>Discovery · $42,500 · Armando Rodriguez</small></span><ArrowRight size={14} /></div><div className="related-opportunity"><span className="record-kind-icon"><TrendingUp size={15} /></span><span><strong>Facility expansion planning</strong><small>Qualified · $28,000 · Taylor Reed</small></span><ArrowRight size={14} /></div></div> : tab === "Research" ? <div className="drawer-section"><p className="eyebrow">CONFIRMED RESEARCH</p><div className="research-fact"><Check size={14} /><span><strong>Company fit confirmed</strong><small>Operations team of 45 · Texas-based</small></span></div><div className="research-fact"><Check size={14} /><span><strong>Relevant business signal</strong><small>Capacity expansion noted in Q4 review</small></span></div><div className="research-fact research-fact-muted"><CircleAlert size={14} /><span><strong>Needs verification</strong><small>Current project budget and timing</small></span></div></div> : <div className="drawer-section"><p className="eyebrow">RELATIONSHIP TIMELINE</p><div className="drawer-timeline"><div><i className="timeline-point timeline-point-green" /><span><strong>Conversation recap added</strong><small>Operations review · Dec 12, 2026</small><p>Interested in a clearer view of supplier performance and upcoming capacity.</p></span></div><div><i className="timeline-point timeline-point-teal" /><span><strong>Introduction completed</strong><small>Connected by Jordan Blake · Dec 04, 2026</small></span></div><div><i className="timeline-point timeline-point-neutral" /><span><strong>Relationship created</strong><small>First connected · Sep 18, 2024</small></span></div></div></div>}</div><div className="drawer-footer"><button className="button-secondary" onClick={onDelete}>Delete record</button><button className="button-primary" onClick={onEdit}>Edit details<ArrowRight size={14} /></button></div></aside></>;
}

function RecordModal({
  record,
  module,
  onClose,
  onSave,
}: {
  record: BusinessRecord | null;
  module: ModuleId | null;
  onClose: () => void;
  onSave: (record: BusinessRecord) => void;
}) {
  const [title, setTitle] = useState(record?.title ?? "");
  const [organization, setOrganization] = useState(record?.organization ?? "");
  const [status, setStatus] = useState(record?.status ?? "New");
  const [priority, setPriority] = useState<Priority>(record?.priority ?? "Medium");
  const [owner, setOwner] = useState(record?.owner ?? "Armando Rodriguez");
  const [due, setDue] = useState(record?.due ?? "Dec 22");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !organization.trim()) return;
    const kind = record?.kind ?? (module ? kindByModule[module] : "task");
    const next: BusinessRecord = {
      ...record,
      id: record?.id ?? `custom-${Date.now()}`,
      kind,
      title: title.trim(),
      organization: organization.trim(),
      subtitle: record?.subtitle ?? "Added in the local prototype",
      status,
      owner,
      due,
      priority,
      amount: record?.amount ?? 0,
      module: record?.module ?? module ?? "relationship",
      contact: record?.contact ?? "Maya Chen",
    };
    onSave(next);
  };
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}><div className="record-modal" role="dialog" aria-modal="true" aria-labelledby="record-modal-title"><div className="modal-header"><div><p className="eyebrow">{record ? "UPDATE WORKSPACE RECORD" : "ADD TO YOUR WORKSPACE"}</p><h2 id="record-modal-title">{record ? "Edit record" : "Create a record"}</h2></div><button className="icon-button" aria-label="Close" onClick={onClose}><X size={18} /></button></div><form onSubmit={handleSubmit}><label className="form-field"><span>Name</span><input autoFocus required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Operations review" /></label><label className="form-field"><span>Company or organization</span><input required value={organization} onChange={(event) => setOrganization(event.target.value)} placeholder="e.g. Apex Industrial Solutions" /></label><div className="form-grid"><label className="form-field"><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}>{Array.from(new Set([status, "New", "In progress", "Qualified", "Scheduled", "Waiting on customer", "Completed", "Won", "Needs review"])).map((option) => <option key={option}>{option}</option>)}</select></label><label className="form-field"><span>Priority</span><select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>{["High", "Medium", "Low"].map((option) => <option key={option}>{option}</option>)}</select></label></div><div className="form-grid"><label className="form-field"><span>Owner</span><select value={owner} onChange={(event) => setOwner(event.target.value)}>{Array.from(new Set([owner, "Armando Rodriguez", "Taylor Reed", "Sam Rivera", "Jamie Park"])).map((option) => <option key={option}>{option}</option>)}</select></label><label className="form-field"><span>Next step</span><input value={due} onChange={(event) => setDue(event.target.value)} /></label></div><div className="prototype-form-note"><CircleAlert size={15} /><span>This changes the sample workspace only. No external action will be performed.</span></div><div className="modal-actions"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button-primary">{record ? "Save changes" : "Create record"}<ArrowRight size={14} /></button></div></form></div></div>;
}

export default function WorkspaceApp() {
  const [records, setRecords] = useState<BusinessRecord[]>(initialRecords);
  const [activeDestination, setActiveDestination] = useState<Destination>("overview");
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [tableSearch, setTableSearch] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<BusinessRecord | null>(null);
  const [editingRecord, setEditingRecord] = useState<BusinessRecord | null>(null);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const activeModule = ["marketing", "development", "relationship", "sales", "care"].includes(activeDestination) ? activeDestination as ModuleId : null;
  const currentModule = activeModule ? moduleCopy[activeModule] : null;
  const globalResults = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    if (!query) return [];
    return records.filter((record) => recordSearchText(record).includes(query)).slice(0, 6);
  }, [globalSearch, records]);
  const currentKind = recordKindForPage(activePage, activeModule);
  const listRecords = useMemo(() => {
    if (activeDestination === "workspace" && activePage === "Tasks & Activities") return records.filter((record) => record.kind === "task");
    const match = records.filter((record) => record.kind === currentKind);
    return activeModule ? match.filter((record) => record.module === activeModule || record.kind === "contact" || record.kind === "task") : match;
  }, [activeDestination, activeModule, activePage, currentKind, records]);

  const navigateTo = (destination: Destination, page?: string) => {
    setActiveDestination(destination);
    setActivePage(page ?? (destination === "overview" ? "Overview" : destination === "solutions" ? "All Solutions" : destination === "workspace" ? "Tasks & Activities" : modulePages[destination][0] ?? "Dashboard"));
    setGlobalSearch("");
    setTableSearch("");
    setSelectedRecord(null);
    setShowNotifications(false);
    setShowProfile(false);
    setMobileMenuOpen(false);
  };

  const openCreate = () => {
    setEditingRecord(null);
    setShowRecordModal(true);
  };

  const saveRecord = (record: BusinessRecord) => {
    setRecords((current) => current.some((item) => item.id === record.id) ? current.map((item) => item.id === record.id ? record : item) : [record, ...current]);
    setSelectedRecord(record);
    setShowRecordModal(false);
    setEditingRecord(null);
    toast.success(editingRecord ? "Changes saved" : "Record created", { description: "Your update is saved in this prototype workspace." });
  };

  const completeTask = (record: BusinessRecord) => {
    const updated = { ...record, status: "Completed" };
    setRecords((current) => current.map((item) => item.id === record.id ? updated : item));
    toast.success("Task completed", { description: record.title });
  };

  const moveOpportunity = (record: BusinessRecord, status: string) => {
    setRecords((current) => current.map((item) => item.id === record.id ? { ...item, status } : item));
    toast.success("Opportunity stage updated", { description: `${record.title} moved to ${status}.` });
  };

  const destinationForRecord = (record: BusinessRecord) => {
    navigateTo(record.module, modulePages[record.module][0] ?? "Dashboard");
    setSelectedRecord(record);
  };

  const confirmDelete = () => {
    if (selectedRecord) {
      setRecords((current) => current.filter((item) => item.id !== selectedRecord.id));
      setSelectedRecord(null);
      setShowDeleteConfirm(false);
      toast.success("Record deleted", { description: "The record was removed from this prototype." });
    }
  };

  const resetData = () => {
    setRecords(initialRecords);
    setSelectedRecord(null);
    toast.success("Sample data restored", { description: "Your workspace is back to its original state." });
  };

  const renderActiveView = () => {
    if (activeDestination === "overview") return <OverviewDashboard records={records} goTo={(module, page) => navigateTo(module, page)} />;
    if (activeDestination === "solutions") return <SolutionsPage onNavigate={(module, page) => navigateTo(module, page)} />;
    if (activeDestination === "workspace" && activePage === "Notifications") return <NotificationPage onBack={() => navigateTo("overview")} />;
    if (activeDestination === "workspace" && activePage === "Reports & Analytics") return <ReportsPage records={records} onNavigate={(module, page) => navigateTo(module, page)} />;
    if (activeDestination === "workspace" && activePage === "Settings") return <SettingsPage onReset={resetData} />;
    if (activeDestination === "workspace" || activePage === "Tasks & Activities") return <RecordsTable records={listRecords} title="Tasks & Activities" query={tableSearch} onQueryChange={setTableSearch} onOpen={setSelectedRecord} onCreate={openCreate} onComplete={completeTask} />;
    if (activeModule && activePage === modulePages[activeModule][0]) return <ModuleDashboard module={activeModule} records={records} onNavigate={(page) => navigateTo(activeModule, page)} onCreate={openCreate} />;
    if (activeModule === "marketing" && activePage === "Content Studio") return <ContentStudio records={records} onOpen={setSelectedRecord} onCreate={openCreate} />;
    if (activeModule === "development" && (activePage === "Company Research" || activePage === "Account Intelligence")) return <CompanyResearch records={records} onOpen={setSelectedRecord} onCreate={openCreate} />;
    if (activeModule === "sales" && activePage === "Sales Pipeline") return <SalesPipeline records={records} onOpen={setSelectedRecord} onMove={moveOpportunity} onCreate={openCreate} />;
    return <RecordsTable records={listRecords} title={activePage} query={tableSearch} onQueryChange={setTableSearch} onOpen={setSelectedRecord} onCreate={openCreate} {...(currentKind === "task" ? { onComplete: completeTask } : {})} />;
  };

  const sidebarClasses = `app-sidebar ${sidebarCollapsed ? "app-sidebar-collapsed" : ""} ${mobileMenuOpen ? "app-sidebar-mobile-open" : ""}`;
  const pageTitle = activePage === "Overview" ? "Overview" : activePage;
  const activeNavLabel = activeDestination === "overview" ? "Overview" : activeDestination === "solutions" ? "All Solutions" : activePage;

  return <div className="workspace-shell">
    {mobileMenuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} />}
    <aside className={sidebarClasses}>
      <div className="sidebar-brand-row"><button className="brand-lockup" aria-label="FUTURA-it overview" onClick={() => navigateTo("overview")}><img className="brand-logo" src="/futura-logo.png" alt="FUTURA Business Automation" /><img className="brand-mark" src="/favicon.png" alt="" aria-hidden="true" /></button><button className="sidebar-collapse" aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setSidebarCollapsed((value) => !value)}><PanelLeftClose size={17} /></button><button className="mobile-close" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)}><X size={18} /></button></div>
      <div className="workspace-switcher"><span className="workspace-logo">A</span><span className="workspace-name"><strong>Apex Industrial</strong><small>Business workspace</small></span><ChevronDown size={14} /></div>
      <div className="sidebar-scroll">
        <p className="sidebar-section-label">WORKSPACE</p>
        <nav className="primary-nav" aria-label="Workspace navigation">{workspaceNav.map((item) => { const Icon = item.icon; const selected = (item.destination === "overview" && activeDestination === "overview") || (item.destination === "tasks" && activeDestination === "workspace" && activePage === "Tasks & Activities") || (item.destination === "solutions" && activeDestination === "solutions"); return <button key={item.label} className={`sidebar-link ${selected ? "active" : ""}`} onClick={() => navigateTo(item.destination === "tasks" ? "workspace" : item.destination, item.destination === "tasks" ? "Tasks & Activities" : undefined)} title={item.label}><Icon size={17} /><span>{item.label}</span>{item.label === "My Workspace" && <span className="nav-count">7</span>}</button>; })}</nav>
        <div className="sidebar-divider" />
        <div className="sidebar-module-heading"><p className="sidebar-section-label">BUSINESS MODULES</p><button className="sidebar-add" aria-label="Add a solution" onClick={() => navigateTo("solutions")}><Plus size={15} /></button></div>
        <nav className="module-nav" aria-label="Business modules">{(Object.keys(moduleCopy) as ModuleId[]).map((module) => { const Icon = moduleIcons[module]; const selected = activeDestination === module; const colors = moduleColors[module]; return <div className="module-nav-group" key={module}><button className={`sidebar-link module-nav-link ${selected ? "active" : ""} ${selected ? colors.text : ""}`} onClick={() => navigateTo(module)} title={moduleCopy[module].label}><Icon size={17} /><span>{moduleCopy[module].shortLabel}</span>{selected && <ChevronDown size={14} className="module-chevron" />}</button>{selected && <div className="module-subnav">{modulePages[module].map((page) => <button key={page} className={`module-subnav-link ${activePage === page ? "active" : ""}`} onClick={() => navigateTo(module, page)}>{page}</button>)}</div>}</div>; })}</nav>
        <div className="sidebar-divider" />
        <p className="sidebar-section-label">WORKSPACE TOOLS</p>
        <nav className="primary-nav" aria-label="Workspace tools">{sharedNav.map((item) => { const Icon = item.icon; return <button key={item.label} className={`sidebar-link ${activePage === item.page ? "active" : ""}`} onClick={() => navigateTo("workspace", item.page)} title={item.label}><Icon size={17} /><span>{item.label}</span>{item.label === "Notifications" && <span className="notification-dot" />}</button>; })}</nav>
      </div>
      <div className="sidebar-bottom"><button className="help-link" onClick={() => toast.message("Help centre", { description: "Your FUTURA-it product guide is part of the prototype." })}><HelpCircle size={16} /><span>Help centre</span><ArrowUpRight size={13} /></button><div className="sidebar-user"><Avatar name="Armando Rodriguez" /><span><strong>Armando Rodriguez</strong><small>Workspace owner</small></span><button aria-label="Open profile menu" onClick={() => setShowProfile((value) => !value)}><MoreHorizontal size={17} /></button></div></div>
    </aside>

    <main className="workspace-main">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu-button" aria-label="Open navigation" onClick={() => setMobileMenuOpen(true)}><Menu size={19} /></button><span className="breadcrumb-root">FUTURA-it</span><ChevronRight size={14} className="breadcrumb-chevron" />{currentModule ? <><span className="breadcrumb-module">{currentModule.shortLabel}</span><ChevronRight size={14} className="breadcrumb-chevron" /></> : null}<span className="breadcrumb-current">{pageTitle}</span></div><div className="topbar-actions"><div className="global-search-wrap"><Search size={16} /><input aria-label="Search all records" placeholder="Search anything..." value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} /><kbd>⌘ K</kbd>{globalSearch.trim() && <button className="search-clear" aria-label="Clear search" onClick={() => setGlobalSearch("")}><X size={14} /></button>}{globalSearch.trim() && <div className="global-search-results">{globalResults.length ? globalResults.map((record) => <button key={record.id} onClick={() => destinationForRecord(record)}><span className={`search-result-icon ${moduleColors[record.module].soft} ${moduleColors[record.module].text}`}>{record.kind === "contact" || record.kind === "customer" ? <UsersRound size={15} /> : record.kind === "request" ? <Headphones size={15} /> : <BriefcaseBusiness size={15} />}</span><span><strong>{record.title}</strong><small>{record.organization} · {moduleCopy[record.module].shortLabel}</small></span><ArrowUpRight size={14} /></button>) : <div className="search-no-results">No matching records in this sample workspace.</div>}</div>}</div><button className="button-primary topbar-create" onClick={openCreate}><Plus size={15} /><span>Quick create</span><kbd>⌘ N</kbd></button><span className="topbar-divider" /><div className="topbar-popover-wrap"><button className={`topbar-icon-button ${showNotifications ? "active" : ""}`} aria-label="Open notifications" onClick={() => { setShowNotifications((value) => !value); setShowProfile(false); }}><Bell size={18} /><i /></button>{showNotifications && <div className="topbar-popover notification-popover"><div className="popover-heading"><span><strong>Notifications</strong><small>3 updates need your attention</small></span><button className="text-action" onClick={() => { setShowNotifications(false); navigateTo("workspace", "Notifications"); }}>View all</button></div>{["Jordan replied to your introduction", "Proposal ready for your review", "A customer request needs an update"].map((item, index) => <button className="popover-notification" key={item} onClick={() => toast.message("Notification opened", { description: item })}><span className={`notification-mini-icon notification-mini-${index}`}><Bell size={13} /></span><span><strong>{item}</strong><small>{["18 min ago", "1 hour ago", "2 hours ago"][index] ?? "Today"}</small></span></button>)}<button className="popover-footer" onClick={() => { setShowNotifications(false); navigateTo("workspace", "Notifications"); }}>Open notification centre<ArrowRight size={13} /></button></div>}</div><button className="topbar-icon-button help-topbar" aria-label="Help" onClick={() => toast.message("FUTURA-it product guide", { description: "Help content is included in this interactive prototype." })}><HelpCircle size={18} /></button><div className="topbar-profile-wrap"><button className="topbar-profile" onClick={() => { setShowProfile((value) => !value); setShowNotifications(false); }}><Avatar name="Armando Rodriguez" /><span>Armando Rodriguez</span><ChevronDown size={14} /></button>{showProfile && <div className="topbar-popover profile-popover"><div className="profile-popover-person"><Avatar name="Armando Rodriguez" /><span><strong>Armando Rodriguez</strong><small>Workspace owner</small></span></div><button onClick={() => { setShowProfile(false); navigateTo("workspace", "Settings"); }}><Settings2 size={15} />Workspace settings</button><button onClick={() => toast.message("Account menu opened.")}><UsersRound size={15} />Manage account</button></div>}</div><span className="prototype-badge topbar-prototype"><span />Prototype</span></div></header>
      <div className="workspace-content"><div className="content-context-row"><div className="context-breadcrumb">{activeDestination === "overview" ? <span>Today at a glance</span> : activeDestination === "solutions" ? <span>Modular business automation</span> : <><span>{currentModule?.shortLabel ?? "Workspace"}</span><ChevronRight size={13} /><strong>{activeNavLabel}</strong></>}</div><span className="context-note"><span className="context-note-dot" />Mock data · no external actions</span></div>{renderActiveView()}</div>
    </main>

    {selectedRecord && <RecordDrawer record={selectedRecord} onClose={() => setSelectedRecord(null)} onEdit={() => { setEditingRecord(selectedRecord); setSelectedRecord(null); setShowRecordModal(true); }} onDelete={() => setShowDeleteConfirm(true)} />}
    {showRecordModal && <RecordModal key={editingRecord?.id ?? "new-record"} record={editingRecord} module={activeModule} onClose={() => { setShowRecordModal(false); setEditingRecord(null); }} onSave={saveRecord} />}
    {showDeleteConfirm && selectedRecord && <div className="modal-backdrop"><div className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title"><span className="confirm-icon"><CircleAlert size={19} /></span><h2 id="delete-title">Delete this record?</h2><p><strong>{selectedRecord.title}</strong> will be removed from this local sample workspace.</p><div className="modal-actions"><button className="button-secondary" onClick={() => setShowDeleteConfirm(false)}>Keep record</button><button className="button-danger" onClick={confirmDelete}>Delete record</button></div></div></div>}
    {showProfile && <button className="popover-dismiss" aria-label="Close profile menu" onClick={() => setShowProfile(false)} />}
  </div>;
}

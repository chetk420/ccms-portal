export const cn = (...classes) => classes.filter(Boolean).join(" ");

const dateFormatter = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const createId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const complaintRules = [
  {
    id: "defective-product",
    title: "Defective or unsafe product",
    category: "Product",
    keywords: ["defect", "defective", "damaged", "broken", "overheat", "restart", "not working", "faulty", "malfunction"],
    rights: [
      "Right to be protected against hazardous goods and deficient products.",
      "Right to seek repair, replacement, refund, or compensation for loss caused by a defective product.",
    ],
    laws: [
      "Consumer Protection Act, 2019: product liability and unfair trade practices may be triggered if a defective item was sold.",
      "Sale terms, warranty promises, or return policy representations can support the complaint when the delivered item is not fit for normal use.",
    ],
    immediateActions: [
      "Stop using the product if it appears unsafe or causes overheating, sparks, leakage, or data loss.",
      "Ask the seller in writing for a replacement, repair, or full refund within a defined timeline.",
      "Request a written inspection report if the seller claims there is no defect.",
    ],
    evidence: [
      "Invoice, order confirmation, and delivery date.",
      "Photos or video showing the defect during normal use.",
      "Warranty card, return policy screenshot, and all chats or emails with the seller.",
    ],
  },
  {
    id: "non-delivery",
    title: "Non-delivery, short delivery, or missing items",
    category: "Service",
    keywords: ["not delivered", "missing", "short delivery", "undelivered", "not received", "partial delivery", "three billed items", "package empty"],
    rights: [
      "Right to receive the goods or services exactly as paid for.",
      "Right to refund or replacement when the seller fails to deliver the contracted items.",
    ],
    laws: [
      "Consumer Protection Act, 2019: failure to deliver paid goods can amount to deficiency in service and unfair trade practice.",
      "Consumer Protection (E-Commerce) Rules, 2020: sellers and marketplaces must support grievance handling and truthful order fulfillment.",
    ],
    immediateActions: [
      "Report the shortage immediately through the order support channel and ask for replacement or refund.",
      "Preserve unboxing photos, delivery receipt, and package condition before discarding anything.",
      "Ask the platform to freeze closure of the ticket until the missing items issue is resolved.",
    ],
    evidence: [
      "Invoice, order summary, and delivery confirmation.",
      "Unboxing photos or delivery package images.",
      "Support ticket IDs and refund promises made by the seller or platform.",
    ],
  },
  {
    id: "refund-billing",
    title: "Billing error, overcharge, surcharge, or refund denial",
    category: "Billing",
    keywords: ["billing", "charge", "charged", "refund", "surcharge", "late fee", "overcharge", "double debit", "deducted", "auto debit"],
    rights: [
      "Right to transparent pricing and accurate billing.",
      "Right to refund of excess amounts wrongly collected.",
    ],
    laws: [
      "Consumer Protection Act, 2019: misleading pricing, wrongful charges, or refusal to refund can indicate unfair trade practice.",
      "Consumer Protection (E-Commerce) Rules, 2020: platforms should display total price clearly and support effective grievance redressal.",
    ],
    immediateActions: [
      "Request a billing breakup and reversal of the disputed charge in writing.",
      "Share payment proof and bank statement extract showing the debit.",
      "Ask for a final response date before escalating to the grievance officer or consumer commission.",
    ],
    evidence: [
      "Invoice, payment receipt, bank statement, or UPI/card proof.",
      "Screenshots of the displayed price or refund promise.",
      "Cancellation or return acknowledgement if the charge followed a cancellation.",
    ],
  },
  {
    id: "warranty-service-delay",
    title: "Warranty denial or service delay",
    category: "Service",
    keywords: ["warranty", "service team", "service center", "repair delay", "inspection", "claim delayed", "replacement inspection", "after-sales"],
    rights: [
      "Right to promised after-sales support and warranty service within a reasonable time.",
      "Right to remedy when service obligations are delayed or ignored.",
    ],
    laws: [
      "Consumer Protection Act, 2019: unreasonable delay in honoring warranty or service commitments can amount to deficiency in service.",
      "Published warranty terms and service SLAs are relevant evidence against the seller or manufacturer.",
    ],
    immediateActions: [
      "Demand a written repair or replacement timeline under the warranty terms.",
      "Escalate to the brand grievance cell if local service support keeps postponing action.",
      "Ask for a standby unit, refund, or replacement where repeated delays make repair unreasonable.",
    ],
    evidence: [
      "Warranty card and warranty clause screenshots.",
      "Service request numbers, engineer visit logs, and chat transcripts.",
      "Photos showing continuing defect after attempted repairs.",
    ],
  },
  {
    id: "service-cancellation",
    title: "Service deficiency or ignored cancellation",
    category: "Service",
    keywords: ["service", "cancellation", "cancel", "membership", "subscription", "recurring payment", "ignored", "broadband", "gym", "provider"],
    rights: [
      "Right to discontinue a service as per the contract and stop future billing.",
      "Right to compensation or refund where service quality or account closure obligations are not met.",
    ],
    laws: [
      "Consumer Protection Act, 2019: poor service performance and failure to honor cancellation requests can be deficiency in service.",
      "Hidden lock-in conditions or repeated charges after cancellation may support an unfair trade practice claim.",
    ],
    immediateActions: [
      "Send a dated written cancellation request and demand written confirmation.",
      "Ask the provider to stop auto-pay and refund charges collected after the cancellation date.",
      "Escalate to the nodal officer or grievance officer if frontline support does not close the account.",
    ],
    evidence: [
      "Contract or membership terms.",
      "Cancellation email, acknowledgement, or chat transcript.",
      "Bank or card statements showing continued debits.",
    ],
  },
  {
    id: "misleading-description",
    title: "Misleading description, fake claims, or wrong item",
    category: "Product",
    keywords: ["fake", "counterfeit", "wrong item", "misleading", "not as described", "duplicate", "different product", "false claim", "advertised"],
    rights: [
      "Right to be informed correctly about quality, quantity, standard, and authenticity.",
      "Right to refund, replacement, and compensation where the seller misrepresented the product.",
    ],
    laws: [
      "Consumer Protection Act, 2019: false or misleading representation can amount to unfair trade practice.",
      "Consumer Protection (E-Commerce) Rules, 2020: online sellers must present accurate descriptions and relevant seller details.",
    ],
    immediateActions: [
      "Preserve the product listing, images, and specifications shown at the time of purchase.",
      "Demand replacement with the correct item or full refund due to misrepresentation.",
      "Ask the platform to block closure of the case until authenticity or mismatch is addressed.",
    ],
    evidence: [
      "Screenshots of the original listing and claimed specifications.",
      "Photos or expert note showing mismatch or counterfeit indicators.",
      "Invoice, serial number, and seller details.",
    ],
  },
];

const defaultCategoryGuidance = {
  Product: {
    title: "Product quality or delivery issue",
    rights: [
      "Right to safe goods and products fit for normal use.",
      "Right to replacement, repair, refund, or compensation when the product is defective or not delivered as promised.",
    ],
    laws: [
      "Consumer Protection Act, 2019: product defects, unfair trade practices, and product liability principles may apply.",
    ],
    immediateActions: [
      "Keep the product, packaging, invoice, and seller communication safely stored.",
      "Ask for a written remedy timeline from the seller or marketplace.",
    ],
    evidence: ["Invoice, photos, listing screenshots, and written support responses."],
  },
  Service: {
    title: "Service deficiency issue",
    rights: [
      "Right to services performed with reasonable care and within the promised scope and time.",
      "Right to refund or compensation if the provider fails to deliver the agreed service.",
    ],
    laws: [
      "Consumer Protection Act, 2019: deficiency in service may apply where the provider delays, ignores, or under-delivers.",
    ],
    immediateActions: [
      "Request service completion, cancellation, or refund in writing.",
      "Escalate to the grievance officer if the provider ignores repeated follow-ups.",
    ],
    evidence: ["Contract, service request IDs, screenshots, and payment proof."],
  },
  Billing: {
    title: "Billing or payment dispute",
    rights: [
      "Right to transparent charges and accurate invoices.",
      "Right to reversal or refund of unauthorized or excess collections.",
    ],
    laws: [
      "Consumer Protection Act, 2019: wrongful charges and misleading billing practices can support the complaint.",
    ],
    immediateActions: [
      "Ask for a billing breakup and charge reversal deadline.",
      "Preserve bank proof and screenshots showing the promised amount.",
    ],
    evidence: ["Invoice, statement extract, and support ticket evidence."],
  },
  Other: {
    title: "Consumer grievance requiring review",
    rights: [
      "Right to be informed, heard, and fairly compensated when a seller or service provider acts unfairly.",
    ],
    laws: [
      "Consumer Protection Act, 2019: the exact violation depends on the facts, but unfair trade practice or deficiency in service may still apply.",
    ],
    immediateActions: [
      "Write a clear chronology of events and the remedy you want.",
      "Collect all documents before escalating the complaint.",
    ],
    evidence: ["Bills, chats, emails, screenshots, photos, and any expert opinion if relevant."],
  },
};

const unique = (items) => Array.from(new Set((items ?? []).filter(Boolean)));

const countKeywordMatches = (text, keywords) =>
  keywords.reduce((score, keyword) => (text.includes(keyword) ? score + 1 : score), 0);

const parseCostRangeValue = (costRange = "") => {
  const values = Array.from(costRange.matchAll(/\d[\d,]*/g)).map((item) => Number(item[0].replaceAll(",", "")));
  return values.length ? Math.max(...values) : 0;
};

const getSeverityLabel = (score) => {
  if (score >= 85) return "Critical";
  if (score >= 65) return "High";
  if (score >= 40) return "Medium";
  return "Low";
};

const getSuggestedPriority = (score) => {
  if (score >= 70) return "High";
  if (score >= 40) return "Medium";
  return "Low";
};

const getRecommendedForum = (score) => {
  if (score >= 85) return "Immediate escalation to grievance officer and consumer commission preparation";
  if (score >= 65) return "Escalate to grievance officer or nodal team if first response fails";
  if (score >= 40) return "Seller support first, then grievance officer escalation";
  return "Standard seller support and written follow-up";
};

export const analyzeComplaint = ({ title = "", description = "", category = "Other", priority = "Medium", costRange = "", attachments = [] } = {}) => {
  const text = `${title} ${description}`.toLowerCase();
  const sortedMatches = complaintRules
    .map((rule) => ({
      ...rule,
      score: countKeywordMatches(text, rule.keywords),
    }))
    .filter((rule) => rule.score > 0)
    .sort((a, b) => b.score - a.score);

  const primaryMatch = sortedMatches[0] ?? defaultCategoryGuidance[category] ?? defaultCategoryGuidance.Other;
  const supportingMatches = sortedMatches.slice(1, 3);
  const detectedCategory = primaryMatch.category ?? (sortedMatches.length ? category : defaultCategoryGuidance[category] ? category : "Other");
  const costValue = parseCostRangeValue(costRange);
  const attachmentCount = Array.isArray(attachments) ? attachments.length : 0;
  const urgencySignals = ["unsafe", "overheat", "injury", "hazard", "fraud", "counterfeit", "restarts", "wrong charge", "continued debit"];
  const urgencyScore = urgencySignals.reduce((score, keyword) => (text.includes(keyword) ? score + 10 : score), 0);
  const baseScore = (primaryMatch.score ?? 0) * 15;
  const costScore = costValue >= 50000 ? 20 : costValue >= 10000 ? 12 : costValue > 0 ? 6 : 0;
  const attachmentScore = Math.min(attachmentCount * 4, 12);
  const priorityScore = priority === "High" ? 20 : priority === "Medium" ? 10 : 4;
  const severityScore = Math.min(100, baseScore + costScore + attachmentScore + priorityScore + urgencyScore);
  const severityLabel = getSeverityLabel(severityScore);
  const suggestedPriority = getSuggestedPriority(severityScore);
  const recommendedForum = getRecommendedForum(severityScore);

  const issues = [primaryMatch.title, ...supportingMatches.map((item) => item.title)];
  const rights = unique([...(primaryMatch.rights ?? []), ...supportingMatches.flatMap((item) => item.rights ?? [])]).slice(0, 4);
  const laws = unique([...(primaryMatch.laws ?? []), ...supportingMatches.flatMap((item) => item.laws ?? [])]).slice(0, 4);
  const immediateActions = unique([
    ...(primaryMatch.immediateActions ?? []),
    ...supportingMatches.flatMap((item) => item.immediateActions ?? []),
    "Keep all communication in writing and mention the exact remedy you want.",
  ]).slice(0, 5);
  const evidence = unique([...(primaryMatch.evidence ?? []), ...supportingMatches.flatMap((item) => item.evidence ?? [])]).slice(0, 5);

  const confidenceLabel = sortedMatches.length
    ? primaryMatch.score >= 3
      ? "High confidence match"
      : "Possible match"
    : "General guidance";

  return {
    summary: sortedMatches.length
      ? `This complaint appears most related to ${primaryMatch.title.toLowerCase()}.`
      : "This complaint needs a general consumer-rights review based on the facts provided.",
    confidenceLabel,
    detectedCategory,
    severityScore,
    severityLabel,
    suggestedPriority,
    recommendedForum,
    issues,
    rights,
    laws,
    immediateActions,
    evidence,
    escalationSteps: [
      "First raise the issue with the seller, service provider, or marketplace and ask for a written response.",
      "If there is no resolution, escalate to the business grievance officer or nodal support channel.",
      "If the issue remains unresolved, prepare a consumer commission complaint with the documents listed above.",
    ],
    disclaimer:
      "This is guidance for complaint triage, not a final legal determination. The exact law violations depend on the full facts and documents.",
    source: "local-rules",
  };
};

export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? "Invalid date" : dateFormatter.format(date);
};

export const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? "Invalid date" : dateTimeFormatter.format(date);
};

export const getSlaDays = (priority) =>
  ({
    High: 2,
    Medium: 4,
    Low: 6,
  })[priority] ?? 5;

export const calculateDueDate = (createdDate, priority) => {
  const base = new Date(createdDate);
  if (Number.isNaN(base.getTime())) return null;
  base.setHours(0, 0, 0, 0);
  base.setDate(base.getDate() + getSlaDays(priority));
  return base.toISOString().slice(0, 10);
};

export const getStatusStep = (status) => {
  const map = {
    Pending: 1,
    Assigned: 2,
    "In Progress": 3,
    Resolved: 4,
  };

  return map[status] ?? 1;
};

export const groupCount = (items, key) =>
  items.reduce((acc, item) => {
    acc[item[key]] = (acc[item[key]] ?? 0) + 1;
    return acc;
  }, {});

export const buildChartData = (items, key) =>
  Object.entries(groupCount(items, key)).map(([name, value]) => ({ name, value }));

export const complaintSearch = (complaint, query) => {
  const normalized = query.toLowerCase();
  return [complaint.id, complaint.title, complaint.category, complaint.priority, complaint.status, complaint.consumer, complaint.assignedTo]
    .join(" ")
    .toLowerCase()
    .includes(normalized);
};

export const buildHistoryEntry = ({ type, actor, message, timestamp = new Date().toISOString() }) => ({
  id: createId(),
  type,
  actor,
  message,
  timestamp,
});

export const normalizeComplaint = (complaint) => {
  const comments = Array.isArray(complaint.comments) ? complaint.comments : [];
  const attachments = Array.isArray(complaint.attachments) ? complaint.attachments : [];
  const history =
    Array.isArray(complaint.history) && complaint.history.length
      ? complaint.history
      : [
          buildHistoryEntry({
            type: "created",
            actor: complaint.consumer ?? "System",
            message: "Complaint submitted.",
            timestamp: complaint.date,
          }),
          ...comments.map((comment) =>
            buildHistoryEntry({
              type: "comment",
              actor: comment.author,
              message: comment.text,
              timestamp: comment.date,
            }),
          ),
        ];

  return {
    ...complaint,
    comments,
    attachments,
    history,
    analysis: complaint.analysis ?? analyzeComplaint(complaint),
    dueDate: complaint.dueDate ?? calculateDueDate(complaint.date, complaint.priority),
  };
};

export const normalizeComplaints = (complaints = []) => complaints.map(normalizeComplaint);

export const isComplaintOverdue = (complaint, referenceDate = new Date()) => {
  if (!complaint?.dueDate || complaint.status === "Resolved") return false;
  const due = new Date(complaint.dueDate);
  const reference = new Date(referenceDate);
  due.setHours(0, 0, 0, 0);
  reference.setHours(0, 0, 0, 0);
  return due < reference;
};

export const getSlaStatus = (complaint, referenceDate = new Date()) => {
  if (!complaint?.dueDate) return "No SLA";
  if (complaint.status === "Resolved") return "Resolved";

  const due = new Date(complaint.dueDate);
  const reference = new Date(referenceDate);
  due.setHours(0, 0, 0, 0);
  reference.setHours(0, 0, 0, 0);

  const diffDays = Math.round((due - reference) / 86400000);
  if (diffDays < 0) return "Overdue";
  if (diffDays === 0) return "Due Today";
  if (diffDays === 1) return "1 day left";
  return `${diffDays} days left`;
};

export const readLocalStorage = (key, fallback) => {
  if (typeof window === "undefined") return fallback;

  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export const writeLocalStorage = (key, value) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore local storage failures and keep the app usable.
  }
};

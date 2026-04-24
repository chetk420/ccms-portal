import { analyzeComplaint } from "../utils/helpers";

const ANALYZER_URL = import.meta.env.VITE_COMPLAINT_ANALYZER_URL;

const isObject = (value) => typeof value === "object" && value !== null;

const normalizeRemoteAnalysis = (payload, input) => {
  if (!isObject(payload)) return null;

  const fallback = analyzeComplaint(input);

  return {
    ...fallback,
    ...payload,
    laws: Array.isArray(payload.laws) ? payload.laws : fallback.laws,
    rights: Array.isArray(payload.rights) ? payload.rights : fallback.rights,
    issues: Array.isArray(payload.issues) ? payload.issues : fallback.issues,
    immediateActions: Array.isArray(payload.immediateActions) ? payload.immediateActions : fallback.immediateActions,
    evidence: Array.isArray(payload.evidence) ? payload.evidence : fallback.evidence,
    escalationSteps: Array.isArray(payload.escalationSteps) ? payload.escalationSteps : fallback.escalationSteps,
    source: "api",
  };
};

export async function getComplaintAnalysis(input, { signal } = {}) {
  if (!ANALYZER_URL) {
    return analyzeComplaint(input);
  }

  try {
    const response = await fetch(ANALYZER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      signal,
    });

    if (!response.ok) {
      throw new Error(`Analyzer request failed with ${response.status}`);
    }

    const payload = await response.json();
    return normalizeRemoteAnalysis(payload, input) ?? analyzeComplaint(input);
  } catch (error) {
    if (error?.name === "AbortError") {
      throw error;
    }

    return analyzeComplaint(input);
  }
}

import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { NotificationProvider, useNotification } from "./components/NotificationProvider";
import LoadingSkeleton from "./components/LoadingSkeleton";
import { initialComplaints, users } from "./data/mockData";
import { buildHistoryEntry, normalizeComplaints, readLocalStorage, writeLocalStorage } from "./utils/helpers";
import { getComplaintAnalysis } from "./services/complaintAnalysis";

const AuthPage = lazy(() => import("./pages/AuthPage"));
const ComplaintDetailsPage = lazy(() => import("./pages/ComplaintDetailsPage"));
const ComplaintsPage = lazy(() => import("./pages/ComplaintsPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));

const storageKeys = {
  authMode: "ccms-auth-mode",
  authenticated: "ccms-authenticated",
  currentUser: "ccms-current-user",
  complaints: "ccms-complaints",
  selectedComplaintId: "ccms-selected-complaint-id",
  darkMode: "ccms-dark-mode",
};

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useNotification();
  const [authMode, setAuthMode] = useState(() => readLocalStorage(storageKeys.authMode, "login"));
  const [currentUser, setCurrentUser] = useState(() => readLocalStorage(storageKeys.currentUser, users[0]));
  const [authenticated, setAuthenticated] = useState(() => readLocalStorage(storageKeys.authenticated, false));
  const [complaints, setComplaints] = useState(() =>
    normalizeComplaints(readLocalStorage(storageKeys.complaints, initialComplaints)),
  );
  const [selectedComplaintId, setSelectedComplaintId] = useState(() =>
    readLocalStorage(storageKeys.selectedComplaintId, initialComplaints[0]?.id ?? null),
  );
  const [darkMode, setDarkMode] = useState(() => readLocalStorage(storageKeys.darkMode, true));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    writeLocalStorage(storageKeys.authMode, authMode);
  }, [authMode]);

  useEffect(() => {
    writeLocalStorage(storageKeys.currentUser, currentUser);
  }, [currentUser]);

  useEffect(() => {
    writeLocalStorage(storageKeys.authenticated, authenticated);
  }, [authenticated]);

  useEffect(() => {
    writeLocalStorage(storageKeys.complaints, complaints);
  }, [complaints]);

  useEffect(() => {
    writeLocalStorage(storageKeys.selectedComplaintId, selectedComplaintId);
  }, [selectedComplaintId]);

  useEffect(() => {
    writeLocalStorage(storageKeys.darkMode, darkMode);
  }, [darkMode]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!complaints.length) {
      setSelectedComplaintId(null);
      return;
    }

    const hasSelectedComplaint = complaints.some((complaint) => complaint.id === selectedComplaintId);
    if (!hasSelectedComplaint) {
      setSelectedComplaintId(complaints[0].id);
    }
  }, [complaints, selectedComplaintId]);

  const selectedComplaint = useMemo(
    () => complaints.find((complaint) => complaint.id === selectedComplaintId) ?? complaints[0],
    [complaints, selectedComplaintId],
  );

  const handleLogin = ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matchedUser = users.find((user) => user.email.toLowerCase() === normalizedEmail && user.password === password);
    if (!matchedUser) {
      notify("Invalid credentials. Use one of the demo accounts.");
      return;
    }

    setCurrentUser(matchedUser);
    setAuthenticated(true);
    notify(`Signed in as ${matchedUser.role}.`, "success");
    navigate("/");
  };

  const handleRegister = (payload) => {
    const normalizedPayload = {
      ...payload,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password.trim(),
    };

    if (!normalizedPayload.name || !normalizedPayload.email || !normalizedPayload.password) {
      notify("Complete all registration fields before continuing.");
      return;
    }

    setCurrentUser({ ...normalizedPayload, id: `USR-${users.length + 1}` });
    setAuthenticated(true);
    notify(`Account created for ${normalizedPayload.role}.`, "success");
    navigate("/");
  };

  const handleAddComplaint = async (form) => {
    const normalizedForm = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      priority: form.priority,
      costRange: form.costRange.trim(),
      attachments: Array.isArray(form.attachments) ? form.attachments : [],
      categoryManuallyEdited: Boolean(form.categoryManuallyEdited),
    };

    if (!normalizedForm.title || !normalizedForm.description || !normalizedForm.costRange) {
      notify("Add a title, description, and cost range before submitting.");
      return false;
    }

    const analysis = form.analysis ?? (await getComplaintAnalysis(normalizedForm));
    const category = normalizedForm.categoryManuallyEdited ? normalizedForm.category : analysis.detectedCategory ?? normalizedForm.category;
    const priority = analysis.suggestedPriority ?? normalizedForm.priority;

    const complaint = {
      title: normalizedForm.title,
      description: normalizedForm.description,
      costRange: normalizedForm.costRange,
      attachments: normalizedForm.attachments,
      category,
      priority,
      id: `CMP-${Math.floor(Math.random() * 9000 + 1000)}`,
      status: "Pending",
      date: new Date().toISOString().slice(0, 10),
      consumer: currentUser.name,
      assignedTo: "Unassigned",
      escalated: priority === "High",
      analysis,
      comments: [],
      history: [
        buildHistoryEntry({
          type: "created",
          actor: currentUser.name,
          message: "Complaint submitted and added to the queue.",
        }),
      ],
    };
    setComplaints((prev) => normalizeComplaints([complaint, ...prev]));
    setSelectedComplaintId(complaint.id);
    notify("Complaint submitted successfully.", "success");
    return true;
  };

  const handleUpdateComplaint = (complaintId, patch) => {
    setComplaints((prev) =>
      normalizeComplaints(
        prev.map((complaint) => {
          if (complaint.id !== complaintId) return complaint;

          const nextComplaint = { ...complaint, ...patch };
          const history = [...(complaint.history ?? [])];

          if (patch.status && patch.status !== complaint.status) {
            history.push(
              buildHistoryEntry({
                type: "status",
                actor: currentUser.name,
                message: `Status changed from ${complaint.status} to ${patch.status}.`,
              }),
            );
          }

          if (Object.prototype.hasOwnProperty.call(patch, "assignedTo") && patch.assignedTo !== complaint.assignedTo) {
            history.push(
              buildHistoryEntry({
                type: "assignment",
                actor: currentUser.name,
                message: `Assigned to ${patch.assignedTo || "Unassigned"}.`,
              }),
            );
          }

          if (Object.prototype.hasOwnProperty.call(patch, "escalated") && patch.escalated !== complaint.escalated) {
            history.push(
              buildHistoryEntry({
                type: patch.escalated ? "escalated" : "deescalated",
                actor: currentUser.name,
                message: patch.escalated ? "Complaint escalated for authority review." : "Escalation cleared.",
              }),
            );
          }

          return {
            ...nextComplaint,
            history,
          };
        }),
      ),
    );
    notify("Complaint updated.", "success");
  };

  const handleViewComplaint = (complaint) => {
    setSelectedComplaintId(complaint.id);
    navigate("/complaint-details");
  };

  const handleAddComment = (text) => {
    setComplaints((prev) =>
      normalizeComplaints(
        prev.map((complaint) =>
          complaint.id === selectedComplaintId
            ? {
                ...complaint,
                comments: [
                  ...complaint.comments,
                  {
                    id: complaint.comments.length + 1,
                    author: currentUser.name,
                    text,
                    date: new Date().toISOString(),
                  },
                ],
                history: [
                  ...(complaint.history ?? []),
                  buildHistoryEntry({
                    type: "comment",
                    actor: currentUser.name,
                    message: text,
                  }),
                ],
              }
            : complaint,
        ),
      ),
    );
    notify("Comment added.", "success");
  };

  if (!authenticated) {
    return (
      <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><LoadingSkeleton /></div>}>
        <AuthPage mode={authMode} onLogin={handleLogin} onRegister={handleRegister} setMode={setAuthMode} />
      </Suspense>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden p-4 lg:p-5">
      <div className="mesh-orb left-[-5rem] top-[8rem] h-48 w-48 bg-sky-400/40" />
      <div className="mesh-orb right-[6%] top-[5rem] h-64 w-64 bg-emerald-400/25" />
      <div className="mesh-orb bottom-[10%] right-[18%] h-56 w-56 bg-amber-300/20" />
      <div className="relative z-10 mx-auto grid max-w-[1700px] gap-4 lg:grid-cols-[280px_1fr]">
        <Sidebar mobileOpen={mobileOpen} currentUser={currentUser} complaints={complaints} />
        <main className="space-y-4">
          <Navbar
            currentUser={currentUser}
            complaints={complaints}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            setMobileOpen={setMobileOpen}
            search={search}
            setSearch={setSearch}
          />
          <Suspense fallback={<LoadingSkeleton />}>
            <Routes>
              <Route
                path="/"
                element={
                  <DashboardPage
                    currentUser={currentUser}
                    complaints={complaints}
                    search={search}
                    onAddComplaint={handleAddComplaint}
                    onViewComplaint={handleViewComplaint}
                    onUpdateComplaint={handleUpdateComplaint}
                  />
                }
              />
              <Route path="/complaints" element={<ComplaintsPage complaints={complaints} onViewComplaint={handleViewComplaint} />} />
              <Route path="/reports" element={<ReportsPage complaints={complaints} />} />
              <Route
                path="/settings"
                element={<SettingsPage currentUser={currentUser} darkMode={darkMode} complaints={complaints} />}
              />
              <Route
                path="/complaint-details"
                element={<ComplaintDetailsPage complaint={selectedComplaint} onBack={() => navigate(-1)} onAddComment={handleAddComment} />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
}

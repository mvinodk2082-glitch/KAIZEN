import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { INITIAL_KAIZENS } from "../data/mockKaizens";
import { USERS } from "../data/mockUsers";
import { TEAMS } from "../data/mockTeams";
import { INITIAL_NOTIFICATIONS } from "../data/mockNotifications";
import { annualHoursSaved } from "../utils/productivity";
import { computeInnovationScore } from "../utils/innovationScore";

const KaizenContext = createContext(null);

const STORAGE_KEY = "kaizen-portal-v2";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function nextId(kaizens) {
  const year = new Date().getFullYear();
  const nums = kaizens
    .map((k) => {
      const m = String(k.id).match(/_(\d+)$/);
      return m ? Number(m[1]) : 0;
    })
    .filter(Boolean);
  const n = (nums.length ? Math.max(...nums) : 500) + 1;
  return `CS${year}_${String(n).padStart(4, "0")}`;
}

export function KaizenProvider({ children }) {
  const saved = loadState();
  const [kaizens, setKaizens] = useState(saved?.kaizens || INITIAL_KAIZENS);
  const [users, setUsers] = useState(saved?.users || USERS);
  const [teams] = useState(TEAMS);
  const [notifications, setNotifications] = useState(
    saved?.notifications || INITIAL_NOTIFICATIONS
  );
  const [currentUserId, setCurrentUserId] = useState(saved?.currentUserId || "u1");
  const [demoRole, setDemoRole] = useState(saved?.demoRole || null);
  const [toast, setToast] = useState(null);
  const [drawerKaizenId, setDrawerKaizenId] = useState(null);
  const [activity, setActivity] = useState(
    saved?.activity || [
      { id: "a1", text: "Vinod Kumar submitted CS2026_0342", at: "2026-03-15" },
      { id: "a2", text: "James Chen submitted CS2026_0401 for review", at: "2026-04-10" },
      { id: "a3", text: "Marcus Lee’s CS2026_0450 was approved", at: "2026-04-18" },
      { id: "a4", text: "Priya Sharma commented on CS2026_0281", at: "2026-02-10" },
    ]
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        kaizens,
        users,
        notifications,
        currentUserId,
        demoRole,
        activity,
      })
    );
  }, [kaizens, users, notifications, currentUserId, demoRole, activity]);

  const currentUser = useMemo(() => {
    const u = users.find((x) => x.id === currentUserId) || users[0];
    if (demoRole) return { ...u, role: demoRole };
    return u;
  }, [users, currentUserId, demoRole]);

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const getUser = useCallback(
    (id) => users.find((u) => u.id === id),
    [users]
  );
  const getTeam = useCallback(
    (id) => teams.find((t) => t.id === id),
    [teams]
  );
  const getKaizen = useCallback(
    (id) => kaizens.find((k) => k.id === id),
    [kaizens]
  );

  const userKaizens = useMemo(
    () => kaizens.filter((k) => k.ownerId === currentUser.id),
    [kaizens, currentUser.id]
  );

  const innovation = useMemo(
    () => computeInnovationScore(userKaizens, kaizens),
    [userKaizens, kaizens]
  );

  const canReview = ["Reviewer", "Team Focal", "Department Focal", "Administrator"].includes(
    currentUser.role
  );
  const isAdmin = currentUser.role === "Administrator";
  const isFocal = ["Team Focal", "Department Focal", "Administrator"].includes(
    currentUser.role
  );

  const saveKaizen = useCallback(
    (payload, { asDraft = false } = {}) => {
      const now = new Date().toISOString().slice(0, 10);
      const productivity = payload.productivity || {};
      const hours = annualHoursSaved(productivity);
      const citations = payload.citations || [];

      if (payload.id && kaizens.some((k) => k.id === payload.id)) {
        setKaizens((prev) =>
          prev.map((k) => {
            if (k.id !== payload.id) return k;
            const status = asDraft ? "Draft" : payload.status || k.status;
            return {
              ...k,
              ...payload,
              productivity,
              annualHoursSaved: hours,
              citations,
              status: asDraft ? "Draft" : status === "Draft" ? "Submitted" : status,
              modifiedAt: now,
              audit: [
                ...(k.audit || []),
                {
                  at: now,
                  action: asDraft ? "Draft updated" : "Updated / submitted",
                  by: currentUser.id,
                },
              ],
            };
          })
        );
        showToast(asDraft ? "Draft saved" : "Kaizen updated");
        return payload.id;
      }

      const id = payload.id || nextId(kaizens);
      const status = asDraft ? "Draft" : "Submitted";
      const created = {
        id,
        title: payload.title || "Untitled Kaizen",
        ownerId: currentUser.id,
        teamId: currentUser.teamId,
        status,
        type: payload.type || "Process Improvement",
        highImpact: !!payload.highImpact,
        hosElement: payload.hosElement || "Efficiency",
        summary: payload.summary || "",
        problem: payload.problem || "",
        improvement: payload.improvement || "",
        benefits: payload.benefits || "",
        productivity,
        annualHoursSaved: hours,
        citations,
        citationCount: 0,
        viewCount: 0,
        adoptionCount: 0,
        commentCount: 0,
        createdAt: now,
        modifiedAt: now,
        reviewerId: null,
        attachments: payload.attachments || [],
        comments: [],
        audit: [
          {
            at: now,
            action: asDraft ? "Created draft" : "Created and submitted",
            by: currentUser.id,
          },
        ],
      };

      // Increment citation counts on referenced kaizens
      if (!asDraft && citations.length) {
        setKaizens((prev) => {
          const updated = prev.map((k) =>
            citations.includes(k.id)
              ? {
                  ...k,
                  citationCount: (k.citationCount || 0) + 1,
                }
              : k
          );
          return [created, ...updated];
        });
      } else {
        setKaizens((prev) => [created, ...prev]);
      }

      setActivity((prev) => [
        {
          id: `a${Date.now()}`,
          text: `${currentUser.name} ${asDraft ? "saved draft" : "submitted"} ${id}`,
          at: now,
        },
        ...prev,
      ].slice(0, 30));

      showToast(asDraft ? "Draft saved" : "Kaizen submitted");
      return id;
    },
    [kaizens, currentUser, showToast]
  );

  const cloneKaizen = useCallback(
    (id) => {
      const src = kaizens.find((k) => k.id === id);
      if (!src) return null;
      const newId = nextId(kaizens);
      const now = new Date().toISOString().slice(0, 10);
      const clone = {
        ...src,
        id: newId,
        title: `${src.title} (Copy)`,
        ownerId: currentUser.id,
        teamId: currentUser.teamId,
        status: "Draft",
        citationCount: 0,
        viewCount: 0,
        adoptionCount: 0,
        commentCount: 0,
        citations: [],
        createdAt: now,
        modifiedAt: now,
        reviewerId: null,
        comments: [],
        audit: [{ at: now, action: "Cloned from " + id, by: currentUser.id }],
      };
      setKaizens((prev) => [clone, ...prev]);
      showToast(`Cloned as ${newId}`);
      return newId;
    },
    [kaizens, currentUser, showToast]
  );

  const updateStatus = useCallback(
    (id, status) => {
      const now = new Date().toISOString().slice(0, 10);
      setKaizens((prev) =>
        prev.map((k) =>
          k.id === id
            ? {
                ...k,
                status,
                reviewerId: currentUser.id,
                modifiedAt: now,
                audit: [
                  ...(k.audit || []),
                  { at: now, action: `Status → ${status}`, by: currentUser.id },
                ],
              }
            : k
        )
      );
      showToast(`${id} marked ${status}`);
    },
    [currentUser, showToast]
  );

  const addComment = useCallback(
    (kaizenId, text) => {
      if (!text?.trim()) return;
      const now = new Date().toISOString().slice(0, 10);
      setKaizens((prev) =>
        prev.map((k) =>
          k.id === kaizenId
            ? {
                ...k,
                commentCount: (k.commentCount || 0) + 1,
                comments: [
                  ...(k.comments || []),
                  {
                    id: `c${Date.now()}`,
                    userId: currentUser.id,
                    text: text.trim(),
                    createdAt: now,
                  },
                ],
              }
            : k
        )
      );
    },
    [currentUser]
  );

  const incrementView = useCallback((id) => {
    setKaizens((prev) =>
      prev.map((k) =>
        k.id === id ? { ...k, viewCount: (k.viewCount || 0) + 1 } : k
      )
    );
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const upsertUser = useCallback(
    (user) => {
      setUsers((prev) => {
        const exists = prev.some((u) => u.id === user.id);
        if (exists) {
          return prev.map((u) => (u.id === user.id ? { ...u, ...user } : u));
        }
        const id = user.id || `u${Date.now()}`;
        return [...prev, { ...user, id, active: user.active !== false }];
      });
      showToast("User saved");
    },
    [showToast]
  );

  const teamStats = useMemo(() => {
    return teams.map((t) => {
      const tK = kaizens.filter((k) => k.teamId === t.id);
      const hours = tK.reduce((s, k) => s + (k.annualHoursSaved || 0), 0);
      const members = users.filter((u) => u.teamId === t.id && u.active);
      return {
        ...t,
        kaizenCount: tK.length,
        productivityHours: hours,
        memberCount: members.length || t.memberCount,
        pending: tK.filter((k) =>
          ["Pending Review", "Submitted"].includes(k.status)
        ).length,
      };
    });
  }, [teams, kaizens, users]);

  const value = {
    kaizens,
    users,
    teams,
    teamStats,
    notifications,
    currentUser,
    currentUserId,
    setCurrentUserId,
    demoRole,
    setDemoRole,
    toast,
    showToast,
    drawerKaizenId,
    setDrawerKaizenId,
    activity,
    getUser,
    getTeam,
    getKaizen,
    userKaizens,
    innovation,
    canReview,
    isAdmin,
    isFocal,
    saveKaizen,
    cloneKaizen,
    updateStatus,
    addComment,
    incrementView,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
    upsertUser,
    setKaizens,
  };

  return (
    <KaizenContext.Provider value={value}>{children}</KaizenContext.Provider>
  );
}

export function useKaizenStore() {
  const ctx = useContext(KaizenContext);
  if (!ctx) throw new Error("useKaizenStore must be used within KaizenProvider");
  return ctx;
}

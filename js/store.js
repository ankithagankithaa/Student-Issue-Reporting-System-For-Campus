/* =========================================================
   CampusFix — Data Layer
   All three phases (Report / Board / Admin) read and write
   through this single store, backed by localStorage so the
   whole demo works with zero backend.
   ========================================================= */

const CampusFix = (() => {
  const KEY = "campusfix_issues_v1";
  const VOTES_KEY = "campusfix_votes_v1";
  const ADMIN_KEY = "campusfix_admin_session";
  const ADMIN_CODE = "campus123"; // demo-only passcode, see README

  const CATEGORIES = [
    "Electrical", "Plumbing", "Wi-Fi & Network", "Furniture",
    "Cleanliness & Waste", "Safety & Security", "HVAC", "Other"
  ];

  const LOCATIONS = [
    "Hostel Block A", "Hostel Block B", "Main Library", "Academic Block 1",
    "Academic Block 2", "Cafeteria", "Sports Complex", "Computer Lab",
    "Auditorium", "Parking Area", "Campus Grounds", "Other"
  ];

  function seed() {
    const existing = localStorage.getItem(KEY);
    if (existing) return;
    const now = Date.now();
    const day = 86400000;
    const demo = [
      {
        id: "CF-10231",
        title: "Flickering lights in Room 204",
        description: "The tube lights in the second-floor seminar room flicker constantly and one has gone completely dark. Makes it hard to read the whiteboard during evening classes.",
        category: "Electrical",
        location: "Academic Block 1",
        priority: "medium",
        reporterName: "Aisha Rahman",
        reporterContact: "aisha.r@campus.edu",
        status: "open",
        adminNote: "",
        votes: 7,
        createdAt: now - 2 * day
      },
      {
        id: "CF-10229",
        title: "Wi-Fi drops every evening in Hostel B",
        description: "Connection to the campus network becomes unusable after 8 PM, right when most people are working on assignments. Seems to affect the whole third floor.",
        category: "Wi-Fi & Network",
        location: "Hostel Block B",
        priority: "high",
        reporterName: "Marco Silva",
        reporterContact: "marco.s@campus.edu",
        status: "in-progress",
        adminNote: "IT team is re-routing the floor-3 access point. ETA Thursday.",
        votes: 23,
        createdAt: now - 5 * day
      },
      {
        id: "CF-10220",
        title: "Broken chair legs in Library reading hall",
        description: "Three chairs near the periodicals section have cracked legs and wobble badly. Risk of someone falling.",
        category: "Furniture",
        location: "Main Library",
        priority: "medium",
        reporterName: "Priya Nair",
        reporterContact: "priya.n@campus.edu",
        status: "resolved",
        adminNote: "Chairs replaced on Monday. Old ones sent for repair.",
        votes: 11,
        createdAt: now - 9 * day
      },
      {
        id: "CF-10215",
        title: "Overflowing bins outside Cafeteria",
        description: "Waste bins near the cafeteria entrance haven't been cleared in two days and are attracting flies.",
        category: "Cleanliness & Waste",
        location: "Cafeteria",
        priority: "high",
        reporterName: "Anonymous",
        reporterContact: "",
        status: "open",
        adminNote: "",
        votes: 15,
        createdAt: now - 1 * day
      },
      {
        id: "CF-10209",
        title: "AC unit leaking in Computer Lab 2",
        description: "Water is dripping from the AC unit directly above two workstations. Cables are nearby, this feels like a safety issue.",
        category: "HVAC",
        location: "Computer Lab",
        priority: "high",
        reporterName: "David Kim",
        reporterContact: "david.k@campus.edu",
        status: "in-progress",
        adminNote: "Maintenance notified, part on order.",
        votes: 9,
        createdAt: now - 3 * day
      },
      {
        id: "CF-10198",
        title: "Dim lighting in Parking Area B",
        description: "Several lamp posts in the north parking area are out, making it unsafe to walk to the hostel after evening classes.",
        category: "Safety & Security",
        location: "Parking Area",
        priority: "high",
        reporterName: "Anonymous",
        reporterContact: "",
        status: "resolved",
        adminNote: "New LED fixtures installed campus-wide in that zone.",
        votes: 31,
        createdAt: now - 14 * day
      }
    ];
    localStorage.setItem(KEY, JSON.stringify(demo));
  }

  function all() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function save(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function genId() {
    const n = 10000 + Math.floor(Math.random() * 89999);
    return `CF-${n}`;
  }

  function addIssue(issue) {
    const list = all();
    const record = {
      id: genId(),
      status: "open",
      adminNote: "",
      votes: 0,
      createdAt: Date.now(),
      ...issue
    };
    list.unshift(record);
    save(list);
    return record;
  }

  function updateIssue(id, patch) {
    const list = all();
    const idx = list.findIndex(i => i.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch };
    save(list);
    return list[idx];
  }

  function deleteIssue(id) {
    save(all().filter(i => i.id !== id));
  }

  function getVotes() {
    try {
      return JSON.parse(localStorage.getItem(VOTES_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function hasVoted(id) {
    return !!getVotes()[id];
  }

  function toggleVote(id) {
    const votes = getVotes();
    const list = all();
    const idx = list.findIndex(i => i.id === id);
    if (idx === -1) return null;
    if (votes[id]) {
      delete votes[id];
      list[idx].votes = Math.max(0, (list[idx].votes || 0) - 1);
    } else {
      votes[id] = true;
      list[idx].votes = (list[idx].votes || 0) + 1;
    }
    localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
    save(list);
    return list[idx];
  }

  function isAdmin() {
    return sessionStorage.getItem(ADMIN_KEY) === "true";
  }

  function login(code) {
    if (code === ADMIN_CODE) {
      sessionStorage.setItem(ADMIN_KEY, "true");
      return true;
    }
    return false;
  }

  function logout() {
    sessionStorage.removeItem(ADMIN_KEY);
  }

  function timeAgo(ts) {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    return `${months}mo ago`;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str ?? "";
    return div.innerHTML;
  }

  seed();

  return {
    CATEGORIES, LOCATIONS,
    all, addIssue, updateIssue, deleteIssue,
    toggleVote, hasVoted,
    isAdmin, login, logout,
    timeAgo, escapeHtml
  };
})();

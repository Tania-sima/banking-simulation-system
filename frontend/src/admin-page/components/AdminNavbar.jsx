
import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  Search,
  Bell,
  Menu,
  LogOut,
  ShieldCheck,
  ChevronDown,
  Users,
  Building2,
  ArrowLeftRight,
  FileText,
  LayoutDashboard,
  CheckCheck,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";


import {
  showConfirm,
  showSuccess,
  showError,
} from "../../Utilities/sweetAlert";
import { AuthContext } from "../../context/AuthProvider";
import api from "../../services/api";
import { UnityPayLogo } from "../../components/Navbar";

const searchItems = [
  {
    title: "Dashboard",
    path: "/admin",
    keywords: "home overview dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Manage Users",
    path: "/admin/users",
    keywords: "users customers manage",
    icon: Users,
  },
  {
    title: "Bank Accounts",
    path: "/admin/accounts",
    keywords: "accounts bank manage",
    icon: Building2,
  },
  {
    title: "Transactions",
    path: "/admin/transactions",
    keywords: "transactions payments",
    icon: ArrowLeftRight,
  },
  {
    title: "Deposit Records",
    path: "/admin/deposits",
    keywords: "deposits fdr dps",
    icon: FileText,
  },
];

const AdminNavbar = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const { user, logoutUser } = useContext(AuthContext);

  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(false);

  // Admin Notification Sound
const [notificationSound, setNotificationSound] = useState(() => {
  const saved = localStorage.getItem("unitypay_admin_notification_sound");
  return saved === null ? true : JSON.parse(saved);
});

const notificationAudioRef = useRef(null);
const knownNotificationIdsRef = useRef(new Set());
const notificationInitializedRef = useRef(false);

// Save Admin Notification Sound Preference
useEffect(() => {
  localStorage.setItem(
    "unitypay_admin_notification_sound",
    JSON.stringify(notificationSound)
  );
}, [notificationSound]);

// Play Admin Notification Sound
const playAdminNotificationSound = () => {
  if (!notificationSound) return;

  try {
    if (!notificationAudioRef.current) {
      notificationAudioRef.current = new Audio(
        "/sounds/notification-sound.wav"
      );

      notificationAudioRef.current.volume = 0.8;
    }

    const audio = notificationAudioRef.current;
    audio.currentTime = 0;

    audio.play().catch((error) => {
      console.warn("Admin notification sound failed:", error);
    });
  } catch (error) {
    console.error("Admin sound error:", error);
  }
};

// Unlock Admin Notification Audio
const unlockAdminNotificationSound = () => {
  if (!notificationAudioRef.current) {
    notificationAudioRef.current = new Audio(
      "/sounds/notification-sound.wav"
    );
  }

  const audio = notificationAudioRef.current;

  audio.muted = true;

  audio.play()
    .then(() => {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
    })
    .catch((error) => {
      audio.muted = false;
      console.warn("Admin audio unlock failed:", error);
    });
};

  const searchRef = useRef(null);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const adminName = user?.displayName || "Administrator";
  const adminEmail = user?.email || "";
  const initials = adminName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Fetch notifications
  const fetchNotifications = async (showLoader = false) => {
    try {
      if (showLoader) setNotificationLoading(true);

      const response = await api.get("/admin/notifications");

     if (response.data?.success) {
  const latestNotifications = response.data.notifications || [];

  // First fetch: old notifications initialize, no sound
  if (!notificationInitializedRef.current) {
    knownNotificationIdsRef.current = new Set(
      latestNotifications.map((item) => item.eventId)
    );

    notificationInitializedRef.current = true;
  } else {
    // Check for genuinely new notifications
    const newNotifications = latestNotifications.filter(
      (item) => !knownNotificationIdsRef.current.has(item.eventId)
    );

    if (newNotifications.length > 0) {
      playAdminNotificationSound();
    }

    // Update known notification IDs
    latestNotifications.forEach((item) => {
      knownNotificationIdsRef.current.add(item.eventId);
    });
  }

  setNotifications(latestNotifications);
  setUnreadCount(response.data.unreadCount || 0);
}
    } catch (error) {
      console.error("Notification fetch error:", error);
    } finally {
      if (showLoader) setNotificationLoading(false);
    }
  };

  // Initial fetch and automatic refresh
  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setShowSearch(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfile(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Search filtering
  const filteredItems = searchItems.filter((item) => {
    const value = search.toLowerCase();

    return (
      item.title.toLowerCase().includes(value) ||
      item.keywords.toLowerCase().includes(value)
    );
  });

  const handleSearchNavigate = (path) => {
    navigate(path);
    setSearch("");
    setShowSearch(false);
  };

  // Mark single notification as read
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await api.patch(
          `/admin/notifications/${encodeURIComponent(
            notification.eventId
          )}/read`
        );

        setNotifications((previous) =>
          previous.map((item) =>
            item.eventId === notification.eventId
              ? { ...item, isRead: true }
              : item
          )
        );

        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      setShowNotifications(false);

      if (notification.target) {
        navigate(notification.target);
      }
    } catch (error) {
      console.error("Mark notification read error:", error);
      showError("Failed", "Could not open this notification.");
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      await api.patch("/admin/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Mark all read error:", error);
      showError("Failed", "Could not mark notifications as read.");
    }
  };

  // Logout
  const handleLogout = async () => {
    const result = await showConfirm(
      "Logout?",
      "Are you sure you want to logout?"
    );

    if (!result.isConfirmed) return;

    try {
      await logoutUser();
      await showSuccess("Logged Out", "You have logged out successfully.");
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      showError("Logout Failed", "Please try again.");
    }
  };

  const formatTime = (date) => {
    if (!date) return "";

    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) return "";

    return notificationDate.toLocaleString("en-BD", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getNotificationIcon = (type) => {
    if (type === "user") return Users;
    if (type === "deposit") return FileText;
    if (type === "transaction") return ArrowLeftRight;
    return Bell;
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white shadow-sm">
      <div className="flex h-16 items-center justify-between gap-3 px-3 sm:px-5 lg:px-6">

        {/* Left Section */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu size={22} />
          </button>

          <div className="flex items-center gap-2">
            <UnityPayLogo></UnityPayLogo>
            <span className="hidden rounded-md bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-700 sm:inline-block">
              Admin Panel
            </span>
          </div>
        </div>

        {/* Search Section */}
        <div
          ref={searchRef}
          className="relative hidden w-full max-w-md md:block"
        >
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 transition focus-within:border-teal-500 focus-within:bg-white">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              placeholder="Search admin pages..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setShowSearch(true);
              }}
              onFocus={() => setShowSearch(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setShowSearch(false);
                }

                if (event.key === "Enter" && filteredItems.length > 0) {
                  handleSearchNavigate(filteredItems[0].path);
                }
              }}
              className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {showSearch && search && (
            <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.path}
                      onClick={() => handleSearchNavigate(item.path)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-teal-50"
                    >
                      <Icon size={18} className="text-teal-600" />
                      {item.title}
                    </button>
                  );
                })
              ) : (
                <p className="px-4 py-4 text-center text-sm text-slate-500">
                  No pages found.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right Section */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">

          {/* Admin Notification Sound Toggle */}
<button
  type="button"
 onClick={() => {
  const nextState = !notificationSound;

  if (nextState) {
    unlockAdminNotificationSound();
  }

  setNotificationSound(nextState);
}}
  title={
    notificationSound
      ? "Turn notification sound off"
      : "Turn notification sound on"
  }
  aria-label={
    notificationSound
      ? "Turn notification sound off"
      : "Turn notification sound on"
  }
  className={`rounded-xl p-2.5 transition ${
    notificationSound
      ? "bg-teal-50 text-teal-700 hover:bg-teal-100"
      : "bg-slate-100 text-slate-400 hover:bg-slate-200"
  }`}
>
  {notificationSound ? (
    <Volume2 size={20} />
  ) : (
    <VolumeX size={20} />
  )}
</button>

          {/* Notifications */}
          <div ref={notificationRef} className="relative">
            <button
              onClick={() => {
                setShowNotifications((previous) => !previous);
                setShowProfile(false);
                if (!showNotifications) fetchNotifications(true);
              }}
              className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell size={21} />

              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-3 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      Notifications
                    </h3>
                    <p className="text-xs text-slate-500">
                      {unreadCount} unread notifications
                    </p>
                  </div>

                  <button
                    onClick={handleMarkAllRead}
                    disabled={unreadCount === 0}
                    className="flex items-center gap-1 text-xs font-semibold text-teal-600 transition hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <CheckCheck size={15} />
                    Mark all read
                  </button>
                </div>

                <div className="max-h-[380px] overflow-y-auto">
                  {notificationLoading ? (
                    <div className="py-10 text-center text-sm text-slate-500">
                      Loading notifications...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                      <Bell
                        size={30}
                        className="mx-auto mb-2 text-slate-300"
                      />
                      <p className="text-sm font-medium text-slate-600">
                        No notifications yet
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        New activities will appear here.
                      </p>
                    </div>
                  ) : (
                    notifications.map((notification) => {
                      const Icon = getNotificationIcon(notification.type);

                      return (
                        <button
                          key={notification.eventId}
                          onClick={() =>
                            handleNotificationClick(notification)
                          }
                          className={`flex w-full gap-3 border-b border-slate-100 px-4 py-3 text-left transition hover:bg-slate-50 ${
                            !notification.isRead ? "bg-teal-50/60" : ""
                          }`}
                        >
                          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700">
                            <Icon size={17} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-800">
                              {notification.title}
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                              {notification.message}
                            </p>

                            <p className="mt-2 text-[11px] text-slate-400">
                              {formatTime(notification.createdAt)}
                            </p>
                          </div>

                          {!notification.isRead && (
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-teal-500" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                <button
                  onClick={() => {
                    setShowNotifications(false);
                    navigate("/admin");
                  }}
                  className="w-full border-t border-slate-100 py-3 text-center text-xs font-semibold text-teal-600 hover:bg-slate-50"
                >
                  Go to Dashboard
                </button>
              </div>
            )}
          </div>

          {/* Profile */}
          <div ref={profileRef} className="relative">
            <button
              onClick={() => {
                setShowProfile((previous) => !previous);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">
                {initials}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-[130px] truncate text-sm font-semibold text-slate-800">
                  {adminName}
                </p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>

              <ChevronDown
                size={16}
                className="hidden text-slate-500 sm:block"
              />
            </button>

            {showProfile && (
              <div className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                <div className="border-b border-slate-100 px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 font-bold text-white">
                      {initials}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {adminName}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {adminEmail}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-xs font-medium text-teal-700">
                    <ShieldCheck size={15} />
                    Administrator Account
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;

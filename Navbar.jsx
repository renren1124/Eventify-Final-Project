
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Bell, ChevronDown } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "./src/firebase/config";
import { useAuth } from "./src/context/AuthContext";

const commonLinks = [
  { name: "Home", path: "/" },
  { name: "Dashboard", path: "/dashboard" },
  { name: "Events", path: "/events" },
];

const adminLinks = [
  { name: "Calendar", path: "/calendar" },
  { name: "News", path: "/news" },
  { name: "User Management", path: "/users" },
  { name: "Organizations", path: "/organizations" },
  { name: "Room Management", path: "/rooms" },
  { name: "Reservations", path: "/reservations" },
  { name: "Event Management", path: "/event-management" },
  { name: "Event Registration", path: "/event-registration" },
  { name: "Attendance Management", path: "/attendance-management" },
];

const officerLinks = [
  { name: "Calendar", path: "/calendar" },
  { name: "News", path: "/news" },
  { name: "Organizations", path: "/organizations" },
  { name: "Reservations", path: "/reservations" },
  { name: "Event Management", path: "/event-management" },
  { name: "Event Registration", path: "/event-registration" },
  { name: "Attendance Management", path: "/attendance-management" },
];

const studentLinks = [
  { name: "Calendar", path: "/calendar" },
  { name: "News", path: "/news" },
  { name: "Event Registration", path: "/event-registration" },
];

const guestLinks = [
  { name: "Home", path: "/" },
  { name: "Events", path: "/events" },
  { name: "Calendar", path: "/calendar" },
  { name: "News", path: "/news" },
  { name: "About", path: "/about" },
];

function Navbar() {
  const { currentUser, userProfile, role, loading } = useAuth();
  const navigate = useNavigate();

  const navContainerRef = useRef(null);
  const navLinksRef = useRef(null);
  const moreMeasureRef = useRef(null);

  const [moreOpen, setMoreOpen] = useState(false);
  const [visibleLinks, setVisibleLinks] = useState([]);
  const [hiddenLinks, setHiddenLinks] = useState([]);

  async function handleLogout() {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to log out. Please try again.");
    }
  }

  const navigationLinks = useMemo(() => {
    if (!currentUser) return guestLinks;

    let roleLinks = [];

    if (role === "admin" || role === "professor") {
      roleLinks = adminLinks;
    } else if (role === "organization_officer") {
      roleLinks = officerLinks;
    } else if (role === "student") {
      roleLinks = studentLinks;
    }

    return [...commonLinks, ...roleLinks];
  }, [currentUser, role]);

  useEffect(() => {
    const container = navContainerRef.current;
    const nav = navLinksRef.current;

    if (!container || !nav) return;

    function calculateLinks() {
      const availableWidth = nav.clientWidth;

      const measurements = Array.from(
        container.querySelectorAll("[data-nav-measure]")
      );

      const widths = measurements.map(
        (item) => item.getBoundingClientRect().width
      );

      const gap =
        parseFloat(getComputedStyle(nav).columnGap) || 0;

      const moreWidth =
        moreMeasureRef.current?.getBoundingClientRect().width || 75;

      const totalWidth =
        widths.reduce((total, width) => total + width, 0) +
        Math.max(0, widths.length - 1) * gap;

      let nextVisible = [];
      let nextHidden = [];

      if (totalWidth <= availableWidth) {
        nextVisible = navigationLinks;
      } else {
        let usedWidth = 0;

        const availableForLinks = Math.max(
          0,
          availableWidth - moreWidth - gap
        );

        navigationLinks.forEach((link, index) => {
          const requiredWidth =
            widths[index] + (index > 0 ? gap : 0);

          if (usedWidth + requiredWidth <= availableForLinks) {
            nextVisible.push(link);
            usedWidth += requiredWidth;
          } else {
            nextHidden.push(link);
          }
        });
      }

      setVisibleLinks((previous) =>
        previous.map((item) => item.path).join("|") ===
        nextVisible.map((item) => item.path).join("|")
          ? previous
          : nextVisible
      );

      setHiddenLinks((previous) =>
        previous.map((item) => item.path).join("|") ===
        nextHidden.map((item) => item.path).join("|")
          ? previous
          : nextHidden
      );
    }

    calculateLinks();

    const observer = new ResizeObserver(calculateLinks);

    observer.observe(container);
    observer.observe(nav);

    window.addEventListener("resize", calculateLinks);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", calculateLinks);
    };
  }, [navigationLinks]);

  return (
    <nav className="navbar">
      <div className="nav-container" ref={navContainerRef}>
        <Link to="/" className="logo">
          Eventify<span>.</span>
        </Link>

        <div className="nav-links" ref={navLinksRef}>
          {visibleLinks.map((link) => (
            <Link key={link.path} to={link.path}>
              {link.name}
            </Link>
          ))}

          {hiddenLinks.length > 0 && (
            <div className="nav-more">
              <button
                className={`more-btn ${moreOpen ? "active" : ""}`}
                onClick={() => setMoreOpen(!moreOpen)}
                aria-expanded={moreOpen}
              >
                More
                <ChevronDown size={17} />
              </button>

              {moreOpen && (
                <div className="more-dropdown">
                  {hiddenLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMoreOpen(false)}
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="nav-actions">
          {currentUser && (
            <button
              className="notification-btn"
              aria-label="Notifications"
            >
              <Bell size={20} />
            </button>
          )}

          {!loading && currentUser ? (
            <>
              <span className="user-welcome">
                Hi,{" "}
                {userProfile?.fullName ||
                  currentUser.displayName ||
                  currentUser.email}
              </span>

              <button
                className="login-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : !loading ? (
            <Link to="/login" className="login-btn">
              Login
            </Link>
          ) : null}
        </div>

        <div className="nav-measure" aria-hidden="true">
          {navigationLinks.map((link) => (
            <span data-nav-measure key={link.path}>
              {link.name}
            </span>
          ))}

          <span ref={moreMeasureRef} className="more-measure">
            More <ChevronDown size={17} />
          </span>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

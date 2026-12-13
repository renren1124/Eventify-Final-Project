
import { Link } from "react-router-dom";
import "./Dashboard.css";

const upcomingEvents = [
  {
    title: "Academic Excellence Seminar",
    date: "January 15, 2027",
    category: "Academic",
  },
  {
    title: "University Sports Festival",
    date: "January 20, 2027",
    category: "Sports",
  },
  {
    title: "Student Organization Fair",
    date: "January 25, 2027",
    category: "Organization",
  },
];

const announcements = [
  {
    title: "Welcome to the New Academic Year",
    date: "December 10, 2026",
    description: "Welcome back! Get ready for another exciting academic year.",
  },
  {
    title: "Enrollment Schedule Announcement",
    date: "December 8, 2026",
    description: "Please check the updated enrollment schedule.",
  },
];

function Dashboard() {
  return (
    <main className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <p className="dashboard-label">EVENTIFY DASHBOARD</p>
          <h1>Welcome Back!</h1>
          <p>
            Here's what's happening in your campus community.
          </p>
        </div>

        <Link to="/events" className="dashboard-main-btn">
          Explore Events
        </Link>
      </section>

      <section className="dashboard-stats">
        <div className="stat-card">
          <span className="stat-icon">📅</span>
          <h3>12</h3>
          <p>Total Events</p>
        </div>

        <div className="stat-card">
          <span className="stat-icon">⏰</span>
          <h3>5</h3>
          <p>Upcoming Events</p>
        </div>

        <div className="stat-card">
          <span className="stat-icon">📢</span>
          <h3>8</h3>
          <p>Announcements</p>
        </div>
      </section>

      <section className="dashboard-content">
        <div className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Upcoming Events</h2>
              <p>Don't miss these campus activities.</p>
            </div>
            <Link to="/events">View All</Link>
          </div>

          <div className="dashboard-list">
            {upcomingEvents.map((event, index) => (
              <div className="dashboard-event" key={index}>
                <div className="event-date-icon">📅</div>
                <div className="dashboard-item-info">
                  <h3>{event.title}</h3>
                  <p>{event.date}</p>
                </div>
                <span className="event-category">{event.category}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Recent Announcements</h2>
              <p>Stay updated with campus news.</p>
            </div>
            <Link to="/news">View All</Link>
          </div>

          <div className="dashboard-list">
            {announcements.map((announcement, index) => (
              <div className="dashboard-announcement" key={index}>
                <span className="announcement-icon">📢</span>
                <div className="dashboard-item-info">
                  <h3>{announcement.title}</h3>
                  <p>{announcement.description}</p>
                  <small>{announcement.date}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dashboard-quick-actions">
        <h2>Quick Actions</h2>
        <div className="quick-action-links">
          <Link to="/events">Explore Events →</Link>
          <Link to="/calendar">View Calendar →</Link>
          <Link to="/news">Read Announcements →</Link>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
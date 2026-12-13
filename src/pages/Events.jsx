
import { useState } from "react";
import "./Event.css";

function Events() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedEvent, setSelectedEvent] = useState(null);

    // SAMPLE EVENTS
    const events = [
        {
            id: 1,
            title: "Academic Excellence Seminar",
            category: "Academic",
            date: "January 15, 2027",
            location: "University Auditorium",
            description:
                "Learn, grow, and gain new knowledge from our guest speakers. Join fellow students for an educational experience focused on academic development and personal growth."
        },
        {
            id: 2,
            title: "University Sports Festival",
            category: "Sports",
            date: "January 20, 2027",
            location: "University Gymnasium",
            description:
                "Celebrate teamwork and school spirit through exciting sports competitions. Join your fellow students and support your teams."
        },
        {
            id: 3,
            title: "Student Organization Fair",
            category: "Organization",
            date: "January 25, 2027",
            location: "Main Campus Hall",
            description:
                "Explore different student organizations and discover opportunities to develop your skills, meet new people, and become involved in campus activities."
        },
        {
            id: 4,
            title: "Cultural Celebration",
            category: "Cultural",
            date: "February 5, 2027",
            location: "Open Grounds",
            description:
                "Celebrate creativity, culture, and student talent through performances, presentations, and exciting cultural activities."
        }
    ];

    const categories = [
        "All",
        "Academic",
        "Sports",
        "Cultural",
        "Organization"
    ];

    // SEARCH AND CATEGORY FILTER
    const filteredEvents = events.filter((event) => {
        const matchesSearch = event.title
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesCategory =
            selectedCategory === "All" ||
            event.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    return (
        <main className="events-page">

            {/* PAGE HEADING */}
            <section className="events-heading">
                <p className="events-label">
                    CAMPUS HAPPENINGS
                </p>

                <h1>Discover Campus Events</h1>

                <p>
                    Find activities, connect with your community,
                    and never miss an event.
                </p>
            </section>

            {/* EVENTS CONTENT */}
            <section className="events-content">

                {/* SEARCH BAR */}
                <input
                    className="event-search"
                    type="text"
                    placeholder="Search for an event..."
                    value={searchTerm}
                    onChange={(event) =>
                        setSearchTerm(event.target.value)
                    }
                />

                {/* CATEGORY FILTERS */}
                <div className="event-categories">
                    {categories.map((category) => (
                        <button
                            key={category}
                            className={
                                selectedCategory === category
                                    ? "category-btn active"
                                    : "category-btn"
                            }
                            onClick={() =>
                                setSelectedCategory(category)
                            }
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* EVENT CARDS */}
                <div className="events-grid">
                    {filteredEvents.length > 0 ? (
                        filteredEvents.map((event) => (
                            <article
                                className="event-card"
                                key={event.id}
                            >
                                <div className="event-card-top">
                                    <span>{event.category}</span>
                                </div>

                                <div className="event-card-body">
                                    <p className="event-date">
                                        {event.date}
                                    </p>

                                    <h2>{event.title}</h2>

                                    <p className="event-description">
                                        {event.description}
                                    </p>

                                    <p className="event-location">
                                        📍 {event.location}
                                    </p>

                                    <button
                                        className="event-details-btn"
                                        onClick={() =>
                                            setSelectedEvent(event)
                                        }
                                    >
                                        View Details
                                    </button>
                                </div>
                            </article>
                        ))
                    ) : (
                        <p className="no-events">
                            No events found. Try another search.
                        </p>
                    )}
                </div>

                {/* EVENT DETAILS POPUP */}
                {selectedEvent && (
                    <div
                        className="event-modal-overlay"
                        onClick={() => setSelectedEvent(null)}
                    >
                        <div
                            className="event-modal"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <button
                                className="close-modal"
                                onClick={() => setSelectedEvent(null)}
                            >
                                ×
                            </button>

                            <p className="modal-category">
                                {selectedEvent.category}
                            </p>

                            <h2>{selectedEvent.title}</h2>

                            <p className="modal-description">
                                {selectedEvent.description}
                            </p>

                            <div className="modal-information">
                                <p>📅 {selectedEvent.date}</p>
                                <p>📍 {selectedEvent.location}</p>
                            </div>

                            <button
                                className="modal-close-btn"
                                onClick={() => setSelectedEvent(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}

            </section>
        </main>
    );
}

export default Events;


import { useState } from "react";
import "./Calendar.css";

function Calendar() {
    const today = new Date();

    const [currentMonth, setCurrentMonth] = useState(
        new Date(today.getFullYear(), today.getMonth(), 1)
    );

    const [selectedDate, setSelectedDate] = useState(
        formatDate(today)
    );

    // SAMPLE CAMPUS EVENTS
    const events = [
        {
            id: 1,
            title: "Academic Excellence Seminar",
            date: "2027-01-15",
            time: "9:00 AM",
            location: "University Auditorium",
            category: "Academic"
        },
        {
            id: 2,
            title: "University Sports Festival",
            date: "2027-01-20",
            time: "8:00 AM",
            location: "University Gymnasium",
            category: "Sports"
        },
        {
            id: 3,
            title: "Student Organization Fair",
            date: "2027-01-25",
            time: "10:00 AM",
            location: "Main Campus Hall",
            category: "Organization"
        },
        {
            id: 4,
            title: "Cultural Celebration",
            date: "2027-02-05",
            time: "1:00 PM",
            location: "Open Grounds",
            category: "Cultural"
        }
    ];

    // FORMAT DATE AS YYYY-MM-DD
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // GET MONTH AND YEAR
    const monthName = currentMonth.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });

    // GENERATE CALENDAR DAYS
    const firstDay = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        1
    );

    const startingDay = (firstDay.getDay() + 6) % 7;

    const calendarStart = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        1 - startingDay
    );

    const calendarDays = Array.from({ length: 42 }, (_, index) => {
        const date = new Date(calendarStart);
        date.setDate(calendarStart.getDate() + index);

        return date;
    });

    // EVENTS FOR THE SELECTED DATE
    const selectedEvents = events.filter(
        (event) => event.date === selectedDate
    );

    // UPCOMING EVENTS
    const upcomingEvents = [...events]
        .filter((event) => event.date >= formatDate(today))
        .sort((a, b) => a.date.localeCompare(b.date));

    // CHANGE MONTH
    function changeMonth(amount) {
        setCurrentMonth((previousMonth) => {
            return new Date(
                previousMonth.getFullYear(),
                previousMonth.getMonth() + amount,
                1
            );
        });
    }

    return (
        <main className="calendar-page">

            {/* PAGE HEADING */}
            <section className="calendar-heading">
                <p className="calendar-label">
                    EVENT SCHEDULE
                </p>

                <h1>Campus Event Calendar</h1>

                <p>
                    Keep track of upcoming activities and
                    never miss an important campus event.
                </p>
            </section>

            {/* CALENDAR CONTENT */}
            <section className="calendar-content">

                <div className="calendar-main">

                    {/* MONTH NAVIGATION */}
                    <div className="calendar-top">
                        <div>
                            <p className="calendar-small-label">
                                YOUR SCHEDULE
                            </p>

                            <h2>{monthName}</h2>
                        </div>

                        <div className="month-buttons">
                            <button onClick={() => changeMonth(-1)}>
                                ‹
                            </button>

                            <button onClick={() => changeMonth(1)}>
                                ›
                            </button>
                        </div>
                    </div>

                    {/* WEEKDAY HEADINGS */}
                    <div className="calendar-grid">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                            (day) => (
                                <div className="weekday" key={day}>
                                    {day}
                                </div>
                            )
                        )}

                        {/* CALENDAR DATES */}
                        {calendarDays.map((date) => {
                            const dateString = formatDate(date);

                            const hasEvent = events.some(
                                (event) => event.date === dateString
                            );

                            const isCurrentMonth =
                                date.getMonth() === currentMonth.getMonth();

                            const isSelected =
                                selectedDate === dateString;

                            const isToday =
                                formatDate(today) === dateString;

                            return (
                                <button
                                    key={dateString}
                                    className={[
                                        "calendar-day",
                                        !isCurrentMonth ? "other-month" : "",
                                        isSelected ? "selected-day" : "",
                                        isToday ? "today" : ""
                                    ].join(" ")}
                                    onClick={() => setSelectedDate(dateString)}
                                >
                                    <span>{date.getDate()}</span>

                                    {hasEvent && (
                                        <span className="event-indicator"></span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* SELECTED DATE EVENTS */}
                    <div className="selected-date-section">
                        <h3>
                            Events on{" "}
                            {new Date(
                                selectedDate + "T12:00:00"
                            ).toLocaleDateString("en-US", {
                                month: "long",
                                day: "numeric",
                                year: "numeric"
                            })}
                        </h3>

                        {selectedEvents.length > 0 ? (
                            selectedEvents.map((event) => (
                                <div
                                    className="calendar-event"
                                    key={event.id}
                                >
                                    <div className="calendar-event-marker"></div>

                                    <div>
                                        <span className="calendar-event-category">
                                            {event.category}
                                        </span>

                                        <h4>{event.title}</h4>

                                        <p>🕒 {event.time}</p>

                                        <p>📍 {event.location}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="no-calendar-events">
                                No scheduled events for this date.
                            </p>
                        )}
                    </div>
                </div>

                {/* UPCOMING EVENTS SIDEBAR */}
                <aside className="upcoming-sidebar">
                    <h2>Upcoming Events</h2>

                    <p className="upcoming-subtitle">
                        Don't miss these campus activities.
                    </p>

                    {upcomingEvents.length > 0 ? (
                        upcomingEvents.map((event) => (
                            <button
                                className="upcoming-event"
                                key={event.id}
                                onClick={() => {
                                    setSelectedDate(event.date);

                                    const eventDate = new Date(
                                        event.date + "T12:00:00"
                                    );

                                    setCurrentMonth(
                                        new Date(
                                            eventDate.getFullYear(),
                                            eventDate.getMonth(),
                                            1
                                        )
                                    );
                                }}
                            >
                                <div className="upcoming-date">
                                    <strong>
                                        {new Date(
                                            event.date + "T12:00:00"
                                        ).getDate()}
                                    </strong>

                                    <span>
                                        {new Date(
                                            event.date + "T12:00:00"
                                        ).toLocaleDateString("en-US", {
                                            month: "short"
                                        })}
                                    </span>
                                </div>

                                <div className="upcoming-event-info">
                                    <h4>{event.title}</h4>
                                    <p>{event.time}</p>
                                    <span>{event.category}</span>
                                </div>
                            </button>
                        ))
                    ) : (
                        <p className="no-calendar-events">
                            No upcoming events.
                        </p>
                    )}
                </aside>

            </section>
        </main>
    );
}

	export default Calendar;
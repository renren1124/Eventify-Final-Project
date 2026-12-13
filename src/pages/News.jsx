
import { useState } from "react";
import "./News.css";

function News() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedNews, setSelectedNews] = useState(null);

    // SAMPLE NEWS AND ANNOUNCEMENTS
    const newsItems = [
        {
            id: 1,
            title: "Welcome to the New Academic Year!",
            category: "General",
            date: "January 5, 2027",
            author: "School Administration",
            featured: true,
            description:
                "A new academic year brings new opportunities, experiences, and challenges. We welcome all students and faculty members as we begin another exciting year together.",
            content:
                "The school administration warmly welcomes all students, faculty, and staff to the new academic year. We encourage everyone to participate in campus activities, stay updated with school announcements, and make the most of the learning opportunities ahead. Let us work together to make this academic year productive and memorable!"
        },
        {
            id: 2,
            title: "Enrollment Schedule Announcement",
            category: "Academic",
            date: "January 8, 2027",
            author: "Academic Office",
            featured: false,
            description:
                "Students are encouraged to check the enrollment schedule and prepare the necessary requirements.",
            content:
                "The Academic Office reminds all students to review the enrollment schedule and prepare their required documents. Please coordinate with the appropriate department for questions regarding enrollment procedures."
        },
        {
            id: 3,
            title: "University Sports Festival Returns",
            category: "Sports",
            date: "January 12, 2027",
            author: "Sports Committee",
            featured: false,
            description:
                "Get ready to support your teams as the university prepares for its upcoming sports festival.",
            content:
                "The University Sports Festival is coming soon! Students are encouraged to support their respective teams and participate in the different sporting activities. More details about the competition schedule will be announced soon."
        },
        {
            id: 4,
            title: "Student Organization Registration",
            category: "Student Activities",
            date: "January 15, 2027",
            author: "Student Affairs Office",
            featured: false,
            description:
                "Interested students can explore campus organizations and learn how to become members.",
            content:
                "Students who wish to become part of campus organizations are encouraged to attend the organization fair. This is an opportunity to discover different groups, develop leadership skills, and connect with fellow students."
        },
        {
            id: 5,
            title: "Campus Clean-Up Drive",
            category: "General",
            date: "January 18, 2027",
            author: "Student Council",
            featured: false,
            description:
                "Join fellow students in promoting a cleaner and more environmentally friendly campus.",
            content:
                "The Student Council invites everyone to participate in the upcoming Campus Clean-Up Drive. This activity promotes environmental awareness, teamwork, and responsibility within our school community."
        }
    ];

    const categories = [
        "All",
        "General",
        "Academic",
        "Sports",
        "Student Activities"
    ];

    // FILTER NEWS
    const filteredNews = newsItems.filter((item) => {
        const matchesSearch =
            item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.description.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    const featuredNews = newsItems.find((item) => item.featured);

    return (
        <main className="news-page">

            {/* PAGE HEADING */}
            <section className="news-heading">
                <p className="news-label">CAMPUS UPDATES</p>
                <h1>News & Announcements</h1>
                <p>
                    Stay informed with the latest news, updates,
                    and important announcements from your campus.
                </p>
            </section>

            <section className="news-content">

                {/* FEATURED ANNOUNCEMENT */}
                {featuredNews && (
                    <div className="featured-news">
                        <div className="featured-news-text">
                            <span className="featured-tag">
                                FEATURED ANNOUNCEMENT
                            </span>

                            <p className="news-date">
                                {featuredNews.date}
                            </p>

                            <h2>{featuredNews.title}</h2>

                            <p>{featuredNews.description}</p>

                            <button
                                className="read-more-btn"
                                onClick={() => setSelectedNews(featuredNews)}
                            >
                                Read More →
                            </button>
                        </div>

                        <div className="featured-news-decoration">
                            <span>EVENTIFY</span>
                            <strong>Stay Informed.</strong>
                            <p>Everything happening on campus.</p>
                        </div>
                    </div>
                )}

                {/* SEARCH */}
                <div className="news-toolbar">
                    <h2>Latest Updates</h2>

                    <input
                        type="text"
                        className="news-search"
                        placeholder="Search news and announcements..."
                        value={searchTerm}
                        onChange={(event) =>
                            setSearchTerm(event.target.value)
                        }
                    />
                </div>

                {/* CATEGORY FILTERS */}
                <div className="news-categories">
                    {categories.map((category) => (
                        <button
                            key={category}
                            className={
                                selectedCategory === category
                                    ? "news-category active"
                                    : "news-category"
                            }
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* NEWS CARDS */}
                <div className="news-grid">
                    {filteredNews.length > 0 ? (
                        filteredNews.map((item) => (
                            <article className="news-card" key={item.id}>
                                <div className="news-card-banner">
                                    <span>{item.category}</span>
                                </div>

                                <div className="news-card-body">
                                    <p className="news-date">
                                        {item.date}
                                    </p>

                                    <h3>{item.title}</h3>

                                    <p className="news-description">
                                        {item.description}
                                    </p>

                                    <p className="news-author">
                                        By {item.author}
                                    </p>

                                    <button
                                        className="news-read-btn"
                                        onClick={() => setSelectedNews(item)}
                                    >
                                        Read More →
                                    </button>
                                </div>
                            </article>
                        ))
                    ) : (
                        <p className="no-news">
                            No news found. Try another search or category.
                        </p>
                    )}
                </div>

                {/* NEWS DETAILS POPUP */}
                {selectedNews && (
                    <div
                        className="news-modal-overlay"
                        onClick={() => setSelectedNews(null)}
                    >
                        <div
                            className="news-modal"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <button
                                className="news-modal-close"
                                onClick={() => setSelectedNews(null)}
                            >
                                ×
                            </button>

                            <span className="modal-news-category">
                                {selectedNews.category}
                            </span>

                            <p className="news-date">
                                {selectedNews.date}
                            </p>

                            <h2>{selectedNews.title}</h2>

                            <p className="modal-news-author">
                                By {selectedNews.author}
                            </p>

                            <p className="modal-news-content">
                                {selectedNews.content}
                            </p>

                            <button
                                className="news-modal-button"
                                onClick={() => setSelectedNews(null)}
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

export default News;
function Home(){
    return(
        <main>
            <section className="hero">
                <div className="hero-content">
                    <p className="hero-label">
                        WELCOME TO EVENTIFY
                    </p>

                    <h1>
                        Stay Connected.
                        <br />
                        Stay Updated.
                    </h1>

                    <p className="hero-description">
                        Your central destination for school events,
                        announcements, schedules, and campus updates.
                    </p>

                    <a href="/events" className="hero-btn">
                        Explore Events
                    </a>
                </div>
            </section>

            <section className="welcome-station">
                <h2>Everything Happening on Campus</h2>

                <p>
                    Discover upcoming events, stay informed with
                    important announcements, and never miss a moment
                    in your school community.
                </p>
            </section>
        </main>
    );
}

export default Home;
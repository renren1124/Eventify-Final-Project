
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import "./Login.css";

function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (isRegister && password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        const user = userCredential.user;

        await updateProfile(user, {
          displayName: fullName,
        });

        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          fullName: fullName,
          email: email,
          role: "student",
          createdAt: serverTimestamp(),
        });

        navigate("/dashboard");
      } else {
        await signInWithEmailAndPassword(auth, email, password);

        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Authentication error:", error);

      switch (error.code) {
        case "auth/email-already-in-use":
          setMessage("This email address is already registered.");
          break;

        case "auth/invalid-email":
          setMessage("Please enter a valid email address.");
          break;

        case "auth/weak-password":
          setMessage("Your password must be at least 6 characters.");
          break;

        case "auth/invalid-credential":
        case "auth/user-not-found":
        case "auth/wrong-password":
          setMessage("Incorrect email or password.");
          break;

        case "auth/too-many-requests":
          setMessage("Too many attempts. Please try again later.");
          break;

        default:
          setMessage("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-welcome">
        <Link to="/" className="login-logo">
          Eventify<span>.</span>
        </Link>

        <div className="welcome-message">
          <p className="login-label">YOUR CAMPUS, CONNECTED</p>

          <h1>
            Every Event.
            <br />
            Every Moment.
            <br />
            One Place.
          </h1>

          <p>
            Stay connected with your campus community.
            Discover events, explore announcements, and
            never miss an important moment.
          </p>
        </div>

        <div className="welcome-footer">
          Making campus life more connected.
        </div>
      </section>

      <section className="login-form-section">
        <div className="login-form-container">
          <div className="form-heading">
            <p className="form-label">
              {isRegister ? "JOIN EVENTIFY" : "WELCOME BACK"}
            </p>

            <h2>
              {isRegister ? "Create an Account" : "Sign In"}
            </h2>

            <p>
              {isRegister
                ? "Create your account to get started."
                : "Enter your details to access your account."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength="6"
                required
              />
            </div>

            {isRegister && (
              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  required
                />
              </div>
            )}

            {!isRegister && (
              <div className="form-options">
                <label className="remember-option">
                  <input type="checkbox" />
                  Remember me
                </label>

                <a href="#forgot-password">Forgot password?</a>
              </div>
            )}

            <button
              type="submit"
              className="submit-login"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isRegister
                ? "Create Account"
                : "Login"}
            </button>

            {message && (
              <p className="form-message">{message}</p>
            )}
          </form>

          <div className="form-switch">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setMessage("");
              }}
            >
              {isRegister ? "Sign In" : "Register"}
            </button>
          </div>

          <Link to="/" className="back-home">
            ← Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Login;

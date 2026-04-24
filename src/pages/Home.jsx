import { Link } from "react-router-dom";
import "../styles/style.css";

export default function Home() {
  return (
    <section className="home-section">
      <div className="home-bg" />
      <div className="home-orb orb1" />
      <div className="home-orb orb2" />
      <div className="home-content">
        <h1 className="home-h1">
          Welcome to <span className="gradient-word">Zenvy</span>
        </h1>
        <p className="home-p">
          Your mindful shopping companion — discover essentials that bring beauty and intention to everyday life.
          Get started
        </p>

        {/* ✅ Only 4 options */}
        <div className="home-cta">
          <Link to="/login" className="btn btn-primary">Register OR Login</Link>
        </div>
      </div>
    </section>
  );
}

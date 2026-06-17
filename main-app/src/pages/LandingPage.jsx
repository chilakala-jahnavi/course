import { Link } from "react-router-dom";
import styles from "./LandingPage.module.css";

export default function LandingPage() {
  return (
    <div className={styles.page}>
      <nav className={styles.navbar}>
        <div className={styles.brand}>
          <div className={styles.logo}>S</div>

          <span>Samcomm Platform</span>
        </div>

        <Link to="/login" className={styles.loginBtn}>
          Login
        </Link>
      </nav>

      <section className={styles.hero}>
        <div className={styles.content}>
          <p className={styles.badge}>
            Enterprise Identity Management
          </p>

          <h1>
            Secure Enterprise Access
            <span> Made Professional</span>
          </h1>

          <p className={styles.description}>
            Modern enterprise-grade Identity and Access
            Management platform built for institutions,
            organizations, and scalable administration systems.
          </p>

          <div className={styles.actions}>
            <Link to="/setup" className={styles.primaryBtn}>
              Setup Platform
            </Link>

            <Link to="/login" className={styles.secondaryBtn}>
              Secure Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./RegisterPage.module.css";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    student_name: "",
    email: "",
    mobile: "",
    password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/v1/auth/register-student",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (data.errors && data.errors.length > 0) {
          throw new Error(data.errors[0].message);
        }
        throw new Error(data.message || "Registration failed");
      }

      setSuccess(
        `Registered successfully! Your Student ID is ${data.student_id}. Redirecting to login…`
      );
      setFormData({
        student_name: "",
        email: "",
        mobile: "",
        password: "",
        confirm_password: "",
      });
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.leftPanel}>
        <div className={styles.overlay}>
          <div className={styles.brandBox}>
            <div className={styles.logo}>S</div>
            <h1>Samcomm Platform</h1>
            <p>Enterprise Identity &amp; Access Management Platform</p>
          </div>
        </div>
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.card} style={{ padding: "2rem" }}>
          <div className={styles.header}>
            <h2>Student Registration</h2>
            <p>Create a new student account</p>
          </div>

          {error && <div className={styles.errorBanner}>{error}</div>}

          {success && (
            <div
              className={styles.errorBanner}
              style={{
                backgroundColor: "#e6f4ea",
                color: "#137333",
                borderColor: "#ceead6",
              }}
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form} style={{ gap: "0.85rem" }}>
            <div className={styles.field}>
              <label>Student Name</label>
              <input
                type="text"
                name="student_name"
                value={formData.student_name}
                onChange={handleChange}
                placeholder="Full Name"
                required
              />
            </div>

            <div className={styles.field}>
              <label>Email ID</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="student@example.com"
                required
              />
            </div>

            <div className={styles.field}>
              <label>Mobile Number</label>
              <input
                type="text"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="10-15 digits"
                required
              />
            </div>

            <div className={styles.field}>
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 8 chars, 1 Uppercase, 1 Special"
                required
              />
            </div>

            <div className={styles.field}>
              <label>Confirm Password</label>
              <input
                type="password"
                name="confirm_password"
                value={formData.confirm_password}
                onChange={handleChange}
                placeholder="Repeat password"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={styles.loginBtn}
            >
              {loading ? <span className={styles.spinner} /> : "Register Account"}
            </button>

            <div className={styles.registerPrompt}>
              <p>Already have an account?</p>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className={styles.registerBtn}
              >
                Back to Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
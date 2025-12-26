import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import styles from "./Auth.module.css";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("user"); // default role

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authBox}>
        <h1 className={styles.title}>BruinDash</h1>
        <div className="flex flex-col items-center text-center mb-4">
          <ToggleGroup
            type="single"
            value={role}
            onValueChange={(value) => value && setRole(value)}
            className="mb-2"
          >
            <ToggleGroupItem
              value="user"
              aria-label="Toggle user"
              className="px-4 py-2 border border-gray-300 rounded-md data-[state=on]:bg-[#2774AE] data-[state=on]:text-white"
            >
              User
            </ToggleGroupItem>
            <ToggleGroupItem
              value="merchant"
              aria-label="Toggle merchant"
              className="px-4 py-2 border border-gray-300 rounded-md data-[state=on]:bg-[#2774AE] data-[state=on]:text-white"
            >
              Merchant
            </ToggleGroupItem>
          </ToggleGroup>

          <h2 className="text-xl font-semibold text-gray-700">Login</h2>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              disabled={isLoading}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={isLoading}
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className={styles.switchText}>
          Don't have an account?{" "}
          <span
            className={styles.switchLink}
            onClick={() => navigate("/signup")}
          >
            Sign up
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;

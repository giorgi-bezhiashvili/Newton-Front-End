"use client";

import { useTheme } from "../contexts/ThemeContext";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({ className = "", showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme, mounted } = useTheme();

  const isDark = theme === "dark";
  const title = isDark ? "ღია თემაზე გადართვა" : "მუქ თემაზე გადართვა";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`themeToggleBtn ${showLabel ? "hasLabel" : ""} ${className}`}
      aria-label={title}
      title={title}
    >
      <span className="themeToggleIconWrap">
        {/* Sun Icon (visible in dark mode) */}
        <svg
          className={`themeIcon themeIconSun ${mounted && isDark ? "themeIconVisible" : ""}`}
          viewBox="0 0 24 24"
          width="19"
          height="19"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>

        {/* Moon Icon (visible in light mode) */}
        <svg
          className={`themeIcon themeIconMoon ${mounted && !isDark ? "themeIconVisible" : ""}`}
          viewBox="0 0 24 24"
          width="19"
          height="19"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      </span>

      {showLabel && (
        <span className="themeToggleLabelText">
          {mounted ? (isDark ? "ღია თემა" : "მუქი თემა") : "თემა"}
        </span>
      )}
    </button>
  );
}

export default ThemeToggle;

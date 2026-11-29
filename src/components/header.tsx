"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "../contexts/AuthContext";
import { ThemeToggle } from "./ThemeToggle";

function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Call hook inside component and include isLoading
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <header className="mainHeader">
      <Link href="/">
        <Image
          src="/logo.png"
          className="imgLogo"
          alt="logo"
          width={48}
          height={48}
          priority
        />
      </Link>

      <div className="headerMobileControls">
        <ThemeToggle className="headerThemeToggleMobile" />
        <button
          className={`hamburger ${isOpen ? "active" : ""}`}
          onClick={toggleMenu}
          aria-label="Toggle Navigation"
        >
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>
      </div>

      <nav className={`navMenu ${isOpen ? "open" : ""}`}>
        <ul className="navList">
          <li>
            <Link href="/">მთავარი</Link>
          </li>
          <li>
            <Link href="/lessons">გაკვეთილები</Link>
          </li>
          <li>
            <Link href="/formulas">ფორმულები</Link>
          </li>
          <li>
            <Link href="/resources">რესურსები</Link>
          </li>
          <li>
            <Link href="/quiz">ქვიზები</Link>
          </li>
        </ul>

        <ul className="navActions">
          <li className="navThemeToggleItem">
            <ThemeToggle className="headerThemeToggleDesktop" />
          </li>

          {mounted && !isLoading && isAuthenticated && (
           <li className="navActionsItem">
      
      
      <Link href="/saved" className="savedActionLink">
        შენახულები
      </Link>
      <Link href="/account" className="navUserBtn" aria-label="ჩემი ანგარიში">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 21a8 8 0 0 0-16 0" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      </Link>
    </li>
          )}

          {mounted && !isLoading && !isAuthenticated && (
            <>
              <li>
                <Link className="navActionLink" href="/login">
                  შესვლა
                </Link>
              </li>
              <li>
                <Link
                  className="navActionLink navActionPrimary"
                  href="/register"
                >
                  რეგისტრაცია
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}

export default Header;

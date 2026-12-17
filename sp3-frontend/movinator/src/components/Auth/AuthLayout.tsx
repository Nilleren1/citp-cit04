import "./Auth.css";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  /** The small gold line above the heading, e.g. "Welcome back". */
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  /** The line under the card, e.g. the link to the other form. */
  footer: ReactNode;
}

/** The frame of the login and signup pages: a card in the middle of the page, with a gold glow behind it. */
export default function AuthLayout({ eyebrow, title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="card-body p-4 p-sm-5">
          <p className="eyebrow mb-2">{eyebrow}</p>
          <h1 className="h3 mb-2">{title}</h1>
          <p className="text-secondary mb-4">{subtitle}</p>
          {children}
        </div>
      </div>
      <p className="text-secondary">{footer}</p>
    </div>
  );
}

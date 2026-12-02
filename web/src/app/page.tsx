import Link from "next/link";

import { ArrowDownRight, ArrowRight, Github, Sparkles } from "lucide-react";
import MeetingSculpture from "@/components/MeetingSculpture";

const repo = "https://github.com/SurajMoreTech/AI_internship-main";
const profile = "https://github.com/SurajMoreTech";

export default function Home() {
  return (
    <main>
      <header className="site-header shell">
        <Link className="brand" href="/" aria-label="Meeting Intelligence home">
          <span className="brand-icon">
            <span />
            <span />
            <span />
          </span>
          <span>
            meeting<span className="brand-light">intelligence</span>
            <sup> / 01</sup>
          </span>
        </Link>
        <nav aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>

          <a href={repo} target="_blank" rel="noreferrer">
            Source code <ArrowDownRight size={14} />
          </a>
        </nav>
        <Link href="/app" className="header-cta">
          Build <ArrowRight size={16} />
        </Link>
      </header>

      <div className="hero-track">
        <section className="hero shell">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-line" /> AN OPEN SOURCE MEETING ASSISTANT
            </p>
            <h1>
              Let the meeting
              <br />
              happen.{" "}
              <em>
                Keep what
                <br />
                matters.
              </em>
            </h1>
            <p className="hero-lede">
              From conversation to clarity: a transcript you can review,
              decisions you can check, and next steps your team can actually
              use.
            </p>
            <div className="hero-actions">
              <Link href="/app" className="button-primary">
                Build <ArrowRight size={18} />
              </Link>
              <a
                href={repo}
                className="text-link"
                target="_blank"
                rel="noreferrer"
              >
                <Github size={18} /> Explore the code
              </a>
            </div>
            <p className="hero-note">
              Built by{" "}
              <a href={profile} target="_blank" rel="noreferrer">
                Suraj More
              </a>{" "}
              · Google sign-in · Open source
            </p>
          </div>
          <MeetingSculpture />
        </section>
      </div>

      <section className="process-band" id="how-it-works">
        <div className="shell process-inner">
          <div className="section-kicker">
            THE WORKFLOW <span>↘</span>
          </div>
          <div className="process-steps">
            <div>
              <span>01</span>
              <h2>Capture</h2>
              <p>
                Record in your browser, upload audio, or start from an existing
                transcript.
              </p>
            </div>
            <div>
              <span>02</span>
              <h2>Understand</h2>
              <p>
                Review the transcript before generating a structured summary
                with a model you choose.
              </p>
            </div>
            <div>
              <span>03</span>
              <h2>Act</h2>
              <p>
                Keep decisions, action items, and open questions together. Edit,
                save, or export the result.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="closing">
        <div className="shell closing-inner">
          <Sparkles size={22} />
          <h2>
            Better meetings begin
            <br />
            with <em>better memory.</em>
          </h2>
          <Link href="/app" className="button-light">
            Build <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <footer className="site-footer shell">
        <span>© {new Date().getFullYear()} Meeting Intelligence</span>
        <div>
          <a href={profile} target="_blank" rel="noreferrer">
            Suraj More on GitHub ↗
          </a>
          <a href={repo} target="_blank" rel="noreferrer">
            Project repository ↗
          </a>
        </div>
      </footer>
    </main>
  );
}

import Link from "next/link";
import Image from "next/image";
import {
  ArrowDownRight,
  ArrowRight,
  Github,
  Mic2,
  Sparkles,
} from "lucide-react";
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
          <a href="#inside">Inside the product</a>
          <a href={repo} target="_blank" rel="noreferrer">
            Source code <ArrowDownRight size={14} />
          </a>
        </nav>
        <Link href="/app" className="header-cta">
          Open workspace <ArrowRight size={16} />
        </Link>
      </header>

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
            From conversation to clarity: a transcript you can review, decisions
            you can check, and next steps your team can actually use.
          </p>
          <div className="hero-actions">
            <Link href="/app" className="button-primary">
              Try the workspace <ArrowRight size={18} />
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
        <div
          className="hero-visual"
          aria-label="Illustration of a conversation becoming organized meeting notes"
        >
          <div className="visual-grid" />
          <div className="sound-orbit sound-orbit-one" />
          <div className="sound-orbit sound-orbit-two" />
          <div className="sound-orbit sound-orbit-three" />
          <div className="sound-core">
            <Mic2 size={35} strokeWidth={1.5} />
          </div>
          <div className="visual-arrow">→</div>
          <div className="notes-object">
            <div className="notes-object-top">
              <span>MEETING / 014</span>
              <span className="live-dot" />
            </div>
            <strong>Product sync</strong>
            <div className="note-rule note-rule-long" />
            <div className="note-rule" />
            <div className="note-rule note-rule-short" />
            <div className="note-task">
              <span>✓</span> Align launch scope
            </div>
          </div>
          <div className="visual-caption">
            <span>01 / INTAKE</span>
            <span>02 / CLARITY</span>
          </div>
        </div>
      </section>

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

      <section className="product-section shell" id="inside">
        <div className="product-heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" /> A QUIETER KIND OF AI TOOL
            </p>
            <h2>
              Every important detail
              <br />
              <em>in its place.</em>
            </h2>
          </div>
          <p>
            The interface follows the real work: listen, review, decide, follow
            through. Your words stay visible beside the generated notes.
          </p>
        </div>
        <div className="product-preview">
          <div className="preview-sidebar">
            <div className="preview-mark">
              mi<span>.</span>
            </div>
            <div className="preview-nav active">
              ⌗ <span>Overview</span>
            </div>
            <div className="preview-nav">
              ◷ <span>Meetings</span>
            </div>
            <div className="preview-sidebar-bottom">WORKSPACE / PERSONAL</div>
          </div>
          <div className="preview-main">
            <div className="preview-top">
              <span>MONDAY · 10:30 AM</span>
              <span>EXAMPLE WORKSPACE</span>
            </div>
            <div className="preview-title">
              Product planning sync <span>↗</span>
            </div>
            <p className="preview-summary">
              The team aligned on the first release scope and agreed to review
              onboarding feedback before the next sprint.
            </p>
            <div className="preview-columns">
              <div>
                <div className="preview-label">DECISIONS / 02</div>
                <p>
                  <i /> Keep the initial release focused on the core flow.
                </p>
                <p>
                  <i /> Review the onboarding copy with real users.
                </p>
              </div>
              <div>
                <div className="preview-label">NEXT STEPS / 02</div>
                <p>
                  <b>01</b> Draft revised onboarding copy
                </p>
                <p>
                  <b>02</b> Share testing notes with the team
                </p>
              </div>
            </div>
            <div className="preview-foot">
              Illustrative meeting content · Always review AI output before
              sharing
            </div>
          </div>
        </div>
      </section>

      <section className="story shell">
        <div className="story-art">
          <Image
            src="/art/conversation-to-notes.png"
            width={1672}
            height={941}
            alt="Illustration showing spoken conversation becoming checked meeting notes"
          />
        </div>
        <div className="story-copy">
          <p className="eyebrow">
            <span className="eyebrow-line" /> FROM SIGNAL TO STRUCTURE
          </p>
          <h2>
            The conversation ends.
            <br />
            <em>The context stays.</em>
          </h2>
          <p>
            Meeting Intelligence turns the raw recording into a starting point
            for shared understanding. It leaves room for the most important
            step: your review.
          </p>
        </div>
      </section>

      <section className="sculpture-section">
        <div className="shell sculpture-layout">
          <div className="sculpture-copy">
            <p className="eyebrow">
              <span className="eyebrow-line" /> A BETTER WAY TO FOLLOW THROUGH
            </p>
            <h2>
              Give every idea
              <br />
              <em>a place to land.</em>
            </h2>
            <p>
              The meeting is more than a recording. Decisions, unresolved
              questions, and the people responsible for next steps deserve their
              own space.
            </p>
            <Link href="/app" className="sculpture-link">
              Explore the workspace <ArrowRight size={17} />
            </Link>
          </div>
          <MeetingSculpture />
        </div>
      </section>

      <section className="principles shell">
        <div>
          <span className="section-kicker">BUILT WITH INTENTION</span>
          <h2>Useful by design.</h2>
        </div>
        <div className="principles-list">
          <div>
            <span>01 /</span>
            <h3>Human review stays central</h3>
            <p>
              The transcript stays available while you check and correct the
              generated notes before saving.
            </p>
          </div>
          <div>
            <span>02 /</span>
            <h3>Choose your model</h3>
            <p>
              Choose Groq GPT-OSS or Gemini for summarization, then compare the
              output against your transcript.
            </p>
          </div>
          <div>
            <span>03 /</span>
            <h3>Your history is yours</h3>
            <p>
              Google sign-in and per-user Firestore storage preserve the
              project’s existing meeting data path.
            </p>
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
            Open the workspace <ArrowRight size={18} />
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

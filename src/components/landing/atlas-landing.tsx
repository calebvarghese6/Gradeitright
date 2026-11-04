"use client";

import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleCheck,
  Layers3,
  MoveUpRight,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Target,
} from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";

const demoClasses = [
  {
    name: "Algebra II",
    short: "AL",
    grade: 87,
    completed: 60,
    color: "violet",
    categories: ["Homework", "Quizzes", "Tests"],
    weights: [20, 20, 60],
  },
  {
    name: "Biology",
    short: "BI",
    grade: 92,
    completed: 70,
    color: "mint",
    categories: ["Assignments", "Labs", "Exams"],
    weights: [20, 30, 50],
  },
  {
    name: "English",
    short: "EN",
    grade: 84,
    completed: 50,
    color: "peach",
    categories: ["Participation", "Essays", "Projects"],
    weights: [10, 50, 40],
  },
];

function ProductDemo() {
  const [selected, setSelected] = useState(0);
  const [target, setTarget] = useState(90);
  const targetId = useId();
  const cls = demoClasses[selected];
  const remaining = 100 - cls.completed;
  const required = (target * 100 - cls.grade * cls.completed) / remaining;
  const possible = required <= 100;
  return (
    <div className="atlas-product" id="demo">
      <div className="atlas-window-bar">
        <span className="atlas-window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>GradeItRight / Your dashboard</span>
        <span className="atlas-demo-label">Interactive demo</span>
      </div>
      <div className="atlas-product-body">
        <aside className="atlas-product-sidebar">
          <div className="atlas-product-brand">
            <span className="atlas-brand-icon">
              <Layers3 size={17} />
            </span>{" "}
            GradeItRight
          </div>
          <div className="atlas-sidebar-link active">
            <Layers3 size={15} /> Overview
          </div>
          <div className="atlas-sidebar-link">
            <SlidersHorizontal size={15} /> What-if simulator
          </div>
          <div className="atlas-sidebar-link">
            <Sparkles size={15} /> Grade insights
          </div>
          <span className="atlas-sidebar-caption">YOUR CLASSES</span>
          {demoClasses.map((item, index) => (
            <button
              type="button"
              key={item.name}
              className={`atlas-sidebar-class ${selected === index ? "selected" : ""}`}
              onClick={() => setSelected(index)}
            >
              <span className={`atlas-class-dot ${item.color}`} />
              {item.name}
              <ChevronRight size={13} />
            </button>
          ))}
          <div className="atlas-sidebar-bottom">
            <CircleCheck size={14} /> A little clarity. A lot less stress.
          </div>
        </aside>
        <div className="atlas-product-main">
          <div className="atlas-demo-heading">
            <div>
              <span className="atlas-demo-eyebrow">YOUR NEXT CHAPTER</span>
              <h3>A clearer picture.</h3>
              <p>Every class. Every possibility. One place.</p>
            </div>
            <span className="atlas-term">
              Quarter 1 <ChevronRight size={12} />
            </span>
          </div>
          <div className="atlas-class-tabs">
            {demoClasses.map((item, index) => (
              <button
                type="button"
                key={item.name}
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
                className={selected === index ? "selected" : ""}
              >
                <span className={`atlas-course-icon ${item.color}`}>
                  {item.short}
                </span>
                <span>
                  {item.name}
                  <strong>{item.grade}%</strong>
                </span>
                <span className="atlas-course-check">
                  {selected === index ? <Check size={14} /> : null}
                </span>
              </button>
            ))}
          </div>
          <div className="atlas-calculator">
            <div className="atlas-calculator-top">
              <span>
                <span className={`atlas-class-dot ${cls.color}`} /> {cls.name}
              </span>
              <span>Weighted grading</span>
            </div>
            <div className="atlas-grade-columns">
              <div>
                <span>Current grade</span>
                <strong>
                  {cls.grade}
                  <small>%</small>
                </strong>
              </div>
              <div>
                <label htmlFor={targetId}>Your target</label>
                <strong>
                  {target}
                  <small>%</small>
                </strong>
              </div>
              <div
                className={`atlas-required ${possible ? "" : "unreachable"}`}
              >
                <span>
                  {possible
                    ? "Needed on what’s left"
                    : "Above the possible maximum"}
                </span>
                <strong>
                  {Math.max(0, required).toFixed(1)}
                  <small>%</small>
                </strong>
                <ArrowUpRight size={20} />
              </div>
            </div>
            <div className="atlas-target-slider">
              <span>Try a different target</span>
              <input
                id={targetId}
                aria-label="Target grade"
                type="range"
                min="70"
                max="100"
                step="1"
                value={target}
                onChange={(event) => setTarget(Number(event.target.value))}
              />
              <span>{target}%</span>
            </div>
            <div className="atlas-weight-row">
              {cls.categories.map((name, index) => (
                <div key={name}>
                  <span>{name}</span>
                  <strong>{cls.weights[index]}%</strong>
                  <div className="atlas-weight-track">
                    <i style={{ width: `${cls.weights[index]}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="atlas-demo-note">
              <Sparkles size={13} />{" "}
              {possible
                ? `With ${remaining}% of your grade remaining, your next steps are clear.`
                : "This target is out of reach in this example. Try lowering it to explore your options."}
            </p>
          </div>
          <p className="atlas-example-note">
            Illustrative data · assumes the same score across remaining work
          </p>
        </div>
      </div>
    </div>
  );
}

const faq = [
  [
    "Can I use GradeItRight for free?",
    "Yes. Manual grade entry and grade calculations are free, with no credit card required. Auto Sync is optional and costs $3.99 per month.",
  ],
  [
    "Does it work with weighted grades?",
    "Yes. Set up your class with category weights, or use total points. GradeItRight calculates the scores you need using your class’s grading system.",
  ],
  [
    "How do I import my Infinite Campus grades?",
    "Use the GradeItRight companion Chrome extension on desktop to sync from your signed-in Infinite Campus gradebook. Auto Sync requires the paid plan.",
  ],
  [
    "Can I use it on my phone?",
    "You can view your dashboard and enter grades manually on your phone. Infinite Campus syncing requires the desktop Chrome extension.",
  ],
  [
    "Is a calculated score a guarantee?",
    "Calculations depend on the grades, category weights, and remaining work you provide. They’re a planning tool; your teacher’s gradebook remains the source of truth.",
  ],
];

export function AtlasLanding() {
  return (
    <main className="atlas-landing">
      <section className="atlas-hero" aria-labelledby="hero-title">
        <div className="atlas-hero-grid" aria-hidden="true" />
        <div className="atlas-orbit atlas-orbit-one" aria-hidden="true" />
        <div className="atlas-orbit atlas-orbit-two" aria-hidden="true" />
        <div className="atlas-hero-content">
          <Link href="/extension" className="atlas-announcement">
            <span className="atlas-live-dot" /> Less typing. More clarity.
            <span className="atlas-announcement-divider" /> Meet Auto Sync{" "}
            <ArrowRight size={13} />
          </Link>
          <h1 id="hero-title">
            Your next grade.
            <br />
            <span>Already in sight.</span>
          </h1>
          <p>
            Know exactly what you need on your next assignment.
            <br className="atlas-desktop-break" /> Turn “can I still get an A?”
            into a plan.
          </p>
          <div className="atlas-hero-actions">
            <Link href="/signup" className="atlas-button atlas-button-light">
              Get started for free <ArrowRight size={15} />
            </Link>
            <a href="#demo" className="atlas-button atlas-button-quiet">
              Explore the dashboard <ArrowDown size={14} />
            </a>
          </div>
          <div className="atlas-hero-footnote">
            <Check size={12} /> Free manual entry <span /> No credit card needed
          </div>
        </div>
        <div className="atlas-demo-wrap">
          <ProductDemo />
        </div>
      </section>

      <section
        className="atlas-capabilities"
        aria-label="Supported grading features"
      >
        <span>BUILT FOR THE WAY YOU’RE GRADED</span>
        <div>
          <Layers3 size={17} /> Weighted categories
        </div>
        <div>
          <Target size={17} /> Total points
        </div>
        <div>
          <RefreshCw size={17} /> Infinite Campus sync
        </div>
        <div>
          <SlidersHorizontal size={17} /> What-if scenarios
        </div>
      </section>

      <section className="atlas-section atlas-intro" id="how-it-works">
        <div className="atlas-section-label">
          <span /> FROM GUESSWORK TO A GAME PLAN
        </div>
        <div className="atlas-section-heading">
          <h2>
            A little perspective.
            <br />
            <span>A whole lot of possibility.</span>
          </h2>
          <p>
            Your gradebook tells you where you stand. GradeItRight shows you
            where you can go—and what it takes to get there.
          </p>
        </div>
        <div className="atlas-feature-grid">
          <article>
            <span className="atlas-step-number">01 / CONNECT THE DOTS</span>
            <div
              className="atlas-feature-visual atlas-import-visual"
              aria-hidden="true"
            >
              <div className="atlas-mini-source">
                <Layers3 size={20} />
                <span>Your classes</span>
              </div>
              <div className="atlas-connector">
                <span />
                <span />
                <span />
                <ArrowRight size={17} />
              </div>
              <span className="atlas-mini-destination">
                <Check size={22} />
              </span>
            </div>
            <h3>Your classes, together.</h3>
            <p>
              Add your grades manually for free, or import them from Infinite
              Campus with the desktop extension.
            </p>
            <Link href="/extension">
              Explore the extension <ArrowUpRight size={14} />
            </Link>
          </article>
          <article>
            <span className="atlas-step-number">02 / SET YOUR SIGHTS</span>
            <div
              className="atlas-feature-visual atlas-target-visual"
              aria-hidden="true"
            >
              <div className="atlas-target-rings">
                <span />
                <span />
                <span />
                <Target size={25} />
              </div>
              <span className="atlas-target-pill">
                Your target <strong>90%</strong>
              </span>
            </div>
            <h3>A goal that’s yours.</h3>
            <p>
              Aim for an A. Protect your B. Choose a target for each class and
              see the score you need on what’s left.
            </p>
            <a href="#demo">
              Try a target <ArrowUpRight size={14} />
            </a>
          </article>
          <article>
            <span className="atlas-step-number">03 / MAKE YOUR NEXT MOVE</span>
            <div
              className="atlas-feature-visual atlas-scenario-visual"
              aria-hidden="true"
            >
              <span>WHAT IF I SCORE…</span>
              <div>
                <strong>
                  95<span>%</span>
                </strong>
                <MoveUpRight size={25} />
                <span className="atlas-scenario-result">
                  A−<small>PROJECTED</small>
                </span>
              </div>
            </div>
            <h3>Explore the possibilities.</h3>
            <p>
              See how a different score could change your outcome. Put your
              energy into the work that moves your grade.
            </p>
            <Link href="/signup">
              Find your next move <ArrowUpRight size={14} />
            </Link>
          </article>
        </div>
      </section>

      <section className="atlas-focus-section">
        <div className="atlas-section atlas-focus-inner">
          <div>
            <div className="atlas-section-label">
              <span /> LESS MENTAL MATH. MORE MOMENTUM.
            </div>
            <h2>
              Every percentage
              <br />
              has a purpose.
            </h2>
            <p>
              Homework, quizzes, finals. They don’t all count the same. See how
              your class is split up, so you can focus on what matters.
            </p>
            <Link className="atlas-text-link" href="/signup">
              Bring your grades into focus <ArrowRight size={16} />
            </Link>
          </div>
          <div className="atlas-breakdown-demo">
            <div className="atlas-breakdown-title">
              <span className="atlas-course-icon violet">AL</span>
              <div>
                <strong>Algebra II</strong>
                <span>Grade breakdown</span>
              </div>
              <span className="atlas-small-tag">Weighted</span>
            </div>
            {[
              {
                name: "Homework",
                weight: 20,
                count: "Everyday progress",
                color: "mint",
              },
              {
                name: "Quizzes",
                weight: 20,
                count: "Check your understanding",
                color: "peach",
              },
              {
                name: "Tests",
                weight: 60,
                count: "The bigger picture",
                color: "violet",
              },
            ].map((item) => (
              <div className="atlas-breakdown-item" key={item.name}>
                <span className={`atlas-class-dot ${item.color}`} />
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.count}</span>
                </div>
                <b>{item.weight}%</b>
                <div className="atlas-breakdown-track">
                  <i
                    className={item.color}
                    style={{ width: `${item.weight}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="atlas-breakdown-bottom">
              <CircleCheck size={14} /> A clear view of what counts.
              <span>100% total</span>
            </div>
            <p className="atlas-example-note">Example category weights</p>
          </div>
        </div>
      </section>

      <section className="atlas-section atlas-pricing" id="pricing">
        <div className="atlas-section-label">
          <span /> SMALL PRICE. BIG PICTURE.
        </div>
        <div className="atlas-section-heading">
          <h2>
            Start with clarity.
            <br />
            <span>Add a little autopilot.</span>
          </h2>
          <p>
            The grade math is free. Upgrade when you want to spend less time
            entering it.
          </p>
        </div>
        <div className="atlas-pricing-grid">
          {[
            {
              name: "The essentials",
              label: "MANUAL ENTRY",
              price: "$0",
              period: "free forever",
              description: "Everything you need to make a plan.",
              features: [
                "Manual grade entry",
                "Weighted and total-points classes",
                "Target grade calculations",
                "What-if scenarios",
              ],
              cta: "Get started for free",
            },
            {
              name: "A step ahead",
              label: "AUTO SYNC",
              price: "$3.99",
              period: "per month",
              description: "Your grades, with less of the busywork.",
              features: [
                "Everything in the free plan",
                "Infinite Campus desktop extension sync",
                "Up to 5 AI grade summaries per week",
                "Cancel anytime in Settings",
              ],
              cta: "Get started with Auto Sync",
            },
          ].map((plan, index) => (
            <article
              key={plan.name}
              className={index ? "atlas-plan featured" : "atlas-plan"}
            >
              <div className="atlas-plan-label">
                {plan.label}
                {index === 1 && (
                  <span>
                    <Sparkles size={12} /> LESS BUSYWORK
                  </span>
                )}
              </div>
              <h3>{plan.name}</h3>
              <p>{plan.description}</p>
              <div className="atlas-price">
                {plan.price}
                <span>/ {plan.period}</span>
              </div>
              <Link
                href="/signup"
                className={`atlas-button ${index ? "atlas-button-light" : "atlas-button-bordered"}`}
              >
                {plan.cta}
                <ArrowUpRight size={15} />
              </Link>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={15} />
                    {feature}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="atlas-section atlas-faq" id="faq">
        <div>
          <div className="atlas-section-label">
            <span /> GOOD QUESTIONS
          </div>
          <h2>
            A few things
            <br />
            to know.
          </h2>
          <p>Clarity starts here.</p>
        </div>
        <div className="atlas-faq-items">
          {faq.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <Plus size={17} />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="atlas-final">
        <div className="atlas-final-grid" aria-hidden="true" />
        <div className="atlas-section-label">
          <span /> YOUR NEXT MOVE STARTS HERE
        </div>
        <h2>
          Less “what if.”
          <br />
          More “here’s how.”
        </h2>
        <Link href="/signup" className="atlas-button atlas-button-light">
          Find your way forward <ArrowRight size={15} />
        </Link>
        <p>Free to start. Built to bring things into focus.</p>
      </section>
      <footer className="atlas-footer">
        <Link href="/" className="atlas-footer-brand">
          <Layers3 size={19} />
          GradeItRight<span>Make the grade. Keep your perspective.</span>
        </Link>
        <nav aria-label="Footer">
          <Link href="/extension">
            Extension <ArrowUpRight size={12} />
          </Link>
          <a href="#pricing">Pricing</a>
          <Link href="/privacy">Privacy</Link>
          <Link href="/login">Sign in</Link>
        </nav>
        <div className="atlas-footer-bottom">
          <span>© {new Date().getFullYear()} GradeItRight</span>
          <span>A clearer path to your next grade.</span>
        </div>
      </footer>
    </main>
  );
}

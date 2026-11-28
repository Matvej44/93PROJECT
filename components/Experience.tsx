"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Viewer } from "./Viewer";
import { flavors } from "./flavors";

function Arrow({
  direction = "right",
}: {
  direction?: "right" | "left" | "up";
}) {
  return (
    <svg
      className={"arrow " + direction}
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 12h15m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function OrbitIcon() {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <circle cx="12" cy="12" r="6.5" />
      <ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(-32 12 12)" />
    </svg>
  );
}
function Bolt() {
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path d="M11 0 2 12h6l-1 8L18 7h-7z" />
    </svg>
  );
}
function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Nexora home">
      <img src="/art/symbol.png" alt="" width="42" height="24" />
      <img src="/art/wordmark.png" alt="NEXORA" width="126" height="17" />
    </a>
  );
}
const links = [
  ["home", "Home"],
  ["experience", "Experience"],
  ["flavors", "Flavors"],
  ["formula", "Formula"],
] as const;
const ingredients = [
  [
    "Caffeine",
    "160 mg",
    "Caffeine gives the blend its kick. Each 500 ml can contains 160 mg.",
  ],
  [
    "Taurine",
    "1,000 mg",
    "An amino sulfonic acid, measured at 1,000 mg per 500 ml can.",
  ],
  [
    "B vitamins",
    "B3 / B6 / B12",
    "Niacin, vitamin B6 and vitamin B12 round out the formula.",
  ],
];

export default function Experience() {
  const [selected, setSelected] = useState(0);
  const [menu, setMenu] = useState(false);
  const [section, setSection] = useState("home");
  const [inspect, setInspect] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const hero = useRef<HTMLElement>(null);
  const scroll = useRef(0);
  const still = useRef(0);
  const flavor = flavors[selected];
  const theme = {
    "--accent": flavor.color,
    "--glow": flavor.glow,
    "--hue": flavor.hue + "deg",
  } as CSSProperties;
  const step = (offset: number) =>
    setSelected((index) => (index + offset + flavors.length) % flavors.length);

  function openInspector(index: number) {
    setSelected(index);
    setMenu(false);
    dialog.current!.showModal();
    setInspect(true);
  }

  useEffect(() => {
    if (!inspect) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [inspect]);
  useEffect(() => {
    const mq = matchMedia("(min-width: 761px)");
    const dismiss = () => setMenu(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    mq.addEventListener("change", dismiss);
    window.addEventListener("keydown", esc);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setSection(entry.target.id);
      },
      { rootMargin: "-12% 0px -55% 0px" },
    );
    links.forEach(([id]) => observer.observe(document.getElementById(id)!));
    gsap.registerPlugin(ScrollTrigger);
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(scroll, {
        current: 1,
        ease: "none",
        scrollTrigger: {
          trigger: hero.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.to(".experience-can", {
        yPercent: 10,
        rotation: 5,
        ease: "none",
        scrollTrigger: {
          trigger: "#experience",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.utils.toArray<HTMLElement>(".flavor-card").forEach((card) => {
        gsap.from(card, {
          y: 26,
          duration: 0.65,
          scrollTrigger: { trigger: card, start: "top 100%", once: true },
        });
      });
    });
    return () => {
      observer.disconnect();
      motion.revert();
      mq.removeEventListener("change", dismiss);
      window.removeEventListener("keydown", esc);
    };
  }, []);

  const picker = (scope: string) => (
    <div className="swatches" aria-label={scope + " flavor selector"}>
      {flavors.map((f, i) => (
        <button
          key={f.id}
          aria-label={scope + ": " + f.name}
          aria-pressed={selected === i}
          style={{ "--swatch": f.color } as CSSProperties}
          onClick={() => setSelected(i)}
        >
          <i />
        </button>
      ))}
    </div>
  );

  return (
    <div className="site" style={theme}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="wrap header-inner">
          <Brand />
          <nav
            className={menu ? "nav open" : "nav"}
            id="main-nav"
            aria-label="Main navigation"
          >
            {links.map(([id, name]) => (
              <a
                key={id}
                className={section === id ? "current" : ""}
                aria-current={section === id ? "location" : undefined}
                href={"#" + id}
                onClick={() => setMenu(false)}
              >
                {name}
              </a>
            ))}
          </nav>
          <button
            className="header-cta"
            onClick={() => openInspector(selected)}
          >
            View in 3D <Arrow direction="up" />
          </button>
          <button
            className={"menu-toggle" + (menu ? " opened" : "")}
            aria-controls="main-nav"
            aria-expanded={menu}
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu(!menu)}
          >
            <i />
            <i />
          </button>
        </div>
      </header>
      <main id="content">
        <section
          className="hero"
          id="home"
          ref={hero}
          aria-labelledby="hero-title"
        >
          <div className="cosmos" aria-hidden="true" />
          <div className="hero-shade" />
          <div className="wrap hero-inner">
            <p className="eyebrow hero-label">
              <i />
              Next-gen energy drink
            </p>
            <div className="hero-wordmark" aria-hidden="true" />
            <div className="hero-copy">
              <h1 id="hero-title">
                ENERGY
                <br />
                BEYOND
                <br />
                <em>LIMITS.</em>
              </h1>
              <div className="hero-details">
                <p className="hero-desc">
                  A new dimension of energy. Three bold flavors.
                  <br className="desktop-break" /> One high-performance formula.
                </p>
                <div className="hero-actions">
                  <a className="btn primary" href="#flavors">
                    Explore flavors <Arrow />
                  </a>
                  <button
                    className="text-btn"
                    onClick={() => openInspector(selected)}
                  >
                    <OrbitIcon /> Inspect can
                  </button>
                </div>
              </div>
            </div>
            <div className="hero-product">
              <div className="orbit-line orbit-one" />
              <div className="orbit-line orbit-two" />
              <Viewer flavor={flavor} scroll={scroll} active={!inspect} />
            </div>
            <div className="hero-bottom">
              <a href="#experience" className="scroll-link">
                <span>↓</span> Scroll to explore
              </a>
              <div className="current-flavor">
                <span className="signal" />
                <div aria-live="polite">
                  <small>Selected flavor</small>
                  <strong>{flavor.name}</strong>
                </div>
                {picker("Featured")}
              </div>
            </div>
          </div>
        </section>
        <div className="spec-strip">
          <div className="wrap strip-inner">
            <span>
              <Bolt />
              160 MG CAFFEINE
            </span>
            <i>✧</i>
            <span>500 ML / CAN</span>
            <i>✧</i>
            <span>THREE FLAVORS</span>
            <i>✧</i>
            <span>B-VITAMIN COMPLEX</span>
          </div>
        </div>
        <section className="experience section wrap" id="experience">
          <div className="experience-copy">
            <p className="eyebrow">
              <i />
              The experience
            </p>
            <h2>
              FEEL THE
              <br />
              <em>ENERGY.</em>
            </h2>
            <p>
              Cold metal. A crisp crack. The first electric sip. Discover the
              details of NEXORA, from the pull tab to the last drop.
            </p>
            <button
              className="btn outline"
              onClick={() => openInspector(selected)}
            >
              Inspect in 3D <OrbitIcon />
            </button>
          </div>
          <div className="macro">
            <div className="macro-grid" />
            <img
              className="experience-can"
              src={"/art/" + flavor.id + "-detail.webp"}
              alt={flavor.name + " can detail"}
              loading="lazy"
            />
            <span className="macro-caption">
              <i /> 500 ML &nbsp; / &nbsp; ALUMINUM
            </span>
          </div>
        </section>
        <section className="lineup section" id="flavors">
          <div className="wrap">
            <p className="eyebrow">
              <i />
              The collection
            </p>
            <h2>
              CHOOSE YOUR <em>FLAVOR.</em>
            </h2>
            <div className="cards">
              {flavors.map((f, i) => (
                <button
                  className="flavor-card"
                  key={f.id}
                  style={
                    {
                      "--card": f.color,
                      "--card-glow": f.glow,
                    } as CSSProperties
                  }
                  onClick={() => openInspector(i)}
                  aria-label={"Inspect " + f.name}
                >
                  <div className="card-art">
                    <span className="card-size">500 ML</span>
                    <img
                      src={"/art/" + f.id + "-can.webp"}
                      alt=""
                      loading="lazy"
                    />
                  </div>
                  <div className="card-meta">
                    <div>
                      <h3>{f.name}</h3>
                      <p>{f.notes}</p>
                    </div>
                    <span className="round">
                      <Arrow direction="up" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
        <section className="formula section wrap" id="formula">
          <div className="formula-intro">
            <p className="eyebrow">
              <i />
              The formula
            </p>
            <h2>
              MORE THAN
              <br />
              <em>ENERGY.</em>
            </h2>
            <p className="subtext">Inside every 500 ml can.</p>
          </div>
          <div className="ingredients">
            {ingredients.map(([name, value, detail], i) => (
              <details key={name} open={i === 0}>
                <summary>
                  <strong>{name}</strong>
                  <span>{value}</span>
                  <i aria-hidden="true" />
                </summary>
                <p>{detail}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="endcap">
          <div className="end-cans" aria-hidden="true">
            {[flavors[1], flavors[0], flavors[2]].map((f) => (
              <img
                key={f.id}
                alt=""
                src={"/art/" + f.id + "-can.webp"}
                loading="lazy"
              />
            ))}
          </div>
          <div className="wrap">
            <p className="eyebrow">
              <i />
              Nexora Energy
            </p>
            <h2>BEYOND LIMITS.</h2>
            <a className="btn primary" href="#flavors">
              Find your flavor <Arrow />
            </a>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap footer-inner">
          <Brand />
          <span>Fictional energy drink concept</span>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
      <dialog
        ref={dialog}
        className="inspector"
        aria-labelledby="inspector-title"
        onClose={() => setInspect(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="inspector-body">
          <button
            className="close"
            aria-label="Close inspector"
            onClick={() => dialog.current!.close()}
          >
            ×
          </button>
          <div className="lab-stage">
            {inspect && <Viewer flavor={flavor} scroll={still} inspect />}
          </div>
          <div className="lab-copy">
            <p className="eyebrow">
              <i />
              Flavor lab
            </p>
            <h2 id="inspector-title">{flavor.name}</h2>
            <p className="notes">{flavor.notes}</p>
            <p>{flavor.description}</p>
            <dl>
              <div>
                <dt>Profile</dt>
                <dd>{flavor.profile}</dd>
              </div>
              <div>
                <dt>Finish</dt>
                <dd>{flavor.finish}</dd>
              </div>
            </dl>
            <div className="lab-controls">
              <button
                className="round"
                aria-label="Previous flavor"
                onClick={() => step(-1)}
              >
                <Arrow direction="left" />
              </button>
              {picker("Inspector")}
              <button
                className="round"
                aria-label="Next flavor"
                onClick={() => step(1)}
              >
                <Arrow />
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}

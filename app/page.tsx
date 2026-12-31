"use client";

/**
 * BuyAMinute — orientation page ("/")
 *
 * Sections: hero · live preview · two sides, one story · minute dial ·
 *           questions · incoming-call close.
 *
 * Styles live in the CSS string at the bottom of this file (prefix "ori-").
 * Images live in /public/orientation.
 *
 * Where the buttons go:
 *   Buy attention / buyer tile      → BUYER.route   (/buyer)
 *   Monetize yours / seller tile    → SELLER.route  (/seller)
 *   Start calling, Place a call     → /browse       (signed out → /signup)
 *   Create a call offer             → /offer/new    (signed out → /signup)
 *   Become a host, Pick up and earn → /receiver     (signed out → /signup)
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Playfair_Display } from "next/font/google";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { buildAuthRedirect } from "@/components/auth/AuthGuard";
import { BUYER, SELLER, MARKET } from "@/app/landing-data";
import { PREVIEW_SECONDS } from "@/lib/constants";

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair-ori",
  display: "swap",
});

/* ── facts printed in the Q&A ──────────────────────────────── */
const WITHDRAWAL_TIME = "24 hours";
/* NOTE: keep in step with billing. lib/billing.ts does not deduct a fee yet. */
const PLATFORM_FEE = "10%";

const ROUTES = {
  browse: "/browse",
  newOffer: "/offer/new",
  host: "/receiver",
  signup: "/signup",
  terms: "/terms",
  privacy: "/privacy",
  support: "/support",
};

const IMG = "/orientation";

/* ── helpers ───────────────────────────────────────────────── */
const pad = (n: number) => (n < 10 ? "0" : "") + n;
const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mmss = (s: number) => Math.floor(s / 60) + ":" + pad(s % 60);
const hhmmss = (s: number) =>
  pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="ori-eye">
      <span className="ori-ring" style={{ color: "#e9b949" }}>
        <span className="ori-dot" />
      </span>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   HERO — the tiles preview the buyer and seller pages on hover
═══════════════════════════════════════════════════════════ */
type Side = "buy" | "sell";

function Hero() {
  const [peek, setPeek] = useState<Record<Side, boolean>>({ buy: false, sell: false });
  const [offer, setOffer] = useState(60);
  const [secs, setSecs] = useState(356);
  const wait = useRef<Partial<Record<Side, number>>>({});

  /* a short delay so the peek does not flicker as the pointer passes by */
  const peekTo = (k: Side, on: boolean) => {
    window.clearTimeout(wait.current[k]);
    wait.current[k] = window.setTimeout(
      () => setPeek((p) => (p[k] === on ? p : { ...p, [k]: on })),
      on ? 110 : 90,
    );
  };

  const peekProps = (k: Side) => ({
    onMouseEnter: () => {
      if (canHover()) peekTo(k, true);
    },
    onMouseLeave: () => {
      if (canHover()) peekTo(k, false);
    },
    onFocus: (e: FocusEvent<HTMLAnchorElement>) => {
      if (e.currentTarget.matches(":focus-visible")) peekTo(k, true);
    },
    onBlur: () => peekTo(k, false),
  });

  useEffect(() => {
    const timers = wait.current;
    return () => {
      window.clearTimeout(timers.buy);
      window.clearTimeout(timers.sell);
    };
  }, []);

  /* buyer peek: the offer counts up */
  useEffect(() => {
    if (!peek.buy) return;
    let v = 0;
    setOffer(0);
    const id = window.setInterval(() => {
      v = Math.min(60, v + 3);
      setOffer(v);
      if (v === 60) window.clearInterval(id);
    }, 55);
    return () => window.clearInterval(id);
  }, [peek.buy]);

  /* seller peek: the meter runs */
  useEffect(() => {
    if (!peek.sell) return;
    let s = 356;
    setSecs(s);
    const id = window.setInterval(() => {
      s += 1;
      setSecs(s);
    }, 250);
    return () => window.clearInterval(id);
  }, [peek.sell]);

  return (
    <section aria-labelledby="ori-title">
      <Eyebrow>The economics of attention</Eyebrow>
      <h1 className="ori-h1" id="ori-title">
        <span className="l1">We didn’t invent attention.</span>
        <span className="l2 ori-metal">
          We made it <span className="reg">tradable</span>.
        </span>
      </h1>
      <p className="ori-sub">
        Access the people you want to talk to. Earn from the people who want to talk to you. You
        decide <em>what their time is worth to you.</em> You decide{" "}
        <em>what yours is worth to them.</em>
      </p>

      <div className="ori-market">
        <Link
          className={"ori-tile" + (peek.buy ? " peeking" : "")}
          href={BUYER.route}
          tabIndex={-1}
          {...peekProps("buy")}
        >
          <span className="ori-media">
            <img className="ori-portrait" src={`${IMG}/buy.jpg`} alt="Man in black against a charcoal backdrop" />
            <span className="ori-peek buy" aria-hidden="true">
              <span className="pk-h">
                <span className="ld">Money makes your</span> <span className="an">Calls</span>{" "}
                <span className="pk">impossible</span> <span className="ld">to ignore</span>{" "}
                <span className="st">or&nbsp;decline</span>
                <span className="pd">.</span>
              </span>
              <span className="pk-row">
                <span className="pk-l">Your offer</span>
                <b className="pk-v">${offer}</b>
                <span className="pk-s">10 min at $6/min</span>
              </span>
              <span className="pk-go">Open the buyer page →</span>
            </span>
          </span>
          <span className="ori-tt">
            <span>
              <span className="ori-label">Buy access</span>
              <span className="ori-th">Your offer.</span>
            </span>
            <span className="ori-price ori-metal">
              $5.00<span className="un">/min</span>
            </span>
          </span>
        </Link>

        <Link
          className={"ori-tile" + (peek.sell ? " peeking" : "")}
          href={SELLER.route}
          tabIndex={-1}
          {...peekProps("sell")}
        >
          <span className="ori-media">
            <img className="ori-portrait" src={`${IMG}/sell.jpg`} alt="Woman in a black blazer against a dark green backdrop" />
            <span className="ori-peek sell" aria-hidden="true">
              <span className="pk-h">
                Your phone is now a <span className="reg ori-metal">cash register</span>
                <span className="pd">.</span>
              </span>
              <span className="pk-row">
                <span className="pk-live">
                  <i />
                  <span>{`00:${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`}</span>
                </span>
                <b className="pk-v ori-metal">{`+$${(secs * 0.2).toFixed(2)}`}</b>
                <span className="pk-s">at $12/min</span>
              </span>
              <span className="pk-go">Open the seller page →</span>
            </span>
          </span>
          <span className="ori-tt">
            <span>
              <span className="ori-label">Sell access</span>
              <span className="ori-th">Your rate.</span>
            </span>
            <span className="ori-price ori-metal">
              $5.00<span className="un">/min</span>
            </span>
          </span>
        </Link>
      </div>

      <div className="ori-foot">
        <p className="ori-benefits">
          <a className="ori-jump" href="#market">
            Reach beyond the platform.
          </a>{" "}
          Preview for free. Transact by the second.
        </p>
        <div className="ori-ctas">
          <Link className="ori-cta gold" href={BUYER.route} {...peekProps("buy")}>
            <span className="ori-ck">◆ Reach someone</span>
            <span className="ori-cl">
              <span>Buy attention</span>
              <span className="ori-ca">→</span>
            </span>
          </Link>
          <Link className="ori-cta ghost" href={SELLER.route} {...peekProps("sell")}>
            <span className="ori-ck">◇ Be reachable</span>
            <span className="ori-cl">
              <span>Monetize yours</span>
              <span className="ori-ca">→</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   LIVE PREVIEW — a demo call seen from either end
═══════════════════════════════════════════════════════════ */
const HOSTS = [
  { h: "@alex_r", role: "Lifestyle creator", img: `${IMG}/host-alex.jpg` },
  { h: "@nia", role: "Comedy creator", img: `${IMG}/host-nia.jpg` },
  { h: "@dre", role: "Music producer", img: `${IMG}/host-dre.jpg` },
];
const CALLER = { h: "@sam", img: `${IMG}/caller-sam.jpg` };

/* slider positions line up with the five tick labels */
const RATE_STOPS: [number, number][] = [[0, 1], [250, 25], [500, 100], [750, 250], [1000, 500]];
const rateFromPos = (p: number) => {
  for (let i = 1; i < RATE_STOPS.length; i++) {
    const a = RATE_STOPS[i - 1];
    const b = RATE_STOPS[i];
    if (p <= b[0]) return Math.round(a[1] + ((p - a[0]) / (b[0] - a[0])) * (b[1] - a[1]));
  }
  return 500;
};
const posFromRate = (r: number) => {
  for (let i = 1; i < RATE_STOPS.length; i++) {
    const a = RATE_STOPS[i - 1];
    const b = RATE_STOPS[i];
    if (r <= b[1]) return a[0] + ((r - a[1]) / (b[1] - a[1])) * (b[0] - a[0]);
  }
  return 1000;
};
const clampRate = (r: number) => Math.max(1, Math.min(500, Math.round(r)));
const RATE_KEYS: Record<string, number> = {
  ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10,
};

/* keep long figures inside their box */
function fit(el: HTMLElement | null) {
  const box = el?.parentElement?.parentElement;
  if (!el || !box) return;
  const width = box.clientWidth - 24;
  el.style.fontSize = Math.max(18, Math.min(42, width / ((el.textContent || "").length * 0.56))) + "px";
}

function LivePreview() {
  const [view, setView] = useState<"host" | "caller">("host");
  const [rate, setRate] = useState(12);
  /* t is billed time, which is what the clock shows. The free preview runs before it. */
  const [t, setT] = useState(356);
  const [free, setFree] = useState(0);
  const [ended, setEnded] = useState(false);
  const [hostIdx, setHostIdx] = useState(0);
  const [cam, setCam] = useState(true);
  const [muted, setMuted] = useState(false);
  const payRef = useRef<HTMLSpanElement>(null);
  const earnRef = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; r: number } | null>(null);

  const host = view === "host";
  const inPreview = free > 0;
  const amt = (t * rate) / 60;
  const other = HOSTS[hostIdx];
  const running = !ended && !inPreview;
  const pos = posFromRate(rate);
  const payText = (amt ? "−" : "") + money(amt);
  const earnText = (amt ? "+" : "") + money(amt);

  useEffect(() => {
    if (ended) return;
    const id = window.setTimeout(
      () => (free > 0 ? setFree(free - 1) : setT((s) => s + 1)),
      free > 0 ? 160 : 1000
    );
    return () => window.clearTimeout(id);
  }, [t, free, ended]);

  useLayoutEffect(() => {
    fit(payRef.current);
    fit(earnRef.current);
  }, [payText, earnText, view]);

  useEffect(() => {
    const refit = () => {
      fit(payRef.current);
      fit(earnRef.current);
    };
    window.addEventListener("resize", refit);
    document.fonts?.ready.then(refit);
    return () => window.removeEventListener("resize", refit);
  }, []);

  const restart = () => {
    setT(0);
    setFree(PREVIEW_SECONDS);
    setEnded(false);
  };
  const bump = (d: number) => setRate((r) => clampRate(r + d));
  const onRateKey = (e: KeyboardEvent) => {
    const d = RATE_KEYS[e.key];
    if (d) {
      e.preventDefault();
      bump(d);
    }
  };
  const onRateDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, r: rate };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onRateMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) setRate(clampRate(drag.current.r + (e.clientX - drag.current.x) / 3));
  };
  const endDrag = () => {
    drag.current = null;
  };

  const status = ended
    ? "Call ended"
    : inPreview
      ? "Free preview · " + mmss(free) + " left"
      : "Connected";
  const perSecond = ended
    ? "Meter stopped · " + mmss(t) + " billed"
    : inPreview
      ? "Nothing billed yet (preview sped up for this demo)"
      : (host ? "+" : "−") + money(rate / 60) + " / sec · billed by the second after the free 0:30";

  return (
    <section className="ori-live" id="live" aria-label="Live call preview">
      <div className="ori-imagine">
        <span>Imagine you are</span>
        <span className="ori-seg" role="group" aria-label="Choose your end of the call">
          <button type="button" aria-pressed={host} onClick={() => setView("host")}>
            the host
          </button>
          <button type="button" aria-pressed={!host} onClick={() => setView("caller")}>
            the caller
          </button>
        </span>
        <span className="ori-ln" />
        <span className="ori-lp">Live preview</span>
      </div>

      <div className="ori-stack">
        <div className="ori-ghost g2" />
        <div className="ori-ghost g1" />
        <div className="ori-clock">
          <div className="ori-ct">
            <span className={"ori-conn" + (ended ? " off" : "")}>
              <span className="ori-ring">
                <span className="ori-dot" />
              </span>
              <span role="status">{status}</span>
            </span>
            <span className="ori-clockt">{hhmmss(t)}</span>
          </div>

          <div className="ori-console">
            <div className="ori-video">
              <img
                className="ori-main"
                src={host ? CALLER.img : other.img}
                alt={(host ? CALLER.h : other.h) + " on a video call"}
              />
              <div className="ori-vtop">
                <div>
                  <div className="ori-who">{host ? CALLER.h : other.h}</div>
                  <div className="ori-whosub">{host ? "Incoming · video" : other.role}</div>
                </div>
                <div className="ori-badge">{money(rate) + "/min"}</div>
              </div>
              <button
                type="button"
                className="ori-pip"
                aria-label="Switch to the other end of the call"
                onClick={() => setView(host ? "caller" : "host")}
              >
                <img src={host ? HOSTS[0].img : CALLER.img} alt="Your camera" hidden={!cam} />
                <span className="ini" hidden={cam}>
                  {host ? "A" : "S"}
                </span>
                <span className="tag">You</span>
              </button>
              <button
                type="button"
                className="ori-else"
                hidden={host || ended}
                onClick={() => {
                  setHostIdx((i) => (i + 1) % HOSTS.length);
                  restart();
                }}
              >
                Call someone else →
              </button>
              <div className="ori-ended" hidden={!ended}>
                <div className="ori-et">Call ended</div>
                <div className="ori-es">
                  {mmss(t || PREVIEW_SECONDS - free)} on the line
                  <br />
                  {t ? (host ? "You earned" : "You paid") : "Free preview only, nothing billed"}
                </div>
                <div className="ori-ev ori-metal">{money(amt)}</div>
                <button type="button" className="ori-again" onClick={restart}>
                  {host ? "Take another call" : "Call again"}
                </button>
              </div>
            </div>

            <div className="ori-panel">
              <div className="ori-inst">
                <div className="ori-it">
                  <span className="ori-il">
                    <span className="ori-dot" />
                    <span>{host ? "Your rate — drag it" : "Your offer — drag it"}</span>
                  </span>
                  <span className="ori-nocap">No cap</span>
                </div>
                <div className="ori-ir">
                  <button type="button" className="ori-step" aria-label="Lower the rate" onClick={() => bump(-1)}>
                    −
                  </button>
                  <div className="ori-ratew">
                    <div
                      className="ori-rate ori-metal"
                      role="slider"
                      tabIndex={0}
                      aria-label="Rate per minute"
                      aria-valuemin={1}
                      aria-valuemax={500}
                      aria-valuenow={rate}
                      onKeyDown={onRateKey}
                      onPointerDown={onRateDown}
                      onPointerMove={onRateMove}
                      onPointerUp={endDrag}
                      onPointerCancel={endDrag}
                    >
                      <span>${rate}</span>
                      <span className="un">/min</span>
                    </div>
                  </div>
                  <button type="button" className="ori-step" aria-label="Raise the rate" onClick={() => bump(1)}>
                    +
                  </button>
                </div>
                <input
                  className="ori-slider"
                  type="range"
                  min={0}
                  max={1000}
                  step={1}
                  value={Math.round(pos)}
                  aria-label="Rate per minute"
                  aria-valuetext={"$" + rate + " per minute"}
                  style={{ "--p": pos / 10 + "%" } as CSSProperties}
                  onChange={(e) => setRate(clampRate(rateFromPos(Number(e.target.value))))}
                  onKeyDown={onRateKey}
                />
                <div className="ori-ticks">
                  {RATE_STOPS.map(([p, r]) => (
                    <button key={r} type="button" className="ori-tick" style={{ left: p / 10 + "%" }} onClick={() => setRate(r)}>
                      ${r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ori-ledger">
                <div className={"ori-box" + (host ? "" : " me") + (running ? " run" : "")}>
                  <div className="ori-bl">Caller pays</div>
                  <div className="ori-amtrow">
                    <span className="ori-amt" ref={payRef}>
                      {payText}
                    </span>
                    <span className="ori-cur" />
                  </div>
                  <span className="ori-you">You</span>
                </div>
                <div className={"ori-box" + (host ? " me" : "") + (running ? " run" : "")}>
                  <div className="ori-bl">Host earns</div>
                  <div className="ori-amtrow">
                    <span className="ori-amt" ref={earnRef}>
                      {earnText}
                    </span>
                    <span className="ori-cur" />
                  </div>
                  <span className="ori-you">You</span>
                </div>
              </div>
              <div className="ori-persec">{perSecond}</div>

              <div className="ori-cbtns">
                <button
                  type="button"
                  className="ori-cbtn"
                  aria-label={muted ? "Unmute" : "Mute"}
                  aria-pressed={muted}
                  onClick={() => setMuted((m) => !m)}
                >
                  <svg viewBox="0 0 24 24">
                    <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
                    <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4" />
                    <path className="slash" d="M4 3l16 18" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="ori-cbtn"
                  aria-label={cam ? "Turn camera off" : "Turn camera on"}
                  aria-pressed={!cam}
                  onClick={() => setCam((c) => !c)}
                >
                  <svg viewBox="0 0 24 24">
                    <rect x="2" y="6" width="14" height="12" rx="2" />
                    <path d="M22 8l-6 4 6 4V8z" />
                    <path className="slash" d="M4 3l16 18" />
                  </svg>
                </button>
                <button type="button" className="ori-cbtn end" aria-label="End call" disabled={ended} onClick={() => setEnded(true)}>
                  <svg viewBox="0 0 24 24">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </button>
              </div>
              <div className="ori-cfoot">Either side hangs up · meter stops</div>
            </div>
          </div>
        </div>
      </div>
      <p className="ori-note">Demo only. No money moves. Amounts shown before platform fees.</p>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   THE MARKET — Mark and Kayla, on or off the platform
═══════════════════════════════════════════════════════════ */
const TALK = 522; /* 8m 42s */
const PER_SEC = 0.1; /* $6/min */
const HELD = 60;
const BEAT_DELAY = [0, 700, 1500, 2000, 2800];

type Gate = (route: string) => string;

function Market({ gated }: { gated: Gate }) {
  const [path, setPath] = useState<"offer" | "here">("offer");
  const [mins, setMins] = useState(5);
  const [armed, setArmed] = useState(false);
  const [beat, setBeat] = useState(0);
  const [waitText, setWaitText] = useState("She accepted. The call is on.");
  const [talked, setTalked] = useState(TALK);
  const secRef = useRef<HTMLElement>(null);
  const duoRef = useRef<HTMLDivElement>(null);
  const outcomeRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const meterTimer = useRef(0);
  const raf = useRef(0);
  const playedAt = useRef(0);

  /* money moves from Mark's hold to Kayla */
  const runMeter = useCallback(() => {
    cancelAnimationFrame(raf.current);
    let start: number | null = null;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const k = Math.min(1, (ts - start) / 3200);
      setTalked(Math.round(TALK * k));
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, []);

  /* the story beats arrive in order, like a conversation across the two panels */
  const play = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    playedAt.current = Date.now();
    setArmed(true);
    setBeat(0);
    setWaitText("Offer sent. Waiting for Kayla…");
    timers.current = BEAT_DELAY.map((d, i) => window.setTimeout(() => setBeat(i + 1), 60 + d));
    timers.current.push(window.setTimeout(() => setWaitText("She accepted. The call is on."), 3400));
  }, []);

  const meterAfterStory = useCallback(() => {
    window.clearTimeout(meterTimer.current);
    meterTimer.current = window.setTimeout(runMeter, Math.max(0, 3600 - (Date.now() - playedAt.current)));
  }, [runMeter]);

  useEffect(() => {
    if (reducedMotion() || !("IntersectionObserver" in window)) return;
    setArmed(true);
    setTalked(0);
    const story = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting) {
          story.disconnect();
          play();
        }
      },
      { threshold: 0.15 },
    );
    const outcome = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting) {
          outcome.disconnect();
          meterAfterStory();
        }
      },
      { threshold: 0.6 },
    );
    if (duoRef.current) story.observe(duoRef.current);
    if (outcomeRef.current) outcome.observe(outcomeRef.current);
    return () => {
      story.disconnect();
      outcome.disconnect();
      timers.current.forEach(window.clearTimeout);
      window.clearTimeout(meterTimer.current);
      cancelAnimationFrame(raf.current);
    };
  }, [play, meterAfterStory]);

  const replay = () => {
    setTalked(0);
    if (reducedMotion()) {
      setTalked(TALK);
      return;
    }
    secRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    play();
    meterAfterStory();
  };

  const offer = path === "offer";
  const here = !offer;
  const inBeat = (base: string, n: number) => (base + (beat >= n ? " in" : "")).trim();
  const cost = (mins * 60 - PREVIEW_SECONDS) * PER_SEC;
  const got = talked * PER_SEC;
  const back = HELD - got;

  return (
    <section ref={secRef} className={"ori-mkt" + (armed ? " armed" : "")} id="market" aria-labelledby="ori-mkt-title">
      <Eyebrow>The market</Eyebrow>
      <h2 className="ori-h2" id="ori-mkt-title">
        <span className="l1">One side pays to get through.</span>
        <span className="l2 ori-metal">The other gets paid to answer.</span>
      </h2>

      <div className="ori-imagine ori-paths">
        <span>Kayla is</span>
        <span className="ori-seg" role="group" aria-label="Is Kayla already on BuyAMinute?">
          <button type="button" aria-pressed={offer} onClick={() => setPath("offer")}>
            not on it yet
          </button>
          <button type="button" aria-pressed={here} onClick={() => setPath("here")}>
            already on BuyAMinute
          </button>
        </span>
        <span className="ori-ln" />
        <span className="ori-lp">How it works</span>
      </div>

      <div className="ori-duo" ref={duoRef}>
        <article className="ori-side">
          <div className="ori-shead">
            <span className="ori-tag">Caller side · Mark</span>
            <h3>Know the cost before you call.</h3>
          </div>
          <figure className="ori-shot">
            <img src={`${IMG}/mark.jpg`} alt="Mark smiling at his phone" />
            <figcaption className={inBeat("", 1)} data-b="1" hidden={here}>
              <span className="ori-k">1 · The setup</span>
              <span>Eight months following her. She has never seen his name.</span>
            </figcaption>
            <figcaption hidden={offer}>
              <span className="ori-k">Mark finds her</span>
              <span>Browsing who’s online, or typing her user ID.</span>
            </figcaption>
          </figure>

          <div className={inBeat("", 2)} data-b="2" hidden={here}>
            <span className="ori-k">2 · The offer, in her DMs</span>
            <div className="ori-bubble">
              “Hi Kayla, on BuyAMinute we could talk for 10 minutes at $6 a minute. Is that good?”
              <span className="ori-link">↗ BuyAMinute offer link</span>
            </div>
            <div className="ori-held">
              <b>$60 held</b>
              <span>If she never accepts, it comes back to him.</span>
            </div>
          </div>
          <div className={inBeat("ori-wait ori-filler", 4)} data-b="4" hidden={here}>
            <span className="ori-dot" />
            <span>{waitText}</span>
          </div>

          <div className="ori-tall" hidden={offer}>
            <span className="ori-k">Before he rings</span>
            <div className="ori-rc">
              <span>Kayla’s rate</span>
              <b>$6.00/min</b>
            </div>
            <div className="ori-rc">
              <span>Call length</span>
              <span className="ori-mins">
                <button type="button" aria-label="One minute less" disabled={mins <= 1} onClick={() => setMins((m) => Math.max(1, m - 1))}>
                  −
                </button>
                <b aria-live="polite">{mins} min</b>
                <button type="button" aria-label="One minute more" disabled={mins >= 60} onClick={() => setMins((m) => Math.min(60, m + 1))}>
                  +
                </button>
              </span>
            </div>
            <div className="ori-rc">
              <span>Free preview</span>
              <b>−0:30</b>
            </div>
            <div className="ori-total">
              <span>He pays</span>
              <b className="ori-metal">{money(cost)}</b>
            </div>
            <p className="ori-fine">Hang up inside the first 30 seconds and he pays nothing.</p>
          </div>
        </article>

        <article className="ori-side">
          <div className="ori-shead">
            <span className="ori-tag">Host side · Kayla</span>
            <h3>Every minute shows up.</h3>
          </div>
          <figure className="ori-shot">
            <img src={`${IMG}/kayla.jpg`} alt="Kayla laughing at her phone" />
            <figcaption className={inBeat("", 1)} data-b="1" hidden={here}>
              <span className="ori-k">1 · The setup</span>
              <span>She has 45k followers on Instagram.</span>
            </figcaption>
            <figcaption hidden={offer}>
              <span className="ori-k">Kayla is online</span>
              <span>Her rate is set: $6.00 a minute.</span>
            </figcaption>
          </figure>

          <div className={inBeat("ori-ping ori-filler", 3)} data-b="3" hidden={here}>
            <span className="ori-av">M</span>
            <div>
              <b>New message request</b>
              <small>From Mark, with a BuyAMinute link.</small>
            </div>
          </div>
          <div className={inBeat("", 5)} data-b="5" hidden={here}>
            <span className="ori-k">3 · Her reaction</span>
            <div className="ori-bubble reply">
              “Wow — so I’d be making <em>$60 in 10 minutes</em> just to talk with a fan? Let me try this.”
            </div>
            <span className="ori-badge2">
              <i />
              Accepts the call · 2 min later
            </span>
          </div>

          <div className="ori-tall" hidden={offer}>
            <span className="ori-k">Her balance this week</span>
            <div className="ori-bal ori-metal">{money(cost + 45 + 69)}</div>
            <ul className="ori-calls">
              <li className="new">
                <span className="ori-av">M</span>
                <span className="nm">
                  Mark<small>{mins} min</small>
                </span>
                <b>{"+" + money(cost)}</b>
              </li>
              <li>
                <span className="ori-av">B</span>
                <span className="nm">
                  Bri<small>8 min</small>
                </span>
                <b>+$45.00</b>
              </li>
              <li>
                <span className="ori-av">S</span>
                <span className="nm">
                  Sam<small>12 min</small>
                </span>
                <b>+$69.00</b>
              </li>
            </ul>
          </div>
        </article>
      </div>

      <div className="ori-outcome" ref={outcomeRef} hidden={here}>
        <div className="ori-ot">
          <span className="ori-k">4 · The outcome · they talk, the meter runs</span>
          <span className="ori-otr">
            <span className="ori-clockt">{`00:${pad(Math.floor(talked / 60))}:${pad(talked % 60)}`}</span>
            <button type="button" className="ori-replay" onClick={replay}>
              ↻ Replay the story
            </button>
          </span>
        </div>
        <div className="ori-sum">
          <div>
            <b>{money(back)}</b>
            <small>{talked < TALK ? "Still held" : "Back to Mark"}</small>
          </div>
          <div className="r">
            <b className="ori-metal">{money(got)}</b>
            <small>Kayla earned</small>
          </div>
        </div>
        <div className="ori-split" role="img" aria-label="Of Mark’s $60, $52.20 goes to Kayla and $7.80 comes back to him">
          <span className="b" style={{ width: (back / HELD) * 100 + "%" }} />
          <span className="a" />
        </div>
        <p className="ori-oc">They used 8m 42s of the 10 minutes he offered.</p>
      </div>

      <div className="ori-acts">
        <Link className="ori-cta gold" href={gated(offer ? ROUTES.newOffer : ROUTES.browse)}>
          <span className="ori-ck">◆ Reach someone</span>
          <span className="ori-cl">
            <span>{offer ? "Create a call offer" : "Start calling"}</span>
            <span className="ori-ca">→</span>
          </span>
        </Link>
        <Link className="ori-cta ghost" href={gated(ROUTES.host)}>
          <span className="ori-ck">◇ Be reachable</span>
          <span className="ori-cl">
            <span>Become a host</span>
            <span className="ori-ca">→</span>
          </span>
        </Link>
      </div>
      <p className="ori-share" hidden={here}>
        Create a call offer and share it anywhere — DMs, email, comment sections, anywhere attention exists.
      </p>
      <p className="ori-note">Mark and Kayla are an example. Amounts shown before platform fees.</p>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   THE MINUTE DIAL — what people buy a minute for
═══════════════════════════════════════════════════════════ */
const USES = [
  { s: 180, mark: "3m", short: "Surprise", left: 15, img: "use-gift", pos: "50% 40%", tag: "Gifting", title: "Surprise someone", line: "Hand your best friend the phone. Watch their face.", alt: "Two friends laughing over a phone call" },
  { s: 300, mark: "5m", short: "Creator", left: 25, img: "use-creator", pos: "50% 40%", tag: "Personal access", title: "Meet your favourite creator", line: "Skip the comment section. Tell them yourself.", alt: "A woman delighted to see a creator on her screen" },
  { s: 600, mark: "10m", short: "Advice", left: 50, img: "use-advice", pos: "55% 40%", tag: "Knowledge", title: "Get advice from an expert", line: "Ten focused minutes beats a week of forums.", alt: "A man taking notes during a video call with an expert" },
  { s: 900, mark: "15m", short: "Lesson", left: 75, img: "use-lesson", pos: "45% 40%", tag: "Education", title: "Learn something new", line: "Have a guitarist fix your chord shapes, live.", alt: "A woman playing guitar while a teacher watches on her phone" },
  { s: 1200, mark: "20m", short: "Chat", left: 100, img: "use-chat", pos: "68% 40%", tag: "Connection", title: "Have a conversation", line: "No agenda needed. Just someone you admire.", alt: "A man laughing on a call from his sofa" },
];
const zone = (s: number) => {
  const i = USES.findIndex((u) => s <= u.s + 0.5);
  return i === -1 ? USES.length - 1 : i;
};

function MinuteDial() {
  const [secs, setSecs] = useState(300);
  const [playing, setPlaying] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const live = useRef({ secs: 300, playing: false, userPaused: false, begun: false, raf: 0, hold: 0 });

  const paint = useCallback((s: number) => {
    live.current.secs = s;
    setSecs(s);
  }, []);

  const tween = useCallback(
    (to: number, dur: number, done?: () => void) => {
      cancelAnimationFrame(live.current.raf);
      const from = live.current.secs;
      let start: number | null = null;
      const step = (ts: number) => {
        if (start === null) start = ts;
        const k = Math.min(1, (ts - start) / dur);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        paint(from + (to - from) * e);
        if (k < 1) live.current.raf = requestAnimationFrame(step);
        else done?.();
      };
      live.current.raf = requestAnimationFrame(step);
    },
    [paint],
  );

  const stop = useCallback(() => {
    live.current.playing = false;
    cancelAnimationFrame(live.current.raf);
    window.clearTimeout(live.current.hold);
    setPlaying(false);
  }, []);

  const play = useCallback(() => {
    if (live.current.playing) return;
    live.current.playing = true;
    setPlaying(true);
    const next = () => {
      if (!live.current.playing) return;
      let n = 0;
      while (n < USES.length && USES[n].s <= live.current.secs + 1) n++;
      if (n === USES.length) {
        paint(0);
        n = 0;
      }
      tween(USES[n].s, 1300, () => {
        live.current.hold = window.setTimeout(next, 2600);
      });
    };
    next();
  }, [paint, tween]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || reducedMotion() || !("IntersectionObserver" in window)) return;
    const seen = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting) {
          if (!live.current.userPaused) {
            if (!live.current.begun) {
              live.current.begun = true;
              paint(0);
            }
            play();
          }
        } else stop();
      },
      { threshold: 0.4 },
    );
    seen.observe(card);
    return () => {
      seen.disconnect();
      stop();
    };
  }, [paint, play, stop]);

  const takeOver = () => {
    live.current.userPaused = true;
    stop();
  };
  const onKey = (e: KeyboardEvent) => {
    const d = ({ ArrowRight: 60, ArrowUp: 60, ArrowLeft: -60, ArrowDown: -60 } as Record<string, number>)[e.key];
    if (d) {
      e.preventDefault();
      takeOver();
      paint(Math.max(0, Math.min(1200, Math.round(live.current.secs) + d)));
    }
  };

  const t = Math.round(secs);
  const price = "$" + (Math.max(0, t - PREVIEW_SECONDS) * PER_SEC).toFixed(2);
  const idx = zone(secs);
  const use = USES[idx];

  return (
    <section className="ori-dial" id="dial" aria-labelledby="ori-dial-title">
      <Eyebrow>Use cases</Eyebrow>
      <h2 className="ori-h2" id="ori-dial-title">
        <span className="l1">What people</span>
        <span className="l2 ori-metal">buy a minute for.</span>
      </h2>
      <div className="ori-card2" ref={cardRef}>
        <div className="ori-stage">
          <div className="ori-screen">
            {USES.map((u, i) => (
              <img
                key={u.img}
                className={i === idx ? "on" : undefined}
                src={`${IMG}/${u.img}.jpg`}
                style={{ objectPosition: u.pos }}
                alt={u.alt}
              />
            ))}
            <span className="ori-onair">
              <i />
              <span>{`${pad(Math.floor(t / 60))}:${pad(t % 60)}`}</span>
            </span>
          </div>
          <div className="ori-read">
            <span className="ori-k">{use.tag}</span>
            <h3 className="ori-dt">{use.title}</h3>
            <p className="ori-dl">{use.line}</p>
            <div className="ori-dprice ori-metal">{price}</div>
            <div className="ori-dsub">{t < PREVIEW_SECONDS ? "Free preview · nothing billed" : "At $6/min · first 30s free"}</div>
          </div>
        </div>
        <div className="ori-ruler">
          <div className="ori-rtop">
            <span className="ori-k">Drag through the minutes</span>
            <button
              type="button"
              className="ori-pp"
              aria-label={playing ? "Pause" : "Play"}
              onClick={() => {
                if (live.current.playing) takeOver();
                else {
                  live.current.userPaused = false;
                  play();
                }
              }}
            >
              <svg viewBox="0 0 14 14">
                <path d={playing ? "M3 1h3v12H3zM9 1h3v12H9z" : "M3 1l10 6-10 6z"} />
              </svg>
            </button>
          </div>
          <input
            className="ori-slider"
            type="range"
            min={0}
            max={1200}
            step={1}
            value={t}
            aria-label="Call length"
            aria-valuetext={`${Math.floor(t / 60)} minutes ${t % 60} seconds, ${price}`}
            style={{ "--p": t / 12 + "%" } as CSSProperties}
            onChange={(e) => {
              takeOver();
              paint(Number(e.target.value));
            }}
            onKeyDown={onKey}
          />
          <div className="ori-marks" aria-hidden="true" />
          <div className="ori-stops">
            {USES.map((u, i) => (
              <button
                key={u.mark}
                type="button"
                className="ori-stop"
                style={{ left: u.left + "%" }}
                aria-current={i === idx}
                onClick={() => {
                  takeOver();
                  if (reducedMotion()) paint(u.s);
                  else tween(u.s, 600);
                }}
              >
                <b>{u.mark}</b>
                <span>{u.short}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   QUESTIONS — asked and answered as a chat
═══════════════════════════════════════════════════════════ */
const QA = [
  {
    q: "How do I add money?",
    a: "Send USDT on the TRC-20 network to your deposit address. Anything sent on another network can be lost.",
  },
  {
    q: "When do I get paid?",
    a: `You withdraw your earnings as USDT. Withdrawals take ${WITHDRAWAL_TIME}.`,
  },
  { q: "What’s your cut?", a: `BuyAMinute keeps ${PLATFORM_FEE} of what a host earns.` },
  {
    q: "What if they don’t accept?",
    a: "If they never accept your offer, your money comes back. If you hang up early, you pay only for the seconds you were connected and the rest comes back to you.",
  },
  {
    q: "Will they see my number?",
    a: "They see your BuyAMinute number, which only works inside BuyAMinute. Your real phone number stays private.",
  },
];
type Msg = { id: number; from: "me" | "them"; text?: string; typing?: boolean; free?: boolean };

function Questions() {
  const [thread, setThread] = useState<Msg[]>([
    { id: 0, from: "them", text: "What do you want to know before your first minute?" },
  ]);
  const [asked, setAsked] = useState<number[]>([]);
  const busy = useRef(false);
  const nextId = useRef(1);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const ask = (i: number) => {
    if (busy.current) return;
    busy.current = true;
    setAsked((a) => (a.includes(i) ? a : [...a, i]));
    const mine: Msg = { id: nextId.current++, from: "me", text: QA[i].q };
    const wait: Msg = { id: nextId.current++, from: "them", typing: true };
    const reply: Msg = { id: nextId.current++, from: "them", text: QA[i].a, free: true };
    /* keep the thread short: the current exchange and the one before it */
    setThread((m) => [...m, mine, wait].slice(-4));
    timer.current = window.setTimeout(
      () => {
        setThread((m) => [...m.filter((x) => x.id !== wait.id), reply]);
        busy.current = false;
      },
      reducedMotion() ? 0 : 650,
    );
  };

  return (
    <section className="ori-faq" id="ask" aria-labelledby="ori-faq-title">
      <Eyebrow>Questions</Eyebrow>
      <h2 className="ori-h2" id="ori-faq-title">
        <span className="l1">Ask before</span>
        <span className="l2 ori-metal">you call.</span>
      </h2>
      <div className="ori-card2">
        <div className="ori-chead">
          <span className="ori-av">B</span>
          <div>
            <b>BuyAMinute</b>
            <small>Online · these answers are free</small>
          </div>
        </div>
        <div className="ori-thread" aria-live="polite">
          {thread.map((m) =>
            m.typing ? (
              <div key={m.id} className="ori-msg them ori-typing">
                <i />
                <i />
                <i />
              </div>
            ) : (
              <div key={m.id} className={"ori-msg " + m.from}>
                {m.text}
                {m.free ? <small>Answered in 0:01 · $0.00</small> : null}
              </div>
            ),
          )}
        </div>
        <div className="ori-chips">
          {QA.map((item, i) => (
            <button
              key={item.q}
              type="button"
              className={"ori-chip" + (asked.includes(i) ? " asked" : "")}
              onClick={() => ask(i)}
            >
              {item.q}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   PAGE
═══════════════════════════════════════════════════════════ */
export default function OrientationPage() {
  const pathname = usePathname();
  const { status, expired } = useAuth();

  /* Signed-out visitors on gated actions go to sign-up first. */
  const gated: Gate = (route) => (status === "unauthenticated" ? ROUTES.signup : route);

  useEffect(() => {
    const before = document.title;
    document.title = "BuyAMinute — The economics of attention";
    return () => {
      document.title = before;
    };
  }, []);

  return (
    <div className={`${playfair.variable} ori-root`}>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <div
        className="ori-glow"
        style={{ width: "min(620px,86vw)", height: "min(620px,86vw)", background: "rgba(233,185,73,.15)", top: "2%", left: "-16%" }}
      />
      <div
        className="ori-glow"
        style={{ width: "min(460px,68vw)", height: "min(460px,68vw)", background: "rgba(0,255,136,.055)", bottom: "3%", right: "-12%", animationDelay: "-7s" }}
      />
      <div className="ori-big" aria-hidden="true">
        $
      </div>
      <div className="ori-grain" />

      <div className="ori-body">
        <header className="ori-top">
          <Link className="ori-brand" href="/">
            BuyA<span className="ori-metal">Minute.</span>
          </Link>
          <Link className="ori-login" href={buildAuthRedirect({ pathname, expired })}>
            Log in
          </Link>
        </header>

        <Hero />
        <LivePreview />
        <Market gated={gated} />
        <MinuteDial />
        <Questions />

        <section className="ori-ringc" aria-labelledby="ori-close-title">
          <div className="ori-caller" aria-hidden="true">
            B
          </div>
          <div className="ori-inc">Incoming…</div>
          <h2 className="ori-h2" id="ori-close-title">
            <span className="l1">Pick up,</span>
            <span className="l2 ori-metal">or place the call.</span>
          </h2>
          <div className="ori-answer">
            <Link className="ori-ans" href={gated(ROUTES.browse)}>
              <span className="ori-orb gold">
                <svg viewBox="0 0 24 24">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </span>
              <b>Place a call</b>
              <small>Reach someone</small>
            </Link>
            <Link className="ori-ans" href={gated(ROUTES.host)}>
              <span className="ori-orb green">
                <svg viewBox="0 0 24 24">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </span>
              <b>Pick up and earn</b>
              <small>Be reachable</small>
            </Link>
          </div>
        </section>

        <footer className="ori-footer">
          <span>© 2026 BuyAMinute</span>
          <nav>
            <Link href={MARKET.route}>Marketplace</Link>
            <Link href={ROUTES.terms}>Terms</Link>
            <Link href={ROUTES.privacy}>Privacy</Link>
            <Link href={ROUTES.support}>Support</Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   STYLES
═══════════════════════════════════════════════════════════ */
const css = `
/* ============================================================
   Orientation page · Section 1 (hero + live preview)
   Visual system ported from the seller page: same tokens,
   metal gold, film grain, drifting glow, clock card.
   Prefix "ori-" so it cannot collide with sel- or bam-.
   ============================================================ */
html,body{margin:0;background:#050403}
html{scroll-behavior:smooth}
.ori-root{--serif:var(--font-playfair-ori),'Playfair Display',Georgia,serif;--mono:ui-monospace,'SF Mono','JetBrains Mono',Menlo,monospace;background:#050403;color:#f4ead2;font-family:var(--serif);position:relative;overflow:hidden;min-height:100vh;-webkit-font-smoothing:antialiased}
.ori-root *{box-sizing:border-box}
.ori-root button{font-family:inherit;color:inherit}
.ori-root [hidden]{display:none!important}
.ori-root :focus-visible{outline:2px solid #ffcf4d;outline-offset:3px}

@keyframes ori-pulse{0%,100%{opacity:.45;transform:scale(.9)}50%{opacity:1;transform:scale(1.35)}}
@keyframes ori-ring{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.6);opacity:0}}
@keyframes ori-blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes ori-drift{0%,100%{transform:translate(0,0)}50%{transform:translate(14px,-12px)}}

.ori-grain{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:.15;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E")}
.ori-glow{position:absolute;border-radius:50%;filter:blur(80px);pointer-events:none;z-index:0;animation:ori-drift 14s ease-in-out infinite}
.ori-big{position:absolute;top:-40px;right:-3%;font-style:italic;font-weight:700;font-size:clamp(320px,28vw,460px);color:#e9b949;opacity:.08;line-height:.85;pointer-events:none;user-select:none;z-index:0}
.ori-dot{width:7px;height:7px;border-radius:50%;display:inline-block;animation:ori-pulse 1.4s ease-in-out infinite;flex-shrink:0;background:#ffcf4d;box-shadow:0 0 14px #e9b949}
.ori-ring{position:relative;display:inline-grid;place-items:center;width:7px;height:7px;flex-shrink:0}
.ori-ring::after{content:'';position:absolute;inset:0;border-radius:50%;border:1px solid currentColor;animation:ori-ring 1.8s ease-out infinite}
.ori-metal{background:linear-gradient(175deg,#fff3c4 0%,#ffd75e 26%,#e9b949 55%,#a8791f 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}

.ori-body{position:relative;z-index:3;max-width:1148px;margin:0 auto;padding:18px 44px 48px}

/* ── top bar ── */
.ori-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
.ori-brand{font-style:italic;font-weight:700;font-size:22px;letter-spacing:-.03em;color:#f4ead2;text-decoration:none}
.ori-brand span{padding-right:.08em}
.ori-login{font-family:var(--mono);font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:rgba(244,234,210,.7);text-decoration:none;border:1px dashed rgba(244,234,210,.22);border-radius:10px;padding:10px 14px;transition:border-color .2s,color .2s}
.ori-login:hover{border-color:rgba(233,185,73,.7);color:#ffcf4d}

/* ── hero (layout from concept 02) ── */
.ori-eye{display:inline-flex;align-items:center;gap:10px;font-family:var(--mono);font-size:10px;letter-spacing:.28em;text-transform:uppercase;font-weight:600;color:#ffcf4d;margin-bottom:10px}
.ori-h1{font-weight:400;font-style:italic;font-size:clamp(34px,min(5vw,7.2vh),60px);line-height:1.06;letter-spacing:-.032em;margin:0}
.ori-h1 .l1{display:block}
.ori-h1 .l2{display:inline-block;padding:0 .14em .08em 0;filter:drop-shadow(0 0 26px rgba(233,185,73,.35))}
.ori-h1 .reg{font-style:normal;font-weight:700;text-transform:uppercase;letter-spacing:-.015em}
.ori-sub{font-style:italic;font-size:14.5px;line-height:1.6;color:rgba(244,234,210,.72);margin:8px 0 0;max-width:720px;text-wrap:pretty}
.ori-sub em{color:#ffcf4d;font-weight:600}

.ori-market{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:18px}
.ori-tile{display:block;width:100%;min-width:0;text-align:left;cursor:pointer;padding:10px;border-radius:20px;border:1px solid rgba(233,185,73,.28);background:linear-gradient(180deg,#1a1409,#0b0806);box-shadow:0 26px 70px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,215,94,.14);transition:transform .2s,border-color .2s,box-shadow .2s}
.ori-tile:hover{transform:translateY(-2px);border-color:rgba(233,185,73,.65)}
.ori-tile.on{border-color:#e9b949;box-shadow:0 0 44px rgba(233,185,73,.2),inset 0 1px 0 rgba(255,215,94,.3)}
.ori-portrait{display:block;width:100%;height:clamp(130px,calc(100vh - 530px),270px);object-fit:cover;object-position:50% 14%;border-radius:12px;background:#171717}
.ori-tt{display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:6px 12px;padding:10px 8px 2px}
.ori-label{display:block;font-family:var(--mono);font-size:8.5px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,207,77,.82);margin-bottom:5px}
.ori-th{display:block;font-style:italic;font-size:clamp(20px,2.4vw,28px);letter-spacing:-.025em;line-height:1.15}
.ori-price{display:inline-block;font-style:italic;font-weight:600;font-size:clamp(24px,3vw,34px);line-height:1.2;padding:0 3px 2px 0;white-space:nowrap}
.ori-price .un{font-size:.45em;font-weight:400;color:rgba(244,234,210,.55);-webkit-text-fill-color:rgba(244,234,210,.55);margin-left:3px}

.ori-foot{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;margin-top:16px}
.ori-benefits{font-style:italic;font-size:13.5px;line-height:1.5;color:rgba(244,234,210,.66);margin:0}
.ori-ctas{display:grid;grid-template-columns:1fr 1fr;gap:11px;width:min(100%,440px)}
.ori-cta{padding:11px 16px;border-radius:14px;text-align:left;cursor:pointer;border:1px solid;transition:transform .2s,border-color .2s}
.ori-cta:hover{transform:translateY(-3px)}
.ori-cta.gold{background:linear-gradient(180deg,rgba(233,185,73,.26),rgba(233,185,73,.05));border-color:#e9b949;box-shadow:0 12px 34px rgba(233,185,73,.16),inset 0 1px 0 rgba(255,215,94,.25)}
.ori-cta.ghost{border-color:rgba(244,234,210,.22);background:rgba(244,234,210,.025);border-style:dashed}
.ori-cta.ghost:hover{border-color:rgba(233,185,73,.6)}
.ori-ck{display:block;font-family:var(--mono);font-size:8px;letter-spacing:.24em;text-transform:uppercase;margin-bottom:5px;color:rgba(244,234,210,.55)}
.ori-cta.gold .ori-ck{color:#ffcf4d}
.ori-cl{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-style:italic;font-size:18px;letter-spacing:-.02em;white-space:nowrap}
.ori-cta.gold .ori-cl{color:#ffdf7a}
.ori-ca{font-family:var(--mono);font-style:normal;opacity:.7}

/* ── live preview ── */
.ori-live{max-width:900px;margin:0 auto;padding-top:40px;scroll-margin-top:0}
.ori-imagine{display:flex;align-items:center;flex-wrap:wrap;gap:10px 12px;font-style:italic;font-size:15px;color:#ffcf4d;margin:0 0 12px}
.ori-seg{display:inline-flex;gap:2px;padding:3px;border:1px solid rgba(233,185,73,.42);border-radius:999px;background:rgba(233,185,73,.06)}
.ori-seg button{min-height:34px;padding:4px 15px;border:0;border-radius:999px;background:none;cursor:pointer;font-style:italic;font-weight:700;font-size:15px;color:rgba(255,207,77,.7)}
.ori-seg button[aria-pressed="true"]{background:linear-gradient(180deg,#ffd75e,#e9b949);color:#140e04}
.ori-ln{flex:1;min-width:30px;height:1px;background:linear-gradient(90deg,rgba(233,185,73,.6),transparent)}
.ori-lp{font-family:var(--mono);font-style:normal;font-size:9px;letter-spacing:.24em;text-transform:uppercase;color:rgba(244,234,210,.45)}

.ori-stack{position:relative}
.ori-ghost{position:absolute;left:0;right:0;top:0;height:100%;border-radius:20px;border:1px solid rgba(233,185,73,.16);background:#0a0805;pointer-events:none}
.ori-ghost.g1{top:10px;transform:scale(.968);opacity:.5;filter:blur(1px)}
.ori-ghost.g2{top:20px;transform:scale(.936);opacity:.24;filter:blur(2px)}
.ori-clock{position:relative;z-index:3;background:linear-gradient(180deg,#1a1409,#0b0806);border:1px solid rgba(233,185,73,.5);border-radius:20px;padding:16px;box-shadow:0 26px 70px rgba(0,0,0,.65),0 0 60px rgba(233,185,73,.09),inset 0 1px 0 rgba(255,215,94,.16);overflow:hidden}
.ori-clock::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 72% 8%,rgba(255,207,77,.14),transparent 58%);pointer-events:none}
.ori-clock>*{position:relative;z-index:1}
.ori-ct{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}
.ori-conn{display:inline-flex;align-items:center;gap:9px;font-family:var(--mono);font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#00ff88;font-weight:600}
.ori-conn .ori-dot{background:#00ff88;box-shadow:0 0 12px #00ff88}
.ori-conn.off{color:rgba(244,234,210,.5)}
.ori-conn.off .ori-dot{background:rgba(244,234,210,.45);box-shadow:none;animation:none}
.ori-conn.off .ori-ring::after{display:none}
.ori-clockt{font-family:var(--mono);font-size:13px;color:#ffcf4d;letter-spacing:.06em;font-variant-numeric:tabular-nums}
.ori-console{display:grid;grid-template-columns:320px minmax(0,1fr);gap:16px}

.ori-video{position:relative;min-height:440px;border-radius:16px;overflow:hidden;border:1px solid rgba(233,185,73,.35);background:#000}
.ori-main{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.ori-vtop{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:13px 13px 34px;background:linear-gradient(rgba(0,0,0,.75),transparent)}
.ori-who{font-style:italic;font-size:18px;letter-spacing:-.02em;line-height:1.2}
.ori-whosub{font-family:var(--mono);font-size:8.5px;letter-spacing:.14em;text-transform:uppercase;color:rgba(244,234,210,.72);margin-top:3px}
.ori-badge{font-family:var(--mono);font-size:11px;color:#ffcf4d;border:1px solid rgba(233,185,73,.6);background:rgba(5,4,3,.65);border-radius:999px;padding:5px 10px;white-space:nowrap;font-variant-numeric:tabular-nums}
.ori-pip{position:absolute;right:12px;top:54px;width:76px;height:102px;padding:0;border-radius:12px;overflow:hidden;border:1px solid rgba(233,185,73,.85);background:linear-gradient(135deg,#3d2a12,#1a130a);cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.6);z-index:2}
.ori-pip img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 18%}
.ori-pip .ini{position:absolute;inset:0;display:grid;place-items:center;font-style:italic;font-size:30px;color:#ffcf4d}
.ori-pip .tag{position:absolute;left:0;right:0;bottom:0;padding:3px 0;background:rgba(5,4,3,.72);font-family:var(--mono);font-size:7.5px;letter-spacing:.14em;text-transform:uppercase;color:#f4ead2}
.ori-else{position:absolute;left:12px;bottom:12px;min-height:38px;padding:0 15px;border-radius:999px;border:1px solid rgba(233,185,73,.7);background:rgba(5,4,3,.72);cursor:pointer;font-style:italic;font-size:14px;z-index:2}
.ori-else:hover{background:rgba(233,185,73,.25)}
.ori-ended{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;text-align:center;padding:20px;background:rgba(5,4,3,.9)}
.ori-et{font-style:italic;font-size:26px;letter-spacing:-.02em}
.ori-es{font-family:var(--mono);font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:rgba(244,234,210,.55);line-height:1.8}
.ori-ev{font-style:italic;font-weight:600;font-size:44px;line-height:1.3;padding:0 6px 4px}
.ori-again{margin-top:8px;min-height:44px;padding:0 22px;border-radius:13px;border:1px solid #e9b949;background:linear-gradient(180deg,rgba(233,185,73,.3),rgba(233,185,73,.06));cursor:pointer;font-style:italic;font-size:16px}
.ori-root .ori-again{color:#ffdf7a}

.ori-panel{display:flex;flex-direction:column;gap:11px;min-width:0}
.ori-inst{border:1px solid rgba(233,185,73,.42);border-radius:14px;background:linear-gradient(180deg,rgba(233,185,73,.09),rgba(0,0,0,.3));padding:11px 13px 9px}
.ori-it{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px}
.ori-il{display:inline-flex;align-items:center;gap:6px;font-family:var(--mono);font-size:8px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,207,77,.85)}
.ori-il .ori-dot{width:5px;height:5px}
.ori-nocap{font-family:var(--mono);font-size:7.5px;letter-spacing:.14em;text-transform:uppercase;color:#00ff88;border:1px solid rgba(0,255,136,.45);background:rgba(0,255,136,.08);border-radius:5px;padding:2px 6px;white-space:nowrap}
.ori-ir{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.ori-step{width:36px;height:36px;flex-shrink:0;display:grid;place-items:center;border-radius:9px;border:1px solid rgba(233,185,73,.4);background:rgba(233,185,73,.06);font-family:var(--mono)!important;font-size:16px;cursor:pointer;user-select:none;transition:all .15s}
.ori-root .ori-step{color:#ffcf4d}
.ori-step:hover{background:rgba(233,185,73,.2);border-color:#e9b949;box-shadow:0 0 16px rgba(233,185,73,.35)}
.ori-step:active{transform:scale(.92)}
.ori-ratew{flex:1;text-align:center}
.ori-rate{display:inline-block;font-style:italic;font-weight:600;font-size:34px;line-height:1.3;padding:0 8px 2px;cursor:ew-resize;user-select:none;touch-action:none}
.ori-rate .un{font-size:.42em;font-weight:400;color:rgba(244,234,210,.5);-webkit-text-fill-color:rgba(244,234,210,.5);margin-left:3px}
.ori-slider{--p:12%;display:block;width:100%;height:5px;margin:0;border-radius:3px;outline-offset:8px;-webkit-appearance:none;appearance:none;background:linear-gradient(90deg,#ffd75e 0,#e9b949 var(--p),rgba(233,185,73,.16) var(--p))}
.ori-slider::-webkit-slider-thumb{-webkit-appearance:none;width:19px;height:19px;border-radius:50%;background:linear-gradient(180deg,#fff3c4,#e9b949);cursor:grab;box-shadow:0 0 20px rgba(255,207,77,.8)}
.ori-slider::-moz-range-thumb{width:19px;height:19px;border:0;border-radius:50%;background:linear-gradient(180deg,#fff3c4,#e9b949);cursor:grab;box-shadow:0 0 20px rgba(255,207,77,.8)}
.ori-ticks{position:relative;height:20px;margin:5px 9px 0}
.ori-tick{position:absolute;top:0;transform:translateX(-50%);padding:4px 5px;border:0;border-radius:4px;background:none;cursor:pointer;font-family:var(--mono)!important;font-size:8px;letter-spacing:.06em}
.ori-root .ori-tick{color:rgba(244,234,210,.42)}
.ori-root .ori-tick:hover{color:#ffcf4d;background:rgba(233,185,73,.12)}

.ori-ledger{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;flex:1}
.ori-box{position:relative;min-width:0;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:12px 6px;text-align:center;border-radius:16px;border:1px solid rgba(244,234,210,.11);background:rgba(0,0,0,.45);transition:background .25s,border-color .25s}
.ori-box.me{border-color:rgba(233,185,73,.62);background:radial-gradient(ellipse at 50% 120%,rgba(233,185,73,.2),rgba(0,0,0,.55) 70%)}
.ori-box.me::after{content:'';position:absolute;top:0;left:12%;right:12%;height:1px;background:linear-gradient(90deg,transparent,rgba(255,215,94,.8),transparent)}
.ori-bl{font-style:italic;font-size:9.5px;letter-spacing:.28em;text-transform:uppercase;color:rgba(244,234,210,.55)}
.ori-box.me .ori-bl{color:rgba(255,207,77,.9)}
.ori-amtrow{display:flex;align-items:baseline;justify-content:center;max-width:100%;margin-top:4px}
.ori-amt{display:inline-block;font-style:italic;font-weight:500;font-size:40px;line-height:1.26;letter-spacing:-.015em;padding:0 5px 4px 2px;white-space:nowrap;color:rgba(244,234,210,.78)}
.ori-box.me .ori-amt{background:linear-gradient(175deg,#fff3c4 0%,#ffd75e 26%,#e9b949 55%,#a8791f 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 22px rgba(233,185,73,.4))}
.ori-cur{display:none;width:3px;height:24px;background:#ffd75e;box-shadow:0 0 12px #ffd75e;animation:ori-blink 1.1s step-end infinite;align-self:center}
.ori-box.me.run .ori-cur{display:inline-block}
.ori-you{visibility:hidden;margin-top:2px;font-family:var(--mono);font-size:7.5px;letter-spacing:.18em;text-transform:uppercase;color:#140e04;background:#e9b949;border-radius:4px;padding:2px 7px;font-weight:700}
.ori-box.me .ori-you{visibility:visible}
.ori-persec{font-style:italic;font-size:11.5px;letter-spacing:.05em;text-align:center;color:rgba(255,207,77,.68);min-height:17px}

.ori-cbtns{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px}
.ori-cbtn{height:44px;display:grid;place-items:center;border-radius:13px;border:1px solid rgba(244,234,210,.16);background:rgba(244,234,210,.04);cursor:pointer;transition:all .2s}
.ori-cbtn svg{width:19px;height:19px;fill:none;stroke:rgba(244,234,210,.82);stroke-width:1.6}
.ori-cbtn:hover{background:rgba(233,185,73,.1);border-color:rgba(233,185,73,.5)}
.ori-cbtn[aria-pressed="true"]{background:rgba(233,185,73,.2);border-color:#e9b949}
.ori-cbtn .slash{display:none}
.ori-cbtn[aria-pressed="true"] .slash{display:block}
.ori-cbtn.end{background:rgba(255,60,60,.14);border-color:rgba(255,60,60,.55)}
.ori-cbtn.end svg{stroke:#ff6b6b}
.ori-cbtn:disabled{opacity:.35;cursor:default}
.ori-cfoot{font-style:italic;font-size:11.5px;text-align:center;color:rgba(244,234,210,.55)}
.ori-note{margin:34px 0 0;text-align:center;font-style:italic;font-size:11.5px;color:rgba(244,234,210,.45)}

@media(max-width:760px){
  .ori-body{padding:14px 16px 40px}
  .ori-top{margin-bottom:14px}
  .ori-big{font-size:clamp(190px,52vw,300px);top:-8px;right:-8%;opacity:.07}
  .ori-h1{font-size:clamp(31px,8.8vw,46px)}
  .ori-sub{font-size:13.5px;line-height:1.55}
  .ori-market{gap:9px;margin-top:14px}
  .ori-tile{padding:6px;border-radius:15px}
  .ori-portrait{height:clamp(112px,16vh,170px);border-radius:10px}
  .ori-tt{display:block;padding:8px 4px 2px}
  .ori-label{font-size:7.5px;letter-spacing:.2em}
  .ori-th{font-size:19px}
  .ori-foot{flex-direction:column;align-items:stretch;gap:12px;margin-top:13px}
  .ori-benefits{font-size:12.5px;text-align:center}
  .ori-ctas{width:100%;gap:9px}
  .ori-cta{padding:10px 12px}
  .ori-cl{font-size:15.5px}
  .ori-live{padding-top:34px;scroll-margin-top:-24px}
  .ori-ln,.ori-lp{display:none}
  .ori-clock{padding:12px}
  .ori-console{grid-template-columns:minmax(0,1fr);gap:11px}
  .ori-video{min-height:0;height:clamp(250px,38vh,360px)}
}
@media(max-width:350px){.ori-ctas{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .ori-root *,.ori-root *::after{animation:none!important;transition:none!important}
}

/* ── section 2: two sides, one story ── */
.ori-mkt{max-width:900px;margin:0 auto;padding-top:76px;scroll-margin-top:-44px}
.ori-h2{font-weight:400;font-style:italic;font-size:clamp(27px,3.9vw,44px);line-height:1.16;letter-spacing:-.03em;margin:0 0 22px}
.ori-h2 .l1{display:block}
.ori-h2 .l2{display:inline-block;padding:0 .14em .1em 0;filter:drop-shadow(0 0 26px rgba(233,185,73,.3))}
.ori-root a.ori-jump{color:inherit;text-decoration:underline;text-decoration-color:rgba(233,185,73,.55);text-underline-offset:4px}
.ori-root a.ori-jump:hover{color:#ffcf4d}
.ori-k{display:block;font-family:var(--mono);font-size:8.5px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,207,77,.85);margin-bottom:7px}

.ori-duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(4,auto);column-gap:16px}
.ori-side{grid-row:span 4;display:grid;grid-template-rows:subgrid;row-gap:13px;align-content:start;min-width:0;padding:14px;border-radius:20px;border:1px solid rgba(233,185,73,.42);background:linear-gradient(180deg,#1a1409,#0b0806);box-shadow:0 26px 70px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,215,94,.15)}
.ori-shead{padding:2px 3px 0}
.ori-tag{display:inline-block;font-family:var(--mono);font-size:8.5px;letter-spacing:.22em;text-transform:uppercase;color:#140e04;background:#e9b949;border-radius:5px;padding:3px 8px;font-weight:700}
.ori-shead h3{margin:9px 0 0;font-style:italic;font-weight:600;font-size:22px;letter-spacing:-.022em;line-height:1.25}
.ori-shot{position:relative;margin:0;height:236px;border-radius:13px;overflow:hidden;border:1px solid rgba(233,185,73,.3);background:#000}
.ori-shot img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 24%}
.ori-shot figcaption{position:absolute;left:0;right:0;bottom:0;padding:34px 13px 11px;background:linear-gradient(transparent,rgba(0,0,0,.9) 62%)}
.ori-shot figcaption .ori-k{margin-bottom:4px}
.ori-shot figcaption>span:last-child{display:block;font-style:italic;font-size:14px;line-height:1.45}

.ori-bubble{position:relative;padding:11px 14px;border:1px solid rgba(233,185,73,.45);border-radius:16px 16px 16px 4px;background:rgba(233,185,73,.09);font-style:italic;font-weight:600;font-size:14.5px;line-height:1.55}
.ori-bubble.reply{border-radius:16px 16px 4px 16px;border-color:rgba(244,234,210,.22);background:rgba(244,234,210,.06)}
.ori-bubble em{color:#ffcf4d}
.ori-link{display:block;width:max-content;max-width:100%;margin-top:8px;padding:4px 9px;border-radius:7px;border:1px dashed rgba(233,185,73,.55);font-family:var(--mono);font-style:normal;font-weight:400;font-size:9px;letter-spacing:.12em;color:#ffcf4d}
.ori-held{display:flex;align-items:center;gap:10px;margin-top:10px;font-style:italic;font-size:11.5px;line-height:1.4;color:rgba(244,234,210,.6)}
.ori-held b{flex-shrink:0;font-size:20px;padding:0 3px 2px 0;color:#ffcf4d;font-weight:600;white-space:nowrap}
.ori-ping{align-self:center;display:flex;align-items:center;gap:12px;padding:13px;border-radius:14px;border:1px solid rgba(244,234,210,.14);background:rgba(0,0,0,.4)}
.ori-ping b{display:block;font-style:italic;font-weight:600;font-size:15px}
.ori-ping small{display:block;margin-top:2px;font-style:italic;font-size:12px;line-height:1.4;color:rgba(244,234,210,.6)}
.ori-av{width:32px;height:32px;flex-shrink:0;display:grid;place-items:center;border-radius:50%;background:linear-gradient(180deg,#ffd75e,#e9b949);color:#140e04;font-style:italic;font-weight:700;font-size:15px}
.ori-wait{align-self:center;justify-self:center;display:flex;align-items:center;gap:9px;text-align:center;font-style:italic;font-size:12.5px;color:rgba(244,234,210,.55)}
.ori-badge2{display:flex;width:max-content;max-width:100%;align-items:center;gap:8px;margin-top:10px;padding:5px 10px;border:1px solid rgba(0,255,136,.4);border-radius:6px;background:rgba(0,255,136,.07);font-family:var(--mono);font-size:8.5px;letter-spacing:.16em;text-transform:uppercase;color:#00ff88}
.ori-badge2 i{width:5px;height:5px;flex-shrink:0;border-radius:50%;background:#00ff88;box-shadow:0 0 8px #00ff88}

.ori-tall{grid-row:span 2;display:flex;flex-direction:column;padding:13px 14px;border-radius:14px;border:1px solid rgba(233,185,73,.32);background:rgba(0,0,0,.4)}
.ori-rc{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;font-style:italic;font-size:14px;color:rgba(244,234,210,.7);border-bottom:1px solid rgba(233,185,73,.13)}
.ori-rc b{font-weight:600;color:#f4ead2;white-space:nowrap}
.ori-mins{display:inline-flex;align-items:center;gap:9px}
.ori-mins button{width:34px;height:34px;border-radius:9px;border:1px solid rgba(233,185,73,.4);background:rgba(233,185,73,.06);font-family:var(--mono)!important;font-size:15px;cursor:pointer}
.ori-root .ori-mins button{color:#ffcf4d}
.ori-mins button:hover{background:rgba(233,185,73,.2);border-color:#e9b949}
.ori-mins button:disabled{opacity:.3;cursor:default}
.ori-mins b{min-width:56px;text-align:center}
.ori-total{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0 2px;font-style:italic;font-size:14px}
.ori-total b{font-weight:600;font-size:34px;line-height:1.3;padding:0 4px 3px 0}
.ori-fine{margin:auto 0 0;padding-top:8px;font-style:italic;font-size:11.5px;line-height:1.5;color:rgba(244,234,210,.55)}
.ori-bal{align-self:flex-start;font-style:italic;font-weight:600;font-size:36px;line-height:1.25;padding:0 6px 3px 0}
.ori-calls{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}
.ori-calls li{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:11px;background:rgba(244,234,210,.045);border:1px solid transparent;font-style:italic;font-size:13.5px}
.ori-calls li.new{border-color:rgba(233,185,73,.55);background:rgba(233,185,73,.1)}
.ori-calls .nm{flex:1;line-height:1.25}
.ori-calls small{display:block;font-family:var(--mono);font-style:normal;font-size:8.5px;letter-spacing:.1em;text-transform:uppercase;color:rgba(244,234,210,.5)}
.ori-calls b{font-weight:600;color:#00ff88;white-space:nowrap}
.ori-calls .ori-av{width:28px;height:28px;font-size:13px}

.ori-outcome{margin-top:14px;padding:16px 20px;border-radius:20px;border:1px solid rgba(233,185,73,.55);background:linear-gradient(180deg,#1a1409,#0b0806);box-shadow:0 0 60px rgba(233,185,73,.1),inset 0 1px 0 rgba(255,215,94,.18)}
.ori-ot{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
.ori-ot .ori-k{margin:0}
.ori-otr{display:inline-flex;align-items:center;gap:12px}
.ori-replay{min-height:32px;padding:0 12px;border-radius:999px;border:1px solid rgba(233,185,73,.4);background:none;cursor:pointer;font-style:italic;font-size:12px}
.ori-replay:hover{background:rgba(233,185,73,.14)}
.ori-sum{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin:8px 0 9px}
.ori-sum b{display:block;font-style:italic;font-weight:600;font-size:clamp(28px,4vw,40px);line-height:1.3;padding:0 5px 3px 0;font-variant-numeric:tabular-nums}
.ori-sum small{display:block;font-family:var(--mono);font-size:8.5px;letter-spacing:.2em;text-transform:uppercase;color:rgba(244,234,210,.55)}
.ori-sum .r{text-align:right}
.ori-split{display:flex;height:9px;border-radius:5px;border:1px solid rgba(233,185,73,.5);overflow:hidden}
.ori-split .b{flex:none}
.ori-split .a{flex:1;background:linear-gradient(90deg,#e9b949,#ffd75e);box-shadow:0 0 16px rgba(255,207,77,.5)}
.ori-oc{margin:9px 0 0;text-align:center;font-style:italic;font-size:12px;color:rgba(244,234,210,.55)}

.ori-acts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:16px}
.ori-root a.ori-cta{display:block;text-decoration:none;color:inherit}
.ori-share{margin:16px auto 0;max-width:600px;text-align:center;font-style:italic;font-size:14.5px;line-height:1.6;color:rgba(244,234,210,.72)}

.ori-mkt [data-b]{transition:opacity .45s ease,transform .45s ease}
.ori-mkt.armed [data-b]:not(.in){opacity:0;transform:translateY(10px)}

@media(max-width:760px){
  .ori-mkt{padding-top:52px;scroll-margin-top:-30px}
  .ori-paths>span:first-child{flex-basis:100%}
  .ori-paths .ori-seg button{font-size:13px;padding:4px 11px}
  .ori-duo{display:flex;flex-direction:column;gap:12px}
  .ori-side{display:flex;flex-direction:column;gap:12px;padding:12px}
  .ori-shot{height:216px;flex-shrink:0}
  .ori-root .ori-filler{display:none}
  .ori-shead h3{font-size:20px}
  .ori-outcome{padding:14px}
  .ori-outcome .ori-ot .ori-k{flex-basis:100%}
  .ori-otr{width:100%;justify-content:space-between}
  .ori-acts{gap:9px}
  .ori-root a.ori-cta{min-width:0;padding:10px 12px}
  .ori-share{font-size:13px}
}
@media(max-width:350px){.ori-acts{grid-template-columns:1fr}}

/* ── section 3: minute dial · section 4: chat · close: ringing phone ── */
.ori-dial{max-width:900px;margin:0 auto;padding-top:92px}
.ori-card2{position:relative;border-radius:22px;border:1px solid rgba(233,185,73,.5);background:linear-gradient(180deg,#1a1409,#0b0806);box-shadow:0 26px 70px rgba(0,0,0,.65),0 0 60px rgba(233,185,73,.09),inset 0 1px 0 rgba(255,215,94,.16)}
.ori-dial .ori-card2{padding:14px}
.ori-stage{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:16px}
.ori-screen{position:relative;aspect-ratio:16/10;border-radius:14px;overflow:hidden;background:#000;border:1px solid rgba(233,185,73,.3)}
.ori-screen img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.08);transition:opacity .6s ease,transform 4.5s ease-out}
.ori-screen img.on{opacity:1;transform:scale(1)}
.ori-screen::after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 60px rgba(0,0,0,.55);pointer-events:none}
.ori-onair{position:absolute;left:11px;top:11px;z-index:2;display:inline-flex;align-items:center;gap:8px;padding:6px 11px;border-radius:999px;background:rgba(5,4,3,.72);font-family:var(--mono);font-size:11px;letter-spacing:.08em;color:#00ff88;font-variant-numeric:tabular-nums}
.ori-onair i{width:6px;height:6px;border-radius:50%;background:#00ff88;box-shadow:0 0 10px #00ff88;animation:ori-pulse 1.4s ease-in-out infinite}
.ori-read{display:flex;flex-direction:column;justify-content:flex-end;min-width:0;padding:4px 6px 18px}
.ori-read .ori-k{margin-bottom:8px}
.ori-dt{margin:0;font-style:italic;font-weight:600;font-size:27px;line-height:1.2;letter-spacing:-.025em}
.ori-dl{margin:8px 0 0;font-style:italic;font-size:14px;line-height:1.55;color:rgba(244,234,210,.72);min-height:3.1em}
.ori-dprice{align-self:flex-start;margin-top:14px;font-style:italic;font-weight:600;font-size:56px;line-height:1.15;padding:0 8px 6px 0;font-variant-numeric:tabular-nums;filter:drop-shadow(0 0 22px rgba(233,185,73,.35))}
.ori-dsub{font-family:var(--mono);font-size:8.5px;letter-spacing:.2em;text-transform:uppercase;color:rgba(244,234,210,.5)}
.ori-ruler{margin-top:16px;padding:12px 8px 0;border-top:1px solid rgba(233,185,73,.18)}
.ori-rtop{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.ori-rtop .ori-k{margin:0}
.ori-pp{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(233,185,73,.55);background:rgba(233,185,73,.08);cursor:pointer}
.ori-pp:hover{background:rgba(233,185,73,.22)}
.ori-pp svg{width:13px;height:13px;fill:#ffcf4d}
.ori-marks{height:9px;margin:9px 9.5px 0;background:repeating-linear-gradient(90deg,rgba(233,185,73,.34) 0 1px,transparent 1px calc((100% - 1px)/20))}
.ori-stops{position:relative;height:46px;margin:2px 9.5px 0}
.ori-stop{position:absolute;top:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;padding:3px 5px;border:0;border-radius:8px;background:none;cursor:pointer}
.ori-stop b{font-family:var(--mono);font-weight:600;font-size:10px;color:rgba(255,207,77,.75)}
.ori-stop span{font-style:italic;font-size:12px;color:rgba(244,234,210,.5);white-space:nowrap}
.ori-stop[aria-current="true"]{background:rgba(233,185,73,.14)}
.ori-stop[aria-current="true"] b{color:#ffdf7a}
.ori-stop[aria-current="true"] span{color:#f4ead2}

.ori-faq{max-width:640px;margin:0 auto;padding-top:92px}
.ori-faq .ori-card2{padding:14px}
.ori-chead{display:flex;align-items:center;gap:11px;padding:2px 3px 12px;border-bottom:1px solid rgba(233,185,73,.18)}
.ori-chead b{display:block;font-style:italic;font-weight:600;font-size:16px}
.ori-chead small{display:block;font-family:var(--mono);font-size:8.5px;letter-spacing:.18em;text-transform:uppercase;color:#00ff88;margin-top:2px}
.ori-thread{display:flex;flex-direction:column;justify-content:flex-end;gap:9px;min-height:236px;padding:14px 2px}
.ori-msg{max-width:86%;padding:10px 14px;border-radius:17px;font-style:italic;font-size:14.5px;line-height:1.55;animation:ori-in .3s ease both}
.ori-msg.them{align-self:flex-start;border:1px solid rgba(244,234,210,.14);border-bottom-left-radius:4px;background:rgba(244,234,210,.06)}
.ori-msg.me{align-self:flex-end;border-bottom-right-radius:4px;background:linear-gradient(180deg,#ffd75e,#e9b949);color:#140e04;font-weight:600}
.ori-msg small{display:block;margin-top:6px;font-family:var(--mono);font-style:normal;font-size:8.5px;letter-spacing:.16em;text-transform:uppercase;color:rgba(244,234,210,.42)}
.ori-blank{font-family:var(--mono);font-style:normal;font-size:11px;color:#ffcf4d;border:1px dashed rgba(255,207,77,.7);border-radius:5px;padding:1px 6px;white-space:nowrap}
.ori-typing{display:inline-flex;gap:5px;padding:14px}
.ori-typing i{width:6px;height:6px;border-radius:50%;background:#e9b949;animation:ori-pulse .9s ease-in-out infinite}
.ori-typing i:nth-child(2){animation-delay:.15s}
.ori-typing i:nth-child(3){animation-delay:.3s}
@keyframes ori-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.ori-chips{display:flex;flex-wrap:wrap;gap:7px;padding-top:12px;border-top:1px solid rgba(233,185,73,.18)}
.ori-chip{min-height:38px;padding:4px 14px;border-radius:999px;border:1px solid rgba(233,185,73,.45);background:rgba(233,185,73,.05);cursor:pointer;font-style:italic;font-size:13px;text-align:left}
.ori-chip:hover{background:rgba(233,185,73,.18);border-color:#e9b949}
.ori-chip.asked{opacity:.42}

.ori-ringc{text-align:center;padding-top:120px}
.ori-caller{position:relative;width:86px;height:86px;margin:0 auto 46px;display:grid;place-items:center;border-radius:50%;background:linear-gradient(180deg,#fff3c4,#e9b949 60%,#a8791f);color:#140e04;font-style:italic;font-weight:700;font-size:36px;box-shadow:0 0 44px rgba(233,185,73,.4)}
.ori-caller::before,.ori-caller::after{content:'';position:absolute;inset:0;border-radius:50%;border:1px solid #e9b949;animation:ori-ripple 2.4s ease-out infinite}
@keyframes ori-ripple{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.75);opacity:0}}
.ori-caller::after{animation-delay:1.2s}
.ori-inc{font-family:var(--mono);font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:rgba(244,234,210,.55);margin-bottom:10px}
.ori-ringc .ori-h2{margin:0}
.ori-answer{display:flex;justify-content:center;gap:clamp(36px,9vw,92px);margin-top:30px}
.ori-root a.ori-ans{display:flex;flex-direction:column;align-items:center;gap:10px;min-width:118px;text-decoration:none;color:inherit}
.ori-orb{width:72px;height:72px;display:grid;place-items:center;border-radius:50%;transition:transform .2s}
.ori-ans:hover .ori-orb{transform:scale(1.08)}
.ori-orb svg{width:28px;height:28px;fill:none;stroke:#0b0806;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.ori-orb.gold{background:linear-gradient(180deg,#ffd75e,#e9b949);box-shadow:0 0 30px rgba(233,185,73,.4)}
.ori-orb.green{background:#00ff88;box-shadow:0 0 30px rgba(0,255,136,.35)}
.ori-orb.green svg{animation:ori-shake 2.4s ease-in-out infinite}
@keyframes ori-shake{0%,60%,100%{transform:rotate(0)}65%,75%,85%{transform:rotate(-14deg)}70%,80%{transform:rotate(14deg)}}
.ori-ans b{font-style:italic;font-weight:600;font-size:17px}
.ori-ans small{font-family:var(--mono);font-size:8px;letter-spacing:.22em;text-transform:uppercase;color:rgba(244,234,210,.5);margin-top:-6px}
.ori-footer{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;max-width:900px;margin:84px auto 0;padding-top:18px;border-top:1px solid rgba(233,185,73,.18);font-family:var(--mono);font-size:9px;letter-spacing:.18em;text-transform:uppercase;color:rgba(244,234,210,.45)}
.ori-footer nav{display:flex;gap:18px}
.ori-root .ori-footer a{color:inherit;text-decoration:none}
.ori-root .ori-footer a:hover{color:#ffcf4d}

@media(max-width:760px){
  .ori-dial,.ori-faq{padding-top:64px}
  .ori-dial .ori-card2,.ori-faq .ori-card2{padding:11px}
  .ori-stage{grid-template-columns:minmax(0,1fr);gap:12px}
  .ori-read{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:10px;padding:0 3px}
  .ori-read .ori-k,.ori-dt,.ori-dl{grid-column:1 / -1}
  .ori-dt{font-size:22px;min-height:1.25em}
  .ori-dl{font-size:13px;margin-top:4px}
  .ori-dprice{font-size:42px;margin-top:6px}
  .ori-dsub{align-self:center;justify-self:end;text-align:right;max-width:120px;line-height:1.7}
  .ori-stop span{display:none}
  .ori-stops{height:30px}
  .ori-thread{min-height:270px}
  .ori-msg{font-size:13.5px}
  .ori-ringc{padding-top:80px}
  .ori-footer{margin-top:64px}
}

/* ── hero peek ── */
.ori-root a.ori-tile{display:block;text-decoration:none;color:inherit}
.ori-tile.peeking{transform:translateY(-2px);border-color:#e9b949;box-shadow:0 0 44px rgba(233,185,73,.2),inset 0 1px 0 rgba(255,215,94,.3)}
.ori-peek{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:clamp(5px,1.4vh,14px);padding:10px 20px;background:rgba(5,4,3,.9);opacity:0;visibility:hidden;transition:opacity .25s ease,visibility .25s}
.ori-tile.peeking .ori-peek{opacity:1;visibility:visible}
.ori-peek>span{transform:translateY(8px);transition:transform .35s ease}
.ori-tile.peeking .ori-peek>span{transform:none}
.pk-h{font-style:italic;font-size:clamp(18px,min(2.1vw,3.6vh),29px);line-height:1.14;letter-spacing:-.025em;text-wrap:balance}
.pk-h .an{font-style:normal;font-weight:600;font-variant:small-caps;text-transform:lowercase}
.pk-h .pk{font-weight:500;color:#ff7ab8}
.pk-h .st{font-style:normal;font-weight:600;text-transform:uppercase;color:#ff7ab8}
.pk-h .pd{font-style:normal;color:#ff7ab8}
.pk-h .reg{font-style:normal;font-weight:700;text-transform:uppercase;letter-spacing:-.015em}
.sell .pk-h .pd{color:#ffcf4d}
.pk-row{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px}
.pk-l,.pk-live{font-family:var(--mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:rgba(244,234,210,.6)}
.pk-live{display:inline-flex;align-items:center;gap:7px;color:#00ff88;font-variant-numeric:tabular-nums}
.pk-live i{width:6px;height:6px;border-radius:50%;background:#00ff88;box-shadow:0 0 10px #00ff88}
.pk-v{font-style:italic;font-weight:600;font-size:clamp(24px,min(2.6vw,4.4vh),36px);line-height:1.2;padding:0 4px 3px 0;font-variant-numeric:tabular-nums}
.pk-s{font-style:italic;font-size:11.5px;color:rgba(244,234,210,.55)}
.pk-go{font-family:var(--mono);font-size:8.5px;letter-spacing:.24em;text-transform:uppercase;color:#ffcf4d}
.buy .pk-go{color:#ff7ab8}

/* ── hero photos: whole head always in frame, tile sizes unchanged ── */
.ori-media{display:block;position:relative;overflow:hidden;border-radius:12px;background:#171717;height:clamp(130px,calc(100vh - 530px),270px)}
.ori-root .ori-portrait{position:absolute;top:0;left:50%;transform:translateX(-50%);width:auto;max-width:none;height:min(312px,166%);border-radius:0}
@media(max-width:760px){
  .ori-media{height:clamp(112px,16vh,170px);border-radius:10px}
  .ori-root .ori-portrait{height:100%}
}

@media(min-width:761px) and (max-height:700px){
  .ori-peek{gap:3px;padding:4px 20px}
  .pk-h{line-height:1.08}
  .pk-v{font-size:22px;line-height:1.1}
}
`;

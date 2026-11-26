import { useEffect, useRef, useState, type ReactNode } from "react";
import Lenis from "lenis";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

const BOOK = "https://tally.so/r/PdgPKP";
const AUDIT = "mailto:hello@earnedreach.org?subject=Free%20audit&body=My%20channel%3A%20";
const yt = (id: string) => `https://www.youtube.com/watch?v=${id}`;

// Public YouTube view counts on 29 Oct 2026 (hard-coded, refresh now and then).
const MADE = [
  { id: "yW1cTG3wzCQ", title: "you're broke because you're too smart", views: "387K" },
  { id: "j6bBG2VwGbk", title: "you're ruining your life (and you know it)", views: "17K" },
  { id: "aXqGzPi9wNA", title: "you're working hard on the wrong thing", views: "8.8K" },
];
const BEFORE = { id: "cOL7PcCTLeY", title: "stop self sabotaging", views: "1.6K" };

const INK = "text-[#0a0d14]";
const MUTED = "text-[#5b6270]";
const H2 = `text-[clamp(34px,5vw,56px)] font-semibold leading-[1.04] tracking-[-0.04em] ${INK}`;

let lenis: Lenis | null = null;
const go = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -72 });
  else el.scrollIntoView({ behavior: "smooth" });
};

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function CountUp({ to, suffix = "", decimals = 0 }: { to: number; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{v.toLocaleString("en-GB", { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}{suffix}</span>;
}

const Btn = ({ href, children, ghost = false, light = false }: { href: string; children: ReactNode; ghost?: boolean; light?: boolean }) => (
  <a
    href={href}
    target={href.startsWith("http") ? "_blank" : undefined}
    rel="noopener noreferrer"
    className={`inline-flex items-center rounded-full px-6 py-3 text-[15px] font-medium transition ${
      ghost
        ? "border border-black/10 bg-white/70 text-[#0a0d14] backdrop-blur hover:bg-white"
        : light
          ? "bg-white text-[#0a0d14] hover:bg-white/90"
          : "bg-[#0a0d14] text-white shadow-[0_10px_30px_rgba(10,13,20,0.25)] hover:bg-[#1c2230]"
    }`}
  >
    {children}
  </a>
);

const Window = ({ title, children, className = "", dark = false }: { title?: string; children: ReactNode; className?: string; dark?: boolean }) => (
  <div
    className={`overflow-hidden rounded-2xl border backdrop-blur-xl ${
      dark
        ? "border-white/10 bg-[#111827]/90 text-white shadow-[0_30px_80px_rgba(0,0,0,0.5)]"
        : "border-black/[0.06] bg-white text-[#0a0d14] shadow-[0_30px_80px_rgba(40,40,60,0.14)]"
    } ${className}`}
  >
    <div className={`flex items-center gap-1.5 border-b px-3 py-2 ${dark ? "border-white/5" : "border-black/[0.05]"}`}>
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
      {title && <span className={`mx-auto truncate pr-10 text-[11px] ${dark ? "text-white/45" : "text-black/40"}`}>{title}</span>}
    </div>
    {children}
  </div>
);

const Tick = () => (
  <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#2f5bff]/12 text-[10px] text-[#2f5bff]">✓</span>
);

function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition ${solid ? "border-b border-black/5 bg-white/70 backdrop-blur-xl" : ""}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#top" onClick={go("top")} className={`flex items-center gap-2 text-[15px] font-semibold tracking-tight ${INK}`}>
          <img src="/er-logo.png" alt="" className="h-7 w-7 object-contain invert" /> EarnedReach
        </a>
        <nav className="hidden gap-8 text-sm text-[#5b6270] md:flex">
          {[["work", "Work"], ["how", "Process"], ["about", "About"], ["faq", "FAQ"]].map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={go(id)} className="transition hover:text-[#0a0d14]">{label}</a>
          ))}
        </nav>
        <a href={BOOK} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#0a0d14] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#1c2230]">
          Book a call
        </a>
      </div>
    </header>
  );
}

function WatchPage() {
  // lead with the 17K video: the 387K one's thumbnail carries a slur
  const [main, ...rest] = [MADE[1], MADE[0], MADE[2]];
  return (
    <Window title="Quam Balogun · YouTube">
      <div className="grid gap-4 p-3 sm:p-4 md:grid-cols-[1fr_270px]">
        <div>
          <a href={yt(main.id)} target="_blank" rel="noopener noreferrer" className="group relative block overflow-hidden rounded-xl">
            <img src={`/work/${main.id}.jpg`} alt={main.title} className="aspect-video w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
            <span className="absolute inset-0 grid place-items-center bg-black/0 transition group-hover:bg-black/20">
              <span className="grid h-14 w-20 place-items-center rounded-2xl bg-[#ff0033] text-2xl text-white opacity-90 shadow-lg">▶</span>
            </span>
          </a>
          <h3 className="mt-3 text-[15px] font-semibold sm:text-lg">{main.title}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0a0d14] text-xs font-bold text-white">Q</span>
            <span className="text-sm font-medium">Quam Balogun</span>
            <span className="rounded-full bg-[#0a0d14] px-3 py-1 text-xs font-medium text-white">Subscribe</span>
            <span className="ml-auto text-sm text-black/50">{main.views} views</span>
          </div>
          <div className="mt-3 rounded-xl bg-black/[0.04] p-3 text-[13px] leading-relaxed text-black/60">
            <span className="font-semibold text-black">Made with EarnedReach:</span> topic, edit and packaging. One of three long-form videos in October. Over 400,000 views between them, none of it paid for.
          </div>
        </div>
        <div className="hidden md:block">
          <div className="mb-3 flex gap-2 text-xs">
            <span className="rounded-lg bg-black/5 px-2.5 py-1 text-black/60">All</span>
            <span className="rounded-lg bg-[#2f5bff] px-2.5 py-1 font-medium text-white">Made with EarnedReach</span>
          </div>
          <div className="space-y-3">
            {[...rest, { ...BEFORE, before: true }].map((v) => (
              <a key={v.id} href={yt(v.id)} target="_blank" rel="noopener noreferrer" className="flex gap-2.5">
                <img src={`/work/${v.id}.jpg`} alt="" className={`aspect-video w-[124px] shrink-0 rounded-lg object-cover ${"before" in v ? "opacity-50 grayscale" : ""}`} />
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[13px] font-medium leading-snug">{v.title}</p>
                  <p className="mt-1 text-[11px] text-black/45">{"before" in v ? "Before EarnedReach · " : "Quam Balogun · "}{v.views} views</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </Window>
  );
}

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [20, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.9, 1]);
  const { scrollYProgress: out } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const upFast = useTransform(out, [0, 1], [0, -160]);
  const upSlow = useTransform(out, [0, 1], [0, -70]);

  return (
    <section id="top" className="relative overflow-hidden bg-[#f6f4ef] pt-32 sm:pt-40">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-[radial-gradient(ellipse_at_50%_100%,rgba(47,91,255,0.16),transparent_62%)]" />
      <div className="relative mx-auto max-w-3xl px-5 text-center">
        <Reveal>
          <p className="mb-5 inline-flex rounded-full border border-black/[0.07] bg-white/70 px-4 py-1.5 text-xs font-medium tracking-wide text-[#5b6270] backdrop-blur">
            Content for founders · No ad spend, ever
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className={`text-[clamp(44px,8vw,86px)] font-semibold leading-[0.98] tracking-[-0.05em] ${INK}`}>
            Reach, earned.<br />
            <span className="text-[#2f5bff]">Never bought.</span>
          </h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className={`mx-auto mt-6 max-w-xl text-[clamp(16px,2vw,19px)] leading-relaxed ${MUTED}`}>
            We film, edit, package and post your content, then show you what it brought in. You turn up to film. We handle the rest.
          </p>
        </Reveal>
        <Reveal delay={0.3} className="mt-9 flex flex-wrap justify-center gap-3">
          <a href="#work" onClick={go("work")} className="inline-flex items-center rounded-full border border-black/10 bg-white/70 px-6 py-3 text-[15px] font-medium text-[#0a0d14] backdrop-blur transition hover:bg-white">
            See the work
          </a>
          <Btn href={BOOK}>Book a call</Btn>
        </Reveal>
      </div>

      <div ref={ref} className="relative mx-auto mt-16 max-w-5xl px-4 pb-28 [perspective:1600px] sm:mt-20">
        <motion.div style={{ rotateX, scale, transformOrigin: "50% 0%" }}>
          <WatchPage />
        </motion.div>

        <motion.div style={{ y: upFast }} className="absolute -left-8 top-20 hidden w-60 lg:block">
          <Window title="Review · David">
            <div className="space-y-2.5 p-3.5 text-[12.5px] text-black/70">
              <p className="text-[10.5px] uppercase tracking-wider text-black/40">Signed off before it goes out</p>
              {["Long-form edit", "Title + cover", "Clips for every channel"].map((t) => (
                <div key={t} className="flex items-center gap-2"><Tick />{t}</div>
              ))}
            </div>
          </Window>
        </motion.div>

        <motion.div style={{ y: upSlow }} className="absolute -left-12 bottom-14 hidden w-56 lg:block">
          <Window title="Your approvals">
            <div className="p-3.5">
              <p className="text-3xl font-semibold tracking-tight">0</p>
              <p className="text-[12.5px] text-black/55">edits waiting for you</p>
            </div>
          </Window>
        </motion.div>

        <motion.div style={{ y: upFast }} className="absolute -right-10 bottom-28 hidden w-64 lg:block">
          <Window title="Packaging · 3 options">
            <div className="space-y-1.5 p-3 text-[12px]">
              {["stop self sabotaging", "why you keep holding yourself back", "you're ruining your life (and you know it)"].map((t, i) => (
                <div key={t} className={`rounded-lg px-2.5 py-1.5 ${i === 2 ? "bg-[#2f5bff] font-medium text-white" : "text-black/40 line-through decoration-black/20"}`}>
                  {t}
                </div>
              ))}
            </div>
          </Window>
        </motion.div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = ["YouTube", "Shorts", "TikTok", "Instagram Reels", "LinkedIn", "Newsletter", "Clips", "Captions"];
  return (
    <section className="border-y border-black/[0.06] bg-[#f6f4ef] py-10">
      <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
        <div className="flex w-max animate-[er-marquee_30s_linear_infinite] gap-14 pr-14 motion-reduce:animate-none">
          {[...items, ...items].map((t, i) => (
            <span key={i} className="whitespace-nowrap text-2xl font-semibold tracking-tight text-black/25">{t}</span>
          ))}
        </div>
      </div>
      <p className="mt-5 text-center text-[11px] uppercase tracking-[0.2em] text-black/40">One filming day, every channel</p>
    </section>
  );
}

function Work() {
  return (
    <section id="work" className="mx-auto max-w-6xl px-5 py-28">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Reveal>
            <p className={`text-xs font-medium uppercase tracking-[0.18em] ${MUTED}`}>Made with Quam Balogun</p>
            <h2 className={`mt-4 ${H2}`}>Same topic.<br />Packaged differently.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className={`mt-6 max-w-md text-[16px] leading-relaxed ${MUTED}`}>
              Quam made a video on self-sabotage before working with us. We chose the topic again, edited it and repackaged it: a title that speaks to the viewer, and one word on the thumbnail you can read in a feed.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-10 flex items-end gap-8">
              <div>
                <p className="text-[clamp(44px,7vw,72px)] font-semibold leading-none tracking-[-0.05em] text-black/25"><CountUp to={1.6} decimals={1} suffix="K" /></p>
                <p className="mt-2 text-sm text-black/40">his typical video before</p>
              </div>
              <span className="pb-8 text-3xl text-black/25">→</span>
              <div>
                <p className={`text-[clamp(44px,7vw,72px)] font-semibold leading-none tracking-[-0.05em] ${INK}`}><CountUp to={17} suffix="K" /></p>
                <p className="mt-2 text-sm font-medium text-[#2f5bff]">with EarnedReach</p>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { ...BEFORE, label: "Before" },
            { ...MADE[1], label: "With EarnedReach" },
          ].map((v, i) => (
            <Reveal key={v.id} delay={i * 0.12}>
              <a href={yt(v.id)} target="_blank" rel="noopener noreferrer" className={`block overflow-hidden rounded-2xl border bg-white transition hover:-translate-y-1 ${i ? "border-[#2f5bff]/30 shadow-[0_24px_60px_rgba(47,91,255,0.16)]" : "border-black/[0.06]"}`}>
                <img src={`/work/${v.id}.jpg`} alt={v.title} loading="lazy" className={`aspect-video w-full object-cover ${i ? "" : "opacity-60 grayscale"}`} />
                <div className="p-4">
                  <p className={`text-[11px] font-medium uppercase tracking-wider ${i ? "text-[#2f5bff]" : "text-black/40"}`}>{v.label}</p>
                  <p className={`mt-1 text-2xl font-semibold tracking-tight ${INK}`}>{v.views}<span className="ml-1 text-xs font-medium text-black/45">views</span></p>
                  <p className="mt-1 text-[13px] leading-snug text-black/60">{v.title}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>

      <Reveal className="mt-28 text-center">
        <p className={`text-[clamp(64px,12vw,140px)] font-semibold leading-none tracking-[-0.06em] ${INK}`}>
          <span className="text-[#2f5bff]">+</span><CountUp to={400} suffix="K" />
        </p>
        <p className={`mt-3 ${MUTED}`}>views across our first three videos for Quam. None of it paid for.</p>
        <div className="mt-7"><Btn href={BOOK}>Book a call</Btn></div>
      </Reveal>

      <div className="mt-16 grid gap-4 sm:grid-cols-3">
        {MADE.map((v, i) => (
          <Reveal key={v.id} delay={i * 0.1}>
            <a href={yt(v.id)} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[0_12px_40px_rgba(30,45,70,0.08)]">
              <img src={`/work/${v.id}.jpg`} alt={v.title} loading="lazy" className="aspect-video w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="p-4">
                <p className={`text-2xl font-semibold tracking-tight ${INK}`}>{v.views}<span className="ml-1 text-xs font-medium text-black/45">views</span></p>
                <p className="mt-1 text-[13px] text-black/60">{v.title}</p>
                <p className="mt-3 text-[10.5px] font-medium uppercase tracking-[0.12em] text-black/40">Topic · Edit · Packaging</p>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 text-center text-xs leading-relaxed text-black/35">
        Public YouTube view counts on 29 October 2026: his five long-form videos from May to September against our three from October. A small sample, and his older videos have had longer to collect views.
      </p>
    </section>
  );
}

const STEPS: { title: string; body: string; card: ReactNode }[] = [
  {
    title: "Onboarding call",
    body: "We learn your business, your audience and what you're trying to say, and map the topics. The only meeting you need to prepare for.",
    card: (
      <Window dark title="Topic map">
        <div className="space-y-2 p-4 text-[13px]">
          {["Who you help, in one line", "The beliefs your buyers need to drop", "Stories only you can tell", "Doors you want content to open"].map((t) => (
            <div key={t} className="rounded-lg bg-white/5 px-3 py-2 text-white/75">{t}</div>
          ))}
        </div>
      </Window>
    ),
  },
  {
    title: "Filming day",
    body: "Turn up on filming days. Talking points arrive before each shoot, so you never stare at the camera wondering what to say.",
    card: (
      <Window dark title="Talking points · next shoot">
        <div className="space-y-3 p-4 text-[13px] text-white/75">
          {["Open with the mistake, not the lesson", "One story from a client call", "End on the question they're already asking"].map((t, i) => (
            <div key={t} className="flex gap-3"><span className="text-white/30">0{i + 1}</span>{t}</div>
          ))}
        </div>
      </Window>
    ),
  },
  {
    title: "Edit and sign-off",
    body: "AI handles the slow parts of the edit, so it turns around fast. David checks and signs off every piece, so you never approve an edit.",
    card: (
      <Window dark title="Review · David">
        <div className="space-y-2.5 p-4 text-[13px] text-white/75">
          {["Cut and pacing", "Captions", "Sound and colour", "Final check"].map((t) => (
            <div key={t} className="flex items-center gap-2.5"><Tick />{t}</div>
          ))}
          <div className="mt-3 rounded-lg bg-[#5b80ff]/12 px-3 py-2 text-[12px] text-[#9bb2ff]">Signed off. Nothing waiting on you.</div>
        </div>
      </Window>
    ),
  },
  {
    title: "Packaging",
    body: "A hook, title and cover for every piece, chosen from what's already beating the usual views in your niche. Not guesswork.",
    card: (
      <Window dark title="Packaging">
        <div className="p-4">
          <img src={`/work/${MADE[1].id}.jpg`} alt="" className="aspect-video w-full rounded-lg object-cover" />
          <p className="mt-3 text-[13px] font-medium text-white">{MADE[1].title}</p>
          <p className="mt-1 text-[11px] text-white/45">Picked from 3 title and cover options</p>
        </div>
      </Window>
    ),
  },
  {
    title: "Every channel",
    body: "Each video becomes clips, LinkedIn posts in your voice, a newsletter and more. Your bio, link page and booking link are set up so attention has somewhere to go.",
    card: (
      <Window dark title="From one filming day">
        <div className="grid grid-cols-2 gap-2 p-4 text-[12.5px]">
          {["Long-form video", "Shorts and Reels", "TikToks", "LinkedIn posts", "Newsletter", "Booking link"].map((t) => (
            <div key={t} className="rounded-lg bg-white/5 px-3 py-2.5 text-white/75">{t}</div>
          ))}
        </div>
      </Window>
    ),
  },
  {
    title: "Monthly breakdown",
    body: "What went out, what worked and why, who it reached, the doors it opened, and what changes next month.",
    card: (
      <Window dark title="Breakdown · Quam">
        <div className="space-y-4 p-4 text-[12.5px]">
          {[["Typical video, before", 1.6, "bg-white/25"], ["Typical video, with us", 17, "bg-[#5b80ff]"]].map(([l, n, c]) => (
            <div key={l as string}>
              <div className="mb-1.5 flex justify-between text-white/60"><span>{l}</span><span className="text-white">{n}K</span></div>
              <div className="h-2.5 rounded-full bg-white/5">
                <motion.div className={`h-full rounded-full ${c}`} initial={{ width: 0 }} animate={{ width: `${((n as number) / 17) * 100}%` }} transition={{ duration: 1, ease: "easeOut" }} />
              </div>
            </div>
          ))}
          <p className="text-white/45">Next month: more viewer-first titles, one word on the cover.</p>
        </div>
      </Window>
    ),
  },
];

function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length))));

  return (
    <section id="how" className="relative bg-[#0b111c] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(47,91,255,0.16),transparent_60%)]" />
      <div className="relative mx-auto max-w-6xl px-5 pt-28 text-center">
        <Reveal>
          <h2 className="text-[clamp(34px,5vw,56px)] font-semibold leading-[1.04] tracking-[-0.04em]">How do we<br />run your content?</h2>
          <p className="mt-4 text-white/50">One call, then you film. Everything else happens without you.</p>
        </Reveal>
      </div>

      {/* Desktop: sticky steps, card swaps with scroll */}
      <div ref={ref} className="relative hidden lg:block" style={{ height: `${STEPS.length * 70}vh` }}>
        <div className="sticky top-0 mx-auto grid h-screen max-w-6xl grid-cols-2 items-center gap-16 px-5">
          <ol className="border-l border-white/10">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative py-3 pl-7">
                {i === active && <motion.span layoutId="er-step" className="absolute -left-px top-0 h-full w-[2px] bg-[#5b80ff]" />}
                <p className={`text-[22px] font-medium tracking-tight transition-colors duration-300 ${i === active ? "text-white" : "text-white/30"}`}>
                  <span className="mr-3 text-sm text-white/30">0{i + 1}</span>{s.title}
                </p>
                <AnimatePresence initial={false}>
                  {i === active && (
                    <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="max-w-md overflow-hidden pt-2 text-[15px] leading-relaxed text-white/55">
                      {s.body}
                    </motion.p>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ol>
          <div className="relative h-[380px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                className="absolute inset-x-8 top-1/2 -translate-y-1/2"
                initial={{ opacity: 0, y: 30, filter: "blur(8px)", rotate: -1.5 }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", rotate: 0 }}
                exit={{ opacity: 0, y: -30, filter: "blur(8px)" }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                {STEPS[active].card}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile: stacked */}
      <div className="relative mx-auto max-w-xl space-y-14 px-5 py-16 lg:hidden">
        {STEPS.map((s, i) => (
          <Reveal key={s.title}>
            <p className="text-sm text-white/35">0{i + 1}</p>
            <h3 className="mt-1 text-2xl font-medium tracking-tight">{s.title}</h3>
            <p className="mb-5 mt-2 text-[15px] leading-relaxed text-white/55">{s.body}</p>
            {s.card}
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Fit() {
  const cards = [
    ["You need to be seen and trusted.", "Leads already come in, but when a prospect looks you up, they find nothing, or something that doesn't match you. And some content isn't meant to sell: it gets you the invite, the collab, the intro.", "When a prospect looks you up, would what they find help close them?"],
    ["You need content that brings in clients.", "Views aren't the goal; enquiries are. Each client is worth a lot to you, so one new client a month from your content makes a real difference.", "If your content brought in one extra client a month, would that change your year?"],
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-28">
      <Reveal>
        <h2 className={`text-center ${H2}`}>Two kinds of founder</h2>
      </Reveal>
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {cards.map(([t, b, q], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <div className="h-full rounded-3xl border border-black/[0.06] bg-white p-8 shadow-[0_12px_40px_rgba(30,45,70,0.07)]">
              <h3 className={`text-xl font-semibold tracking-tight ${INK}`}>{t}</h3>
              <p className={`mt-3 text-[15px] leading-relaxed ${MUTED}`}>{b}</p>
              <p className={`mt-5 text-[15px] italic leading-relaxed ${INK}`}>Ask yourself: {q}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-black/40">
        Not a fit: brands that run on paid ads, founders who want to approve every edit, and anyone after guaranteed follower numbers.
      </p>
    </section>
  );
}

function About() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  return (
    <section id="about" className="px-5 py-10">
      <Reveal>
        <h2 className={`text-center ${H2}`}>One filmmaker.<br />Every piece checked.</h2>
        <p className={`mx-auto mt-4 max-w-md text-center ${MUTED}`}>EarnedReach is David: a filmmaker running content for founders.</p>
      </Reveal>
      <div ref={ref} className="mx-auto mt-14 grid max-w-6xl overflow-hidden rounded-[28px] bg-black md:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[560px]">
          <motion.img style={{ y, scale: 1.14 }} src="/david.jpg" alt="David, founder of EarnedReach" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[45%_30%]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_55%,#000)] max-md:bg-[linear-gradient(180deg,transparent_60%,#000)]" />
        </div>
        <div className="flex flex-col justify-center p-8 text-white md:p-14">
          <p className="text-xs uppercase tracking-[0.18em] text-white/40">The founder</p>
          <p className="mt-4 text-[17px] leading-relaxed text-white/75">
            The cinematic eye came from the film-studio days. AI now handles the slow parts of the edit, so your content turns around fast. David still checks and signs off every piece, so you never approve an edit.
          </p>
          <p className="mt-4 text-[17px] leading-relaxed text-white/75">Not every piece is meant to sell. Some get you the room money can't buy.</p>
          <div className="mt-8 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-white">David</span>
            <span className="rounded-full bg-white/5 px-3 py-1.5 text-white/60">Founder · Direction, edit & packaging</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Offers() {
  return (
    <section className="mx-auto grid max-w-6xl gap-5 px-5 py-20 md:grid-cols-2">
      <Reveal>
        <div className="h-full rounded-3xl bg-[#0b111c] p-8 text-white">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/45">Founding clients</p>
          <h3 className="mt-3 text-3xl font-semibold tracking-tight">2 spots left</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/60">
            We're taking on three founding clients, and one spot is taken. In return, you agree to a case study and a short testimonial video once the results are in. Minimum three months, because that's how long a real trend takes to show.
          </p>
          <div className="mt-6"><Btn href={BOOK} light>Apply for a spot</Btn></div>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="h-full rounded-3xl border border-black/[0.06] bg-white p-8 shadow-[0_12px_40px_rgba(30,45,70,0.07)]">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-black/40">Not ready for a call?</p>
          <h3 className={`mt-3 text-3xl font-semibold tracking-tight ${INK}`}>Free audit</h3>
          <p className={`mt-3 text-[15px] leading-relaxed ${MUTED}`}>
            Send us your channel and we'll show you what's working and what to change. No call needed.
          </p>
          <div className="mt-6"><Btn href={AUDIT} ghost>Send your channel</Btn></div>
        </div>
      </Reveal>
    </section>
  );
}

const FAQS = [
  ["Do I approve every edit?", "No. You stay out of the process. David reviews every piece before it goes out."],
  ["Do you run ads?", "Never. Reach earned, not bought."],
  ["What do I actually have to do?", "One onboarding call, then turn up on filming days."],
  ["How much does it cost?", "It depends on what you need. We'll talk it through on the call."],
  ["Can you guarantee followers or views?", "No, and be wary of anyone who does. We show you exactly what each piece did, every month."],
];

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="mx-auto grid max-w-6xl gap-12 px-5 py-28 md:grid-cols-[1fr_1.4fr]">
      <Reveal>
        <h2 className={H2}>Questions,<br />answered.</h2>
        <p className={`mt-4 ${MUTED}`}>Anything else? Book a call and ask directly.</p>
        <div className="mt-6"><Btn href={BOOK}>Book a call</Btn></div>
      </Reveal>
      <div className="divide-y divide-black/10 border-y border-black/10">
        {FAQS.map(([q, a], i) => (
          <div key={q}>
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className={`flex w-full items-center justify-between gap-4 py-5 text-left text-[17px] font-medium ${INK}`}>
              {q}
              <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="text-2xl font-light text-black/35">+</motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className={`overflow-hidden pb-5 text-[15px] leading-relaxed ${MUTED}`}>
                  {a}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="relative overflow-hidden bg-[#f6f4ef] bg-[radial-gradient(ellipse_at_50%_110%,rgba(47,91,255,0.14),transparent_60%)] px-5 py-32 text-center">
      <Reveal className="relative">
        <h2 className={`mx-auto max-w-3xl text-[clamp(38px,6vw,68px)] font-semibold leading-[1.02] tracking-[-0.05em] ${INK}`}>
          Your story deserves<br />to be seen.
        </h2>
        <p className={`mt-5 ${MUTED}`}>Book a call and we'll work out whether EarnedReach fits.</p>
        <div className="mt-9"><Btn href={BOOK}>Book a call</Btn></div>
        <p className="mt-6 text-sm text-black/40">David · EarnedReach</p>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#f6f4ef] px-5 pb-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-black/10 pt-8 text-sm text-black/50 sm:flex-row">
        <span>© 2026 EarnedReach</span>
        <div className="flex gap-6">
          <a href="mailto:hello@earnedreach.org" className="hover:text-black">hello@earnedreach.org</a>
          <a href="https://www.instagram.com/EarnedReach" target="_blank" rel="noopener noreferrer" className="hover:text-black">Instagram</a>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    lenis = new Lenis({ lerp: 0.1 });
    let raf = requestAnimationFrame(function loop(t) {
      lenis?.raf(t);
      raf = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(raf);
      lenis?.destroy();
      lenis = null;
    };
  }, [reduce]);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f6f4ef] font-[Inter,system-ui,sans-serif] text-[#0a0d14] antialiased">
      <style>{`@keyframes er-marquee { to { transform: translateX(-50%); } }`}</style>
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Work />
        <Process />
        <Fit />
        <About />
        <Offers />
        <Faq />
        <Closing />
      </main>
      <Footer />
    </div>
  );
}

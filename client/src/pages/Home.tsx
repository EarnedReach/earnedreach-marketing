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

const Btn = ({ href, children, ghost = false }: { href: string; children: ReactNode; ghost?: boolean }) => (
  <a
    href={href}
    target={href.startsWith("http") ? "_blank" : undefined}
    rel="noopener noreferrer"
    className={
      ghost
        ? "inline-flex items-center rounded-full border border-white/15 px-6 py-3 text-[15px] font-semibold text-white/90 transition hover:bg-white/5"
        : "inline-flex items-center rounded-full bg-gradient-to-br from-[#3b6fff] to-[#2250e0] px-6 py-3 text-[15px] font-semibold text-white shadow-[0_8px_30px_rgba(59,111,255,0.35)] transition hover:brightness-110"
    }
  >
    {children}
  </a>
);

const Window = ({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) => (
  <div className={`overflow-hidden rounded-2xl border border-white/10 bg-[#0b1020]/90 shadow-[0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl ${className}`}>
    <div className="flex items-center gap-1.5 border-b border-white/5 px-3 py-2">
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
      {title && <span className="ml-2 truncate text-[11px] text-white/45">{title}</span>}
    </div>
    {children}
  </div>
);

const Tick = () => (
  <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#28c840]/20 text-[10px] text-[#5be37a]">✓</span>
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
    <header className={`fixed inset-x-0 top-0 z-50 transition ${solid ? "border-b border-white/5 bg-[#040611]/70 backdrop-blur-xl" : ""}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#top" onClick={go("top")} className="flex items-center gap-2 text-[15px] font-bold tracking-tight text-white">
          <img src="/er-logo.png" alt="" className="h-7 w-7 object-contain" /> EarnedReach
        </a>
        <nav className="hidden gap-8 text-sm text-white/60 md:flex">
          {[["work", "Work"], ["how", "How it works"], ["about", "About"], ["faq", "FAQ"]].map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={go(id)} className="transition hover:text-white">{label}</a>
          ))}
        </nav>
        <a href={BOOK} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#040611] transition hover:bg-white/90">
          Book a call
        </a>
      </div>
    </header>
  );
}

function WatchPage() {
  const [main, ...rest] = MADE;
  return (
    <Window title="youtube.com · Quam Balogun">
      <div className="grid gap-4 p-3 sm:p-4 md:grid-cols-[1fr_260px]">
        <div>
          <a href={yt(main.id)} target="_blank" rel="noopener noreferrer" className="group relative block overflow-hidden rounded-xl">
            <img src={`/work/${main.id}.jpg`} alt={main.title} className="aspect-video w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
            <span className="absolute inset-0 grid place-items-center bg-black/10 transition group-hover:bg-black/25">
              <span className="grid h-14 w-20 place-items-center rounded-2xl bg-[#ff0033] text-2xl text-white shadow-lg">▶</span>
            </span>
          </a>
          <h3 className="mt-3 text-[15px] font-semibold text-white sm:text-lg">{main.title}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#3b6fff] to-[#9ACBF5] text-xs font-bold text-white">Q</span>
            <span className="text-sm font-medium text-white">Quam Balogun</span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-black">Subscribe</span>
            <span className="ml-auto text-sm text-white/55">{main.views} views</span>
          </div>
          <div className="mt-3 rounded-xl bg-white/5 p-3 text-[13px] leading-relaxed text-white/65">
            <span className="font-semibold text-white">Made with EarnedReach:</span> topic, edit and packaging. One of three long-form videos in October. Over 400,000 views between them, none of it paid for.
          </div>
        </div>
        <div className="hidden md:block">
          <div className="mb-3 flex gap-2 text-xs">
            <span className="rounded-lg bg-white/10 px-2.5 py-1 text-white/70">All</span>
            <span className="rounded-lg bg-white px-2.5 py-1 font-semibold text-black">Made with EarnedReach</span>
          </div>
          <div className="space-y-3">
            {[...rest, { ...BEFORE, before: true }].map((v) => (
              <a key={v.id} href={yt(v.id)} target="_blank" rel="noopener noreferrer" className="flex gap-2.5">
                <img src={`/work/${v.id}.jpg`} alt="" className={`aspect-video w-[120px] shrink-0 rounded-lg object-cover ${"before" in v ? "opacity-50 grayscale" : ""}`} />
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[13px] font-medium leading-snug text-white">{v.title}</p>
                  <p className="mt-1 text-[11px] text-white/45">{"before" in v ? "Before EarnedReach · " : ""}{v.views} views</p>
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
  const rotateX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [22, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.88, 1]);
  const { scrollYProgress: out } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const upFast = useTransform(out, [0, 1], [0, -160]);
  const upSlow = useTransform(out, [0, 1], [0, -70]);

  return (
    <section id="top" className="relative overflow-hidden pt-32 sm:pt-40">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[800px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,100,255,0.25),rgba(30,60,200,0.08)_45%,transparent_70%)]" />
      <div className="relative mx-auto max-w-3xl px-5 text-center">
        <Reveal>
          <p className="mb-5 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wide text-[#9ACBF5]">
            Content for founders · No ad spend, ever
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className="text-[clamp(44px,8vw,84px)] font-extrabold leading-[0.98] tracking-[-0.045em] text-white">
            Reach, earned.<br />
            <span className="bg-gradient-to-r from-[#9ACBF5] to-[#5b8cff] bg-clip-text text-transparent">Never bought.</span>
          </h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mx-auto mt-6 max-w-xl text-[clamp(16px,2vw,19px)] leading-relaxed text-white/60">
            We film, edit, package and post your content, then show you what it brought in. You turn up to film. We handle the rest.
          </p>
        </Reveal>
        <Reveal delay={0.3} className="mt-9 flex flex-wrap justify-center gap-3">
          <Btn href={BOOK}>Book a call ↗</Btn>
          <a href="#work" onClick={go("work")} className="inline-flex items-center rounded-full border border-white/15 px-6 py-3 text-[15px] font-semibold text-white/90 transition hover:bg-white/5">
            See the work
          </a>
        </Reveal>
      </div>

      <div ref={ref} className="relative mx-auto mt-16 max-w-5xl px-4 pb-24 [perspective:1600px] sm:mt-20">
        <motion.div style={{ rotateX, scale, transformOrigin: "50% 0%" }}>
          <WatchPage />
        </motion.div>

        <motion.div style={{ y: upFast }} className="absolute -left-6 top-24 hidden w-60 lg:block">
          <Window title="Review · David">
            <div className="space-y-2.5 p-3.5 text-[12.5px] text-white/75">
              <p className="text-[11px] uppercase tracking-wider text-white/40">Signed off before it goes out</p>
              {["Long-form edit", "Title + cover", "Clips for every channel"].map((t) => (
                <div key={t} className="flex items-center gap-2"><Tick />{t}</div>
              ))}
            </div>
          </Window>
        </motion.div>

        <motion.div style={{ y: upSlow }} className="absolute -left-10 bottom-10 hidden w-56 lg:block">
          <Window title="You">
            <div className="p-3.5">
              <p className="text-3xl font-bold tracking-tight text-white">0</p>
              <p className="text-[12.5px] text-white/55">edits waiting for your approval</p>
            </div>
          </Window>
        </motion.div>

        <motion.div style={{ y: upFast }} className="absolute -right-8 bottom-24 hidden w-64 lg:block">
          <Window title="Packaging · 3 options">
            <div className="space-y-1.5 p-3 text-[12px]">
              {["stop self sabotaging", "why you keep holding yourself back", "you're ruining your life (and you know it)"].map((t, i) => (
                <div key={t} className={`rounded-lg px-2.5 py-1.5 ${i === 2 ? "bg-[#3b6fff]/25 font-medium text-white ring-1 ring-[#3b6fff]/60" : "text-white/45 line-through decoration-white/20"}`}>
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
    <section className="border-y border-white/5 py-8">
      <p className="mb-5 text-center text-xs uppercase tracking-[0.2em] text-white/35">One filming day, every channel</p>
      <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
        <div className="flex w-max animate-[er-marquee_30s_linear_infinite] gap-14 pr-14 motion-reduce:animate-none">
          {[...items, ...items].map((t, i) => (
            <span key={i} className="whitespace-nowrap text-2xl font-semibold tracking-tight text-white/30">{t}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section id="work" className="mx-auto max-w-6xl px-5 py-28">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9ACBF5]">Made with Quam Balogun</p>
            <h2 className="mt-4 text-[clamp(34px,5vw,54px)] font-bold leading-[1.05] tracking-[-0.035em] text-white">
              Same topic.<br />Packaged differently.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed text-white/60">
              Quam made a video on self-sabotage before working with us. We chose the topic again, edited it and repackaged it: a title that speaks to the viewer, and one word on the thumbnail you can read in a feed.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-10 flex items-end gap-8">
              <div>
                <p className="text-[clamp(44px,7vw,72px)] font-bold leading-none tracking-[-0.04em] text-white/35"><CountUp to={1.6} decimals={1} suffix="K" /></p>
                <p className="mt-2 text-sm text-white/40">his typical video before</p>
              </div>
              <span className="pb-8 text-3xl text-white/30">→</span>
              <div>
                <p className="text-[clamp(44px,7vw,72px)] font-bold leading-none tracking-[-0.04em] text-white"><CountUp to={17} suffix="K" /></p>
                <p className="mt-2 text-sm text-[#9ACBF5]">with EarnedReach</p>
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
              <a href={yt(v.id)} target="_blank" rel="noopener noreferrer" className={`block overflow-hidden rounded-2xl border bg-white/[0.03] transition hover:-translate-y-1 ${i ? "border-[#3b6fff]/45 shadow-[0_20px_60px_rgba(59,111,255,0.18)]" : "border-white/10"}`}>
                <img src={`/work/${v.id}.jpg`} alt={v.title} loading="lazy" className={`aspect-video w-full object-cover ${i ? "" : "opacity-60 grayscale"}`} />
                <div className="p-4">
                  <p className={`text-[11px] font-semibold uppercase tracking-wider ${i ? "text-[#9ACBF5]" : "text-white/40"}`}>{v.label}</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-white">{v.views}<span className="ml-1 text-xs font-medium text-white/45">views</span></p>
                  <p className="mt-1 text-[13px] leading-snug text-white/65">{v.title}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>

      <Reveal className="mt-24 text-center">
        <p className="text-[clamp(56px,10vw,120px)] font-extrabold leading-none tracking-[-0.05em] text-white">
          <CountUp to={400} suffix="K+" />
        </p>
        <p className="mt-3 text-white/55">views across our first three videos for Quam. None of it paid for.</p>
      </Reveal>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {MADE.map((v, i) => (
          <Reveal key={v.id} delay={i * 0.1}>
            <a href={yt(v.id)} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
              <img src={`/work/${v.id}.jpg`} alt={v.title} loading="lazy" className="aspect-video w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="p-4">
                <p className="text-2xl font-bold tracking-tight text-white">{v.views}<span className="ml-1 text-xs font-medium text-white/45">views</span></p>
                <p className="mt-1 text-[13px] text-white/65">{v.title}</p>
                <p className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#9ACBF5]">Topic · Edit · Packaging</p>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 text-center text-xs leading-relaxed text-white/35">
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
      <Window title="Topic map">
        <div className="space-y-2 p-4 text-[13px]">
          {["Who you help, in one line", "The beliefs your buyers need to drop", "Stories only you can tell", "Doors you want content to open"].map((t) => (
            <div key={t} className="rounded-lg bg-white/5 px-3 py-2 text-white/75">{t}</div>
          ))}
        </div>
      </Window>
    ),
  },
  {
    title: "You film. That's it.",
    body: "Turn up on filming days. Talking points arrive before each shoot, so you never stare at the camera wondering what to say.",
    card: (
      <Window title="Talking points · next shoot">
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
      <Window title="Review · David">
        <div className="space-y-2.5 p-4 text-[13px] text-white/75">
          {["Cut and pacing", "Captions", "Sound and colour", "Final check"].map((t) => (
            <div key={t} className="flex items-center gap-2.5"><Tick />{t}</div>
          ))}
          <div className="mt-3 rounded-lg bg-[#28c840]/10 px-3 py-2 text-[12px] text-[#5be37a]">Signed off. Nothing waiting on you.</div>
        </div>
      </Window>
    ),
  },
  {
    title: "Packaging",
    body: "A hook, title and cover for every piece, chosen from what's already beating the usual views in your niche. Not guesswork.",
    card: (
      <Window title="Packaging">
        <div className="p-4">
          <img src={`/work/${MADE[1].id}.jpg`} alt="" className="aspect-video w-full rounded-lg object-cover" />
          <p className="mt-3 text-[13px] font-medium text-white">{MADE[1].title}</p>
          <p className="mt-1 text-[11px] text-white/45">Picked from 3 title and cover options</p>
        </div>
      </Window>
    ),
  },
  {
    title: "Every channel, and somewhere to land",
    body: "Each video becomes clips, LinkedIn posts in your voice, a newsletter and more. Your bio, link page and booking link are set up so attention has somewhere to go.",
    card: (
      <Window title="From one filming day">
        <div className="grid grid-cols-2 gap-2 p-4 text-[12.5px]">
          {["Long-form video", "Shorts and Reels", "TikToks", "LinkedIn posts", "Newsletter", "Booking link"].map((t) => (
            <div key={t} className="rounded-lg bg-white/5 px-3 py-2.5 text-white/75">{t}</div>
          ))}
        </div>
      </Window>
    ),
  },
  {
    title: "The monthly breakdown",
    body: "What went out, what worked and why, who it reached, the doors it opened, and what changes next month. It gets sharper every month.",
    card: (
      <Window title="Breakdown · Quam">
        <div className="space-y-4 p-4 text-[12.5px]">
          {[["Typical video, before", 1.6, "bg-white/25"], ["Typical video, with us", 17, "bg-gradient-to-r from-[#3b6fff] to-[#9ACBF5]"]].map(([l, n, c]) => (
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
    <section id="how" className="relative bg-[#070b18]">
      <div className="mx-auto max-w-6xl px-5 pt-28 text-center">
        <Reveal>
          <h2 className="text-[clamp(34px,5vw,54px)] font-bold leading-[1.05] tracking-[-0.035em] text-white">How it works</h2>
          <p className="mt-4 text-white/55">One call, then you film. Everything else happens without you.</p>
        </Reveal>
      </div>

      {/* Desktop: sticky steps, card swaps with scroll */}
      <div ref={ref} className="relative hidden lg:block" style={{ height: `${STEPS.length * 70}vh` }}>
        <div className="sticky top-0 mx-auto grid h-screen max-w-6xl grid-cols-2 items-center gap-16 px-5">
          <ol className="border-l border-white/10">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative py-3 pl-7">
                {i === active && <motion.span layoutId="er-step" className="absolute -left-px top-0 h-full w-[2px] bg-[#5b8cff]" />}
                <p className={`text-[22px] font-semibold tracking-tight transition-colors duration-300 ${i === active ? "text-white" : "text-white/30"}`}>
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
            <div className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-[radial-gradient(circle,rgba(59,100,255,0.22),transparent_65%)] blur-2xl" />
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
      <div className="mx-auto max-w-xl space-y-14 px-5 py-16 lg:hidden">
        {STEPS.map((s, i) => (
          <Reveal key={s.title}>
            <p className="text-sm text-white/35">0{i + 1}</p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight text-white">{s.title}</h3>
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
        <h2 className="text-center text-[clamp(34px,5vw,54px)] font-bold tracking-[-0.035em] text-white">Two kinds of founder</h2>
      </Reveal>
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {cards.map(([t, b, q], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <div className="h-full rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-8">
              <h3 className="text-xl font-semibold tracking-tight text-[#9ACBF5]">{t}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-white/60">{b}</p>
              <p className="mt-5 text-[15px] italic leading-relaxed text-white">Ask yourself: {q}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-white/40">
        Not a fit: brands that run on paid ads, founders who want to approve every edit, and anyone after guaranteed follower numbers.
      </p>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid items-center gap-12 md:grid-cols-[minmax(0,420px)_1fr]">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl">
            <img src="/founder-portrait.jpg" alt="David, founder of EarnedReach" loading="lazy" className="aspect-[4/5] w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#040611] to-transparent" />
            <span className="absolute bottom-4 left-4 rounded-full bg-white/10 px-3 py-1 text-xs text-white backdrop-blur">David · Founder</span>
          </div>
        </Reveal>
        <div>
          <Reveal>
            <h2 className="text-[clamp(34px,5vw,54px)] font-bold leading-[1.05] tracking-[-0.035em] text-white">
              One filmmaker.<br />Every piece checked.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-white/60">
              EarnedReach is run by David, a filmmaker. The cinematic eye came from the film-studio days. AI now handles the slow parts of the edit, so your content turns around fast. David still checks and signs off every piece, so you never approve an edit.
            </p>
            <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/60">
              Not every piece is meant to sell. Some get you the room money can't buy.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Offers() {
  return (
    <section className="mx-auto grid max-w-6xl gap-5 px-5 py-16 md:grid-cols-2">
      <Reveal>
        <div className="h-full rounded-3xl border border-[#3b6fff]/40 bg-[radial-gradient(ellipse_at_top_left,rgba(59,111,255,0.25),transparent_60%)] p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9ACBF5]">Founding clients</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-white">2 spots left</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/60">
            We're taking on three founding clients, and one spot is taken. In return, you agree to a case study and a short testimonial video once the results are in. Minimum three months, because that's how long a real trend takes to show.
          </p>
          <div className="mt-6"><Btn href={BOOK}>Apply for a spot ↗</Btn></div>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="h-full rounded-3xl border border-white/10 bg-white/[0.03] p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">Not ready for a call?</p>
          <h3 className="mt-3 text-3xl font-bold tracking-tight text-white">Free audit</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/60">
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
        <h2 className="text-[clamp(34px,5vw,54px)] font-bold leading-[1.05] tracking-[-0.035em] text-white">Questions,<br />answered.</h2>
        <p className="mt-4 text-white/55">Anything else? Book a call and ask directly.</p>
        <div className="mt-6"><Btn href={BOOK} ghost>Book a call</Btn></div>
      </Reveal>
      <div className="divide-y divide-white/10 border-y border-white/10">
        {FAQS.map(([q, a], i) => (
          <div key={q}>
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-5 text-left text-[17px] font-medium text-white">
              {q}
              <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="text-2xl font-light text-white/40">+</motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-5 text-[15px] leading-relaxed text-white/55">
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
    <section className="relative overflow-hidden px-5 py-32 text-center">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,100,255,0.22),transparent_65%)]" />
      <Reveal className="relative">
        <h2 className="mx-auto max-w-3xl text-[clamp(38px,6vw,68px)] font-bold leading-[1.02] tracking-[-0.04em] text-white">
          Ready to be seen by the right people?
        </h2>
        <p className="mt-5 text-white/55">Book a call and we'll work out whether EarnedReach fits.</p>
        <div className="mt-9"><Btn href={BOOK}>Book a call ↗</Btn></div>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/5 px-5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-white/40 sm:flex-row">
        <span>© 2026 EarnedReach</span>
        <div className="flex gap-6">
          <a href="mailto:hello@earnedreach.org" className="hover:text-white">hello@earnedreach.org</a>
          <a href="https://www.instagram.com/EarnedReach" target="_blank" rel="noopener noreferrer" className="hover:text-white">Instagram</a>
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
    <div className="min-h-screen overflow-x-clip bg-[#040611] font-[Inter,system-ui,sans-serif] text-white antialiased">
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

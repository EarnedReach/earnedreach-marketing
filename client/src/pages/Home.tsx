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

// Film palette: print cream, grading-suite charcoal, one tungsten accent.
const SERIF = "font-['Instrument_Serif',Georgia,serif] font-normal";
const MONO = "font-['JetBrains_Mono',ui-monospace,monospace]";
const H2 = `${SERIF} text-[clamp(42px,6vw,76px)] leading-[0.98] tracking-[-0.02em]`;
const LABEL = `${MONO} text-[11px] uppercase tracking-[0.16em]`;
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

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

// Running SMPTE-style timecode (25fps), isolated so only this span re-renders.
function Timecode({ start = 0 }: { start?: number }) {
  const reduce = useReducedMotion();
  const [f, setF] = useState(start * 25);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setF((x) => x + 1), 40);
    return () => clearInterval(t);
  }, [reduce]);
  const p = (n: number) => String(n).padStart(2, "0");
  return <span>{p(Math.floor(f / 90000))}:{p(Math.floor(f / 1500) % 60)}:{p(Math.floor(f / 25) % 60)}:{p(f % 25)}</span>;
}

const Rec = ({ label = "REC" }: { label?: string }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className="h-2 w-2 animate-pulse rounded-full bg-[#e8590c] motion-reduce:animate-none" />
    {label}
  </span>
);

// Viewfinder corner brackets around whatever it wraps.
const Viewfinder = ({ children, className = "", tone = "#f2ede4" }: { children: ReactNode; className?: string; tone?: string }) => (
  <div className={`relative ${className}`}>
    {children}
    {["left-2 top-2 border-l border-t", "right-2 top-2 border-r border-t", "bottom-2 left-2 border-b border-l", "bottom-2 right-2 border-b border-r"].map((c) => (
      <span key={c} className={`pointer-events-none absolute h-5 w-5 ${c}`} style={{ borderColor: tone }} />
    ))}
  </div>
);

const Btn = ({ href, children, ghost = false, light = false }: { href: string; children: ReactNode; ghost?: boolean; light?: boolean }) => (
  <a
    href={href}
    target={href.startsWith("http") ? "_blank" : undefined}
    rel="noopener noreferrer"
    className={`inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-[15px] font-medium transition ${
      ghost
        ? "border border-[#141210]/15 text-[#141210] hover:bg-[#141210]/5"
        : light
          ? "bg-[#f2ede4] text-[#141210] hover:bg-white"
          : "bg-[#141210] text-[#f2ede4] hover:bg-[#2a2622]"
    }`}
  >
    {!ghost && <span className="h-1.5 w-1.5 rounded-full bg-[#e8590c]" />}
    {children}
  </a>
);

// A clapperboard-style label card: mono header strip, content below.
const Slate = ({ head, children, className = "", dark = false }: { head: ReactNode; children: ReactNode; className?: string; dark?: boolean }) => (
  <div className={`overflow-hidden rounded-xl border ${dark ? "border-[#f2ede4]/10 bg-[#1d1a17] text-[#f2ede4]" : "border-[#141210]/10 bg-[#faf7f1] text-[#141210] shadow-[0_24px_60px_rgba(40,28,15,0.16)]"} ${className}`}>
    <div className={`flex items-center justify-between px-3.5 py-2 ${LABEL} !text-[10px] ${dark ? "bg-[#f2ede4]/5 text-[#f2ede4]/50" : "bg-[#141210] text-[#f2ede4]/70"}`}>
      {head}
    </div>
    {children}
  </div>
);

const Tick = () => <span className={`${MONO} text-[11px] text-[#e8590c]`}>✓</span>;

function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition ${solid ? "border-b border-[#141210]/10 bg-[#f2ede4]/80 backdrop-blur-xl" : ""}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#top" onClick={go("top")} className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-[#141210]">
          <img src="/er-logo.png" alt="" className="h-7 w-7 object-contain invert" /> EarnedReach
        </a>
        <nav className={`hidden gap-8 md:flex ${LABEL} text-[#6b645a]`}>
          {[["work", "Work"], ["how", "Process"], ["about", "Director"], ["faq", "FAQ"]].map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={go(id)} className="transition hover:text-[#141210]">{label}</a>
          ))}
        </nav>
        <Btn href={BOOK}>Book a call</Btn>
      </div>
    </header>
  );
}

function Monitor() {
  const [main, ...rest] = MADE;
  return (
    <div className="overflow-hidden rounded-2xl bg-[#141210] p-2 shadow-[0_40px_100px_rgba(40,28,15,0.35)] sm:p-3">
      <div className={`flex items-center justify-between px-2 pb-2 text-[#f2ede4]/55 ${LABEL} !text-[10px]`}>
        <Rec />
        <span className="hidden sm:inline">Quam Balogun · long-form</span>
        <Timecode start={83} />
      </div>
      <div className="grid gap-3 md:grid-cols-[1fr_250px]">
        <div>
          <Viewfinder>
            <a href={yt(main.id)} target="_blank" rel="noopener noreferrer" className="group relative block overflow-hidden rounded-lg">
              <img src={`/work/${main.id}.jpg`} alt={main.title} className="aspect-video w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
              <span className="absolute inset-0 grid place-items-center bg-black/0 transition group-hover:bg-black/25">
                <span className="grid h-14 w-14 place-items-center rounded-full border border-[#f2ede4]/60 bg-black/30 text-lg text-[#f2ede4] backdrop-blur">▶</span>
              </span>
            </a>
          </Viewfinder>
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-2 pb-1 pt-3 text-[#f2ede4]">
            <h3 className={`${SERIF} text-[22px] leading-tight sm:text-[26px]`}>{main.title}</h3>
            <span className={`${MONO} text-sm text-[#e8590c]`}>{main.views} views</span>
          </div>
          <p className={`px-2 pb-2 text-[#f2ede4]/45 ${LABEL} !text-[10px]`}>Topic · Edit · Packaging by EarnedReach · No ad spend</p>
        </div>
        <div className="hidden border-l border-[#f2ede4]/10 pl-3 md:block">
          <p className={`mb-3 text-[#f2ede4]/40 ${LABEL} !text-[10px]`}>Also on the reel</p>
          <div className="space-y-3">
            {[...rest, { ...BEFORE, before: true }].map((v) => (
              <a key={v.id} href={yt(v.id)} target="_blank" rel="noopener noreferrer" className="flex gap-2.5">
                <img src={`/work/${v.id}.jpg`} alt="" className={`aspect-video w-[112px] shrink-0 rounded object-cover ${"before" in v ? "opacity-40 grayscale" : ""}`} />
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[12.5px] leading-snug text-[#f2ede4]/85">{v.title}</p>
                  <p className={`mt-1 ${MONO} text-[10.5px] ${"before" in v ? "text-[#f2ede4]/35" : "text-[#e8590c]"}`}>{"before" in v ? "BEFORE US · " : ""}{v.views}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [18, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.9, 1]);
  const { scrollYProgress: out } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const upFast = useTransform(out, [0, 1], [0, -160]);
  const upSlow = useTransform(out, [0, 1], [0, -70]);

  return (
    <section id="top" className="relative overflow-hidden pt-32 sm:pt-40">
      <div className="pointer-events-none absolute left-1/2 top-[-10%] h-[700px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(232,89,12,0.10),transparent_65%)]" />
      <div className="relative mx-auto max-w-4xl px-5 text-center">
        <Reveal>
          <p className={`mb-7 inline-flex items-center gap-3 text-[#6b645a] ${LABEL}`}>
            <Rec label="" /> Content for founders · No ad spend, ever
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className={`${SERIF} text-[clamp(56px,10vw,128px)] leading-[0.9] tracking-[-0.03em] text-[#141210]`}>
            Reach, <em className="text-[#e8590c]">earned.</em><br />Never bought.
          </h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mx-auto mt-7 max-w-xl text-[clamp(16px,2vw,19px)] leading-relaxed text-[#6b645a]">
            We film, edit, package and post your content, then show you what it brought in. You turn up to film. We handle the rest.
          </p>
        </Reveal>
        <Reveal delay={0.3} className="mt-9 flex flex-wrap justify-center gap-3">
          <Btn href={BOOK}>Book a call</Btn>
          <a href="#work" onClick={go("work")} className="inline-flex items-center rounded-full border border-[#141210]/15 px-6 py-3 text-[15px] font-medium text-[#141210] transition hover:bg-[#141210]/5">
            Watch the reel
          </a>
        </Reveal>
      </div>

      <div ref={ref} className="relative mx-auto mt-16 max-w-5xl px-4 pb-24 [perspective:1600px] sm:mt-20">
        <motion.div style={{ rotateX, scale, transformOrigin: "50% 0%" }}>
          <Monitor />
        </motion.div>

        <motion.div style={{ y: upFast }} className="absolute -left-10 top-16 hidden w-60 -rotate-2 lg:block">
          <Slate head={<><span>Review</span><span>Dir. David</span></>}>
            <div className="space-y-2 p-3.5 text-[12.5px]">
              {["Long-form edit", "Title + cover", "Clips for every channel"].map((t) => (
                <div key={t} className="flex items-center gap-2"><Tick />{t}</div>
              ))}
              <p className={`pt-1 text-[#6b645a] ${MONO} text-[10px]`}>SIGNED OFF BEFORE IT GOES OUT</p>
            </div>
          </Slate>
        </motion.div>

        <motion.div style={{ y: upSlow }} className="absolute -left-14 bottom-10 hidden w-52 rotate-1 lg:block">
          <Slate head={<><span>Your approvals</span><span>Wk 44</span></>}>
            <div className="flex items-baseline gap-2 p-3.5">
              <span className={`${SERIF} text-5xl leading-none`}>0</span>
              <span className="text-[12px] text-[#6b645a]">edits waiting on you</span>
            </div>
          </Slate>
        </motion.div>

        <motion.div style={{ y: upFast }} className="absolute -right-12 bottom-24 hidden w-64 rotate-2 lg:block">
          <Slate head={<><span>Packaging</span><span>3 takes</span></>}>
            <div className="space-y-1 p-3 text-[12px]">
              {["stop self sabotaging", "why you keep holding yourself back", "you're ruining your life (and you know it)"].map((t, i) => (
                <div key={t} className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 ${i === 2 ? "bg-[#141210] text-[#f2ede4]" : "text-[#141210]/40 line-through decoration-[#141210]/20"}`}>
                  <span>{t}</span>
                  <span className={`${MONO} shrink-0 text-[9.5px] ${i === 2 ? "text-[#e8590c]" : ""}`}>{i === 2 ? "PRINT" : `T${i + 1}`}</span>
                </div>
              ))}
            </div>
          </Slate>
        </motion.div>
      </div>
    </section>
  );
}

function FilmStrip() {
  const items = ["YouTube", "Shorts", "TikTok", "Reels", "LinkedIn", "Newsletter", "Clips", "Captions"];
  const holes = "repeating-linear-gradient(90deg,#f2ede4 0 14px,transparent 14px 34px)";
  return (
    <section className="bg-[#141210] py-3">
      <div className="mx-2 h-2.5 opacity-90" style={{ backgroundImage: holes, borderRadius: 2 }} />
      <div className="relative overflow-hidden py-6">
        <div className="flex w-max animate-[er-marquee_34s_linear_infinite] items-center gap-10 pr-10 motion-reduce:animate-none">
          {[...items, ...items].map((t, i) => (
            <span key={i} className="flex items-center gap-10 whitespace-nowrap">
              <span className={`${MONO} text-[11px] text-[#e8590c]`}>{String((i % items.length) + 1).padStart(2, "0")}</span>
              <span className={`${SERIF} text-[34px] italic text-[#f2ede4]`}>{t}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="mx-2 h-2.5 opacity-90" style={{ backgroundImage: holes, borderRadius: 2 }} />
      <p className={`mt-3 text-center text-[#f2ede4]/40 ${LABEL} !text-[10px]`}>One filming day → every channel</p>
    </section>
  );
}

function Work() {
  return (
    <section id="work" className="mx-auto max-w-6xl px-5 py-28">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Reveal>
            <p className={`text-[#e8590c] ${LABEL}`}>Case 01 · Quam Balogun</p>
            <h2 className={`mt-4 text-[#141210] ${H2}`}>Same topic.<br /><em>Packaged</em> differently.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed text-[#6b645a]">
              Quam made a video on self-sabotage before working with us. We chose the topic again, edited it and repackaged it: a title that speaks to the viewer, and one word on the thumbnail you can read in a feed.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-10 flex items-end gap-6">
              <div>
                <p className={`${SERIF} text-[clamp(56px,8vw,96px)] leading-none text-[#141210]/25`}><CountUp to={1.6} decimals={1} suffix="K" /></p>
                <p className={`mt-2 text-[#6b645a] ${LABEL} !text-[10px]`}>Typical video, before</p>
              </div>
              <span className={`${SERIF} pb-8 text-4xl text-[#141210]/25`}>→</span>
              <div>
                <p className={`${SERIF} text-[clamp(56px,8vw,96px)] leading-none text-[#141210]`}><CountUp to={17} suffix="K" /></p>
                <p className={`mt-2 text-[#e8590c] ${LABEL} !text-[10px]`}>With EarnedReach</p>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { ...BEFORE, label: "Take 1 · before" },
            { ...MADE[1], label: "Take 2 · with us" },
          ].map((v, i) => (
            <Reveal key={v.id} delay={i * 0.12}>
              <a href={yt(v.id)} target="_blank" rel="noopener noreferrer" className={`block rounded-xl bg-[#141210] p-2 transition hover:-translate-y-1 ${i ? "shadow-[0_30px_70px_rgba(40,28,15,0.3)]" : "opacity-80"}`}>
                <Viewfinder tone={i ? "#e8590c" : "#f2ede4"}>
                  <img src={`/work/${v.id}.jpg`} alt={v.title} loading="lazy" className={`aspect-video w-full rounded object-cover ${i ? "" : "grayscale"}`} />
                </Viewfinder>
                <div className="px-1.5 pb-1.5 pt-3 text-[#f2ede4]">
                  <p className={`${LABEL} !text-[9.5px] ${i ? "text-[#e8590c]" : "text-[#f2ede4]/40"}`}>{v.label}</p>
                  <p className={`${SERIF} mt-1 text-3xl`}>{v.views}<span className={`${MONO} ml-1.5 text-[10px] text-[#f2ede4]/40`}>VIEWS</span></p>
                  <p className="mt-1 text-[12.5px] leading-snug text-[#f2ede4]/60">{v.title}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>

      <Reveal className="mt-28 text-center">
        <p className={`${SERIF} text-[clamp(80px,15vw,190px)] leading-none tracking-[-0.03em] text-[#141210]`}>
          <CountUp to={400} suffix="K" /><em className="text-[#e8590c]">+</em>
        </p>
        <p className="mt-3 text-[#6b645a]">views across our first three videos for Quam. None of it paid for.</p>
      </Reveal>

      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        {MADE.map((v, i) => (
          <Reveal key={v.id} delay={i * 0.1}>
            <a href={yt(v.id)} target="_blank" rel="noopener noreferrer" className="group block">
              <div className="overflow-hidden rounded-lg">
                <img src={`/work/${v.id}.jpg`} alt={v.title} loading="lazy" className="aspect-video w-full object-cover transition duration-700 group-hover:scale-105" />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-[#141210]/15 pt-3">
                <p className="text-[13.5px] text-[#141210]">{v.title}</p>
                <p className={`${MONO} shrink-0 text-[13px] text-[#e8590c]`}>{v.views}</p>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
      <p className="mt-8 text-center text-xs leading-relaxed text-[#141210]/40">
        Public YouTube view counts on 29 October 2026: his five long-form videos from May to September against our three from October. A small sample, and his older videos have had longer to collect views.
      </p>
    </section>
  );
}

const STEPS: { title: string; body: string; card: ReactNode }[] = [
  {
    title: "The brief",
    body: "One onboarding call. We learn your business, your audience and what you're trying to say, and map the topics. The only meeting you need to prepare for.",
    card: (
      <Slate dark head={<><span>Topic map</span><span>Draft 1</span></>}>
        <div className="space-y-2 p-4 text-[13px]">
          {["Who you help, in one line", "The beliefs your buyers need to drop", "Stories only you can tell", "Doors you want content to open"].map((t, i) => (
            <div key={t} className="flex gap-3 border-b border-[#f2ede4]/5 pb-2 text-[#f2ede4]/75"><span className={`${MONO} text-[#e8590c]`}>{i + 1}</span>{t}</div>
          ))}
        </div>
      </Slate>
    ),
  },
  {
    title: "The shoot",
    body: "Turn up on filming days. Talking points arrive before each shoot, so you never stare at the camera wondering what to say.",
    card: (
      <Slate dark head={<><span>Call sheet</span><Rec /></>}>
        <div className="space-y-3 p-4 text-[13px] text-[#f2ede4]/75">
          {["Open with the mistake, not the lesson", "One story from a client call", "End on the question they're already asking"].map((t, i) => (
            <div key={t} className="flex gap-3"><span className={`${MONO} text-[#f2ede4]/30`}>SC 0{i + 1}</span>{t}</div>
          ))}
        </div>
      </Slate>
    ),
  },
  {
    title: "The cut",
    body: "AI handles the slow parts of the edit, so it turns around fast. David checks and signs off every piece, so you never approve an edit.",
    card: (
      <Slate dark head={<><span>Review</span><span>Dir. David</span></>}>
        <div className="space-y-2.5 p-4 text-[13px] text-[#f2ede4]/75">
          {["Cut and pacing", "Captions", "Sound and colour", "Final check"].map((t) => (
            <div key={t} className="flex items-center gap-2.5"><Tick />{t}</div>
          ))}
          <div className={`mt-3 border-t border-[#f2ede4]/10 pt-3 ${MONO} text-[11px] text-[#e8590c]`}>PICTURE LOCKED. NOTHING WAITING ON YOU.</div>
        </div>
      </Slate>
    ),
  },
  {
    title: "The packaging",
    body: "A hook, title and cover for every piece, chosen from what's already beating the usual views in your niche. Not guesswork.",
    card: (
      <Slate dark head={<><span>Packaging</span><span>Take 3 · print</span></>}>
        <div className="p-3">
          <Viewfinder tone="#e8590c">
            <img src={`/work/${MADE[1].id}.jpg`} alt="" className="aspect-video w-full rounded object-cover" />
          </Viewfinder>
          <p className={`${SERIF} mt-3 px-1 text-xl text-[#f2ede4]`}>{MADE[1].title}</p>
        </div>
      </Slate>
    ),
  },
  {
    title: "The release",
    body: "Each video becomes clips, LinkedIn posts in your voice, a newsletter and more. Your bio, link page and booking link are set up so attention has somewhere to go.",
    card: (
      <Slate dark head={<><span>Deliverables</span><span>1 shoot day</span></>}>
        <div className="grid grid-cols-2 gap-px bg-[#f2ede4]/10 text-[12.5px]">
          {["Long-form video", "Shorts and Reels", "TikToks", "LinkedIn posts", "Newsletter", "Booking link"].map((t) => (
            <div key={t} className="bg-[#1d1a17] px-4 py-3 text-[#f2ede4]/75">{t}</div>
          ))}
        </div>
      </Slate>
    ),
  },
  {
    title: "The breakdown",
    body: "Every month: what went out, what worked and why, who it reached, the doors it opened, and what changes next month.",
    card: (
      <Slate dark head={<><span>Breakdown</span><span>Quam</span></>}>
        <div className="space-y-4 p-4 text-[12.5px]">
          {[["Typical video, before", 1.6, "bg-[#f2ede4]/25"], ["Typical video, with us", 17, "bg-[#e8590c]"]].map(([l, n, c]) => (
            <div key={l as string}>
              <div className={`mb-1.5 flex justify-between text-[#f2ede4]/60 ${MONO} text-[11px]`}><span>{l}</span><span className="text-[#f2ede4]">{n}K</span></div>
              <div className="h-2 bg-[#f2ede4]/5">
                <motion.div className={`h-full ${c}`} initial={{ width: 0 }} animate={{ width: `${((n as number) / 17) * 100}%` }} transition={{ duration: 1, ease: "easeOut" }} />
              </div>
            </div>
          ))}
          <p className="text-[#f2ede4]/45">Next month: more viewer-first titles, one word on the cover.</p>
        </div>
      </Slate>
    ),
  },
];

function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length))));

  return (
    <section id="how" className="relative bg-[#141210] text-[#f2ede4]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_45%,rgba(232,89,12,0.10),transparent_55%)]" />
      <div className="relative mx-auto max-w-6xl px-5 pt-28 text-center">
        <Reveal>
          <p className={`text-[#e8590c] ${LABEL}`}>The production</p>
          <h2 className={`mt-4 ${H2}`}>How we run<br /><em>your</em> content.</h2>
          <p className="mt-5 text-[#f2ede4]/50">One call, then you film. Everything else happens without you.</p>
        </Reveal>
      </div>

      {/* Desktop: sticky steps, card swaps with scroll */}
      <div ref={ref} className="relative hidden lg:block" style={{ height: `${STEPS.length * 70}vh` }}>
        <div className="sticky top-0 mx-auto grid h-screen max-w-6xl grid-cols-2 items-center gap-16 px-5">
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-b border-[#f2ede4]/10 py-3.5">
                <p className={`flex items-baseline gap-4 transition-colors duration-300 ${i === active ? "text-[#f2ede4]" : "text-[#f2ede4]/25"}`}>
                  <span className={`${MONO} w-12 text-[11px] ${i === active ? "text-[#e8590c]" : ""}`}>SC {String(i + 1).padStart(2, "0")}</span>
                  <span className={`${SERIF} text-[34px] leading-none ${i === active ? "italic" : ""}`}>{s.title}</span>
                </p>
                <AnimatePresence initial={false}>
                  {i === active && (
                    <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="ml-16 max-w-md overflow-hidden pt-2.5 text-[15px] leading-relaxed text-[#f2ede4]/55">
                      {s.body}
                    </motion.p>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ol>
          <div className="relative h-[400px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                className="absolute inset-x-8 top-1/2 -translate-y-1/2"
                initial={{ opacity: 0, y: 30, filter: "blur(8px)", rotate: -2 }}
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
            <p className={`${MONO} text-[11px] text-[#e8590c]`}>SC {String(i + 1).padStart(2, "0")}</p>
            <h3 className={`${SERIF} mt-1 text-4xl italic`}>{s.title}</h3>
            <p className="mb-5 mt-2 text-[15px] leading-relaxed text-[#f2ede4]/55">{s.body}</p>
            {s.card}
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Fit() {
  const cards = [
    ["A", "You need to be seen and trusted.", "Leads already come in, but when a prospect looks you up, they find nothing, or something that doesn't match you. And some content isn't meant to sell: it gets you the invite, the collab, the intro.", "When a prospect looks you up, would what they find help close them?"],
    ["B", "You need content that brings in clients.", "Views aren't the goal; enquiries are. Each client is worth a lot to you, so one new client a month from your content makes a real difference.", "If your content brought in one extra client a month, would that change your year?"],
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 py-28">
      <Reveal>
        <p className={`text-center text-[#e8590c] ${LABEL}`}>Casting</p>
        <h2 className={`mt-4 text-center text-[#141210] ${H2}`}>Two kinds of <em>founder</em></h2>
      </Reveal>
      <div className="mt-14 grid gap-5 md:grid-cols-2">
        {cards.map(([k, t, b, q], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <div className="h-full border-t-2 border-[#141210] pt-6">
              <p className={`${MONO} text-[11px] text-[#6b645a]`}>TYPE {k}</p>
              <h3 className={`${SERIF} mt-2 text-[34px] leading-[1.05] text-[#141210]`}>{t}</h3>
              <p className="mt-4 text-[15px] leading-relaxed text-[#6b645a]">{b}</p>
              <p className="mt-5 border-l-2 border-[#e8590c] pl-4 text-[15px] italic leading-relaxed text-[#141210]">Ask yourself: {q}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-12 text-center text-sm text-[#141210]/45">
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
    <section id="about" className="px-5 pb-10">
      <div ref={ref} className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl bg-[#0c0b0a] text-[#f2ede4] md:grid-cols-[1.1fr_1fr]">
        <div className="relative aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-[600px]">
          <motion.img style={{ y, scale: 1.14 }} src="/david.jpg" alt="David, founder of EarnedReach" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[45%_30%]" />
          {/* letterbox bars + camera overlay */}
          <div className="absolute inset-x-0 top-0 h-[9%] bg-[#0c0b0a]" />
          <div className="absolute inset-x-0 bottom-0 h-[9%] bg-[#0c0b0a]" />
          <div className={`absolute inset-x-5 top-[11%] flex justify-between text-[#f2ede4]/70 ${LABEL} !text-[10px]`}>
            <Rec />
            <Timecode start={1012} />
          </div>
          <p className={`absolute bottom-[11%] left-5 text-[#f2ede4]/70 ${LABEL} !text-[10px]`}>Dir. David · EarnedReach</p>
        </div>
        <div className="flex flex-col justify-center p-8 md:p-14">
          <p className={`text-[#e8590c] ${LABEL}`}>The director</p>
          <h2 className={`mt-4 ${H2} !text-[clamp(40px,5vw,64px)]`}>One filmmaker.<br /><em>Every</em> piece checked.</h2>
          <p className="mt-6 text-[16px] leading-relaxed text-[#f2ede4]/65">
            EarnedReach is run by David, a filmmaker. The cinematic eye came from the film-studio days. AI now handles the slow parts of the edit, so your content turns around fast. David still checks and signs off every piece, so you never approve an edit.
          </p>
          <p className={`${SERIF} mt-6 text-2xl italic text-[#f2ede4]`}>"Not every piece is meant to sell. Some get you the room money can't buy."</p>
        </div>
      </div>
    </section>
  );
}

function Offers() {
  return (
    <section className="mx-auto grid max-w-6xl gap-5 px-5 py-20 md:grid-cols-2">
      <Reveal>
        <div className="h-full rounded-2xl bg-[#141210] p-8 text-[#f2ede4]">
          <p className={`text-[#e8590c] ${LABEL}`}>Founding clients</p>
          <h3 className={`${SERIF} mt-3 text-5xl`}><em>2</em> spots left</h3>
          <p className="mt-4 text-[15px] leading-relaxed text-[#f2ede4]/60">
            We're taking on three founding clients, and one spot is taken. In return, you agree to a case study and a short testimonial video once the results are in. Minimum three months, because that's how long a real trend takes to show.
          </p>
          <div className="mt-7"><Btn href={BOOK} light>Apply for a spot</Btn></div>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="h-full rounded-2xl border border-[#141210]/15 p-8">
          <p className={`text-[#6b645a] ${LABEL}`}>Not ready for a call?</p>
          <h3 className={`${SERIF} mt-3 text-5xl text-[#141210]`}>Free <em>audit</em></h3>
          <p className="mt-4 text-[15px] leading-relaxed text-[#6b645a]">
            Send us your channel and we'll show you what's working and what to change. No call needed.
          </p>
          <div className="mt-7"><Btn href={AUDIT} ghost>Send your channel</Btn></div>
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
        <h2 className={`text-[#141210] ${H2}`}>Questions,<br /><em>answered.</em></h2>
        <p className="mt-4 text-[#6b645a]">Anything else? Book a call and ask directly.</p>
        <div className="mt-6"><Btn href={BOOK}>Book a call</Btn></div>
      </Reveal>
      <div className="border-t border-[#141210]/15">
        {FAQS.map(([q, a], i) => (
          <div key={q} className="border-b border-[#141210]/15">
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center gap-5 py-5 text-left text-[17px] text-[#141210]">
              <span className={`${MONO} text-[11px] ${open === i ? "text-[#e8590c]" : "text-[#141210]/35"}`}>{String(i + 1).padStart(2, "0")}</span>
              <span className="flex-1 font-medium">{q}</span>
              <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="text-2xl font-light text-[#141210]/35">+</motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-5 pl-11 text-[15px] leading-relaxed text-[#6b645a]">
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
    <section className="relative overflow-hidden bg-[#141210] px-5 py-36 text-center text-[#f2ede4]">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(232,89,12,0.16),transparent_65%)]" />
      <Reveal className="relative">
        <p className={`text-[#f2ede4]/40 ${LABEL}`}>Final scene</p>
        <h2 className={`${SERIF} mx-auto mt-5 max-w-4xl text-[clamp(52px,8vw,112px)] leading-[0.95] tracking-[-0.02em]`}>
          Your story,<br /><em className="text-[#e8590c]">seen.</em>
        </h2>
        <p className="mt-6 text-[#f2ede4]/55">Book a call and we'll work out whether EarnedReach fits.</p>
        <div className="mt-9"><Btn href={BOOK} light>Book a call</Btn></div>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#141210] px-5 pb-10 text-[#f2ede4]/45">
      <div className={`mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-[#f2ede4]/10 pt-8 sm:flex-row ${LABEL} !text-[10px]`}>
        <span>© 2026 EarnedReach · End of reel</span>
        <div className="flex gap-6">
          <a href="mailto:hello@earnedreach.org" className="hover:text-[#f2ede4]">hello@earnedreach.org</a>
          <a href="https://www.instagram.com/EarnedReach" target="_blank" rel="noopener noreferrer" className="hover:text-[#f2ede4]">Instagram</a>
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
    <div className="min-h-screen overflow-x-clip bg-[#f2ede4] font-[Inter,system-ui,sans-serif] text-[#141210] antialiased">
      <style>{`@keyframes er-marquee { to { transform: translateX(-50%); } }`}</style>
      {/* film grain over everything */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] opacity-[0.07] mix-blend-multiply" style={{ backgroundImage: GRAIN }} />
      <Nav />
      <main>
        <Hero />
        <FilmStrip />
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

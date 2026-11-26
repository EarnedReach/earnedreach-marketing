import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

// Public YouTube view counts on 29 Oct 2026 (hard-coded, refresh now and then).
// noThumb: the 387K video's thumbnail carries a slur, so it shows as a text tile.
const VIDEOS = [
  { id: "j6bBG2VwGbk", title: "you're ruining your life (and you know it)", views: "17K" },
  { id: "aXqGzPi9wNA", title: "you're working hard on the wrong thing", views: "8.8K" },
  { id: "yW1cTG3wzCQ", title: "you're broke because you're too smart", views: "387K", noThumb: true },
  { id: "cOL7PcCTLeY", title: "stop self sabotaging", views: "1.6K", before: true },
];
const yt = (id: string) => `https://www.youtube.com/watch?v=${id}`;

const Window = ({ title, children }: { title?: string; children: ReactNode }) => (
  <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b1020]/90 text-left shadow-[0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl">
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

function WatchPage() {
  const [main, ...rest] = VIDEOS;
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
            {rest.map((v) => (
              <a key={v.id} href={yt(v.id)} target="_blank" rel="noopener noreferrer" className="flex gap-2.5">
                {v.noThumb ? (
                  <span className="grid aspect-video w-[120px] shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[#3b6fff]/40 to-[#0b1020] text-lg font-bold text-white">{v.views}</span>
                ) : (
                  <img src={`/work/${v.id}.jpg`} alt="" className={`aspect-video w-[120px] shrink-0 rounded-lg object-cover ${v.before ? "opacity-50 grayscale" : ""}`} />
                )}
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[13px] font-medium leading-snug text-white">{v.title}</p>
                  <p className="mt-1 text-[11px] text-white/45">{v.before ? "Before EarnedReach · " : ""}{v.views} views</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </Window>
  );
}

// The watch-page mock with floating cards; tilts flat as it scrolls in, cards drift at different speeds.
export default function WatchShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [22, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.88, 1]);
  const { scrollYProgress: out } = useScroll({ target: ref, offset: ["start center", "end start"] });
  const upFast = useTransform(out, [0, 1], reduce ? [0, 0] : [0, -160]);
  const upSlow = useTransform(out, [0, 1], reduce ? [0, 0] : [0, -70]);

  return (
    <div ref={ref} className="relative mx-auto max-w-5xl [perspective:1600px]">
      <motion.div style={{ rotateX, scale, transformOrigin: "50% 0%" }}>
        <WatchPage />
      </motion.div>

      <motion.div style={{ y: upFast }} className="absolute -left-16 top-24 hidden w-60 xl:block">
        <Window title="Review · David">
          <div className="space-y-2.5 p-3.5 text-[12.5px] text-white/75">
            <p className="text-[11px] uppercase tracking-wider text-white/40">Signed off before it goes out</p>
            {["Long-form edit", "Title + cover", "Clips for every channel"].map((t) => (
              <div key={t} className="flex items-center gap-2"><Tick />{t}</div>
            ))}
          </div>
        </Window>
      </motion.div>

      <motion.div style={{ y: upSlow }} className="absolute -left-20 bottom-6 hidden w-56 xl:block">
        <Window title="You">
          <div className="p-3.5">
            <p className="text-3xl font-bold tracking-tight text-white">0</p>
            <p className="text-[12.5px] text-white/55">edits waiting for your approval</p>
          </div>
        </Window>
      </motion.div>

      <motion.div style={{ y: upFast }} className="absolute -right-16 bottom-20 hidden w-64 xl:block">
        <Window title="Packaging · before → after">
          <div className="space-y-1.5 p-3 text-[12px]">
            <div className="rounded-lg px-2.5 py-1.5 text-white/45 line-through decoration-white/20">stop self sabotaging</div>
            <div className="rounded-lg bg-[#3b6fff]/25 px-2.5 py-1.5 font-medium text-white ring-1 ring-[#3b6fff]/60">you're ruining your life (and you know it)</div>
          </div>
        </Window>
      </motion.div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { ArrowLeft, RotateCcw, TreePine } from "lucide-react";

const SCENES = 5;

const FLAKES = Array.from({ length: 36 }, (_, index) => ({
  left: `${(index * 29 + 7) % 100}%`,
  delay: `${-((index * 1.37) % 22)}s`,
  duration: `${14 + (index % 7) * 2.4}s`,
  size: 2 + (index % 4) * 1.4,
  opacity: 0.18 + (index % 6) * 0.09,
  blur: index % 5 === 0 ? 1.2 : 0,
}));

const SPARKS = Array.from({ length: 18 }, (_, i) => ({
  left: `${12 + (i * 47) % 76}%`,
  top: `${18 + (i * 31) % 64}%`,
  delay: `${(i * 0.7) % 5}s`,
  size: 2 + (i % 3),
}));

const SLIPS = [
  {
    kicker: "The quiet hours",
    front: "All those hours you spend studying, even when nobody's around to notice.",
    back: "I know you're putting in the work, even on the days when it feels like nobody sees it. And I hope you know it matters.",
  },
  {
    kicker: "The long middle",
    front: "Staying with it before there's any good news to show.",
    back: "That part is easy to call nothing. It isn't nothing.",
  },
  {
    kicker: "How far",
    front: "The days you feel like you haven't done enough.",
    back: "Even then, look back for a second. You've already come a long way.",
  },
];

/* Background soundtrack: replace public/music/background.mp3 with your song. */
class BackgroundMusic {
  private audio: HTMLAudioElement;
  private fadeFrame: number | null = null;
  private disposed = false;

  constructor() {
    this.audio = new Audio("/music/background.mp3");
    this.audio.loop = true;
    this.audio.preload = "auto";
    this.audio.volume = 0;
  }

  async start() {
    if (this.disposed || !this.audio.paused) return;

    this.audio.volume = 0;
    // Called directly from the Open button click to satisfy browser playback rules.
    await this.audio.play();
    this.fadeTo(0.18, 2000);
  }

  private fadeTo(target: number, duration: number) {
    if (this.fadeFrame !== null) {
      window.cancelAnimationFrame(this.fadeFrame);
      this.fadeFrame = null;
    }

    const from = this.audio.volume;
    const startedAt = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      this.audio.volume = from + (target - from) * progress;

      if (progress < 1) {
        this.fadeFrame = window.requestAnimationFrame(step);
      } else {
        this.fadeFrame = null;
      }
    };

    this.fadeFrame = window.requestAnimationFrame(step);
  }

  dispose() {
    this.disposed = true;
    if (this.fadeFrame !== null) {
      window.cancelAnimationFrame(this.fadeFrame);
      this.fadeFrame = null;
    }
    this.audio.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
  }
}

function Confetti({ active }: { active: boolean }) {
  const pieces = useRef(
    Array.from({ length: 28 }, (_, i) => ({
      id: i,
      x: 40 + ((i * 17) % 40),
      delay: (i % 8) * 0.05,
      duration: 1.6 + (i % 5) * 0.25,
      rot: (i * 47) % 360,
      color: ["#8d3d3b", "#b8924a", "#f4efe6", "#243f34", "#c45c5a"][i % 5],
      size: 5 + (i % 4) * 2,
    })),
  ).current;

  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.x}%`,
            top: "42%",
            width: p.size,
            height: p.size * 1.3,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            ["--rot" as string]: `${p.rot}deg`,
          }}
        />
      ))}
    </div>
  );
}

function Snow() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {FLAKES.map((flake, index) => (
        <span
          key={index}
          className="flake"
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            filter: flake.blur ? `blur(${flake.blur}px)` : undefined,
          }}
        />
      ))}
      <div className="glow-orb glow-1" />
      <div className="glow-orb glow-2" />
      <div className="glow-orb glow-3" />
    </div>
  );
}

function Gift({ open }: { open: boolean }) {
  return (
    <div className={clsx("gift", open && "is-open")} aria-hidden="true">
      <div className="gift-lid">
        <span className="ribbon-v" />
        <span className="bow" />
      </div>
      <div className="gift-base">
        <span className="ribbon-v" />
        <span className="ribbon-h" />
      </div>
      {open && <div className="gift-glow" />}
    </div>
  );
}

function scrollTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

export function ChristmasNote() {
  const [scene, setScene] = useState(0);
  const [flipped, setFlipped] = useState<number | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [opening, setOpening] = useState(false);
  const music = useRef<BackgroundMusic | null>(null);
  const cover = scene === 0;

  useEffect(() => {
    music.current = new BackgroundMusic();
    return () => {
      music.current?.dispose();
    };
  }, []);


  function go(next: number) {
    setScene(next);
    scrollTop();
  }

  function handleOpen() {
    // Start audio from the visitor's first tap/click so browser autoplay rules allow it.
    void music.current?.start().catch(() => undefined);
    setOpening(true);
    window.setTimeout(() => {
      go(1);
      setOpening(false);
    }, 620);
  }


  function restart() {
    setGiftOpen(false);
    setFlipped(null);
    go(0);
  }

  return (
    <div className="relative min-h-dvh bg-night text-cream">
      <Snow />
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 py-5 sm:px-6 sm:py-8">

        <article
          className={clsx(
            "relative flex flex-1 flex-col overflow-hidden rounded-card shadow-2xl transition-colors duration-500",
            cover ? "bg-forest text-cream" : "bg-cream text-ink",
            opening && "is-opening",
          )}
        >
          <div className="paper-grain pointer-events-none absolute inset-0 z-0 opacity-[0.35]" aria-hidden="true" />

          <div key={scene} className="scene-in relative z-10 flex flex-1 flex-col px-6 pt-5 pb-2 sm:px-10 sm:pt-8">
            {scene > 0 ? (
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => go(scene - 1)}
                  className="inline-flex min-h-11 items-center gap-1.5 font-body text-sm text-muted transition-opacity duration-150 hover:opacity-70"
                >
                  <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  Back
                </button>
                <span className="font-body text-xs tracking-widest text-muted uppercase">
                  {scene + 1} / {SCENES}
                </span>
              </div>
            ) : null}

            {scene === 0 ? <Cover onOpen={handleOpen} opening={opening} /> : null}
            {scene === 1 ? <Waiting onNext={() => go(2)} /> : null}
            {scene === 2 ? <Letter onNext={() => go(3)} /> : null}
            {scene === 3 ? (
              <Noticed flipped={flipped} onFlip={setFlipped} onNext={() => go(4)} />
            ) : null}
            {scene === 4 ? (
              <Wish open={giftOpen} onOpen={() => setGiftOpen(true)} onRestart={restart} />
            ) : null}
          </div>

          <nav className="relative z-10 mt-auto flex items-center justify-center px-2 pb-2" aria-label="Pages of the note">
            {Array.from({ length: SCENES }, (_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Page ${index + 1} of ${SCENES}`}
                aria-current={index === scene ? "page" : undefined}
                onClick={() => go(index)}
                className="flex size-11 items-center justify-center"
              >
                <span
                  className={clsx(
                    "block rounded-full transition-all duration-200",
                    index === scene ? "h-2 w-5" : "size-1.5",
                    cover
                      ? index === scene
                        ? "bg-cream"
                        : "bg-cream/35"
                      : index === scene
                        ? "bg-cranberry"
                        : "bg-line",
                  )}
                />
              </button>
            ))}
          </nav>
        </article>

        <p className="mt-4 text-center font-body text-sm text-cream/70">Merry Christmas.</p>
      </div>
    </div>
  );
}

function Cover({ onOpen, opening }: { onOpen: () => void; opening: boolean }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-8 text-center sm:py-14">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {SPARKS.map((s, i) => (
          <span
            key={i}
            className="spark"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>

      <p className="font-body text-xs tracking-widest uppercase text-cream/75">A little Christmas note</p>
      <span className="mt-5 block h-px w-10 bg-gold" aria-hidden="true" />
      <h1 className="mt-5 font-display text-6xl leading-none text-balance sm:text-7xl">Hey.</h1>
      <p className="mt-5 max-w-xs font-body text-xl leading-relaxed text-pretty text-cream/90">
        I have something to remind you of this Christmas.
      </p>
      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        className={clsx(
          "seal mt-8 flex size-28 flex-col items-center justify-center rounded-full border border-gold/80 bg-night/25 font-body text-cream transition-all duration-300 ease-out",
          opening ? "scale-90 opacity-60" : "active:scale-[0.96]",
        )}
      >
        <TreePine
          className={clsx("size-6 transition-transform duration-500", opening && "scale-125 rotate-12")}
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <span className="mt-1 text-xs tracking-widest uppercase">{opening ? "..." : "Open"}</span>
      </button>
      <p className="mt-8 max-w-xs font-body text-sm leading-relaxed text-cream/65">
        Not a speech. You can tease me about the website after you read it.
      </p>
    </div>
  );
}

function Waiting({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-1 flex-col py-4">
      <p className="font-body text-xs tracking-widest text-cranberry uppercase">Before anything else</p>
      <h2 className="mt-3 font-display text-4xl leading-tight text-balance sm:text-5xl">While you wait.</h2>
      <div className="mt-6 space-y-5 font-body text-lg leading-relaxed text-pretty">
        <p>I know sometimes it feels like everyone is moving ahead while you're still waiting for your turn.</p>
        <p>
          Wanting to be there too is allowed. I just hope you never mistake a different timeline for a failed one.
        </p>
      </div>
      <div className="mt-auto pt-8">
        <Primary onClick={onNext}>Keep reading</Primary>
      </div>
    </div>
  );
}

function Letter({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-1 flex-col py-2">
      <p className="font-body text-xs tracking-widest text-cranberry uppercase">A letter</p>
      <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Dear lil lady,</h2>
      <div className="mt-6 space-y-5 font-body text-lg leading-relaxed text-pretty">
        <p>I’m writing this down because I don’t want it to stay something I only think.</p>
        <p>This year doesn’t look like the one a lot of people around you are having. I know some days it stings more than you say.</p>
        <p>I know you’re working hard. The studying, the repeats, the days you showed up even when quitting would’ve been easier  all of that is real.</p>
        <p>You don’t have to be finished for me to believe in you. I think you’re going to land somewhere that fits a college that feels like a beginning, not a consolation. (Hopefully, CUSAT).</p>
        <p>If today is a heavy one, you’re in the middle. Not behind. Be a little kinder to yourself while you wait.</p>
        <p>And hey, don’t be so hard on yourself. Your time is coming, and I genuinely believe you’ll make it.</p>
      </div>
      <div className="mt-8 flex items-end justify-between gap-4 border-t border-line pt-5">
        <div>
          <p className="font-display text-xl italic text-cranberry">Merry Christmas</p>
          <p className="mt-1 font-body text-sm text-muted">from me</p>
        </div>
        <span className="flex size-16 flex-col items-center justify-center rounded-full border border-cranberry/50 font-display text-xs leading-tight tracking-widest text-cranberry uppercase">
          <span>for</span>
          <span>you</span>
        </span>
      </div>
      <div className="pt-8">
        <Primary onClick={onNext}>There’s a bit more</Primary>
      </div>
    </div>
  );
}

function Noticed({
  flipped,
  onFlip,
  onNext,
}: {
  flipped: number | null;
  onFlip: (index: number | null) => void;
  onNext: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col py-2">
      <p className="font-body text-xs tracking-widest text-cranberry uppercase">What I keep seeing</p>
      <h2 className="mt-3 font-display text-4xl leading-tight text-balance sm:text-5xl">The work nobody claps for.</h2>
      <p className="mt-3 font-body text-base text-muted">Tap a card. That's the part I mean.</p>
      <div className="mt-5 space-y-3">
        {SLIPS.map((slip, index) => {
          const open = flipped === index;
          return (
            <button
              key={slip.kicker}
              type="button"
              className="slip block w-full"
              aria-pressed={open}
              onClick={() => onFlip(open ? null : index)}
            >
              <span className={clsx("slip-inner", open && "is-flipped")}>
                <span className="slip-face">
                  <span className="font-body text-xs tracking-widest text-cranberry uppercase">{slip.kicker}</span>
                  <span className="font-display text-xl leading-snug text-balance">{slip.front}</span>
                </span>
                <span className="slip-face slip-back">
                  <span className="font-body text-xs tracking-widest text-cream/70 uppercase">{slip.kicker}</span>
                  <span className="font-display text-xl leading-snug text-balance text-cream">{slip.back}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="pt-8">
        <Primary onClick={onNext}>One last thing</Primary>
      </div>
    </div>
  );
}

function Wish({ open, onOpen, onRestart }: { open: boolean; onOpen: () => void; onRestart: () => void }) {
  return (
    <div className="relative flex flex-1 flex-col items-center py-4 text-center">
      <Confetti active={open} />
      <p className="font-body text-xs tracking-widest text-cranberry uppercase">The last page</p>
      <div className="relative mt-6">
        <Gift open={open} />
      </div>
      {!open ? (
        <>
          <h2 className="mt-6 max-w-sm font-display text-4xl leading-tight text-balance">One last thing.</h2>
          <p className="mt-3 max-w-xs font-body text-lg leading-relaxed text-pretty text-muted">
            A small wish, wrapped up so you have to actually take it.
          </p>
          <div className="mt-6 w-full">
            <Primary onClick={onOpen}>Unwrap it</Primary>
          </div>
        </>
      ) : (
        <div className="scene-in mt-6 max-w-md" role="status">
          <h2 className="font-display text-4xl leading-tight text-balance italic sm:text-5xl">Your story isn't late.</h2>
          <p className="mt-4 font-body text-lg leading-relaxed text-pretty">
            Your turn is coming. Until then, I hope you never stop believing in yourself.
          </p>
          <p className="mt-4 font-body text-lg leading-relaxed text-pretty">
            I'm seeing your hard work — even the part nobody else notices. I believe you'll get into a college where
            you can actually thrive.
          </p>
          <p className="mt-6 font-display text-3xl text-cranberry">Merry Christmas.</p>
          <button
            type="button"
            onClick={onRestart}
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 font-body text-sm text-muted"
          >
            <RotateCcw className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Read it from the start
          </button>
        </div>
      )}
    </div>
  );
}

function Primary({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-cranberry px-6 font-body text-base text-cream transition-transform duration-150 ease-out active:scale-[0.96]"
    >
      {children}
    </button>
  );
}

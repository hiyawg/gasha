"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/catalog";
import { Icon } from "./ui";

// A docked help panel with prepared answers to common questions.
// It does not call an AI model, so it costs nothing to run.

type Text = Record<Lang, string>;

const QA: { q: Text; a: Text }[] = [
  {
    q: { en: "Third-party or comprehensive?", am: "ሶስተኛ ወገን ወይስ ሙሉ መድን?" },
    a: {
      en: "Third-party cover is required by law for every vehicle and pays for damage or injury you cause to others. Comprehensive adds your own car: accidents, theft and fire. If your car is newer, on a loan or earns money every day, comprehensive is usually worth comparing.",
      am: "የሶስተኛ ወገን መድን ለእያንዳንዱ ተሽከርካሪ በሕግ ግዴታ ነው፤ በሌሎች ላይ ለሚያደርሱት ጉዳት ይከፍላል። ሙሉ መድን የራስዎን መኪና ይጨምራል፦ አደጋ፣ ስርቆትና እሳት። መኪናዎ አዲስ ከሆነ፣ በብድር ከሆነ ወይም በየቀኑ ገቢ የሚያስገኝ ከሆነ ሙሉ መድንን ማወዳደር ይመከራል።",
    },
  },
  {
    q: { en: "How do I compare policies?", am: "ፖሊሲዎችን እንዴት አወዳድራለሁ?" },
    a: {
      en: "Open Compare, enter your car's value or your family's ages, and press Show prices. The table puts every insurer side by side. Green marks the best value in each row, red marks what is not covered, and the box above it lists what you give up by choosing the cheapest.",
      am: "አወዳድር የሚለውን ይክፈቱ፣ የመኪናዎን ዋጋ ወይም የቤተሰብዎን ዕድሜ ያስገቡና ዋጋዎችን አሳይ ይጫኑ። ሰንጠረዡ ሁሉንም ድርጅቶች ጎን ለጎን ያሳያል። አረንጓዴ በእያንዳንዱ መስመር ምርጡን፣ ቀይ የማይሸፈነውን ያሳያል፤ ከላይ ያለው ሳጥን ዝቅተኛውን ዋጋ ሲመርጡ የሚያጡትን ይዘረዝራል።",
    },
  },
  {
    q: { en: "What happens after I send a request?", am: "ጥያቄ ከላክሁ በኋላ ምን ይሆናል?" },
    a: {
      en: "Each insurer you ticked gets your request in its portal and has 48 hours to send an official quote, or 5 days for business requests. Keep your request number: your tracking page shows who opened it, who quoted and who is late.",
      am: "የመረጧቸው ድርጅቶች ጥያቄዎን በመግቢያቸው ይቀበላሉ፤ ይፋዊ ዋጋ ለመላክ 48 ሰዓት አላቸው (ለድርጅቶች 5 ቀን)። የጥያቄ ቁጥርዎን ያስቀምጡ፦ የመከታተያ ገጽዎ ማን እንደከፈተ፣ ማን ዋጋ እንደላከና ማን እንደዘገየ ያሳያል።",
    },
  },
  {
    q: { en: "What happens after I choose a quote?", am: "ዋጋ ከመረጥኩ በኋላስ?" },
    a: {
      en: "The insurer you chose sees your choice in its portal and calls you. You pay the insurer directly, it may inspect the car first, and it issues your policy. Gasha never takes your money.",
      am: "የመረጡት ድርጅት ምርጫዎን በመግቢያው ያያል፤ በስልክ ያገኝዎታል። ክፍያውን በቀጥታ ለድርጅቱ ይፈጽማሉ፣ ድርጅቱ መኪናውን ሊመረምር ይችላል፣ ከዚያም ፖሊሲዎን ያወጣል። ጋሻ ገንዘብዎን አይቀበልም።",
    },
  },
  {
    q: { en: "Who sees my details?", am: "መረጃዬን ማን ያያል?" },
    a: {
      en: "Only the insurers you tick, and only so they can quote you. Gasha keeps your details to run your request and does not sell them or pass them to anyone else.",
      am: "እርስዎ የመረጧቸው ድርጅቶች ብቻ፣ ዋጋ እንዲሰጡዎት ብቻ። ጋሻ መረጃዎን ጥያቄዎን ለማስኬድ ብቻ ይይዛል፤ አይሸጥም፣ ለሌላም አያስተላልፍም።",
    },
  },
  {
    q: { en: "Are these real prices?", am: "እነዚህ እውነተኛ ዋጋዎች ናቸው?" },
    a: {
      en: "Not yet. This is a demo: the insurers, products and prices are samples. In the live service, estimates come from each insurer's published rates and the insurer confirms the final price in its quote.",
      am: "ገና አይደሉም። ይህ ሙከራ ነው፦ ድርጅቶቹ፣ ምርቶቹና ዋጋዎቹ ናሙናዎች ናቸው። በእውነተኛው አገልግሎት ግምቶቹ ከእያንዳንዱ ድርጅት የታተመ ተመን ይመጣሉ፤ የመጨረሻውን ዋጋ ድርጅቱ ያረጋግጣል።",
    },
  },
];

const greeting: Text = {
  en: "Hi, I'm the Gasha Assistant. I can explain insurance terms and how Gasha works. Pick a question below.",
  am: "ሰላም፣ እኔ የጋሻ ረዳት ነኝ። የመድን ቃላትንና ጋሻ እንዴት እንደሚሠራ ማስረዳት እችላለሁ። ከታች ጥያቄ ይምረጡ።",
};

const STORE = "gasha-assistant";

export function Assistant({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [thread, setThread] = useState<number[]>([]);
  const end = useRef<HTMLDivElement>(null);
  const am = lang === "am";

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORE);
    } catch {}
    setOpen(saved ? saved === "open" : window.matchMedia("(min-width: 1280px)").matches);
    const toggle = () => setOpen((o) => !o);
    window.addEventListener("gasha:assistant", toggle);
    return () => window.removeEventListener("gasha:assistant", toggle);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORE, open ? "open" : "closed");
    } catch {}
  }, [open]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [thread]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-4 z-30 hidden items-center gap-2 rounded-full bg-brand sm:inline-flex px-4 py-2.5 font-semibold text-white shadow-lg hover:bg-brand-dark"
      >
        <Icon name="chat" />
        {am ? "የጋሻ ረዳት" : "Gasha Assistant"}
      </button>
    );
  }

  return (
    <aside
      aria-label={am ? "የጋሻ ረዳት" : "Gasha Assistant"}
      className="fixed inset-y-0 right-0 z-30 flex w-full max-w-sm flex-col border-l border-line bg-card shadow-xl xl:sticky xl:top-[89px] xl:z-10 xl:h-[calc(100vh-89px)] xl:w-80 xl:shrink-0 xl:shadow-none"
    >
      <div className="flex h-11 items-center gap-2 border-b border-line px-3">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white">
          <Icon name="shield" className="h-3.5 w-3.5" />
        </span>
        <h2 className="flex-1 font-bold">{am ? "የጋሻ ረዳት" : "Gasha Assistant"}</h2>
        <button onClick={() => setOpen(false)} className="rounded p-1 text-ink-soft hover:bg-canvas hover:text-ink" aria-label={am ? "ዝጋ" : "Close"}>
          <Icon name="close" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="grid gap-3">
          <Bubble>{greeting[lang]}</Bubble>
          {thread.map((i, n) => (
            <div key={n} className="grid gap-3">
              <p className="ml-10 justify-self-end rounded-lg rounded-br-sm bg-brand px-3 py-2 text-white">{QA[i].q[lang]}</p>
              <Bubble>{QA[i].a[lang]}</Bubble>
            </div>
          ))}
          <div ref={end} />
        </div>
      </div>

      <div className="border-t border-line p-3">
        <p className="mb-2 text-[12px] text-ink-soft">{am ? "ጥያቄ ይምረጡ" : "Choose a question"}</p>
        <div className="flex flex-wrap gap-1.5">
          {QA.map((qa, i) => (
            <button
              key={qa.q.en}
              onClick={() => setThread((t) => [...t, i])}
              className="rounded-full border border-line-strong px-3 py-1 text-left text-[13px] text-brand hover:border-brand hover:bg-brand-soft"
            >
              {qa.q[lang]}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
        <Icon name="shield" className="h-4 w-4" />
      </span>
      <p className="rounded-lg rounded-tl-sm bg-[#f1f3f6] px-3 py-2">{children}</p>
    </div>
  );
}

export function AssistantToggle({ label }: { label: string }) {
  return (
    <button
      onClick={() => window.dispatchEvent(new Event("gasha:assistant"))}
      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-canvas hover:text-brand"
      aria-label={label}
      title={label}
    >
      <Icon name="help" className="h-5 w-5" />
    </button>
  );
}

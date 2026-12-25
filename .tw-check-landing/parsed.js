"use strict";
import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Download,
  LayoutList,
  Moon,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Table2,
  Timer
} from "lucide-react";
import { CadenceLogo } from "../components/BrandLogo";
import { MomentumRing } from "../components/MomentumRing";
import { PwaInstallModal } from "../components/PwaInstallModal";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { useIsMobileViewport } from "../hooks/useMediaQuery";
import { usePwaInstall } from "../hooks/usePwaInstall";
const INITIAL_PREVIEW_TASKS = [
  {
    id: "p1",
    title: "Polish mobile drag-and-drop feel",
    due: "Today",
    priority: "Medium",
    done: false
  },
  {
    id: "p2",
    title: "Audit Row Level Security rules",
    due: "Tomorrow",
    priority: "High",
    done: false
  },
  {
    id: "p3",
    title: "Ship installable PWA manifest & icons",
    due: "Done",
    priority: "Low",
    done: true
  }
];
const PRIORITY_PILL = {
  High: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
  Medium: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
  Low: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30"
};
export function LandingPage() {
  const { user, loading } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const pwa = usePwaInstall();
  const isMobile = useIsMobileViewport();
  const [demoTasks, setDemoTasks] = useState(INITIAL_PREVIEW_TASKS);
  const [previewMode, setPreviewMode] = useState("list");
  const [installModalOpen, setInstallModalOpen] = useState(false);
  if (!loading && user) {
    return /* @__PURE__ */ jsx(Navigate, { to: "/app", replace: true });
  }
  const openCount = demoTasks.filter((t) => !t.done).length;
  const doneCount = demoTasks.filter((t) => t.done).length;
  const toggleDemoTask = (id) => {
    setDemoTasks(
      (prev) => prev.map((t) => t.id === id ? { ...t, done: !t.done } : t)
    );
  };
  const handleInstallClick = async () => {
    const outcome = await pwa.promptInstall();
    if (outcome === "accepted") {
      showToast("Cadence installed to your device!", { tone: "success" });
    } else if (outcome === "ios-guide" || outcome === "manual") {
      setInstallModalOpen(true);
    }
  };
  return /* @__PURE__ */ jsxs("div", { className: "antigravity-mesh relative min-h-dvh overflow-x-clip text-slate-900 dark:text-slate-100", children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        "aria-hidden": "true",
        className: "animate-aurora pointer-events-none fixed -top-24 left-[8%] h-[17rem] w-[17rem] rounded-full bg-indigo-500/15 blur-3xl sm:-top-28 sm:left-[12%] sm:h-[28rem] sm:w-[28rem] dark:bg-indigo-500/22"
      }
    ),
    /* @__PURE__ */ jsx(
      "div",
      {
        "aria-hidden": "true",
        className: "animate-aurora-slow pointer-events-none fixed right-[6%] top-[30%] h-[15rem] w-[15rem] rounded-full bg-sky-400/15 blur-3xl sm:right-[10%] sm:top-[28%] sm:h-[26rem] sm:w-[26rem] dark:bg-sky-500/16"
      }
    ),
    /* @__PURE__ */ jsx("header", { className: "sticky top-0 z-40 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))] sm:pl-6 sm:pr-6 sm:pt-4", children: /* @__PURE__ */ jsxs(
      "nav",
      {
        "aria-label": "Primary navigation",
        className: "glass-surface mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-2xl border border-white/70 px-3 py-2 shadow-sm sm:px-5 sm:py-2.5 dark:border-white/10",
        children: [
          /* @__PURE__ */ jsx(Link, { to: "/", className: "shrink-0", "aria-label": "Cadence home", children: /* @__PURE__ */ jsx(CadenceLogo, { size: 32, showWordmark: !isMobile }) }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 sm:gap-2.5", children: [
            !pwa.isInstalled && /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: handleInstallClick,
                "aria-label": "Install Cadence app",
                className: "touch-target inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/70 text-xs font-semibold text-slate-700 transition hover:bg-white sm:h-auto sm:w-auto sm:px-3 sm:py-1.5 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10",
                children: [
                  /* @__PURE__ */ jsx(Download, { className: "h-4.5 w-4.5 shrink-0 sm:h-3.5 sm:w-3.5", "aria-hidden": "true" }),
                  /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "Install app" })
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: toggleTheme,
                "aria-label": `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`,
                className: "touch-target flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-900 sm:h-9 sm:w-9 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white",
                children: resolvedTheme === "dark" ? /* @__PURE__ */ jsx(Sun, { className: "h-4.5 w-4.5 sm:h-4 sm:w-4", "aria-hidden": "true" }) : /* @__PURE__ */ jsx(Moon, { className: "h-4.5 w-4.5 sm:h-4 sm:w-4", "aria-hidden": "true" })
              }
            ),
            /* @__PURE__ */ jsx(
              Link,
              {
                to: "/login",
                className: "hidden rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200/60 hover:text-slate-900 sm:block dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white",
                children: "Log in"
              }
            ),
            /* @__PURE__ */ jsxs(
              Link,
              {
                to: "/signup",
                className: "touch-target inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98] sm:min-h-0 dark:bg-indigo-500 dark:hover:bg-indigo-400",
                children: [
                  /* @__PURE__ */ jsx("span", { children: "Get started" }),
                  /* @__PURE__ */ jsx(ArrowRight, { className: "hidden h-3.5 w-3.5 sm:inline", "aria-hidden": "true" })
                ]
              }
            )
          ] })
        ]
      }
    ) }),
    /* @__PURE__ */ jsxs("main", { className: "relative z-10 mx-auto max-w-6xl pb-14 pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-10 sm:pb-16 sm:pl-8 sm:pr-8 sm:pt-20", children: [
      /* @__PURE__ */ jsxs("section", { className: "grid items-center gap-10 sm:gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14", children: [
        /* @__PURE__ */ jsxs("div", { className: "animate-float-in", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-indigo-700 shadow-2xs backdrop-blur-md sm:mb-5 sm:px-3.5 sm:text-xs dark:border-indigo-400/25 dark:bg-indigo-500/12 dark:text-indigo-200", children: [
            /* @__PURE__ */ jsx(Sparkles, { className: "h-3.5 w-3.5 shrink-0", "aria-hidden": "true" }),
            "Thoughtfully crafted for calm momentum"
          ] }),
          /* @__PURE__ */ jsxs("h1", { className: "font-display text-balance text-[2rem] font-extrabold leading-[1.1] tracking-tight text-slate-900 min-[390px]:text-4xl sm:text-wrap sm:text-5xl sm:leading-[1.06] xl:text-6xl dark:text-white", children: [
            "Your tasks, in perfect",
            " ",
            /* @__PURE__ */ jsx("span", { className: "bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-sky-300 dark:to-violet-300", children: "cadence." })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:mt-5 sm:text-lg dark:text-slate-300", children: "A calm, cloud-synced to-do workspace with tactile drag-and-drop across List and Table views, smart due dates, and a distraction-free Focus Mode \u2014 installable on desktop, iOS, and Android." }),
          /* @__PURE__ */ jsxs("div", { className: "mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center", children: [
            /* @__PURE__ */ jsxs(
              Link,
              {
                to: "/signup",
                className: "group inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-slate-800 active:scale-[0.98] sm:min-h-0 sm:w-auto dark:bg-indigo-500 dark:shadow-indigo-500/25 dark:hover:bg-indigo-400",
                children: [
                  "Get started free",
                  /* @__PURE__ */ jsx(
                    ArrowRight,
                    {
                      className: "h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5",
                      "aria-hidden": "true"
                    }
                  )
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              Link,
              {
                to: "/login",
                className: "glass-surface inline-flex min-h-13 w-full items-center justify-center rounded-2xl border border-slate-200/90 px-6 py-3.5 text-sm font-bold text-slate-800 shadow-xs transition hover:bg-white active:scale-[0.98] sm:min-h-0 sm:w-auto dark:border-white/15 dark:text-white dark:hover:bg-white/10",
                children: "Log in"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-6 flex flex-col gap-2 text-xs font-medium text-slate-500 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2 dark:text-slate-400", children: [
            /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsx(ShieldCheck, { className: "h-4 w-4 shrink-0 text-emerald-500", "aria-hidden": "true" }),
              "RLS-isolated user accounts"
            ] }),
            /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsx(Smartphone, { className: "h-4 w-4 shrink-0 text-indigo-500", "aria-hidden": "true" }),
              "Installable PWA on phone & desktop"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "animate-float-in", children: /* @__PURE__ */ jsxs("div", { className: "glass-card rounded-3xl border border-white/80 p-4 sm:p-6 dark:border-white/10", children: [
          /* @__PURE__ */ jsxs("div", { className: "mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-3", children: [
              /* @__PURE__ */ jsx(MomentumRing, { openCount, doneCount, accentColor: "#6366F1", size: 48 }),
              /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
                  /* @__PURE__ */ jsx("span", { className: "h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-500" }),
                  /* @__PURE__ */ jsx("h2", { className: "font-display truncate text-base font-bold text-slate-900 dark:text-white", children: "Product Launch" })
                ] }),
                /* @__PURE__ */ jsxs("p", { className: "tabular-nums text-xs font-medium text-slate-500 dark:text-slate-400", children: [
                  openCount,
                  " open \xB7 ",
                  doneCount,
                  " completed"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs(
              "div",
              {
                role: "group",
                "aria-label": "Preview layout mode",
                className: "inline-flex w-full rounded-xl bg-slate-200/65 p-1 sm:w-auto dark:bg-white/10",
                children: [
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => setPreviewMode("list"),
                      "aria-pressed": previewMode === "list",
                      className: `inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold transition sm:min-h-0 sm:flex-initial sm:gap-1 sm:py-1 sm:text-xs ${previewMode === "list" ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
                      children: [
                        /* @__PURE__ */ jsx(LayoutList, { className: "h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5", "aria-hidden": "true" }),
                        "List"
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => setPreviewMode("table"),
                      "aria-pressed": previewMode === "table",
                      className: `inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold transition sm:min-h-0 sm:flex-initial sm:gap-1 sm:py-1 sm:text-xs ${previewMode === "table" ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white" : "text-slate-600 dark:text-slate-400"}`,
                      children: [
                        /* @__PURE__ */ jsx(Table2, { className: "h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5", "aria-hidden": "true" }),
                        "Table"
                      ]
                    }
                  )
                ]
              }
            )
          ] }),
          previewMode === "list" ? /* @__PURE__ */ jsx("div", { className: "space-y-2.5", children: demoTasks.map((task) => /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => toggleDemoTask(task.id),
              className: `flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition sm:py-3 ${task.done ? "border-transparent bg-slate-100/75 opacity-75 dark:bg-white/[0.04]" : "border-slate-200/80 bg-white/90 shadow-2xs hover:border-indigo-300 dark:border-white/10 dark:bg-slate-800/75"}`,
              children: [
                /* @__PURE__ */ jsx(
                  "span",
                  {
                    className: `flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition sm:h-5 sm:w-5 ${task.done ? "animate-check-pop border-emerald-500 bg-emerald-500 text-white" : task.priority === "High" ? "border-rose-400" : "border-indigo-400/70"}`,
                    children: task.done && /* @__PURE__ */ jsx(Check, { className: "h-3.5 w-3.5 stroke-[3] sm:h-3 sm:w-3" })
                  }
                ),
                /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3", children: [
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      className: `min-w-0 break-words text-sm font-medium sm:truncate ${task.done ? "text-slate-400 line-through dark:text-slate-500" : "text-slate-800 dark:text-slate-100"}`,
                      children: task.title
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      className: `shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${task.done ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : PRIORITY_PILL[task.priority]}`,
                      children: task.done ? "Done" : task.due
                    }
                  )
                ] })
              ]
            },
            task.id
          )) }) : /* @__PURE__ */ jsxs("div", { className: "overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/10", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 border-b border-slate-200/70 bg-slate-50/90 px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:hidden dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400", children: [
              /* @__PURE__ */ jsx("span", { children: "Task" }),
              /* @__PURE__ */ jsx("span", { children: "Priority \xB7 Due" })
            ] }),
            /* @__PURE__ */ jsx("ul", { className: "divide-y divide-slate-100 sm:hidden dark:divide-white/5", children: demoTasks.map((task) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                onClick: () => toggleDemoTask(task.id),
                className: "flex w-full flex-col items-start gap-2 bg-white/80 px-3.5 py-3 text-left transition active:bg-indigo-50/60 dark:bg-slate-800/50 dark:active:bg-white/5",
                children: [
                  /* @__PURE__ */ jsx(
                    "span",
                    {
                      className: `break-words text-sm font-medium ${task.done ? "text-slate-400 line-through dark:text-slate-500" : "text-slate-800 dark:text-slate-100"}`,
                      children: task.title
                    }
                  ),
                  /* @__PURE__ */ jsxs("span", { className: "flex flex-wrap items-center gap-2", children: [
                    /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: `rounded-full px-2 py-0.5 text-[11px] font-semibold ${PRIORITY_PILL[task.priority]}`,
                        children: task.priority
                      }
                    ),
                    /* @__PURE__ */ jsx("span", { className: "text-[11px] font-medium text-slate-500 dark:text-slate-400", children: task.done ? "Done" : task.due })
                  ] })
                ]
              }
            ) }, task.id)) }),
            /* @__PURE__ */ jsxs("table", { className: "hidden w-full border-collapse text-left text-xs sm:table", children: [
              /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { className: "border-b border-slate-200/70 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400", children: [
                /* @__PURE__ */ jsx("th", { className: "px-3 py-2.5", children: "Task" }),
                /* @__PURE__ */ jsx("th", { className: "px-3 py-2.5", children: "Priority" }),
                /* @__PURE__ */ jsx("th", { className: "px-3 py-2.5 text-right", children: "Due" })
              ] }) }),
              /* @__PURE__ */ jsx("tbody", { children: demoTasks.map((task) => /* @__PURE__ */ jsxs(
                "tr",
                {
                  onClick: () => toggleDemoTask(task.id),
                  className: "cursor-pointer border-b border-slate-100 bg-white/80 transition last:border-b-0 hover:bg-indigo-50/40 dark:border-white/5 dark:bg-slate-800/50 dark:hover:bg-white/5",
                  children: [
                    /* @__PURE__ */ jsx("td", { className: "px-3 py-3 font-medium", children: /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: task.done ? "text-slate-400 line-through dark:text-slate-500" : "text-slate-800 dark:text-slate-100",
                        children: task.title
                      }
                    ) }),
                    /* @__PURE__ */ jsx("td", { className: "px-3 py-3", children: /* @__PURE__ */ jsx("span", { className: `rounded-full px-2 py-0.5 text-[10px] font-semibold ${PRIORITY_PILL[task.priority]}`, children: task.priority }) }),
                    /* @__PURE__ */ jsx("td", { className: "px-3 py-3 text-right text-slate-500 dark:text-slate-400", children: task.done ? "Done" : task.due })
                  ]
                },
                task.id
              )) })
            ] })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mt-3.5 text-balance text-center text-[11px] font-medium text-slate-400 sm:mt-4 dark:text-slate-500", children: "Interactive preview \u2014 try ticking a task or switching to Table view" })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs("section", { className: "mt-16 sm:mt-24", "aria-labelledby": "features-heading", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-8 max-w-2xl sm:mb-10", children: [
          /* @__PURE__ */ jsx(
            "h2",
            {
              id: "features-heading",
              className: "font-display text-balance text-2xl font-extrabold tracking-tight text-slate-900 sm:text-wrap sm:text-3xl dark:text-white",
              children: "Simple on the surface. Effortless underneath."
            }
          ),
          /* @__PURE__ */ jsx("p", { className: "mt-2 text-[15px] text-slate-600 sm:text-base dark:text-slate-300", children: "Every detail \u2014 from keyboard shortcuts to mobile swipe gestures \u2014 is built to keep you moving without clutter." })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid gap-4 sm:gap-5 md:grid-cols-3", children: [
          /* @__PURE__ */ jsxs("article", { className: "glass-card rounded-3xl border border-white/80 p-5 transition hover:-translate-y-0.5 sm:p-6 dark:border-white/10", children: [
            /* @__PURE__ */ jsx("div", { className: "mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300", children: /* @__PURE__ */ jsx(Table2, { className: "h-5 w-5", "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsx("h3", { className: "font-display text-lg font-bold text-slate-900 dark:text-white", children: "List & Table drag-and-drop" }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 text-[15px] leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300", children: "Reshuffle tasks smoothly on desktop and mobile with dedicated touch handles. Switch between calm List view and sortable Table view anytime." })
          ] }),
          /* @__PURE__ */ jsxs("article", { className: "glass-card rounded-3xl border border-white/80 p-5 transition hover:-translate-y-0.5 sm:p-6 dark:border-white/10", children: [
            /* @__PURE__ */ jsx("div", { className: "mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300", children: /* @__PURE__ */ jsx(Timer, { className: "h-5 w-5", "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsx("h3", { className: "font-display text-lg font-bold text-slate-900 dark:text-white", children: "Zen Focus Mode & Momentum" }),
            /* @__PURE__ */ jsxs("p", { className: "mt-2 text-[15px] leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300", children: [
              "Press ",
              /* @__PURE__ */ jsx("kbd", { className: "rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[11px] dark:bg-white/10", children: "F" }),
              " ",
              "to spotlight one task with a built-in flow timer, or watch your live Momentum Ring fill as you complete items."
            ] })
          ] }),
          /* @__PURE__ */ jsxs("article", { className: "glass-card rounded-3xl border border-white/80 p-5 transition hover:-translate-y-0.5 sm:p-6 dark:border-white/10", children: [
            /* @__PURE__ */ jsx("div", { className: "mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300", children: /* @__PURE__ */ jsx(ShieldCheck, { className: "h-5 w-5", "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsx("h3", { className: "font-display text-lg font-bold text-slate-900 dark:text-white", children: "Private sync & installable PWA" }),
            /* @__PURE__ */ jsx("p", { className: "mt-2 text-[15px] leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300", children: "Backed by Supabase Postgres with strict Row Level Security so your lists are yours alone \u2014 synced across every device and installable from your browser." })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "glass-card mt-8 flex flex-col items-start justify-between gap-5 rounded-3xl border border-indigo-200/70 p-6 sm:mt-10 sm:flex-row sm:items-center sm:gap-6 sm:p-9 dark:border-indigo-400/20", children: [
          /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx("h3", { className: "font-display text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white", children: "Ready to find your cadence?" }),
            /* @__PURE__ */ jsx("p", { className: "mt-1.5 text-[15px] text-slate-600 sm:mt-1 sm:text-sm dark:text-slate-300", children: "Create a free account in seconds and start organizing across all your devices." })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center", children: [
            /* @__PURE__ */ jsxs(
              Link,
              {
                to: "/signup",
                className: "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 active:scale-[0.98] sm:min-h-0 sm:w-auto dark:bg-indigo-500 dark:hover:bg-indigo-400",
                children: [
                  "Create free account",
                  /* @__PURE__ */ jsx(ArrowRight, { className: "h-4 w-4 shrink-0", "aria-hidden": "true" })
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              Link,
              {
                to: "/login",
                className: "inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-slate-300/80 bg-white/80 px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-white active:scale-[0.98] sm:min-h-0 sm:w-auto dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10",
                children: "Log in"
              }
            )
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx("footer", { className: "relative z-10 border-t border-slate-200/70 pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-6 dark:border-white/8", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row sm:gap-2 dark:text-slate-400", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-wrap items-center justify-center gap-x-2 gap-y-1", children: [
        /* @__PURE__ */ jsx(CadenceLogo, { size: 20 }),
        /* @__PURE__ */ jsx("span", { className: "font-semibold text-slate-700 dark:text-slate-200", children: "Cadence" }),
        /* @__PURE__ */ jsx("span", { children: "\xB7 Calm task workspace" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1 sm:gap-4", children: [
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/login",
            className: "inline-flex min-h-11 items-center rounded-lg px-3 hover:text-slate-900 sm:min-h-0 sm:px-0 dark:hover:text-white",
            children: "Log in"
          }
        ),
        /* @__PURE__ */ jsx(
          Link,
          {
            to: "/signup",
            className: "inline-flex min-h-11 items-center rounded-lg px-3 hover:text-slate-900 sm:min-h-0 sm:px-0 dark:hover:text-white",
            children: "Sign up"
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(
      PwaInstallModal,
      {
        open: installModalOpen,
        isIos: pwa.isIos,
        onClose: () => setInstallModalOpen(false)
      }
    )
  ] });
}

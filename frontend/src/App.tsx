import React, { useEffect, useRef, useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://linuxrnd.centralindia.cloudapp.azure.com:8000";

type PredictionResponse = {
  tags: string[];
};

type PredictionEntry = {
  id: string;
  title: string;
  body: string;
  topK: number;
  tags: string[];
  createdAt: string; // ISO string
};

type Theme = "light" | "dark";

const HISTORY_STORAGE_KEY = "tagPredictorHistory";
const THEME_STORAGE_KEY = "tagPredictorTheme";

const SAMPLE_TITLE = "ASP.NET Site Maps";
const SAMPLE_BODY = `Has anyone got experience creating SQL-based ASP.NET site-map providers?

I've got the default XML file web.sitemap working properly with my Menu and SiteMapPath controls, but I'll need a way for the users of my site to create and modify pages dynamically.

I need to tie page viewing permissions into the standard ASP.NET membership system as well.`;

function loadInitialTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return "dark";
}

function loadInitialHistory(): PredictionEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as PredictionEntry[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

function App() {
  const [theme, setTheme] = useState<Theme>(() => loadInitialTheme());
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [topK, setTopK] = useState<number>(5);
  const [tags, setTags] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<PredictionEntry[]>(() =>
    loadInitialHistory()
  );
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Persist theme
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme]);

  // Persist history
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    }
  }, [history]);

  // Auto-resize textarea on content change
  const resizeTextarea = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  useEffect(() => {
    resizeTextarea();
  }, [body]);

  const handleThemeToggle = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleUseSample = () => {
    setTitle(SAMPLE_TITLE);
    setBody(SAMPLE_BODY);
  };

  const handleClear = () => {
    setTitle("");
    setBody("");
    setTopK(5);
    setTags(null);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setTags(null);

    if (!title.trim() && !body.trim()) {
      setError("Please enter a title or body before predicting tags.");
      return;
    }

    try{
      setLoading(true);

      const payload = {
        title: title.trim(),
        body: body.trim(),
        top_k: topK,
      };

      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const msg = await response.text();
        throw new Error(msg || `Request failed with status ${response.status}`);
      }

      const data = (await response.json()) as PredictionResponse;
      const newTags = data.tags || [];
      setTags(newTags);

      const entry: PredictionEntry = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        title: title.trim(),
        body: body.trim(),
        topK,
        tags: newTags,
        createdAt: new Date().toISOString(),
      };

      setHistory((prev) => [entry, ...prev].slice(0, 20)); // keep last 20
    } catch (err: any) {
      console.error(err);
      setError(
        err?.message ||
          "Something went wrong while calling the prediction API."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleHistoryClick = (entry: PredictionEntry) => {
    setTitle(entry.title);
    setBody(entry.body);
    setTopK(entry.topK);
    setTags(entry.tags);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const isDark = theme === "dark";

  const rootClasses = [
    "min-h-screen",
    "w-full",
    "flex",
    "items-stretch",
    isDark ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-900",
  ].join(" ");

  const cardClasses = [
    "w-full",
    "max-w-4xl",
    "rounded-2xl",
    "shadow-2xl",
    "backdrop-blur-md",
    "px-5",
    "py-6",
    "md:px-8",
    "md:py-8",
    isDark
      ? "bg-slate-950/60 border border-slate-800"
      : "bg-white border border-slate-200",
  ].join(" ");

  const inputBaseClasses =
    "w-full rounded-lg border px-3 py-2 text-sm md:text-base outline-none ring-0 transition";
  const inputThemeClasses = isDark
    ? "border-slate-700 bg-slate-900/70 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/40 text-slate-100 placeholder:text-slate-500"
    : "border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 text-slate-900 placeholder:text-slate-400";

  return (
    <div className={rootClasses}>
      {/* Main content */}
      <main className="flex-1 flex justify-center px-4 py-6 md:py-10">
        <div className={cardClasses}>
          {/* Top navbar */}
          <header className="mb-6 md:mb-8 border-b border-slate-700/40 pb-4 flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold tracking-tight flex items-center gap-2">
                Tag Predictor
                <span className="text-xs font-normal px-2 py-0.5 rounded-full border border-slate-500/50 uppercase tracking-wide">
                  ML
                </span>
              </h1>
              <p
                className={
                  "mt-2 text-sm md:text-[0.95rem]" +
                  " " +
                  (isDark ? "text-slate-300" : "text-slate-600")
                }
              >
                Enter a question or post (title + body), and this app will call
                your API to predict the most relevant tags.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Sample button */}
              <button
                type="button"
                onClick={handleUseSample}
                className={
                  "hidden sm:inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-medium transition" +
                  " " +
                  (isDark
                    ? "border-slate-600 bg-slate-900 hover:bg-slate-800"
                    : "border-slate-300 bg-slate-50 hover:bg-slate-100")
                }
              >
                Use example
              </button>

              {/* Theme toggle */}
              <button
                type="button"
                onClick={handleThemeToggle}
                className={
                  "inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium transition border" +
                  " " +
                  (isDark
                    ? "border-slate-600 bg-slate-900 hover:bg-slate-800"
                    : "border-slate-300 bg-slate-100 hover:bg-slate-200")
                }
                aria-label="Toggle light/dark mode"
              >
                <span className="mr-2">
                  {isDark ? "Dark mode" : "Light mode"}
                </span>
                <span className="inline-flex h-4 w-8 items-center rounded-full bg-slate-500/60 relative">
                  <span
                    className={
                      "absolute h-3 w-3 rounded-full bg-white shadow transform transition-transform" +
                      (isDark ? " translate-x-1" : " translate-x-4")
                    }
                  />
                </span>
              </button>
            </div>
          </header>

          {/* Layout: form + history */}
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
            {/* Form + results */}
            <section className="flex-1 space-y-4 md:space-y-5">
              <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
                {/* Title */}
                <div>
                  <label
                    htmlFor="title"
                    className={
                      "block text-xs font-medium uppercase tracking-wide mb-1.5" +
                      " " +
                      (isDark ? "text-slate-300" : "text-slate-700")
                    }
                  >
                    Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    className={inputBaseClasses + " " + inputThemeClasses}
                    placeholder="Enter title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                {/* Body */}
                <div>
                  <label
                    htmlFor="body"
                    className={
                      "block text-xs font-medium uppercase tracking-wide mb-1.5" +
                      " " +
                      (isDark ? "text-slate-300" : "text-slate-700")
                    }
                  >
                    Body
                  </label>
                  <textarea
                    id="body"
                    ref={textareaRef}
                    rows={6}
                    className={
                      inputBaseClasses +
                      " " +
                      inputThemeClasses +
                      " resize-none overflow-hidden"
                    }
                    placeholder= "Enter body"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  />
                </div>

                {/* Controls */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-3">
                    <div>
                      <label
                        htmlFor="topK"
                        className={
                          "block text-xs font-medium uppercase tracking-wide mb-1.5" +
                          " " +
                          (isDark ? "text-slate-300" : "text-slate-700")
                        }
                      >
                        Top K tags
                      </label>
                      <input
                        id="topK"
                        type="number"
                        min={1}
                        max={20}
                        className={
                          "w-24 rounded-lg border px-3 py-2 text-sm outline-none ring-0 transition " +
                          (isDark
                            ? "border-slate-700 bg-slate-900/70 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/40 text-slate-100"
                            : "border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 text-slate-900")
                        }
                        value={topK}
                        onChange={(e) =>
                          setTopK(Math.max(1, Number(e.target.value) || 1))
                        }
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleClear}
                      className={
                        "inline-flex items-center rounded-lg px-3 py-2 text-xs font-medium transition border mt-5" +
                        " " +
                        (isDark
                          ? "border-slate-600 text-slate-200 hover:bg-slate-800"
                          : "border-slate-300 text-slate-700 hover:bg-slate-100")
                      }
                    >
                      Clear
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className={
                      "inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm md:text-base font-medium text-white shadow-lg transition " +
                      (loading
                        ? "bg-slate-500 cursor-wait shadow-slate-500/20"
                        : "bg-blue-500 hover:bg-blue-600 shadow-blue-500/30")
                    }
                  >
                    {loading ? "Predicting..." : "Predict Tags"}
                  </button>
                </div>
              </form>

              {/* Error */}
              {error && (
                <div
                  className={
                    "mt-2 rounded-lg border px-3 py-2 text-sm " +
                    (isDark
                      ? "border-red-500/40 bg-red-500/10 text-red-200"
                      : "border-red-400 bg-red-50 text-red-700")
                  }
                >
                  {error}
                </div>
              )}

              {/* Tags */}
              {tags && (
                <section className="mt-4">
                  <h2
                    className={
                      "text-sm md:text-base font-medium mb-2 " +
                      (isDark ? "text-slate-100" : "text-slate-800")
                    }
                  >
                    Predicted Tags
                  </h2>
                  {tags.length === 0 ? (
                    <p
                      className={
                        "text-sm " +
                        (isDark ? "text-slate-300" : "text-slate-600")
                      }
                    >
                      No tags were predicted.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className={
                            "inline-flex items-center rounded-full border px-3 py-1 text-xs md:text-sm font-medium " +
                            (isDark
                              ? "border-blue-500/40 bg-blue-500/10 text-blue-200"
                              : "border-blue-400 bg-blue-50 text-blue-700")
                          }
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* API info footer */}
              <footer
                className={
                  "mt-6 border-t pt-3 text-xs flex flex-col gap-1 md:flex-row md:items-center md:justify-between " +
                  (isDark
                    ? "border-slate-800 text-slate-400"
                    : "border-slate-200 text-slate-500")
                }
              >
                <span>API base URL: {API_BASE_URL}</span>
                <span>Endpoint: /predict</span>
              </footer>
            </section>

            {/* History sidebar */}
            <aside
              className={
                "w-full lg:w-72 xl:w-80 rounded-xl border p-3 md:p-4 flex flex-col gap-3 max-h-[30rem] lg:max-h-none lg:h-auto " +
                (isDark
                  ? "border-slate-700 bg-slate-900/60"
                  : "border-slate-200 bg-slate-50")
              }
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  className={
                    "text-sm font-semibold " +
                    (isDark ? "text-slate-100" : "text-slate-800")
                  }
                >
                  Recent Predictions
                </h2>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className={
                      "text-[0.7rem] uppercase tracking-wide font-medium border rounded-full px-2 py-0.5 transition " +
                      (isDark
                        ? "border-slate-600 text-slate-300 hover:bg-slate-800"
                        : "border-slate-300 text-slate-600 hover:bg-slate-100")
                    }
                  >
                    Clear
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <p
                  className={
                    "text-xs " +
                    (isDark ? "text-slate-400" : "text-slate-500")
                  }
                >
                  Predictions you make will appear here with timestamps. Click an
                  item to reload it into the form.
                </p>
              ) : (
                <div className="space-y-2 overflow-y-auto pr-1">
                  {history.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleHistoryClick(entry)}
                      className={
                        "w-full text-left rounded-lg px-3 py-2 border text-xs transition flex flex-col gap-1 " +
                        (isDark
                          ? "border-slate-700 bg-slate-900/80 hover:bg-slate-800"
                          : "border-slate-200 bg-white hover:bg-slate-100")
                      }
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium line-clamp-1">
                          {entry.title || "(no title)"}
                        </span>
                        <span
                          className={
                            "text-[0.65rem] whitespace-nowrap " +
                            (isDark ? "text-slate-400" : "text-slate-500")
                          }
                        >
                          {formatTimestamp(entry.createdAt)}
                        </span>
                      </div>
                      <p
                        className={
                          "text-[0.7rem] line-clamp-2 " +
                          (isDark ? "text-slate-300" : "text-slate-600")
                        }
                      >
                        {entry.body || "(no body)"}
                      </p>
                      {entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {entry.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className={
                                "inline-flex items-center rounded-full px-2 py-0.5 text-[0.65rem] font-medium " +
                                (isDark
                                  ? "bg-blue-500/10 text-blue-200 border border-blue-500/40"
                                  : "bg-blue-50 text-blue-700 border border-blue-400/70")
                              }
                            >
                              {tag}
                            </span>
                          ))}
                          {entry.tags.length > 3 && (
                            <span
                              className={
                                "text-[0.65rem] ml-1 " +
                                (isDark ? "text-slate-400" : "text-slate-500")
                              }
                            >
                              +{entry.tags.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

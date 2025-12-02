import React, { useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://linuxrnd.centralindia.cloudapp.azure.com:8000";

type PredictionResponse = {
  tags: string[];
};

function App() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [topK, setTopK] = useState<number>(5);
  const [tags, setTags] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setTags(null);

    if (!title.trim() && !body.trim()) {
      setError("Please enter a title or body before predicting tags.");
      return;
    }

    try {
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
      setTags(data.tags || []);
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

  return (
    <div className="min-h-screen w-full bg-slate-900 text-slate-100 flex items-stretch">
      {/* Main content */}
      <main className="flex-1 flex justify-center px-4 py-8 md:py-12">
        <div className="w-full max-w-4xl bg-slate-950/60 border border-slate-800 rounded-2xl shadow-2xl backdrop-blur-md px-5 py-6 md:px-8 md:py-8">
          {/* Header */}
          <header className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Tag Predictor
            </h1>
            <p className="mt-2 text-sm md:text-base text-slate-300">
              Enter a question or post (title + body), and this app will call
              your API to predict the most relevant tags.
            </p>
          </header>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="block text-xs font-medium uppercase tracking-wide text-slate-300 mb-1.5"
              >
                Title
              </label>
              <input
                id="title"
                type="text"
                className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm md:text-base outline-none ring-0 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition"
                placeholder="Enter the title of the question or post."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Body */}
            <div>
              <label
                htmlFor="body"
                className="block text-xs font-medium uppercase tracking-wide text-slate-300 mb-1.5"
              >
                Body
              </label>
              <textarea
                id="body"
                rows={8}
                className="w-full rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm md:text-base outline-none ring-0 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition resize-y"
                placeholder={`Enter the body of the question or post.`}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>

            {/* Top K + button */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <label
                  htmlFor="topK"
                  className="block text-xs font-medium uppercase tracking-wide text-slate-300 mb-1.5"
                >
                  Top K tags
                </label>
                <input
                  id="topK"
                  type="number"
                  min={1}
                  max={20}
                  className="w-24 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm outline-none ring-0 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition"
                  value={topK}
                  onChange={(e) => setTopK(Number(e.target.value) || 1)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center rounded-lg bg-blue-500 px-5 py-2.5 text-sm md:text-base font-medium text-white shadow-lg shadow-blue-500/30 hover:bg-blue-600 disabled:bg-slate-600 disabled:cursor-not-allowed transition"
              >
                {loading ? "Predicting..." : "Predict Tags"}
              </button>
            </div>
          </form>

          {/* Error */}
          {error && (
            <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </div>
          )}

          {/* Tags */}
          {tags && (
            <section className="mt-6">
              <h2 className="text-sm md:text-base font-medium text-slate-100 mb-2">
                Predicted Tags
              </h2>
              {tags.length === 0 ? (
                <p className="text-sm text-slate-300">
                  No tags were predicted.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs md:text-sm font-medium text-blue-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Footer / API info */}
          <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400 flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
            <span>API base URL: {API_BASE_URL}</span>
            <span>Endpoint: /predict</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;

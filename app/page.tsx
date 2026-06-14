import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/layout/Navbar";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar user={user} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          {/* Grid background */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(rgba(14,165,233,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.07) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          {/* Glow */}
          <div className="absolute inset-x-0 -top-40 -z-10 flex justify-center">
            <div className="w-[600px] h-[400px] bg-brand-500/20 rounded-full blur-3xl" />
          </div>

          <div className="page-container relative pt-20 pb-24 text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-mono mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
              Powered by MediaPipe + TensorFlow.js · Runs entirely in browser
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-extrabold text-white leading-tight mb-6">
              Break the{" "}
              <span className="text-gradient">Language Barrier</span>
              <br />
              of Sign Language
            </h1>

            <p className="text-xl text-surface-400 max-w-2xl mx-auto mb-10 font-mono leading-relaxed">
              SignCommute translates Indian Sign Language gestures into text
              and speech in real-time using just your webcam — no downloads,
              no servers, no apps.
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <Link href={user ? "/dashboard" : "/auth/signup"} className="btn-primary text-base px-8 py-3">
                {user ? "Go to Dashboard" : "Start Translating Free"}
              </Link>
              <Link href="/auth/login" className="btn-secondary text-base px-8 py-3">
                Sign In
              </Link>
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap gap-2 justify-center mt-10">
              {[
                "🤟 ISL Alphabet",
                "💬 Real-time Translation",
                "🔊 Text-to-Speech",
                "🌐 3 Languages",
                "📱 Mobile Ready",
                "🔒 Privacy First",
              ].map((f) => (
                <span
                  key={f}
                  className="px-3 py-1 bg-surface-800/60 border border-surface-700/50 rounded-full text-xs text-surface-400 font-mono"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="page-container py-20">
          <div className="text-center mb-12">
            <h2 className="section-title mb-3">How It Works</h2>
            <p className="text-surface-400 font-mono text-sm">
              Three steps to real-time translation
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Show Your Hand",
                desc: "Hold your hand in front of the webcam. MediaPipe detects 21 landmarks in real-time at 30+ FPS.",
                icon: "📸",
              },
              {
                step: "02",
                title: "AI Recognizes",
                desc: "TensorFlow.js classifies your gesture against our ISL dictionary entirely in your browser — zero latency.",
                icon: "🧠",
              },
              {
                step: "03",
                title: "Text & Speech",
                desc: "The recognized sign is converted to text and spoken aloud in English, Hindi, or Bengali.",
                icon: "🔊",
              },
            ].map((item) => (
              <div key={item.step} className="card p-6 hover:border-brand-500/30 transition-colors">
                <div className="text-3xl mb-4">{item.icon}</div>
                <div className="text-xs font-mono text-brand-400 mb-2">
                  Step {item.step}
                </div>
                <h3 className="text-lg font-display font-bold text-surface-100 mb-2">
                  {item.title}
                </h3>
                <p className="text-surface-400 text-sm font-mono leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Tech stack */}
        <section className="border-t border-surface-800 py-12">
          <div className="page-container">
            <p className="text-center text-xs font-mono text-surface-600 uppercase tracking-widest mb-6">
              Built with
            </p>
            <div className="flex flex-wrap gap-4 justify-center items-center">
              {["Next.js 15", "TypeScript", "MediaPipe", "TensorFlow.js", "Supabase", "Tailwind CSS", "Vercel"].map(
                (tech) => (
                  <span
                    key={tech}
                    className="px-4 py-2 bg-surface-900 border border-surface-800 rounded-xl text-sm text-surface-400 font-mono"
                  >
                    {tech}
                  </span>
                )
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-surface-800 py-6">
        <div className="page-container flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-surface-600 font-mono">
            © 2024 SignCommute. Making communication accessible.
          </p>
          <p className="text-xs text-surface-700 font-mono">
            All AI inference runs locally in your browser.
          </p>
        </div>
      </footer>
    </div>
  );
}

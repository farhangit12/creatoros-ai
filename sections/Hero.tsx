export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-black text-white overflow-hidden px-6">

      {/* Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl" />
      <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-4xl text-center">

        <div className="inline-block rounded-full border border-zinc-700 px-4 py-2 text-sm text-gray-300 mb-8">
          🚀 AI Powered Platform
        </div>

        <h1 className="text-5xl md:text-7xl font-bold leading-tight">
          Build the Future
          <br />
          <span className="text-blue-400">
            with CreatorOS AI
          </span>
        </h1>

        <p className="mt-8 text-lg md:text-xl text-gray-400 max-w-3xl mx-auto">
          The complete operating system for creators.
          <br />
          Create content, automate workflows, manage your business
          and scale everything using AI.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">

          <button className="px-8 py-4 rounded-xl bg-white text-black font-semibold hover:bg-gray-200 transition">
            Get Started
          </button>

          <button className="px-8 py-4 rounded-xl border border-zinc-700 hover:bg-zinc-900 transition">
            Watch Demo
          </button>

        </div>

      </div>

    </section>
  );
}
export default function CTA() {
  return (
    <section  className="relative overflow-hidden px-6 py-28">
      <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="mx-auto max-w-5xl rounded-3xl border border-zinc-800 bg-linear-to-br from-zinc-900 to-black p-16 text-center shadow-[0_0_50px_rgba(59,130,246,0.08)]">

        <h2 className="text-5xl font-bold">
          Build Smarter. Create Faster.
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-xl text-gray-400">
          Everything you need to write, design, automate and scale your content—all in one AI workspace.
        </p>

        <button className="mt-10 rounded-xl bg-white px-10 py-4 text-lg font-semibold text-black transition hover:bg-gray-300">
          Start Creating Free
        </button>

      </div>
    </section>
  );
}
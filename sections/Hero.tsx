export default function Hero() {
  return (
    <section className="flex flex-col items-center justify-center text-center py-40 px-6">
      <h1 className="text-7xl font-bold">
        CreatorOS AI
      </h1>

      <p className="mt-6 text-xl text-gray-400 max-w-2xl">
        Your Complete AI Operating System for Content Creators.
        <br />
        Build, automate, manage and grow your creator business with AI.
      </p>

      <div className="mt-10 flex gap-4">
        <button className="rounded-xl bg-white text-black px-8 py-4 font-semibold hover:bg-gray-300 transition">
          Get Started
        </button>

        <button className="rounded-xl border border-gray-600 px-8 py-4 hover:bg-zinc-900 transition">
          Learn More
        </button>
      </div>
    </section>
  );
}
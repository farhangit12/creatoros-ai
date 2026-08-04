export default function Features() {
  const features = [
    {
      title: "AI Script Writing",
      description: "Generate viral YouTube scripts in seconds.",
    },
    {
      title: "Thumbnail Generator",
      description: "Create high CTR thumbnails using AI.",
    },
    {
      title: "Video Automation",
      description: "Automate editing and publishing workflows.",
    },
    {
      title: "Analytics Dashboard",
      description: "Track growth with powerful creator insights.",
    },
  ];

  return (
    <section className="px-6 py-28">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-14 text-center text-5xl font-bold">
          Powerful Features
        </h2>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 transition hover:border-white hover:-translate-y-2"
            >
              <h3 className="mb-4 text-2xl font-semibold">
                {feature.title}
              </h3>

              <p className="text-gray-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
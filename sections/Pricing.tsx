export default function Pricing() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      popular: false,
      features: [
        "AI Script Writer",
        "Thumbnail Generator",
        "5000 AI Credits /Month",
      ],
    },
    {
      name: "Pro",
      price: "$19",
      popular: true,
      features: [
        "Unlimited AI Scripts",
        "Unlimited Thumbnails",
        "Video Automation",
        "Analytics Dashboard",
        "10000 AI Credits /Month",
        
      ],
    },
    {
      name: "Business",
      price: "$49",
      popular: false,
      features: [
        "Unlimited Everything",
        "Dedicated Workspace",
        "Custom AI Workflows",
        "AI automation",
        "Video Automation",
        "Analytics Dashboard",
        "Unlimited AI Credits /Month",
      ],
    },
  ];

  return (
    <section className="px-6 py-28">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-14 text-center text-5xl font-bold">Explore Plans</h2>
        <p className="mb-14 text-center text-zinc-400">
          Choose a plan that grows with your creator journey.
        </p>

        <div className="grid gap-8 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border p-8 transition-all duration-300 hover:-translate-y-2 ${
                plan.popular
                  ? "scale-[1.03] border-blue-500 bg-zinc-900 shadow-[0_0_35px_rgba(59,130,246,0.15)]"
                  : "border-zinc-800 bg-zinc-900/40 hover:border-blue-500/40"
              }`}
            >
              {plan.popular && (
                <div className="mb-5 inline-flex rounded-full bg-blue-500 px-3 py-1 text-xs font-semibold text-white">
                  MOST POPULAR
                </div>
              )}

              <h3 className="text-2xl font-bold">{plan.name}</h3>

              <p className="mt-4 text-4xl font-bold text-white">
                {plan.price}
                {plan.price !== "Custom" && (
                  <span className="text-lg text-zinc-400">/month</span>
                )}
              </p>

              <ul className="mt-8 space-y-4 text-zinc-400">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <span className="text-blue-400">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`mt-10 w-full rounded-xl py-3 font-semibold transition-all duration-300 ${
                  plan.popular
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "bg-white text-black hover:bg-zinc-200"
                }`}
              >
                {plan.name === "Free"
                  ? "Start Free"
                  : plan.name === "Business"
                    ? "Buy now"
                    : "Buy now"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Pricing() {
  const plans = [
    {
      name: "Starter",
      price: "$19",
      features: [
        "AI Script Writer",
        "Thumbnail Generator",
        "100 AI Credits",
      ],
    },
    {
      name: "Pro",
      price: "$49",
      features: [
        "Everything in Starter",
        "Unlimited AI",
        "Automation",
        "Analytics",
      ],
    },
    {
      name: "Enterprise",
      price: "Custom",
      features: [
        "Unlimited Everything",
        "Priority Support",
        "Dedicated Workspace",
      ],
    },
  ];

  return (
    <section className="px-6 py-28">
      <div className="mx-auto max-w-7xl">

        <h2 className="mb-14 text-center text-5xl font-bold">
          Pricing
        </h2>

        <div className="grid gap-8 md:grid-cols-3">

          {plans.map((plan) => (
            <div
              key={plan.name}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 hover:border-white transition"
            >
              <h3 className="text-2xl font-bold">
                {plan.name}
              </h3>

              <p className="mt-4 text-4xl font-bold">
                {plan.price}
              </p>

              <ul className="mt-8 space-y-3 text-gray-400">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    ✓ {feature}
                  </li>
                ))}
              </ul>

              <button className="mt-10 w-full rounded-xl bg-white py-3 text-black font-semibold hover:bg-gray-300 transition">
                Choose Plan
              </button>
            </div>
          ))}

        </div>

      </div>
    </section>
  );
}
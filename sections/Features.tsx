"use client";

import { motion } from "framer-motion";
import {
  PenSquare,
  ImageIcon,
  Bot,
  BarChart3,
} from "lucide-react";

const features = [
  {
    title: "AI Script Writing",
    description: "Generate viral YouTube scripts in seconds.",
    icon: PenSquare,
  },
  {
    title: "Thumbnail Generator",
    description: "Create high CTR thumbnails using AI.",
    icon: ImageIcon,
  },
  {
    title: "Video Automation",
    description: "Automate editing and publishing workflows.",
    icon: Bot,
  },
  {
    title: "Analytics Dashboard",
    description: "Track growth with powerful creator insights.",
    icon: BarChart3,
  },
];

export default function Features() {
  return (
    <section className="bg-black px-6 py-28 text-white">
      <div className="mx-auto max-w-7xl">

        <div className="mb-16 text-center">
         <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-sm text-zinc-300 backdrop-blur-sm">
          ✨ Powerful Features
         </div>

          <h2 className="mt-6 text-5xl font-bold">
            Powerful Features
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-zinc-400">
            Everything creators need to build, automate and scale their
            content business using AI.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.12 }}
                whileHover={{ y: -8 }}
                className="group rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 transition-all duration-300 hover:-translate-y-2 hover:border-blue-500/50 hover:bg-zinc-900/70 hover:shadow-[0_0_30px_rgba(59,130,246,0.12)]"
              >
                <div className="mb-6 inline-flex rounded-xl bg-blue-500/10 p-3 text-blue-400 transition-transform duration-300 group-hover:scale-110">
                  <Icon size={28} />
                </div>

                <h3 className="mb-4 text-2xl font-semibold">
                  {feature.title}
                </h3>

                <p className="leading-7 text-zinc-400">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 px-6 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center text-gray-400 md:flex-row">

        <div>
          <h3 className="text-xl font-bold text-white">
            CreatorOS AI
          </h3>

          <p className="mt-2 text-sm">
            Create Faster. Grow Smarter.
          </p>
        </div>

        <div className="flex gap-6">
          <a href="#" className="hover:text-white transition">
            Privacy
          </a>

          <a href="#" className="hover:text-white transition">
            Terms
          </a>

          <a href="#" className="hover:text-white transition">
            Contact
          </a>
        </div>

        <p className="text-sm">
          © 2026 CreatorOS AI. All rights reserved.
        </p>

      </div>
    </footer>
  );
}
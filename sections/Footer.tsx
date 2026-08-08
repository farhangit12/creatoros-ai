export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 px-6 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 text-center text-zinc-400 md:flex-row">
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-white">
            CreatorOS <span className="text-blue-400">AI</span>
          </h3>

          <p className="mt-2 text-sm">Your complete AI operating system for creators.</p>
        </div>

        <div className="flex gap-6">
          <a href="#" className="transition-colors duration-300 hover:text-blue-400">
            Features
          </a>
          
          <a href="#" className="transition-colors duration-300 hover:text-blue-400">
            Privacy
          </a>

          <a href="#" className="transition-colors duration-300 hover:text-blue-400">
            Terms
          </a>

          <a href="#" className="transition-colors duration-300 hover:text-blue-400">
            Contact
          </a>
        </div>

        <p className="text-sm">© 2026 CreatorOS AI. All rights reserved.</p>
      </div>
    </footer>
  );
}

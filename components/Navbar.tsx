export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        
        {/* Logo */}
        <h1 className="text-2xl font-bold text-white">
          CreatorOS <span className="text-blue-400">AI</span>
        </h1>

        {/* Navigation */}
        <div className="hidden md:flex items-center gap-8 text-white/80">
          <a href="#">Features</a>
          <a href="#">Pricing</a>
          <a href="#">About</a>
          <a href="#">Contact</a>
        </div>

        {/* Button */}
        <button className="rounded-lg bg-white px-5 py-2 font-semibold text-black transition hover:bg-gray-200">
          Get Started
        </button>

      </nav>
    </header>
  );
}
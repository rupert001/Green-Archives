export default function Footer() {
  return (
    <footer className="w-full bg-dlsu-green text-white mt-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 select-none">
        {/* Restrained, Left-Aligned Brand Title */}
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white text-left block">
          Green Archives
        </h2>

        {/* Institutional Metadata Bottom Bar */}
        <div className="pt-4 mt-4 border-t border-white/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-white/80 font-medium">
          <span>De La Salle University — College of Computer Studies</span>
          <span className="font-mono text-white/60">© 2026</span>
        </div>
      </div>
    </footer>
  );
}

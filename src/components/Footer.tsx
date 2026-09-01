export default function Footer() {
  return (
    <footer className="w-full bg-dlsu-green text-white mt-auto overflow-hidden">
      {/* Centered within Research Disciplines Bounds (max-w-5xl), Flush to Top */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 select-none">
        <h2 className="text-[11vw] sm:text-[9vw] md:text-[5.5rem] lg:text-[6.75rem] font-black tracking-tighter text-white leading-none -mt-3 sm:-mt-6 lg:-mt-7 text-center block">
          Green Archives
        </h2>

        {/* Institutional Metadata Bottom Bar */}
        <div className="pt-6 pb-6 mt-4 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/80 font-medium">
          <span>De La Salle University — College of Computer Studies</span>
          <span className="font-mono text-white/60">© 2026</span>
        </div>
      </div>
    </footer>
  );
}

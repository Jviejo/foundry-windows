export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-zinc-950 pt-24 pb-20 px-4">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-950/40 via-zinc-950 to-zinc-950 pointer-events-none" />
      <div className="relative max-w-3xl mx-auto text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-sm text-purple-400 mb-8">
          <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
          Powered by Anvil · Chain ID 31337
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-6 leading-tight">
          Transfiere tokens{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
            MTK
          </span>{" "}
          con MetaMask
        </h1>
        <p className="text-lg text-zinc-400 max-w-xl mx-auto mb-10 leading-relaxed">
          Interactúa con el contrato ERC20 desplegado en red local. Conecta tu
          wallet, consulta tu balance y envía tokens en segundos.
        </p>
        <a
          href="#transfer"
          className="inline-flex items-center gap-2 rounded-full bg-purple-600 hover:bg-purple-500 transition-colors px-7 py-3 text-base font-semibold text-white"
        >
          Empezar
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </a>
      </div>
    </section>
  );
}

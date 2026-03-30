import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import TransferSection from "@/components/TransferSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-50">
      <HeroSection />
      <FeaturesSection />
      <section id="transfer" className="max-w-xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-white mb-2">
          Transferir tokens
        </h2>
        <p className="text-sm text-zinc-400 mb-6">
          Conecta MetaMask y envía MTK a cualquier dirección en la red Anvil.
        </p>
        <TransferSection />
      </section>
      <Footer />
    </main>
  );
}

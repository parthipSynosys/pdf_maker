import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Arcade from "@/components/Arcade";
import PixelWall from "@/components/PixelWall";
import Projects from "@/components/Projects";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <section className="mx-auto max-w-[1440px] px-5 pb-12 pt-6 sm:px-8 lg:px-12 lg:pb-20 lg:pt-8">
        <Navbar />
        <Hero />
      </section>
      <About />
      <Arcade />
      <PixelWall />
      <Projects />
      <Footer />
    </main>
  );
}

import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Problem from "@/components/landing/Problem";
import Solution from "@/components/landing/Solution";
import HowItWorks from "@/components/landing/HowItWorks";
import CalendarAutomation from "@/components/landing/CalendarAutomation";
import Features from "@/components/landing/Features";
import UseCases from "@/components/landing/UseCases";
import Cta from "@/components/landing/Cta";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-white selection:bg-blue-200 selection:text-blue-900">
      <Navbar />
      <Hero />
      <Problem />
      <Solution />
      <HowItWorks />
      <CalendarAutomation />
      <Features />
      <UseCases />
      <Cta />
      <Footer />
    </main>
  );
}
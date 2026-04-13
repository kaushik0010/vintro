"use client";

import Link from "next/link";
import { MoveRight, Sparkles, Zap, Lightbulb } from "lucide-react";
import { motion } from "framer-motion"; // Add a nice fade-in animation

export default function Hero() {
  return (
    <section className="pt-32 pb-16 md:pt-40 md:pb-24 lg:pt-36 bg-gradient-to-b from-white to-gray-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Content Area (Two Columns on Desktop) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* 1. Left Column: Text and CTAs */}
          <motion.div 
            className="lg:col-span-6 z-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Value Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 mb-5">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-extrabold text-blue-700">Instant AI Research</span>
            </div>

            {/* Headline with strategic gradient */}
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 tracking-tighter leading-[0.95] md:leading-[0.95] lg:leading-[0.95]">
              Walk into every sales call{" "}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                prepared.
              </span>
            </h1>

            {/* Subheadline */}
            <p className="mt-8 text-xl md:text-2xl text-gray-600 font-medium leading-relaxed max-w-2xl lg:max-w-none">
              Vintro generates instant, high-quality company briefings so you always know exactly what to say before a meeting.
            </p>

            {/* CTA Buttons */}
            <div className="mt-12 flex flex-col sm:flex-row items-center gap-4">
              <Link 
                href="/login" 
                className="w-full sm:w-auto flex items-center justify-center gap-2 text-base font-extrabold bg-gradient-to-br from-gray-900 to-gray-800 text-white px-8 py-4 rounded-xl hover:from-gray-800 hover:to-gray-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Start Free <MoveRight className="w-5 h-5" />
              </Link>
              <Link 
                href="#how-it-works" 
                className="w-full sm:w-auto text-center text-base font-semibold text-gray-600 hover:text-blue-600 transition-colors duration-200 px-6 py-4"
              >
                See How It Works
              </Link>
            </div>
            <p className="mt-4 text-sm text-gray-400 font-medium pl-2">Receive 10 free generation credits.</p>
          </motion.div>

          {/* 2. Right Column: Stylized Product Card Demo */}
          <motion.div 
            className="lg:col-span-6 lg:ml-8 relative"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {/* Subtle Gradient Background Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full blur-3xl opacity-70 -translate-y-12"></div>
            
            <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-2xl relative">
              <h3 className="text-xl font-extrabold text-gray-800 break-words mb-6">
                Briefing for Stripe.com
              </h3>

              {/* The Demo Insights (Structured for maximum visual clarity) */}
              <div className="space-y-6">
                <DemoInsightCard 
                  icon={Sparkles} 
                  title="Icebreaker" 
                  content="Mention Stripe Climate's recent pledge to remove 3.2 million tons of carbon. Demonstrates you've researched their ESG goals."
                  color="text-blue-600"
                  bgColor="bg-blue-50"
                  borderColor="border-blue-200"
                />
                <DemoInsightCard 
                  icon={Zap} 
                  title="Strategic Signal" 
                  content="Expanding aggressively into crypto payments and global taxation management (Stripe Tax) for enterprises. Indicates a shift upmarket."
                  color="text-green-600"
                  bgColor="bg-green-50"
                  borderColor="border-green-200"
                />
                <DemoInsightCard 
                  icon={Lightbulb} 
                  title="Pain Point" 
                  content="Global enterprise scaling introduces complex localized regulatory compliance (KYC/AML) and cross-border settlement friction."
                  color="text-amber-600"
                  bgColor="bg-amber-50"
                  borderColor="border-amber-200"
                />
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

// Small helper component for the demo insights within the card
interface DemoInsightCardProps {
  icon: React.ElementType;
  title: string;
  content: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

function DemoInsightCard({ icon: Icon, title, content, color, bgColor, borderColor }: DemoInsightCardProps) {
  return (
    <div className="flex items-start gap-4">
      <div className={`${bgColor} ${borderColor} border ${color} p-3 rounded-xl`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1">
        <h4 className="text-base font-extrabold text-gray-900">{title}</h4>
        <p className="text-sm font-medium text-gray-600 mt-1 leading-relaxed">{content}</p>
      </div>
    </div>
  );
}
"use client";

import { Search, Bot, FileDown } from "lucide-react";
import { motion } from "framer-motion";

export default function HowItWorks() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <section id="how-it-works" className="py-24 bg-gradient-to-b from-gray-50 to-white border-t border-gray-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
              From URL to insight in seconds.
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              No complex onboarding or training required. Just point Vintro at your prospect and let the AI do the heavy lifting.
            </p>
          </motion.div>
        </div>

        {/* The Steps */}
        <motion.div 
          className="relative grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Subtle connecting line for desktop */}
          <div className="hidden md:block absolute top-8 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-transparent via-gray-300 to-transparent z-0"></div>

          {/* Step 1 */}
          <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-white border-2 border-gray-200 shadow-md rounded-2xl flex items-center justify-center mb-6 relative">
              <span className="absolute -top-3 -left-3 w-8 h-8 bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-full flex items-center justify-center font-extrabold text-sm border-4 border-gray-50">1</span>
              <Search className="w-7 h-7 text-gray-700" />
            </div>
            <h3 className="text-xl font-extrabold text-gray-900 mb-3">Enter the Domain</h3>
            <p className="text-gray-600 leading-relaxed">
              Just drop in the company's website URL. Vintro immediately bypasses generic landing pages to scrape real, strategic data.
            </p>
          </motion.div>

          {/* Step 2 */}
          <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-white border-2 border-blue-200 shadow-md rounded-2xl flex items-center justify-center mb-6 relative">
              <span className="absolute -top-3 -left-3 w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-full flex items-center justify-center font-extrabold text-sm border-4 border-gray-50">2</span>
              <Bot className="w-7 h-7 text-blue-600" />
            </div>
            <h3 className="text-xl font-extrabold text-gray-900 mb-3">Vintro Generates</h3>
            <p className="text-gray-600 leading-relaxed">
              Our autonomous AI worker analyzes the scraped data, identifies key business signals, and formats the ultimate sales briefing.
            </p>
          </motion.div>

          {/* Step 3 */}
          <motion.div variants={itemVariants} className="relative z-10 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-white border-2 border-emerald-200 shadow-md rounded-2xl flex items-center justify-center mb-6 relative">
              <span className="absolute -top-3 -left-3 w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-full flex items-center justify-center font-extrabold text-sm border-4 border-gray-50">3</span>
              <FileDown className="w-7 h-7 text-emerald-600" />
            </div>
            <h3 className="text-xl font-extrabold text-gray-900 mb-3">Review & Download</h3>
            <p className="text-gray-600 leading-relaxed">
              Read the insights directly in your dashboard, or download a polished PDF to share with your team before the call.
            </p>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
}
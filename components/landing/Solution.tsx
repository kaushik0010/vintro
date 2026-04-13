"use client";

import { MessageSquarePlus, TrendingUp, Target } from "lucide-react";
import { motion } from "framer-motion";

export default function Solution() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 } // Creates the cascading animation
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <section id="product" className="py-24 bg-gradient-to-b from-white to-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-blue-600 font-extrabold tracking-wide text-sm uppercase">
              The Solution
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
              Get the key insights before the conversation begins.
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Vintro doesn't just scrape data; it analyzes it. Our AI identifies the three critical angles you need to control the narrative and close the deal.
            </p>
          </motion.div>
        </div>

        {/* The 3-Pillar Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Pillar 1: Icebreaker */}
          <motion.div variants={itemVariants} className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-blue-50 rounded-3xl transform translate-y-2 translate-x-2 group-hover:translate-y-1 group-hover:translate-x-1 transition-transform duration-300"></div>
            <div className="relative bg-white p-8 rounded-3xl border border-gray-200 shadow-lg h-full flex flex-col hover:border-blue-300 transition-colors duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 rounded-xl flex items-center justify-center mb-6">
                <MessageSquarePlus className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-gray-900 mb-3">Hyper-Personalized Icebreakers</h3>
              <p className="text-gray-600 leading-relaxed flex-1">
                Skip the weather talk. Vintro scans recent news, funding rounds, and executive hires to give you a highly relevant, timely opening statement that instantly builds rapport.
              </p>
            </div>
          </motion.div>

          {/* Pillar 2: Strategic Signal */}
          <motion.div variants={itemVariants} className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-green-50 rounded-3xl transform translate-y-2 translate-x-2 group-hover:translate-y-1 group-hover:translate-x-1 transition-transform duration-300"></div>
            <div className="relative bg-white p-8 rounded-3xl border border-gray-200 shadow-lg h-full flex flex-col hover:border-green-300 transition-colors duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 text-green-600 rounded-xl flex items-center justify-center mb-6">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-gray-900 mb-3">Strategic Market Signals</h3>
              <p className="text-gray-600 leading-relaxed flex-1">
                Understand their macro positioning. We analyze product launches, language shifts, and market focus so you can align your pitch with their top-level company initiatives.
              </p>
            </div>
          </motion.div>

          {/* Pillar 3: Pain Point */}
          <motion.div variants={itemVariants} className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-100 to-amber-50 rounded-3xl transform translate-y-2 translate-x-2 group-hover:translate-y-1 group-hover:translate-x-1 transition-transform duration-300"></div>
            <div className="relative bg-white p-8 rounded-3xl border border-gray-200 shadow-lg h-full flex flex-col hover:border-amber-300 transition-colors duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-200 text-amber-600 rounded-xl flex items-center justify-center mb-6">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-gray-900 mb-3">Predicted Pain Points</h3>
              <p className="text-gray-600 leading-relaxed flex-1">
                Know where it hurts. By analyzing their industry and scale, Vintro anticipates the operational bottlenecks they are likely facing right now, allowing you to position your product as the cure.
              </p>
            </div>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
}
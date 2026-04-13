"use client";

import { Clock, CalendarX, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Problem() {
  return (
    <section id="problem" className="py-24 bg-gradient-to-b from-gray-50 to-white border-t border-gray-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Eyebrow text */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
        >
          <span className="text-red-600 font-extrabold tracking-wide text-sm uppercase">
            The Reality of Sales
          </span>
        </motion.div>

        {/* Main Headline */}
        <motion.h2 
          className="mt-4 text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Sales reps rarely have time to research before meetings.
        </motion.h2>

        {/* The Pain Narrative */}
        <motion.p 
          className="mt-6 text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          Discovery calls happen back-to-back. You jump from one Zoom room to the next, and that 15 minutes you blocked off to browse a prospect's website completely disappears. 
          <br className="hidden md:block" />
          <span className="font-extrabold text-gray-900"> You end up asking generic questions instead of leading with insights.</span>
        </motion.p>

        {/* Visualizing the Pain: The Back-to-Back Calendar */}
        <motion.div 
          className="mt-16 flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <PainCard 
            icon={Clock} 
            title="0 Minutes Prep" 
            description="No time to scour Wikipedia, LinkedIn, and recent news." 
          />
          <div className="hidden md:block w-8 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
          <PainCard 
            icon={CalendarX} 
            title="Back-to-Back Calls" 
            description="Meetings bleed into each other, leaving you flying blind." 
          />
          <div className="hidden md:block w-8 h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
          <PainCard 
            icon={AlertCircle} 
            title="Lost Authority" 
            description="Asking 'So what do you guys do?' instantly kills trust." 
          />
        </motion.div>

      </div>
    </section>
  );
}

// Helper component for the pain point visual blocks
function PainCard({ icon: Icon, title, description }: { icon: React.ElementType, title: string, description: string }) {
  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-2xl shadow-md border border-gray-200 w-full md:w-64 hover:shadow-lg transition-shadow duration-300">
      <div className="w-12 h-12 bg-gradient-to-br from-red-50 to-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="text-lg font-extrabold text-gray-900 mb-2">{title}</h4>
      <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
    </div>
  );
}
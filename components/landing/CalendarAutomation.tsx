"use client";

import { Calendar, BellRing, Smartphone, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function CalendarAutomation() {
  return (
    <section id="automation" className="py-24 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 text-white overflow-hidden relative">
      {/* Background Glow Effect */}
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Column: Copy */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-800/80 border border-gray-700 mb-6">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-sm font-semibold text-gray-300">Autonomous Workflow</span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 text-white leading-tight">
              Your meeting prep happens <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">automatically.</span>
            </h2>
            
            <p className="text-lg text-gray-300 leading-relaxed mb-8">
              Stop manually researching prospects. Connect your Google Calendar once, and Vintro acts as your invisible assistant. When a new sales meeting appears on your schedule, Vintro quietly generates the briefing in the background and pings your device the moment it's ready.
            </p>

            <ul className="space-y-4 mb-8">
              <li className="flex items-center gap-3 text-gray-200 font-medium">
                <div className="bg-gray-800 p-2 rounded-lg text-emerald-400"><Calendar className="w-5 h-5" /></div>
                Syncs securely with Google Calendar
              </li>
              <li className="flex items-center gap-3 text-gray-200 font-medium">
                <div className="bg-gray-800 p-2 rounded-lg text-blue-400"><BellRing className="w-5 h-5" /></div>
                Real-time push notifications to your devices
              </li>
              <li className="flex items-center gap-3 text-gray-200 font-medium">
                <div className="bg-gray-800 p-2 rounded-lg text-purple-400"><Smartphone className="w-5 h-5" /></div>
                Zero clicks required before your call
              </li>
            </ul>
          </motion.div>

          {/* Right Column: Abstract UI Representation */}
          <motion.div
            className="relative lg:ml-10"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {/* The "Calendar Event" Card */}
            <div className="bg-gray-800/90 backdrop-blur-sm border border-gray-700 p-6 rounded-2xl shadow-2xl relative z-10 transform -rotate-2 hover:rotate-0 transition-transform duration-500">
              <div className="flex items-center justify-between border-b border-gray-700 pb-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400"><Calendar className="w-5 h-5" /></div>
                  <div>
                    <h4 className="text-white font-semibold">Intro Call - Stripe</h4>
                    <p className="text-xs text-gray-400">Tomorrow, 10:00 AM</p>
                  </div>
                </div>
                <span className="text-xs font-semibold bg-gray-700 text-gray-300 px-2 py-1 rounded">Scheduled</span>
              </div>
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-gray-600 border-2 border-gray-800"></div>
                <div className="w-8 h-8 rounded-full bg-blue-600 border-2 border-gray-800"></div>
              </div>
            </div>

            {/* Connecting Arrow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-600 z-0">
               <ArrowRight className="w-12 h-12 rotate-45 transform translate-x-12 translate-y-12" />
            </div>

            {/* The "Push Notification" Card */}
            <div className="absolute -bottom-12 -right-4 md:-right-12 bg-gray-900 border border-gray-700 p-4 rounded-2xl shadow-2xl z-20 w-72 md:w-80 transform rotate-3 hover:rotate-0 transition-transform duration-500">
              <div className="flex items-start gap-3">
                <div className="bg-white p-1.5 rounded-lg text-blue-600 shadow-sm mt-0.5">
                  <BellRing className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-bold text-white">Vintro Briefing Ready</h4>
                    <span className="text-[10px] text-gray-500">Just now</span>
                  </div>
                  <p className="text-xs text-gray-400 leading-snug">
                    Your AI sales brief for stripe.com has been generated and is ready to read.
                  </p>
                </div>
              </div>
            </div>

          </motion.div>

        </div>
      </div>
    </section>
  );
}
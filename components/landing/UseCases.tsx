"use client";

import { Briefcase, Rocket, Users, Building2 } from "lucide-react";
import { motion } from "framer-motion";

const personas = [
  {
    role: "Account Executives",
    icon: Briefcase,
    description: "Spend less time prepping and more time closing. Go into every discovery call with deep strategic context to run tighter, more authoritative meetings.",
    color: "text-blue-600",
    bgColor: "bg-gradient-to-br from-blue-100 to-blue-200",
  },
  {
    role: "Startup Founders",
    icon: Rocket,
    description: "You're building the product and selling it. Vintro acts as your instant, automated sales ops team, giving you enterprise-level research in seconds.",
    color: "text-emerald-600",
    bgColor: "bg-gradient-to-br from-emerald-100 to-emerald-200",
  },
  {
    role: "Sales Development Reps",
    icon: Users,
    description: "Ditch the generic cold outreach. Generate highly personalized, relevant icebreakers instantly to dramatically increase your response and booking rates.",
    color: "text-amber-600",
    bgColor: "bg-gradient-to-br from-amber-100 to-amber-200",
  },
  {
    role: "Agencies & Consultants",
    icon: Building2,
    description: "Pitching a SaaS company at 10 AM and a D2C brand at 11 AM? Instantly get up to speed on any industry's pain points right before the pitch.",
    color: "text-purple-600",
    bgColor: "bg-gradient-to-br from-purple-100 to-purple-200",
  },
];

export default function UseCases() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <section id="use-cases" className="py-24 bg-gradient-to-b from-gray-50 to-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
              Built for high-velocity teams.
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Whether you are dialing for dollars or closing enterprise deals, context is your ultimate leverage.
            </p>
          </motion.div>
        </div>

        {/* Use Cases Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          {personas.map((persona, index) => (
            <motion.div 
              key={index}
              variants={itemVariants}
              className="bg-white p-8 rounded-3xl border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col sm:flex-row items-start sm:items-center gap-6"
            >
              <div className={`w-14 h-14 ${persona.bgColor} ${persona.color} rounded-2xl flex items-center justify-center shrink-0`}>
                <persona.icon className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-gray-900 mb-2">{persona.role}</h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  {persona.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
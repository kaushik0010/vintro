"use client";

import { Zap, CalendarClock, History, FileText, SmartphoneNfc, Gift } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  {
    name: "Instant Company Briefings",
    description: "Generate insights about any company website in seconds.",
    icon: Zap,
  },
  {
    name: "Autonomous Calendar Prep",
    description: "Link your Google Calendar once. Vintro automatically detects upcoming sales calls and preps your briefing in the background.",
    icon: CalendarClock,
  },
  {
    name: "Smart History Cache",
    description: "Access your past research instantly. Our database saves your briefings so you can pull them up right before a follow-up call.",
    icon: History,
  },
  {
    name: "Exportable PDF Downloads",
    description: "Need to share insights with your Account Executive or team? Export beautifully formatted PDFs with a single click.",
    icon: FileText,
  },
  {
    name: "Multi-Device Notifications",
    description: "Get real-time push alerts on your laptop, phone, or tablet the exact second your meeting preparation is ready.",
    icon: SmartphoneNfc,
  },
  {
    name: "Free Starter Credits",
    description: "Test the platform risk-free. Every new account is provisioned with 10 free generation credits to experience the magic.",
    icon: Gift,
  },
];

export default function Features() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <section id="features" className="py-24 bg-gradient-to-b from-white to-gray-50 border-t border-gray-200">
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
              Everything you need to close the deal.
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              A powerful suite of tools designed exclusively to make sales professionals more lethal in their discovery calls.
            </p>
          </motion.div>
        </div>

        {/* Features Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          {features.map((feature, index) => (
            <motion.div 
              key={index} 
              variants={itemVariants}
              className="p-6 rounded-2xl border border-gray-200 bg-white hover:border-gray-300 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 group-hover:from-blue-100 group-hover:to-blue-200 transition-all duration-300">
                <feature.icon className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-extrabold text-gray-900 mb-2">
                {feature.name}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
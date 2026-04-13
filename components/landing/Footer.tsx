import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-gray-50 to-white border-t border-gray-200 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-16">
          {/* Brand Column */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 group mb-4">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-1 rounded-lg group-hover:from-blue-700 group-hover:to-blue-800 transition-all duration-300">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-lg font-extrabold text-gray-900 tracking-tight">Vintro</span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
              Autonomous AI sales intelligence. Generate instant company briefings and automate your meeting preparation.
            </p>
          </div>

          {/* Links Column 1 */}
          <div>
            <h4 className="font-extrabold text-gray-900 mb-4 text-sm uppercase tracking-wider">Product</h4>
            <ul className="space-y-3">
              <li><Link href="#features" className="text-sm text-gray-500 hover:text-blue-600 transition-colors duration-200">Features</Link></li>
              <li><Link href="#how-it-works" className="text-sm text-gray-500 hover:text-blue-600 transition-colors duration-200">How it Works</Link></li>
              <li><Link href="#pricing" className="text-sm text-gray-500 hover:text-blue-600 transition-colors duration-200">Pricing</Link></li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h4 className="font-extrabold text-gray-900 mb-4 text-sm uppercase tracking-wider">Legal & Auth</h4>
            <ul className="space-y-3">
              <li><Link href="/login" className="text-sm text-gray-500 hover:text-blue-600 transition-colors duration-200">Log In</Link></li>
              <li><Link href="#" className="text-sm text-gray-500 hover:text-blue-600 transition-colors duration-200">Privacy Policy</Link></li>
              <li><Link href="#" className="text-sm text-gray-500 hover:text-blue-600 transition-colors duration-200">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            © {currentYear} Vintro. All rights reserved.
          </p>
          <div className="flex gap-4">
            {/* You can add social icons here later if you want */}
          </div>
        </div>

      </div>
    </footer>
  );
}
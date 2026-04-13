"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Sparkles } from "lucide-react";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Add a subtle shadow and glass effect when the user scrolls down
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/90 backdrop-blur-md border-b border-gray-200/80 shadow-lg py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-1.5 rounded-lg group-hover:from-blue-700 group-hover:to-blue-800 transition-all duration-300 shadow-md group-hover:shadow-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xl font-extrabold text-gray-900 tracking-tight">Vintro</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="#product" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors duration-200">Product</Link>
            <Link href="#how-it-works" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors duration-200">How it Works</Link>
            <Link href="#features" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors duration-200">Features</Link>
            <Link href="#pricing" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors duration-200">Pricing</Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            <Link 
              href="/login" 
              className="text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors duration-200"
            >
              Log in
            </Link>
            <Link 
              href="/login" 
              className="text-sm font-semibold bg-gradient-to-br from-gray-900 to-gray-800 text-white px-5 py-2.5 rounded-full hover:from-gray-800 hover:to-gray-700 transition-all duration-300 shadow-md hover:shadow-lg"
            >
              Start Free
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 text-gray-700 hover:text-blue-600 focus:outline-none transition-colors duration-200"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-xl animate-in slide-in-from-top-2">
          <div className="flex flex-col px-4 py-6 space-y-4">
            <Link href="#product" className="text-base font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200" onClick={() => setIsMobileMenuOpen(false)}>Product</Link>
            <Link href="#how-it-works" className="text-base font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200" onClick={() => setIsMobileMenuOpen(false)}>How it Works</Link>
            <Link href="#features" className="text-base font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200" onClick={() => setIsMobileMenuOpen(false)}>Features</Link>
            <Link href="#pricing" className="text-base font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200" onClick={() => setIsMobileMenuOpen(false)}>Pricing</Link>
            <hr className="border-gray-200" />
            <Link href="/login" className="text-base font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200" onClick={() => setIsMobileMenuOpen(false)}>Log in</Link>
            <Link href="/login" className="text-base font-semibold bg-gradient-to-br from-gray-900 to-gray-800 text-white text-center py-3 rounded-xl hover:from-gray-800 hover:to-gray-700 transition-all duration-300 shadow-md" onClick={() => setIsMobileMenuOpen(false)}>
              Start Free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
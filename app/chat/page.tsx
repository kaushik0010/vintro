"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { Send, FileText, Loader2, Sparkles, Download, PanelLeftOpen } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation"; // <-- ADDED THIS
import Sidebar from "@/components/chat/Sidebar";
import PushPermissionModal from "@/components/chat/PushPermissionModal";

// We rename your main component to ChatContent so we can wrap it in Suspense at the bottom!
function ChatContent() {
  const searchParams = useSearchParams(); // <-- ADDED THIS

  const [url, setUrl] = useState("");
  const [includePdf, setIncludePdf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [refreshSidebarKey, setRefreshSidebarKey] = useState(0);

  const router = useRouter();
  const idQuery = searchParams?.get("id");

  // pwa notification popup
  const [showPushModal, setShowPushModal] = useState(false);
  
  // --- THE POPUP TRIGGER ---
  useEffect(() => {
    // Check if they previously clicked "Not right now" or the "X"
    const alreadyDismissed = localStorage.getItem("vintro_push_dismissed") === "true";
    
    // Check if they already granted permission at the browser level
    const alreadyGranted = typeof window !== "undefined" && window.Notification?.permission === "granted";

    if (!alreadyDismissed && !alreadyGranted) {
      // Pop it up automatically after 2.0 seconds so it feels natural!
      const timer = setTimeout(() => {
        setShowPushModal(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);
  
  // --- Responsive Sidebar State ---
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Close sidebar by default on mobile screens on initial load
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  // --- Loading State Management ---
  const [loadingStep, setLoadingStep] = useState(0);
  
  const loadingMessages = [
    "Initializing secure connection...",
    "Bypassing anti-bot protections...",
    "Scanning domain for recent news and products...",
    "Extracting strategic market signals...",
    "Brainstorming sales angles with Gemini AI...",
    "Formatting final briefing document..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev >= loadingMessages.length - 1) return prev;
          return prev + 1;
        });
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // --- THE MAGIC AUTO-LOADER (ID-Only Architecture) ---
  useEffect(() => {
    if (idQuery && idQuery !== "undefined") {
      const fetchBriefingById = async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/briefings/${idQuery}`);
          const data = await res.json();
          if (res.ok) {
            setResult(data);
            setUrl(data.targetDomain); // Update the input box to match
          } else {
            console.error("Failed to load briefing:", data.error);
          }
        } catch (err) {
          console.error("Error fetching briefing by ID:", err);
        } finally {
          setLoading(false);
        }
      };
      
      fetchBriefingById();
    }
  }, [idQuery]);
  // ----------------------------------------------------

  // --- Handlers for Sidebar Interaction ---
  const handleNewChat = useCallback(() => {
    setResult(null);
    setUrl("");
    router.push("/chat");
  }, [router]);

  const handleSelectBriefing = useCallback((briefing: any) => {
    // THE FIX: Check for both _id (MongoDB native) and id (JSON serialized)
    const targetId = briefing._id || briefing.id;
    
    if (targetId) {
      router.push(`/chat?id=${targetId}`);
    } else {
      console.error("Sidebar item is missing an ID:", briefing);
    }
  }, [router]);

  // --- Main Generation Handler ---
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
      formattedUrl = `https://${formattedUrl}`;
    }
    setUrl(formattedUrl);

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({ domain: formattedUrl, generatePdf: includePdf }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data);
        // 2. THE FIX: Tell the sidebar to refresh its history!
        setRefreshSidebarKey(prev => prev + 1); 
        router.replace(`/chat?id=${data._id}`);
      } else {
        alert(data.error || "Something went wrong");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden w-full relative">
      {/* 1. SIDEBAR (Left Column) */}
      <Sidebar 
        onNewChat={handleNewChat} 
        onSelectBriefing={handleSelectBriefing} 
        isOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
        refreshTrigger={refreshSidebarKey}
      />

      {/* 2. MAIN CONTENT (Right Column) */}
      <div className="flex-1 flex flex-col h-full w-full relative overflow-y-auto">
        
        {/* Floating Toggle Button (Visible only when sidebar is closed) */}
        {!isSidebarOpen && (
          <div className="absolute top-4 left-4 z-10">
            <button 
              onClick={toggleSidebar}
              className="p-2 bg-white rounded-md shadow-sm border border-gray-200 text-gray-500 hover:text-gray-900 transition focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              aria-label="Open Sidebar"
            >
              <PanelLeftOpen className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Inner Container for Max Width */}
        <div className="flex-1 flex flex-col w-full max-w-4xl mx-auto p-4 md:p-8 pt-16 md:pt-8">
          
          {/* Header */}
          <header className="py-2 md:py-6 text-center">
            <h1 className="text-3xl font-bold text-blue-600 flex items-center justify-center gap-2">
              <Sparkles className="w-8 h-8" /> Vintro
            </h1>
            <p className="text-gray-500 mt-2 text-sm md:text-base">Generate instant sales research for any domain.</p>
          </header>

          {/* Results Area */}
          <div className="flex-1 space-y-6 py-4">
            {loading && (
              <div className="flex flex-col items-center justify-center h-64 space-y-4">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                <p className="text-sm font-medium text-gray-600 animate-pulse transition-all duration-300 text-center px-4">
                  {loadingMessages[loadingStep]}
                </p>
              </div>
            )}

            {result && !loading && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <h2 className="text-lg md:text-xl font-semibold px-2 text-gray-800 break-words">
                  Research for {result.targetDomain}
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                  <InsightCard title="Icebreaker" content={result.generatedContent.icebreaker} color="bg-blue-100 text-blue-700 border-blue-200" />
                  <InsightCard title="Signal" content={result.generatedContent.strategicSignal} color="bg-green-100 text-green-700 border-green-200" />
                  <InsightCard title="Pain Point" content={result.generatedContent.painPoint} color="bg-amber-100 text-amber-700 border-amber-200" />
                </div>

                {result.pdfUrl && (
                  <div className="pt-4 pb-8 md:pb-0">
                    <a 
                      href={result.pdfUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full md:w-auto px-6 py-3 bg-white border-2 border-blue-600 text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition shadow-sm"
                    >
                      <Download className="w-5 h-5" /> Download PDF Briefing
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Input Area (Pinned to bottom) */}
          <div className="mt-auto pt-4 sticky bottom-0 bg-gray-50 pb-4 z-10">
            <form onSubmit={handleGenerate} className="bg-white p-3 md:p-4 rounded-2xl shadow-xl border border-gray-200">
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <input
                  type="text"
                  placeholder="Enter company website (e.g., stripe.com)"
                  className="flex-1 p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 bg-gray-50 outline-none transition text-sm md:text-base"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                />
                <button 
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition shadow-md flex justify-center items-center cursor-pointer"
                >
                  {loading ? <Loader2 className="animate-spin" /> : <Send />}
                </button>
              </div>
              
              <div className="flex items-center mt-3 gap-2 px-1">
                <input 
                  type="checkbox" 
                  id="pdf" 
                  checked={includePdf} 
                  onChange={(e) => setIncludePdf(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="pdf" className="text-xs md:text-sm text-gray-600 flex items-center gap-1 cursor-pointer select-none">
                  <FileText className="w-4 h-4" /> Generate PDF Briefing
                </label>
              </div>
            </form>
          </div>

        </div>

        <PushPermissionModal 
          isOpen={showPushModal} 
          onClose={() => setShowPushModal(false)} 
        />
        
      </div>
    </div>
  );
}

function InsightCard({ title, content, color }: { title: string, content: string, color: string }) {
  return (
    <div className="bg-white p-5 md:p-6 rounded-2xl border shadow-sm flex flex-col h-full">
      <span className={`self-start px-3 py-1 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider border ${color} mb-3 md:mb-4`}>
        {title}
      </span>
      <p className="text-gray-700 leading-relaxed text-sm flex-1">
        {content}
      </p>
    </div>
  );
}

// Next.js requirement: any component using useSearchParams must be wrapped in a Suspense boundary!
export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
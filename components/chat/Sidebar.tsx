"use client";

import { memo, useEffect, useState } from "react";
import { getRecentBriefings } from "@/actions/get-history";
import { useRouter } from "next/navigation";
import { 
  Plus, MessageSquare, Loader2, Clock, 
  PanelLeftClose, Calendar, LogOut, ChevronsUpDown, X 
} from "lucide-react";

// Shadcn Components
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Better Auth Client (Update this path if your auth client is located elsewhere)
import { authClient } from "@/lib/auth-client";
import NotificationToggle from "./NotificationToggle";

interface SidebarProps {
  onSelectBriefing: (briefing: any) => void;
  onNewChat: () => void;
  isOpen: boolean;
  toggleSidebar: () => void;
  refreshTrigger: number;
}

const Sidebar = memo(function Sidebar({ onSelectBriefing, onNewChat, isOpen, toggleSidebar, refreshTrigger }: SidebarProps) {
  const router = useRouter();
  const [history, setHistory] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  const [isCalendarLinked, setIsCalendarLinked] = useState(false);
  const [isCheckingCalendar, setIsCheckingCalendar] = useState(true);

  // Fetch User Session from Better Auth
  const { data: session } = authClient.useSession();
  const user = session?.user;

  // Fetch History
  useEffect(() => {
    async function fetchHistory() {
      // (Optional: You can uncomment the line below if you want the spinner to show while refreshing)
      setIsLoadingHistory(true); 
      try {
        const response = await getRecentBriefings();
        if (response.success && response.data) {
          setHistory(response.data);
        }
      } catch (error) {
        console.error("Failed to load history");
      } finally {
        setIsLoadingHistory(false);
      }
    }
    fetchHistory();
  }, [refreshTrigger]);

  // Fetch Calendar Status EXACTLY ONCE when the user loads
  useEffect(() => {
    async function checkCalendarStatus() {
      if (!user?.id) return; // Only run if we actually have an ID
      
      try {
        const res = await fetch("/api/calendar/status");
        const data = await res.json();
        setIsCalendarLinked(data.isConnected);
      } catch (error) {
        console.error("Failed to fetch calendar status");
      } finally {
        setIsCheckingCalendar(false);
      }
    }
    
    checkCalendarStatus();
  }, [user?.id]); // <-- THE FIX: Only re-run if the actual ID string changes!

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/"); // Redirect to login/home page
        },
      },
    });
  };

  const handleSyncCalendar = async () => {
    try {
      // 1. Optimistically try to fetch the calendar
      const response = await fetch("/api/calendar");
      const data = await response.json();

      // 2. If we don't have the token, trigger Incremental Auth!
      if (response.status === 403 || data.error?.includes("token")) {
        await authClient.linkSocial({
          provider: "google",
          scopes: ["https://www.googleapis.com/auth/calendar.readonly"],
          callbackURL: "/chat", // Bring them right back here after they say yes
        });
        return;
      }

      // 3. THE FIX: If auth was successful, explicitly tell Google to start the webhook!
      console.log("Setting up Google Calendar Webhook...");
      const watchRes = await fetch("/api/calendar/watch", { method: "POST" });
      const watchData = await watchRes.json();
      
      if (watchData.success) {
        console.log("✅ Webhook channel established!", watchData.channelId);
      } else {
        console.error("❌ Failed to establish webhook", watchData.error);
      }

      // 4. Alert the user
      if (data.success && data.domains.length > 0) {
        alert(`Successfully found upcoming meetings with: ${data.domains.join(", ")}`);
      } else {
        alert("Calendar connected, but no corporate meetings found for tomorrow.");
      }

    } catch (error) {
      console.error("Calendar sync failed:", error);
    }
  };

  return (
    <>
      {/* Mobile Overlay Background */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-gray-100 flex flex-col transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isOpen ? "translate-x-0" : "-translate-x-full md:w-0 md:overflow-hidden"}
      `}>
        
        {/* 1. Header & Toggle */}
        <div className="flex items-center justify-between p-4 pb-2">
          <span className="font-semibold text-gray-200 md:hidden">Vintro</span>
          <button 
            onClick={toggleSidebar} 
            className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 transition cursor-pointer"
          >
            <PanelLeftClose className="w-5 h-5 hidden md:block" />
            <X className="w-5 h-5 md:hidden" />
          </button>
        </div>

        {/* 2. New Chat Button */}
        <div className="px-3 pb-3">
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 768) toggleSidebar(); // Close on mobile after click
            }}
            className="flex items-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Research
          </button>
        </div>

        {/* 3. History List */}
        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2 flex items-center gap-2 mt-4">
            <Clock className="w-3 h-3" /> Recent Briefings
          </h3>

          {isLoadingHistory ? (
            <div className="flex justify-center p-4">
              <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
            </div>
          ) : history.length === 0 ? (
            <p className="text-xs text-gray-500 px-2">No past research found.</p>
          ) : (
            history.map((briefing) => (
              <button
                key={briefing.id}
                onClick={() => {
                  onSelectBriefing(briefing);
                  if (window.innerWidth < 768) toggleSidebar(); // Close on mobile after click
                }}
                className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-gray-800 text-left transition-colors group cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-gray-400 group-hover:text-blue-400 shrink-0" />
                <div className="flex-1 truncate">
                  <p className="text-sm font-medium truncate text-gray-300 group-hover:text-white">
                    {briefing.targetDomain}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>

        {/* 4. User Profile Dropdown (ChatGPT Style) */}
        <div className="p-3 border-t border-gray-800">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center cursor-pointer w-full gap-2 p-2 hover:bg-gray-800 rounded-lg transition text-left focus:outline-none">
                <Avatar className="w-8 h-8 rounded-md">
                  <AvatarImage src={user?.image || ""} alt={user?.name || "User"} />
                  <AvatarFallback className="rounded-md bg-blue-600 text-white">
                    {user?.name?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 truncate">
                  <p className="text-sm font-medium text-gray-200 truncate">{user?.name || "Loading..."}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email || "..."}</p>
                </div>
                <ChevronsUpDown className="w-4 h-4 text-gray-500 shrink-0" />
              </button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent 
              side="top" 
              align="start" 
              // THE FIX: We added the "dark" class here to force the CSS variables into dark mode!
              className="dark w-[240px] bg-gray-900 border-gray-800 text-gray-200 p-2 shadow-xl"
            >
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none text-gray-200">{user?.name}</p>
                  <p className="text-xs text-gray-400 leading-none">{user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-gray-800" />
              
              {isCheckingCalendar ? (
                <DropdownMenuItem disabled className="py-2.5 text-gray-500">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  <span>Checking status...</span>
                </DropdownMenuItem>
              ) : isCalendarLinked ? (
                <DropdownMenuItem 
                  onClick={handleSyncCalendar} 
                  // Because of the "dark" class, we can just use standard Tailwind text colors now
                  className="cursor-pointer py-2.5 text-emerald-400 focus:text-emerald-300 focus:bg-gray-800"
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  <span>✅ Calendar Connected</span>
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem 
                  onClick={handleSyncCalendar} 
                  className="cursor-pointer py-2.5 text-gray-200 focus:text-white focus:bg-gray-800"
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  <span>Sync Google Calendar</span>
                </DropdownMenuItem>
              )}
              
              <DropdownMenuItem 
                onSelect={(e) => e.preventDefault()} 
                className="p-0 cursor-default focus:bg-transparent"
              >
                <NotificationToggle />
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-gray-800" />
              
              <DropdownMenuItem 
                onClick={handleLogout} 
                className="cursor-pointer py-2.5 text-red-400 focus:text-red-300 focus:bg-gray-800"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

      </div>
    </>
  );
});

export default Sidebar;
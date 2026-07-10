import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Sidebar from "@/components/Sidebar";

const queryClient = new QueryClient();

export default function ClientLayout({ children }) {
  const [isHomePage, setIsHomePage] = React.useState(false);

  React.useEffect(() => {
    setIsHomePage(window.location.pathname === "/");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex bg-[#F9FAFB] min-h-screen font-inter">
        {!isHomePage && <Sidebar />}
        <main
          className={`flex-1 overflow-auto h-screen ${isHomePage ? "w-full" : ""}`}
        >
          {children}
        </main>
      </div>
    </QueryClientProvider>
  );
}

import AppSidebar from "@/components/sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import SocketContextProvider from "@/contexts/notification-socket-context";
import { ThemeProvider } from "next-themes";
import { PropsWithChildren } from "react";
import InitialStateLayout from "./initialstate-layout";
import ProtectedLayout from "./protected-layout";

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <ProtectedLayout>
      <SocketContextProvider>
        <InitialStateLayout>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <SidebarProvider
              style={
                {
                  "--sidebar-width": "calc(var(--spacing) * 72)",
                  "--header-height": "calc(var(--spacing) * 12)",
                } as React.CSSProperties
              }
            >
              <AppSidebar variant="inset" />
              <SidebarInset>
                <SiteHeader />
                <div className="px-4 md:px-6 py-4 md:py-6">{children}</div>
              </SidebarInset>
            </SidebarProvider>
          </ThemeProvider>
        </InitialStateLayout>
      </SocketContextProvider>
    </ProtectedLayout>
  );
}

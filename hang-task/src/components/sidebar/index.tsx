"use client";

import {
  IconDashboard,
  IconDatabase,
  IconHelp,
  IconInnerShadowTop,
  IconReport,
  IconSearch,
  IconSettings,
  IconSubtask,
  IconUsers,
} from "@tabler/icons-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { NavMain } from "./nav-main";
import { NavDocuments } from "./nav-documents";
import { NavSecondary } from "./nav-secondary";
import { NavUser } from "./nav-user";
import { useMemo } from "react";
import { useTranslations } from "next-intl";

export default function AppSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const t = useTranslations();

  const data = useMemo(
    () => ({
      navMain: [
        {
          title: t("sidebar.dashboard"),
          url: "/",
          icon: IconDashboard,
        },
        {
          title: t("sidebar.members"),
          url: "/members",
          icon: IconUsers,
        },
        {
          title: t("sidebar.tasks"),
          url: "/tasks",
          icon: IconSubtask,
        },
      ],
      navSecondary: [
        {
          title: t("sidebar.settings"),
          url: "#",
          icon: IconSettings,
        },
        {
          title: t("sidebar.get_help"),
          url: "#",
          icon: IconHelp,
        },
        {
          title: t("sidebar.search"),
          url: "#",
          icon: IconSearch,
        },
      ],
      documents: [
        {
          name: t("sidebar.data_library"),
          url: "#",
          icon: IconDatabase,
        },
        {
          name: t("sidebar.reports"),
          url: "#",
          icon: IconReport,
        },
      ],
    }),
    [t],
  );

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">Acme Inc.</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}

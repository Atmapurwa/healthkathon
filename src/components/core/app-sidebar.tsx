'use client';

import * as React from "react"
import {
    BellPlus,
    BotMessageSquare,
    HeartPlus,
    Home,
    LogOut,
    Phone,
    Pill,
    Settings,
    User,
} from "lucide-react"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInput,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import Link from "next/link"
import Image from "next/image"
import { useAuth } from "@/hooks/use-auth"

const dataNav = {
    navMain: [
        {
            title: "Reminders",
            url: "/reminders",
            icon: BellPlus,
        },
        {
            title: "interactions",
            url: "/interactions",
            icon: Pill,
        },
        {
            title: "medibot",
            url: "/medibot",
            icon: BotMessageSquare,
        },
        {
            title: "Settings",
            url: "/settings",
            icon: Settings,
        },
    ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { user, signOut, loading } = useAuth();

    const getUserInitials = () => {
        if (!user?.user_metadata?.full_name && !user?.email) return 'U';
        const name = user.user_metadata?.full_name || user.email || '';
        return name
            .split(' ')
            .map((n: string) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <Sidebar variant="inset" {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/">
                                <Image
                                    className="h-12 w-fit"
                                    src="/assets/img/logo/inhealth.webp"
                                    alt="InHealth Logo"
                                    width={4340}
                                    height={1200}
                                    priority
                                />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {dataNav.navMain.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild>
                                        <a href={item.url}>
                                            <item.icon />
                                            <span className="font-medium">{item.title}</span>
                                        </a>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}

                            {/* FEEDBACK */}
                            <SidebarMenuItem>
                                {/* <Feedback /> */}
                            </SidebarMenuItem>


                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                {/* {data?.user &&
                    <SidebarGroup className="mt-auto">
                        <SidebarGroupContent>
                            <SidebarMenu>
                                <SidebarMenuItem>
                                    <SidebarMenuButton onClick={signOut}>
                                        <LogOut />
                                        <span className="font-medium font-encode-sans">Log out</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                } */}

                {/* Logout Button */}
                {user && (
                    <SidebarGroup className="mt-auto">
                        <SidebarGroupContent>
                            <SidebarMenu>
                                <SidebarMenuItem>
                                    <SidebarMenuButton onClick={signOut}>
                                        <LogOut />
                                        <span className="font-medium">Log out</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                )}

            </SidebarContent>

            {/* User Info Footer */}
            {user && (
                <SidebarFooter>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton size="lg" asChild>
                                <Link href="/settings">
                                    {user?.user_metadata?.picture ? (
                                        <Image
                                            alt='profile picture'
                                            width={1200}
                                            height={1200}
                                            src={user.user_metadata.picture}
                                            className="rounded-full size-8"
                                            loading="lazy"
                                        />
                                    ) : (
                                        <div className="flex items-center justify-center rounded-full size-8 bg-primary text-primary-foreground font-semibold">
                                            {getUserInitials()}
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-0.5 flex-1 text-left text-sm leading-tight">
                                        <span className="font-semibold truncate">
                                            {user.user_metadata?.full_name || 'User'}
                                        </span>
                                        <span className="text-xs text-muted-foreground truncate">
                                            {user.email}
                                        </span>
                                    </div>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
            )}
        </Sidebar>
    )
}

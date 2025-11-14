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
// import { createClient } from "@/utils/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
// import Feedback from "./Feedback"
// import Plan from "./Plan"
// import { Subscription } from "@/types/subscription.types"
// import { PostgrestError } from "@supabase/supabase-js"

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

export async function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    // const supabase = await createClient()

    // const { data, error } = await supabase.auth.getUser()
    // if (error || !data?.user) {
    //     // redirect('/login')
    // }

    // GET USER ID
    // const id = data.user?.id

    // let { data: subscription, error: errorSubs } = await supabase
    //     .from('subscription')
    //     .select('plan(name)')
    //     .eq("user_id", id)
    //     .single() as {
    //         data: Subscription | null,
    //         error: PostgrestError | null
    //     };
    // if (errorSubs) {
    //     throw new Error(errorSubs.message);
    // }
    // if (!subscription) {
    //     throw new Error("Data plan tidak lengkap atau kosong.");
    // }


    // const signOut = async () => {
    //     "use server";
    //     const supabase = await createClient();

    //     const { error } = await supabase.auth.signOut();
    //     if (error) {
    //         console.error("Error signing out:", error);
    //     }
    //     redirect("/login");
    // };

    return (
        <Sidebar variant="inset" {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/">
                                <Image
                                    className="h-10 w-fit"
                                    src="/assets/img/logo/Soulmi_Logo_Color.png"
                                    alt="Soulmi Logo"
                                    width={3232}
                                    height={900}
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

            </SidebarContent>
            {/* <SidebarFooter>
                {data?.user &&
                    <Plan subs={subscription?.plan?.name} />
                }
            </SidebarFooter> */}
        </Sidebar>
    )
}

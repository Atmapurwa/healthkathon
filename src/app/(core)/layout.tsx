import { AppSidebar } from "@/components/core/app-sidebar"
import { Separator } from "@/components/ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { FontProvider } from '@/contexts/FontContext';

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Check authentication
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    // Redirect to login if not authenticated
    if (!user || error) {
        redirect('/login')
    }

    return (
        <FontProvider>

            <SidebarProvider>
                <AppSidebar />
                <SidebarInset>
                    {/* <header className="flex h-16 shrink-0 items-center gap-2">
                    <div className="flex items-center gap-2 px-4">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                        <h3>Canellia</h3>
                    </div>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 pt-0">


                </div> */}
                    {children}
                    <Toaster
                        richColors
                        closeButton
                        position="top-right"
                        toastOptions={{
                            classNames: {
                                title: 'font-cormorant! font-bold! text-lg!',
                                description: 'font-encode-sans!',
                            },
                        }}
                    />
                </SidebarInset>
            </SidebarProvider>
        </FontProvider>

    )
}
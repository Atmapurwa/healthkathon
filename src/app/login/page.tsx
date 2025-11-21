'use client'
import { handleSignInWithGoogle} from "./action";

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react";

import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import Image from "next/image";
import { cn } from "@/lib/utils";

function LoginFormContent() {
    const searchParams = useSearchParams()
    const redirectPath = searchParams.get('redirect') || '/reminders'

    const handleLogin = () => {
        handleSignInWithGoogle(redirectPath)
    }

    return (
        <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
            <div className="flex w-full max-w-sm flex-col gap-6">

                <Link href="/" className="flex items-center justify-center">
                    <Image
                        className="h-6 w-fit"
                        src="/assets/img/logo/Soulmi_Logo_Color.png"
                        alt="Soulmi Logo"
                        width={3232}
                        height={900}
                        priority
                    />
                </Link>

                <div className={cn("flex flex-col gap-6")}>
                    <Card>
                        <CardHeader className="text-center">
                            <CardTitle className="text-xl">Selamat Datang di InHealth JKN</CardTitle>
                            <CardDescription>
                                Masuk dengan akun Google Anda untuk melanjutkan
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-6">
                                <div className="flex flex-col gap-4">
                                    <Button onClick={handleLogin} variant="outline" className="w-full">
                                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path></svg>
                                        Lanjutkan dengan Google
                                    </Button>
                                </div>

                            </div>
                        </CardContent>
                    </Card>
                    <div className="text-muted-foreground font-encode-sans *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
                        By clicking continue, you agree to our <a href="/terms-of-service">Terms of Service</a>{" "}
                        and <a href="/privacy-policy">Privacy Policy</a>.
                    </div>
                </div>

            </div>
        </div>
    )
}

export default function LoginForm() {
    return (
        <Suspense fallback={
            <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
                <div className="flex w-full max-w-sm flex-col gap-6">
                    <div className="text-center">Loading...</div>
                </div>
            </div>
        }>
            <LoginFormContent />
        </Suspense>
    )
}

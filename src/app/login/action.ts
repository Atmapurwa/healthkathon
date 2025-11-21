import { createClient } from "@/lib/supabase/client";
import { redirect } from "next/navigation";

export const handleSignInWithGoogle = async (redirectPath?: string) => {
  const supabase = createClient();

  // Build callback URL with redirect parameter
  const callbackUrl = new URL('/api/auth/callback', process.env.NEXT_PUBLIC_BASE_URL!)
  if (redirectPath) {
    callbackUrl.searchParams.set('redirect', redirectPath)
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
      redirectTo: callbackUrl.toString(),
    },
  });

  if (data.url) {
    redirect(data.url); // use the redirect API for your server framework
  }
};

import React, { useState } from "react";
import { Button, Card } from "./ui";
import { LogIn, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (authError) throw authError;
    } catch (err: any) {
      setError(err.message || "Failed to sign in with Google");
      console.error("Login Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-[#2E4057] rounded-2xl flex items-center justify-center text-white mb-6">
            <LogIn size={32} />
          </div>
          <h1 className="text-3xl font-bold text-[#2E4057]">Embroidery WMS</h1>
          <p className="text-slate-500 mt-2">Sign in to manage your warehouse</p>
        </div>

        <Card className="p-8">
          <div className="space-y-6">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium border border-red-100">
                {error}
              </div>
            )}

            <Button 
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 bg-white border-2 border-slate-200 text-slate-700 px-6 py-3 rounded-xl font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-[0.98]"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="animate-spin mr-2" size={20} />
              ) : (
                <>
                  <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                  Sign in with Google
                </>
              )}
            </Button>
          </div>
        </Card>

        <p className="text-center text-xs text-slate-400">
          &copy; 2026 Embroidery Firm. All rights reserved.
        </p>
      </div>
    </div>
  );
}

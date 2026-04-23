"use client";

import Image from "next/image";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    await signIn("google", { callbackUrl: "/dashboard" });
  };

  return (
    <div className="relative min-h-screen w-full">
      
      {/* 🔥 BACKGROUND IMAGE */}
      <Image
        src="/login.jpg"
        alt="Helping Background"
        fill
        className="object-cover"
        priority
      />

      {/* DARK OVERLAY */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />

      {/* CONTENT */}
      <div className="relative z-10 grid lg:grid-cols-2 min-h-screen">

        {/* LEFT SIDE - TEXT */}
        <div className="hidden lg:flex flex-col justify-center px-16 text-white space-y-6">
          
          <h1 className="text-5xl font-bold leading-tight">
            Welcome Back 👋
          </h1>

          <p className="text-lg text-gray-200 max-w-md leading-relaxed">
            Connecting hearts, hands, and hope. <br />
            Be the reason someone gets help today.
          </p>

          <p className="text-sm text-gray-300">
            Join a community of volunteers, NGOs, and kind people making real impact.
          </p>
        </div>

        {/* RIGHT SIDE - LOGIN CARD */}
        <div className="flex items-center justify-center px-6 py-12">

          <div className="w-full max-w-md 
                          bg-white/90 backdrop-blur-xl 
                          rounded-3xl shadow-2xl 
                          p-8 space-y-5">

            {/* LOGO */}
            <div className="text-center space-y-2">
              <Image
                src="/logo/logo.png"
                alt="Helping Hand"
                width={60}
                height={60}
                className="mx-auto"
              />
              <h2 className="text-2xl font-bold text-gray-800">
                Sign In
              </h2>
            </div>

            {/* FORM */}
            <form className="space-y-4">
              
              <input
                type="email"
                placeholder="Email address"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 
                           focus:outline-none focus:ring-2 focus:ring-orange-400"
              />

              <input
                type="password"
                placeholder="Password"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 
                           focus:outline-none focus:ring-2 focus:ring-orange-400"
              />

              {/* REMEMBER */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-gray-600">
                  <input type="checkbox" />
                  Remember me
                </label>

                <span className="text-orange-500 cursor-pointer hover:underline">
                  Forgot?
                </span>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                className="w-full bg-orange-500 text-white py-3 rounded-xl 
                           font-semibold hover:bg-orange-600 transition shadow-md"
              >
                Log In
              </button>
            </form>

            {/* DIVIDER */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-300"></div>
              <span className="text-gray-400 text-sm">OR</span>
              <div className="flex-1 h-px bg-gray-300"></div>
            </div>

            {/* GOOGLE LOGIN */}
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 
                         border border-gray-300 py-3 rounded-xl 
                         hover:bg-gray-100 transition"
            >
              <Image src="/google.png" alt="Google" width={20} height={20} />
              {loading ? "Signing in..." : "Continue with Google"}
            </button>

            {/* SIGNUP */}
            <Link
              href="/register"
              className="block text-center w-full bg-green-500 text-white 
                         py-3 rounded-xl font-semibold 
                         hover:bg-green-600 transition"
            >
              Create New Account
            </Link>

            {/* FOOTER */}
            <p className="text-center text-xs text-gray-400">
              🤝 Helping Hand • Connecting Hearts
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
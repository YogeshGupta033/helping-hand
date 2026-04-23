"use client";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br 
                    from-orange-50 via-white to-orange-50 
                    flex items-center justify-center px-4 py-8">

      <div className="w-full max-w-md text-center space-y-8">

        {/* Logo */}
        <div className="flex justify-center">
          <img
            src="/logo/logo.png"
            alt="Helping Hand Logo"
            className="w-24 sm:w-28 md:w-32"
          />
        </div>

        {/* Title */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl font-bold text-orange-500">
            Helping Hand
          </h1>

          <p className="text-gray-500 text-base sm:text-lg px-4">
            Connecting NGOs, Volunteers & People in Need
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-4 mt-6">

          {/* Get Started */}
          <Link
            href="/register"
            className="w-full bg-orange-500 text-white 
                       py-4 rounded-2xl text-lg font-semibold
                       shadow-md hover:shadow-xl 

                       hover:bg-white hover:text-orange-500 border-2 border-orange-500 
                       transition-all duration-300 text-center"
          >
            Get Started 🚀
          </Link>

          {/* Sign In */}
          <Link
            href="/login"
            className="w-full border-2 border-orange-500 
                       text-orange-500 py-4 rounded-2xl 
                       text-lg font-semibold 
                       hover:bg-orange-500 hover:text-white 
                       transition-all duration-300 text-center"
          >
            Sign In
          </Link>

          {/* Divider */}
          <div className="flex items-center gap-3 my-2">
            <div className="flex-1 h-[1px] bg-gray-200"></div>
            <span className="text-gray-400 text-sm">OR</span>
            <div className="flex-1 h-[1px] bg-gray-200"></div>
          </div>

          {/* Google Login */}
          {/* <button
            onClick={() => signIn("google")}
            className="w-full flex items-center justify-center gap-3
                       py-4 rounded-2xl text-lg font-medium
                       border border-gray-300 bg-white
                       hover:shadow-md hover:bg-gray-50
                       transition-all duration-300"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-6 h-6"
            />
            Continue with Google
          </button> */}
        </div>

        {/* Footer */}
        <p className="text-gray-400 text-sm pt-6">
          🤝 Helping Hand • Connecting Hearts
        </p>
      </div>
    </main>
  );
}
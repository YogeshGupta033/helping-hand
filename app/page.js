import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Hero Section */}
        <div className="text-center mb-10">
            <center>
            <span className="text-5xl">
              <img src="/logo/logo.png" alt="Helping Hand Logo" className='h-32' />

            </span>
            </center>
          <h1 className="text-4xl font-bold text-gray-800 mb-3">
            Helping Hand
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed">
            Connecting <span className="text-orange-500 font-semibold">NGOs</span>,{' '}
            <span className="text-orange-500 font-semibold">Volunteers</span> &{' '}
            <span className="text-orange-500 font-semibold">People in Need</span>
          </p>
        </div>


        {/* Feature Pills */}


  <div className="flex flex-wrap justify-center gap-2 px-4 py-4 mb-20 max-w-8xl mx-auto min-w-[160px]">
  {[
    { emoji: '🆘', label: 'Request Help' },
    { emoji: '💰', label: 'Donate' },
    { emoji: '🧑‍🤝‍🧑', label: 'Volunteer' },
    { emoji: '🏢', label: 'NGO Network' },
    { emoji: '📦', label: 'Donate Items' },
    { emoji: '🎉', label: 'Events' },
  ].map((feature) => (
    <div
      key={feature.label}
      className="
        flex items-center justify-center
        gap-2
        px-2 md:px-5
        py-4
        min-w-[160px]
        bg-white
        rounded-2xl
        text-sm md:text-base
        font-semibold
        text-gray-700
        shadow-md
        border border-gray-100
        transition-all duration-300
        hover:bg-orange-500
        hover:text-white
        hover:shadow-2xl
        hover:scale-105
        cursor-pointer
      "
    >
      <span className="text-xl flex-shrink-0">
        {feature.emoji}
      </span>

      <span className="whitespace-nowrap">
        {feature.label}
      </span>
    </div>
  ))}
</div>


        {/* Stats */}
        <div> 
        <p>
        &nbsp;
        </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-8 px-4 py-4 max-w-8xl mx-auto min-w-[160px]">
          {[
            { number: '10K+', label: 'People Helped', emoji: '🤝' },
            { number: '500+', label: 'NGOs',          emoji: '🏢' },
            { number: '2K+',  label: 'Volunteers',    emoji: '🧑‍🤝‍🧑' },
          ].map((stat) => (
            <div
      key={stat.label}
      className="
        group
        bg-gradient-to-br from-white to-orange-50
        rounded-3xl
        px-6 py-7
        text-center
        shadow-md
        border border-orange-100
        transition-all duration-300
        hover:shadow-2xl
        hover:-translate-y-2
        hover:scale-105
        hover:bg-orange-500
        cursor-pointer
      "
    >
   <p className="text-2xl font-bold text-orange-500">{stat.number}</p>
              <p className="text-xs text-gray-400 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
        <div> 
        <p>
        &nbsp;
        </p>
        </div>


        {/* CTA Buttons */}
        <div className="flex flex-col gap-3 mb-6">
          <Link
            href="/register"
            className="w-full bg-orange-500 text-white py-4 rounded-2xl text-lg font-semibold hover:bg-orange-600 transition-all duration-200 shadow-md hover:shadow-lg text-center active:scale-95"
          >
            Get Started 🚀
          </Link>
          <Link
            href="/login"
            className="w-full border-2 border-orange-500 text-orange-500 py-4 rounded-2xl text-lg font-semibold hover:bg-orange-50 transition-all duration-200 text-center active:scale-95"
          >
            Sign In
          </Link>
        </div>

        {/* Bottom Links */}
        <div className="text-center space-y-2">
          <p className="text-gray-400 text-sm">
            Want to help without signing up?{' '}
            <Link href="/help-requests" className="text-orange-500 font-semibold hover:text-orange-600">
              Browse Requests →
            </Link>
          </p>
          <p className="text-gray-300 text-xs">
            🤝 Helping Hand © 2024 • Made with ❤️ for India
          </p>
        </div>

      </div>
    </main>
  );
}
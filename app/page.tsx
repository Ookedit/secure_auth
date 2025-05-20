import Link from "next/link"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { Button } from "@/components/ui/button"


export default async function Home() {
  const session = await getSession()

  if (session) {
    redirect("/dashboard")
  }

  return (
    <main className="flex min-h-screen flex-col lg:flex-row">
      {/* Left sidebar with branding and info */}
      <div className="hidden w-full bg-blue-600 p-10 text-white lg:flex lg:w-1/2 lg:flex-col">
        <div className="mb-0">
          <h1 className="flex items-center text-xl font-bold">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-2"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
            </svg>
            SecureAuth
          </h1>
        </div>

        <div className="relative mt-5 h-80">
              {/* Security Strength Widget */}
              <div className="absolute left-24 top-8 w-48 rounded-lg bg-white p-3 shadow-md transition-all hover:scale-105">
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-xs font-medium text-gray-700">Token Security</div>
                  <div className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">
                    Strong
                  </div>
                </div>

                <div className="mb-2 text-sm font-semibold text-gray-800">JWT + RSA Signature</div>

                {/* Mini Security Chart */}
                <div className="mt-1 h-8">
                  <svg className="h-full w-full" viewBox="0 0 100 30">
                    <defs>
                      <linearGradient id="securityGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.8" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,25 L10,20 L20,22 L30,15 L40,18 L50,10 L60,12 L70,5 L80,8 L90,3 L100,5"
                      fill="none"
                      stroke="url(#securityGradient)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M0,25 L10,20 L20,22 L30,15 L40,18 L50,10 L60,12 L70,5 L80,8 L90,3 L100,5 V30 H0 Z"
                      fill="url(#securityGradient)"
                      fillOpacity="0.2"
                    />
                  </svg>
                </div>

                <div className="mt-1 grid grid-cols-3 gap-1 text-center text-[10px]">
                  <div className="rounded bg-blue-50 p-0.5 text-blue-700">SHA-256</div>
                  <div className="rounded bg-blue-50 p-0.5 text-blue-700">2048-bit</div>
                  <div className="rounded bg-blue-50 p-0.5 text-blue-700">RSA</div>
                </div>
              </div>

              {/* Token Expiry Widget */}
              <div className="absolute left-18 top-34 w-50 rounded-lg bg-white p-3 shadow-md transition-all hover:scale-105">
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-xs font-medium text-gray-700">Token Expiry</div>
                  <div className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                    24h
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-gray-800">Auto-refresh</div>
                  <div className="relative h-10 w-10">
                    {/* Circular timer */}
                    <svg className="h-full w-full" viewBox="0 0 50 50">
                      <circle cx="25" cy="25" r="20" fill="none" stroke="#E5E7EB" strokeWidth="2" />
                      <circle
                        cx="25"
                        cy="25"
                        r="20"
                        fill="none"
                        stroke="#8B5CF6"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray="125.6"
                        strokeDashoffset="31.4"
                        transform="rotate(-90 25 25)"
                      />
                      <text
                        x="25"
                        y="25"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#6B7280"
                        fontSize="8"
                        fontWeight="bold"
                      >
                        75%
                      </text>
                    </svg>
                  </div>
                </div>

                <div className="mt-1 grid grid-cols-3 gap-1 text-center text-[10px]">
                  <div className="rounded bg-purple-50 p-0.5 text-purple-700">Created</div>
                  <div className="rounded bg-purple-50 p-0.5 text-purple-700">Active</div>
                  <div className="rounded bg-purple-50 p-0.5 text-purple-700">Expires</div>
                </div>
              </div>

              {/* Active Sessions Widget */}
              <div className="absolute right-23 top-18 w-48 rounded-lg bg-white p-3 shadow-md transition-all hover:scale-105">
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-xs font-medium text-gray-700">Active Sessions</div>
                  <div className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-100">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500"></span>
                    </span>
                  </div>
                </div>

                <div className="mb-2 text-sm font-semibold text-gray-800">Real-time tracking</div>

                {/* Mini Line Chart */}
                <div className="mt-1 h-8">
                  <svg className="h-full w-full" viewBox="0 0 100 30">
                    <defs>
                      <linearGradient id="sessionsGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.8" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,15 L10,18 L20,12 L30,20 L40,10 L50,15 L60,8 L70,22 L80,17 L90,5 L100,10"
                      fill="none"
                      stroke="url(#sessionsGradient)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M0,15 L10,18 L20,12 L30,20 L40,10 L50,15 L60,8 L70,22 L80,17 L90,5 L100,10 V30 H0 Z"
                      fill="url(#sessionsGradient)"
                      fillOpacity="0.2"
                    />
                  </svg>
                </div>

                <div className="mt-1 grid grid-cols-2 gap-1">
                  <div className="rounded bg-amber-50 p-0.5 text-center text-[10px] text-amber-700">
                    <div className="font-semibold">12</div>
                    <div className="text-[8px] opacity-80">Active</div>
                  </div>
                  <div className="rounded bg-amber-50 p-0.5 text-center text-[10px] text-amber-700">
                    <div className="font-semibold">142</div>
                    <div className="text-[8px] opacity-80">Today</div>
                  </div>
                </div>
              </div>
        </div>

        <div className="mt-12">
          <h2 className="mb-4 text-3xl font-bold">Secure, Fast and Reliable</h2>
          <p className="opacity-80">
            Our authentication system provides secure token-based access across multiple systems. Tokens are
            cryptographically signed and can t be forged or tampered with.
          </p>
        </div>
      </div>

      {/* Right side with auth forms */}
      <div className="flex w-full flex-col justify-between p-8 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mt-40 text-center">
            <h1 className="text-2xl font-bold">Sign up for an account</h1>
            <p className="text-muted-foreground">Secure access to all company systems</p>
          </div>

          <div className="flex flex-col gap-4">
            <Button variant="outline" className="flex items-center justify-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 2a14.5 14.5 0 0 0 0 20a14.5 14.5 0 0 0 0-20" />
                <path d="M2 12h20" />
              </svg>
              Sign Up with SSO
            </Button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t"></span>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or with email</span>
              </div>
            </div>

            <div className="space-y-4">
              <Link href="/register" className="w-full">
                <Button className="w-full bg-blue-600 hover:bg-blue-700">Create Account</Button>
              </Link>

              <div className="text-center text-sm">
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          <Link href="/privacy" className="hover:underline">
            Privacy Policy
          </Link>
          <span className="mx-2">•</span>
          <Link href="/terms" className="hover:underline">
            Terms of Service
          </Link>
        </div>
      </div>
    </main>
  )
}


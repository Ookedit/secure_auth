"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { loginUser } from "@/lib/auth-actions"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    if (searchParams.get("registered") === "true") {
      setShowSuccess(true)
    }
  }, [searchParams])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    setError("")

    const formData = new FormData(event.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      await loginUser({ email, password })
      router.push("/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
    } finally {
      setIsLoading(false)
    }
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

        <div className="relative mt-5 h-96">
          {/* Login Security Widget */}
          <div className="absolute left-4 top-4 w-56 animate-float rounded-lg bg-white p-4 shadow-xl transition-all hover:scale-105">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-sm font-medium text-gray-700">Login Security</div>
              <div className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">Protected</div>
            </div>

            <div className="mb-2 text-lg font-semibold text-gray-800">Multi-factor Auth</div>

            {/* Mini Security Illustration */}
            <div className="mt-2 flex items-center justify-center">
              <svg
                className="h-10 w-10 text-blue-600"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 11l3 3 5-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-check"
                />
              </svg>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1 text-center text-xs">
              <div className="rounded bg-blue-50 p-1 text-blue-700">Password</div>
              <div className="rounded bg-blue-50 p-1 text-blue-700">2FA</div>
              <div className="rounded bg-blue-50 p-1 text-blue-700">Biometric</div>
            </div>
          </div>

          {/* Session Management Widget */}
          <div className="absolute right-4 top-4 w-56 animate-float-delayed rounded-lg bg-white p-4 shadow-xl transition-all hover:scale-105">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-sm font-medium text-gray-700">Session Management</div>
              <div className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">Automatic</div>
            </div>

            <div className="mb-2 text-lg font-semibold text-gray-800">Secure Sessions</div>

            {/* Mini Session Chart */}
            <div className="mt-2 h-10">
              <svg className="h-full w-full" viewBox="0 0 100 30">
                <defs>
                  <linearGradient id="sessionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.8" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,20 L10,18 L20,15 L30,10 L40,12 L50,8 L60,15 L70,10 L80,5 L90,8 L100,3"
                  fill="none"
                  stroke="url(#sessionGradient)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M0,20 L10,18 L20,15 L30,10 L40,12 L50,8 L60,15 L70,10 L80,5 L90,8 L100,3 V30 H0 Z"
                  fill="url(#sessionGradient)"
                  fillOpacity="0.2"
                />
                <circle className="animate-pulse" cx="100" cy="3" r="2" fill="#3B82F6" />
              </svg>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-1">
              <div className="rounded bg-blue-50 p-1 text-center text-xs text-blue-700">
                <div className="font-semibold">Auto-logout</div>
                <div className="text-[10px] opacity-80">After inactivity</div>
              </div>
              <div className="rounded bg-blue-50 p-1 text-center text-xs text-blue-700">
                <div className="font-semibold">IP Tracking</div>
                <div className="text-[10px] opacity-80">Anomaly detection</div>
              </div>
            </div>
          </div>

          {/* Failed Attempts Widget */}
          <div className="absolute left-10 bottom-4 w-56 animate-float-reverse rounded-lg bg-white p-4 shadow-xl transition-all hover:scale-105">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-sm font-medium text-gray-700">Login Attempts</div>
              <div className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">Protected</div>
            </div>

            <div className="mb-2 text-lg font-semibold text-gray-800">Brute Force Defense</div>

            {/* Mini Bar Chart */}
            <div className="mt-2 flex h-10 items-end justify-between space-x-1">
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[10%] w-full rounded-t bg-red-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">Mon</div>
              </div>
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[5%] w-full rounded-t bg-red-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">Tue</div>
              </div>
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[20%] w-full rounded-t bg-red-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">Wed</div>
              </div>
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[15%] w-full rounded-t bg-red-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">Thu</div>
              </div>
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[8%] w-full rounded-t bg-red-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">Fri</div>
              </div>
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[3%] w-full rounded-t bg-red-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">Sat</div>
              </div>
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[7%] w-full rounded-t bg-red-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">Sun</div>
              </div>
            </div>

            <div className="mt-3 rounded bg-red-50 p-1 text-center text-xs text-red-700">
              <div className="font-semibold">Automatic lockout after 5 failed attempts</div>
            </div>
          </div>
        </div>

        <div className="mt-auto">
          <h2 className="mb-4 text-3xl font-bold">Welcome Back</h2>
          <p className="opacity-80">Sign in to access all company systems with a single secure authentication token.</p>
        </div>
      </div>

      {/* Right side with login form */}
      <div className="flex w-full flex-col justify-between p-8 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mt-30">
            <h1 className="text-2xl font-bold">Sign in to your account</h1>
            <p className="text-muted-foreground">Enter your credentials to access your account</p>
          </div>

          {showSuccess && (
            <Alert className="mb-4 border-green-500 bg-green-50 text-green-700">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>Account created successfully! You can now sign in.</AlertDescription>
            </Alert>
          )}

          {error && <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-500">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/forgot-password" className="text-sm text-blue-600 hover:text-blue-500">
                  Forgot password?
                </Link>
              </div>
              <Input id="password" name="password" type="password" required />
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>

            <div className="text-center text-sm">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-medium text-blue-600 hover:text-blue-500">
                Sign up
              </Link>
            </div>
          </form>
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

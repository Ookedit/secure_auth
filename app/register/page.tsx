"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { registerUser } from "@/lib/auth-actions"

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    setError("")

    const formData = new FormData(event.currentTarget)
    const firstName = formData.get("firstName") as string
    const lastName = formData.get("lastName") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      await registerUser({ firstName, lastName, email, password })
      router.push("/login?registered=true")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed")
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
          {/* Password Strength Widget */}
          <div className="absolute left-4 top-4 w-56 animate-float rounded-lg bg-white p-4 shadow-xl transition-all hover:scale-105">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-sm font-medium text-gray-700">Password Strength</div>
              <div className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">Secure</div>
            </div>

            <div className="mb-2 text-lg font-semibold text-gray-800">Strong Requirements</div>

            {/* Password Strength Meter */}
            <div className="mt-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">Complexity</span>
                <div className="h-2 w-32 rounded-full bg-gray-200">
                  <div className="h-2 w-28 rounded-full bg-gradient-to-r from-green-300 to-green-500"></div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">Length</span>
                <div className="h-2 w-32 rounded-full bg-gray-200">
                  <div className="h-2 w-24 rounded-full bg-gradient-to-r from-green-300 to-green-500"></div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">Uniqueness</span>
                <div className="h-2 w-32 rounded-full bg-gray-200">
                  <div className="h-2 w-32 rounded-full bg-gradient-to-r from-green-300 to-green-500"></div>
                </div>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-1 text-center text-[10px]">
              <div className="rounded bg-green-50 p-0.5 text-green-700">8+ chars</div>
              <div className="rounded bg-green-50 p-0.5 text-green-700">1+ symbol</div>
              <div className="rounded bg-green-50 p-0.5 text-green-700">1+ number</div>
              <div className="rounded bg-green-50 p-0.5 text-green-700">Mixed case</div>
            </div>
          </div>

          {/* Access Control Widget - Keeping this one as requested */}
          <div className="absolute right-4 top-4 w-56 animate-float-delayed rounded-lg bg-white p-4 shadow-xl transition-all hover:scale-105">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-sm font-medium text-gray-700">Access Control</div>
              <div className="rounded-full bg-teal-100 px-2 py-1 text-xs font-semibold text-teal-700">RBAC</div>
            </div>

            <div className="mb-2 text-lg font-semibold text-gray-800">Role-based permissions</div>

            {/* Mini Bar Chart */}
            <div className="mt-2 flex h-16 items-end justify-between space-x-1">
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[20%] w-full animate-grow-bar rounded-t bg-gradient-to-t from-teal-500 to-cyan-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">Guest</div>
              </div>
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[40%] w-full animate-grow-bar animation-delay-200 rounded-t bg-gradient-to-t from-teal-500 to-cyan-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">User</div>
              </div>
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[65%] w-full animate-grow-bar animation-delay-400 rounded-t bg-gradient-to-t from-teal-500 to-cyan-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">Editor</div>
              </div>
              <div className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="h-[90%] w-full animate-grow-bar animation-delay-600 rounded-t bg-gradient-to-t from-teal-500 to-cyan-400"></div>
                <div className="mt-1 text-[10px] text-gray-600">Admin</div>
              </div>
            </div>
          </div>

          {/* User Verification Widget - New widget */}
          <div className="absolute left-10 bottom-4 w-56 animate-float-reverse rounded-lg bg-white p-4 shadow-xl transition-all hover:scale-105">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-sm font-medium text-gray-700">User Verification</div>
              <div className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">Automated</div>
            </div>

            <div className="mb-2 text-lg font-semibold text-gray-800">Email Verification</div>

            {/* Verification Process Steps */}
            <div className="mt-2">
              <div className="relative">
                <div className="absolute left-2 top-0 h-full w-0.5 bg-gray-200"></div>
                <div className="relative mb-3 flex items-center">
                  <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white">
                    <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      ></path>
                    </svg>
                  </div>
                  <div className="ml-3 text-xs">
                    <p className="font-medium">Register</p>
                  </div>
                </div>
                <div className="relative mb-3 flex items-center">
                  <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white">
                    <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      ></path>
                    </svg>
                  </div>
                  <div className="ml-3 text-xs">
                    <p className="font-medium">Verify Email</p>
                  </div>
                </div>
                <div className="relative flex items-center">
                  <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-blue-500 bg-white">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                  </div>
                  <div className="ml-3 text-xs">
                    <p className="font-medium">Access Granted</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto">
          <h2 className="mb-4 text-3xl font-bold">Create Your Account</h2>
          <p className="opacity-80">
            Register to get secure access to all company systems with a single authentication token.
          </p>
        </div>
      </div>

      {/* Right side with registration form */}
      <div className="flex w-full flex-col justify-between p-8 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-2xl font-bold">Sign up for an account</h1>
            <p className="text-muted-foreground">Enter your information to create an account</p>
          </div>

          {error && <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-500">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First name</Label>
                <Input id="firstName" name="firstName" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last name</Label>
                <Input id="lastName" name="lastName" required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
              </div>
              <Input id="password" name="password" type="password" required />
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
              {isLoading ? "Creating account..." : "Create account"}
            </Button>

            <div className="text-center text-sm">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
                Sign in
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

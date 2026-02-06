import React, { useState } from 'react'
import { motion } from 'motion/react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('password')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      await login(username, password)
      toast.success('Login successful')
      navigate('/admin', { replace: true })
    } catch (err: any) {
      toast.error(err?.message || 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="h-screen w-full">
      <Toaster richColors />
      <div className="grid grid-cols-1 lg:grid-cols-10 h-full">
        {/* Left 70% */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="relative flex items-center justify-center p-8 lg:p-12 overflow-hidden col-span-10 lg:col-span-6"
        >
          {/* Pure blue gradient background with bubble accents */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-600 to-blue-500" />
          <div className="absolute -left-40 -top-40 size-[520px] rounded-full bg-white/10 blur-3xl" />
          <div className="absolute right-[-60px] top-[-40px] size-[420px] rounded-full bg-white/10 blur-3xl" />
          <div className="absolute left-12 bottom-[-60px] size-[340px] rounded-full bg-white/10 blur-3xl" />
          <div className="relative z-10 text-center max-w-2xl">
            <div className="mx-auto mb-6 inline-flex h-24 w-24 items-center justify-center rounded-full bg-white shadow ring-1 ring-black/5">
              <img src="/images/bataanlogo.png" alt="Logo" className="h-18 w-18 object-contain rounded-full" onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display='none'}} />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">1 BAC</h1>
            <p className="text-lg md:text-xl font-semibold text-white/90 mt-1">1 Bataan Action Center</p>
            <p className="text-sm md:text-base text-white/80 mt-4">About Monitoring</p>
            <div className="mt-6 space-y-2 text-white/85">
              <p className="text-sm md:text-base">Real-time monitoring of incidents, actions, and patrol performance across all districts.</p>
              <p className="text-sm md:text-base">Modern dashboards, streamlined reporting, and clear KPIs to support data-driven decisions.</p>
              <p className="text-sm md:text-base">Secure access for authorized personnel within the Provincial Government of Bataan.</p>
            </div>
          </div>
        </motion.div>

        {/* Right 30% */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="flex items-center justify-center bg-background p-6 lg:p-10 col-span-10 lg:col-span-4"
        >
          <div className="w-full max-w-md mx-auto">
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="mb-6">
                  <h2 className="text-xl font-semibold">Welcome Back</h2>
                  <p className="text-sm text-foreground/60 mt-1">Sign in to continue</p>
                </div>
                <form className="grid gap-4" onSubmit={handleSubmit}>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium" htmlFor="username">Username</label>
                    <Input id="username" type="text" placeholder="admin" className="h-10" value={username} onChange={(e)=>setUsername(e.target.value)} required />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium" htmlFor="password">Password</label>
                    <Input id="password" type="password" placeholder="••••••••" className="h-10" value={password} onChange={(e)=>setPassword(e.target.value)} required />
                  </div>
                  <Button type="submit" disabled={submitting} className="h-10 bg-blue-600 hover:bg-blue-600/90">
                    {submitting ? 'Signing in…' : 'Log In'}
                  </Button>
                </form>
                <Separator className="my-6" />
                <div className="text-xs text-foreground/60">© 2026 Provincial Government of Bataan</div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

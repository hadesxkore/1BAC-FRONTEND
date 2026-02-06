import React from 'react'
import { motion } from 'motion/react'
import ReactApexChart from 'react-apexcharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { CheckCircle2, XCircle, Activity, AlertTriangle, Building2, LayoutGrid } from 'lucide-react'

// -------------------- Sample Data --------------------
const MUNICIPALITIES = [
  { name: 'Abucay', status: 'active' as const, district: 1 },
  { name: 'Bagac', status: 'inactive' as const, district: 1 },
  { name: 'Balanga City', status: 'warning' as const, district: 2 },
  { name: 'Dinalupihan', status: 'active' as const, district: 1 },
  { name: 'Hermosa', status: 'active' as const, district: 1 },
  { name: 'Limay', status: 'warning' as const, district: 2 },
  { name: 'Mariveles', status: 'active' as const, district: 2 },
  { name: 'Morong', status: 'inactive' as const, district: 2 },
]

const STATS = {
  active: MUNICIPALITIES.filter((m) => m.status === 'active').length,
  inactive: MUNICIPALITIES.filter((m) => m.status === 'inactive').length,
  totalActions: 432,
  totalIncidents: 221,
}

const byDistrict = [1, 2].map((d) => {
  const inDistrict = MUNICIPALITIES.filter((m) => m.district === d)
  const active = inDistrict.filter((m) => m.status === 'active').length
  const inactive = inDistrict.filter((m) => m.status === 'inactive').length
  const total = inDistrict.length || 1
  const pct = Math.round((active / total) * 100)
  return { district: d, active, inactive, total, pct }
})

const glass = 'rounded-2xl border border-black/5 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)]'

function StatCard({ title, value, icon: Icon, accent }: { title: string; value: React.ReactNode; icon: React.ElementType; accent: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <Card className={cn(glass, 'p-0')}> 
        <CardHeader className="flex flex-row items-center justify-between gap-4 pt-5 pr-8">
          <CardTitle className="text-[13px] md:text-sm text-foreground/70">{title}</CardTitle>
          <div className={cn('inline-flex h-10 w-10 md:h-11 md:w-11 items-center justify-center rounded-xl text-white ring-1 ring-white/40 shadow-sm', accent)}>
            <Icon className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent className="pt-0 pb-5">
          <div className="text-2xl md:text-3xl font-semibold">{value}</div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export default function Dashboard() {
  // -------------------- Charts --------------------
  const districtBar = {
    series: [
      { name: 'Active', data: byDistrict.map((d) => d.active) },
      { name: 'Inactive', data: byDistrict.map((d) => d.inactive) },
    ],
    options: {
      chart: { type: 'bar', toolbar: { show: false }, height: 280, foreColor: 'currentColor' },
      plotOptions: { bar: { horizontal: false, columnWidth: '40%', borderRadius: 6 } },
      dataLabels: { enabled: false },
      stroke: { show: true, width: 2, colors: ['transparent'] },
      xaxis: { categories: byDistrict.map((d) => `District ${d.district}`) },
      yaxis: { min: 0, max: 4, tickAmount: 4 },
      colors: ['#22c55e', '#ef4444'],
      grid: { borderColor: 'rgba(125,125,125,0.18)' },
      legend: { position: 'top' as const },
      tooltip: { theme: 'dark' as const },
    },
  }

  const actionsDonut = {
    series: [120, 96, 72, 48],
    options: {
      chart: { type: 'donut', toolbar: { show: false }, foreColor: 'currentColor' },
      labels: ['Resolved', 'In Progress', 'Queued', 'Rejected'],
      colors: ['#2563eb', '#22c55e', '#f59e0b', '#ef4444'],
      dataLabels: { enabled: false },
      legend: { position: 'bottom' as const },
      stroke: { width: 0 },
    },
  }

  const incidentsBar = {
    series: [
      { name: 'Incidents', data: [28, 34, 22, 18, 44, 33] },
    ],
    options: {
      chart: { type: 'bar', toolbar: { show: false }, foreColor: 'currentColor' },
      plotOptions: { bar: { horizontal: true, barHeight: '60%', borderRadius: 6 } },
      colors: ['#f97316'],
      grid: { borderColor: 'rgba(125,125,125,0.18)' },
      dataLabels: { enabled: false },
      xaxis: { categories: ['Theft', 'Vandalism', 'Accident', 'Fire', 'Disaster', 'Others'] },
    },
  }

  return (
    <div className="p-4 sm:p-5 md:p-6 lg:p-8 space-y-6">
      {/* Top stats */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Active Municipalities" value={STATS.active} icon={CheckCircle2} accent="bg-green-500" />
        <StatCard title="Inactive Municipalities" value={STATS.inactive} icon={XCircle} accent="bg-red-500" />
        <StatCard title="Total Actions" value={STATS.totalActions} icon={Activity} accent="bg-indigo-500" />
        <StatCard title="Total Incidents" value={STATS.totalIncidents} icon={AlertTriangle} accent="bg-orange-500" />
      </div>

      {/* Middle section: Municipality List and District Distribution */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="lg:col-span-2">
          <Card className={cn(glass)}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white"><Building2 className="h-4 w-4"/></div>
                <div>
                  <CardTitle>Municipality List</CardTitle>
                  <CardDescription>Active, warning, and inactive across Bataan</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-black/5 dark:border-white/10 overflow-hidden">
                <div className="hidden sm:grid grid-cols-3 bg-black/5 dark:bg-white/5 text-xs font-medium uppercase tracking-wide">
                  <div className="px-3 py-2">Municipality</div>
                  <div className="px-3 py-2">Status</div>
                  <div className="px-3 py-2">District</div>
                </div>
                <ScrollArea className="max-h-[360px]">
                  <ul className="divide-y divide-black/5 dark:divide-white/10">
                    {MUNICIPALITIES.map((m) => (
                      <li key={m.name} className="px-3 py-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2">
                          <div className="font-medium">{m.name}</div>
                          <div>
                            {m.status === 'active' && <Badge className="bg-green-500 hover:bg-green-500">Active</Badge>}
                            {m.status === 'warning' && <Badge className="bg-amber-500 hover:bg-amber-500">Warning</Badge>}
                            {m.status === 'inactive' && <Badge className="bg-red-500 hover:bg-red-500">Inactive</Badge>}
                          </div>
                          <div className="text-foreground/70">District {m.district}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <Card className={cn(glass)}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white"><LayoutGrid className="h-4 w-4"/></div>
                <div>
                  <CardTitle>District Distribution</CardTitle>
                  <CardDescription>Municipality status by district ({new Date().toDateString()})</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ReactApexChart type="bar" height={280} series={districtBar.series as any} options={districtBar.options as any} />
              <Separator className="my-4" />
              <div className="space-y-3">
                {byDistrict.map((d) => (
                  <div key={d.district} className="flex items-center justify-between text-sm">
                    <div className="font-medium">District {d.district}</div>
                    <div className="text-foreground/70">{d.active} active / {d.total} total · {d.pct}%</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom charts */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <Card className={cn(glass)}>
            <CardHeader>
              <CardTitle>Actions Breakdown</CardTitle>
              <CardDescription>Resolved vs pipeline</CardDescription>
            </CardHeader>
            <CardContent>
              <ReactApexChart type="donut" series={actionsDonut.series as any} options={actionsDonut.options as any} height={280} />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <Card className={cn(glass)}>
            <CardHeader>
              <CardTitle>Incidents Breakdown</CardTitle>
              <CardDescription>Most frequent incident types</CardDescription>
            </CardHeader>
            <CardContent>
              <ReactApexChart type="bar" series={incidentsBar.series as any} options={incidentsBar.options as any} height={280} />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

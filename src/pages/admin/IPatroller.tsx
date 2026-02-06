import React, { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, } from '@/components/ui/alert-dialog'
import { Toaster } from '@/components/ui/sonner'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { CheckCircle2, XCircle, BarChart3, Activity } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const glass = 'rounded-2xl border border-black/5 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)]'

// Sample data
const MUNICIPALITIES = [
  { id: 'abucay', name: 'Abucay', district: 1 },
  { id: 'bagac', name: 'Bagac', district: 1 },
  { id: 'balanga', name: 'Balanga City', district: 2 },
]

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

// Status helper
function getStatus(total: number) {
  if (total >= 14) return { label: 'Active', color: 'bg-green-500' }
  if (total === 13) return { label: 'Warning', color: 'bg-amber-500' }
  return { label: 'Inactive', color: 'bg-red-500' }
}

export default function IPatroller() {
  const [month, setMonth] = useState<Date>(new Date())
  const days = useMemo(() => eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) }), [month])

  // counts[municipalityId][dateKey] = number
  const [counts, setCounts] = useState<Record<string, Record<string, number | undefined>>>({})
  const [pending, setPending] = useState<{ muniId: string; dateKey: string; value: number } | null>(null)
  const [query, setQuery] = useState('')
  const [districtFilter, setDistrictFilter] = useState<string>('all')
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  const totals = useMemo(() => {
    const t: Record<string, number> = {}
    MUNICIPALITIES.forEach((m) => {
      const row = counts[m.id] || {}
      t[m.id] = days.reduce((acc, d) => acc + (row[format(d, 'yyyy-MM-dd')] || 0), 0)
    })
    return t
  }, [counts, days])

  const activeTotal = Object.values(totals).filter((v) => v >= 14).length
  const inactiveTotal = Object.values(totals).filter((v) => v <= 12).length
  const avgActive = Math.round((activeTotal / (MUNICIPALITIES.length || 1)) * 100)

  const handleConfirm = () => {
    if (!pending) return
    setCounts((prev) => {
      const next = { ...prev }
      next[pending.muniId] = { ...(next[pending.muniId] || {}), [pending.dateKey]: pending.value }
      return next
    })
    toast.success('Saved patrol count', { description: `${pending.value} saved for ${pending.dateKey}` })
    setPending(null)
  }

  return (
    <div className="p-4 sm:p-5 md:p-6 lg:p-8 space-y-6">
      <Toaster richColors />

      {/* Top stats */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Patrols" value={Object.values(totals).reduce((a, b) => a + b, 0)} icon={BarChart3} accent="bg-blue-600" />
        <StatCard title="Active Count" value={activeTotal} icon={CheckCircle2} accent="bg-green-500" />
        <StatCard title="Inactive Count" value={inactiveTotal} icon={XCircle} accent="bg-red-500" />
        <StatCard title="Avg Active %" value={`${avgActive}%`} icon={Activity} accent="bg-indigo-500" />
      </div>

      {/* Main card */}
      <Card className={cn(glass)}>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle>{format(month, 'MMMM yyyy')} Patrol Data</CardTitle>
              <CardDescription>{MUNICIPALITIES.length} municipalities</CardDescription>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Badge className="bg-green-500 hover:bg-green-500">14+ = Active</Badge>
              <Badge className="bg-amber-500 hover:bg-amber-500">13 = Warning</Badge>
              <Badge className="bg-red-500 hover:bg-red-500">12- = Inactive</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="daily">
            <TabsList className="mb-2 flex flex-wrap items-center gap-2">
              <TabsTrigger value="daily">Daily Counts</TabsTrigger>
              <TabsTrigger value="criteria">Criteria</TabsTrigger>
              <TabsTrigger value="top">Top Performers</TabsTrigger>
            </TabsList>

            {/* Filters toolbar */}
            <div className="mb-4 flex flex-wrap gap-2 items-center">
              <div className="w-full sm:w-auto">
                <Input
                  placeholder="Search municipality"
                  value={query}
                  onChange={(e) => setQuery(e.currentTarget.value)}
                  className="h-9 bg-background"
                />
              </div>
              <Select value={districtFilter} onValueChange={setDistrictFilter}>
                <SelectTrigger className="w-[150px] h-9 bg-background"><SelectValue placeholder="All Districts" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Districts</SelectItem>
                  <SelectItem value="1">1st District</SelectItem>
                  <SelectItem value="2">2nd District</SelectItem>
                </SelectContent>
              </Select>
              <Select value={String(month.getMonth())} onValueChange={(v) => setMonth(startOfMonth(new Date(month.getFullYear(), Number(v), 1)))}>
                <SelectTrigger className="w-[140px] h-9 bg-background">
                  <SelectValue placeholder="Month" />
                </SelectTrigger>
                <SelectContent>
                  {monthNames.map((label, idx) => (
                    <SelectItem key={label} value={String(idx)}>{label} {month.getFullYear()}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <TabsContent value="daily" className="space-y-4">
              {/* Strict grid table with sticky first 2 columns and header */}
              <div className="rounded-xl border border-black/5 dark:border-white/10 overflow-hidden">
                <ScrollArea className="w-full overflow-x-auto pb-2">
                  <div className="min-w-[1000px]">
                    {/* Header */}
                    <div
                      className="grid text-[12px] font-medium uppercase tracking-wide bg-black/5 dark:bg-white/5"
                      style={{ gridTemplateColumns: `240px 140px repeat(${days.length}, 88px)` }}
                    >
                      <div className="px-3 py-2 sticky left-0 z-30 bg-background supports-[backdrop-filter]:bg-background/80 shadow-[inset_-8px_0_8px_-8px_rgba(0,0,0,0.12)]">Municipality</div>
                      <div className="px-3 py-2 text-center sticky z-30 bg-background supports-[backdrop-filter]:bg-background/80 shadow-[inset_-8px_0_8px_-8px_rgba(0,0,0,0.12)]" style={{ left: 240 }}>District</div>
                      {days.map((d) => (
                        <div key={d.toISOString()} className="px-3 py-2 text-center">{format(d, 'EEE d')}</div>
                      ))}
                    </div>

                    {/* Rows */}
                    <div>
                      {MUNICIPALITIES.filter((m) => (!query || m.name.toLowerCase().includes(query.toLowerCase())) && (districtFilter === 'all' || String(m.district) === districtFilter)).map((m) => {
                        const total = totals[m.id] || 0
                        const status = getStatus(total)
                        return (
                          <div
                            key={m.id}
                            className="grid items-start gap-0 border-t border-black/5 dark:border-white/10"
                            style={{ gridTemplateColumns: `240px 140px repeat(${days.length}, 88px)` }}
                          >
                            {/* Municipality (sticky) */}
                            <div className="px-3 py-3 sticky left-0 z-20 bg-background supports-[backdrop-filter]:bg-background/80 shadow-[inset_-8px_0_8px_-8px_rgba(0,0,0,0.08)]">
                              <div className="flex items-center gap-2">
                                <div className="font-medium">{m.name}</div>
                                <Badge className={cn(status.color)}>{status.label}</Badge>
                              </div>
                            </div>

                            {/* District (sticky) */}
                            <div className="px-3 py-3 flex items-center justify-center sticky z-20 bg-background supports-[backdrop-filter]:bg-background/80 shadow-[inset_-8px_0_8px_-8px_rgba(0,0,0,0.08)]" style={{ left: 240 }}>
                              <Badge variant="secondary" className="text-[11px] whitespace-nowrap">{m.district}st District</Badge>
                            </div>

                            {/* Day inputs */}
                            {days.map((d) => {
                              const key = format(d, 'yyyy-MM-dd')
                              const value = counts[m.id]?.[key] ?? ''
                              return (
                                <div key={key} className="px-2 py-2">
                                  <Input
                                    type="number"
                                    value={value as any}
                                    placeholder="0"
                                    onChange={(e) => {
                                      const v = e.currentTarget.value
                                      setCounts((prev) => ({ ...prev, [m.id]: { ...(prev[m.id] || {}), [key]: Number(v) } }))
                                    }}
                                    onBlur={(e) => {
                                      const num = Number(e.currentTarget.value)
                                      if (!Number.isFinite(num)) return
                                      setPending({ muniId: m.id, dateKey: key, value: num })
                                    }}
                                    className="h-9 text-sm"
                                  />
                                </div>
                              )
                            })}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="criteria" className="space-y-4">
              <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)]">
                <ScrollArea className="w-full overflow-x-auto">
                  <div className="min-w-[1400px]">
                    {(() => {
                      type Row = { idx:number; name:string; district:number; barangays:number; minPerDay:number; targetPerDay:number; daysToComplete:number; frequencyPerWeek:number; actual:[number,number,number,number]; attended:[number,number,number,number]; }
                      const data: Row[] = [
                        // 1st District
                        { idx:1, name:'Abucay', district:1, barangays:9,  minPerDay:1, targetPerDay:7, daysToComplete:1, frequencyPerWeek:5, actual:[30,0,0,0], attended:[27,0,0,0] },
                        { idx:2, name:'Orani', district:1, barangays:29, minPerDay:1, targetPerDay:7, daysToComplete:4, frequencyPerWeek:2, actual:[25,0,0,0], attended:[20,0,0,0] },
                        { idx:3, name:'Samal', district:1, barangays:14, minPerDay:1, targetPerDay:7, daysToComplete:2, frequencyPerWeek:4, actual:[18,0,0,0], attended:[16,0,0,0] },
                        { idx:4, name:'Hermosa', district:1, barangays:23, minPerDay:1, targetPerDay:7, daysToComplete:3, frequencyPerWeek:2, actual:[21,0,0,0], attended:[18,0,0,0] },
                        // 2nd District
                        { idx:5, name:'Balanga City', district:2, barangays:25, minPerDay:1, targetPerDay:7, daysToComplete:4, frequencyPerWeek:2, actual:[22,0,0,0], attended:[19,0,0,0] },
                        { idx:6, name:'Pilar', district:2, barangays:19, minPerDay:1, targetPerDay:7, daysToComplete:3, frequencyPerWeek:3, actual:[20,0,0,0], attended:[17,0,0,0] },
                        { idx:7, name:'Orion', district:2, barangays:23, minPerDay:1, targetPerDay:7, daysToComplete:3, frequencyPerWeek:3, actual:[19,0,0,0], attended:[15,0,0,0] },
                        { idx:8, name:'Limay', district:2, barangays:14, minPerDay:1, targetPerDay:7, daysToComplete:2, frequencyPerWeek:4, actual:[18,0,0,0], attended:[16,0,0,0] },
                        // 3rd District
                        { idx:9,  name:'Bagac', district:3, barangays:14, minPerDay:1, targetPerDay:7, daysToComplete:2, frequencyPerWeek:4, actual:[16,0,0,0], attended:[12,0,0,0] },
                        { idx:10, name:'Dinalupihan', district:3, barangays:46, minPerDay:1, targetPerDay:7, daysToComplete:7, frequencyPerWeek:2, actual:[28,0,0,0], attended:[24,0,0,0] },
                        { idx:11, name:'Mariveles', district:3, barangays:18, minPerDay:1, targetPerDay:7, daysToComplete:3, frequencyPerWeek:3, actual:[21,0,0,0], attended:[18,0,0,0] },
                        { idx:12, name:'Morong', district:3, barangays:5,  minPerDay:1, targetPerDay:5, daysToComplete:1, frequencyPerWeek:5, actual:[10,0,0,0], attended:[9,0,0,0] },
                      ]

                      const headerCols = `80px 220px 120px 160px 160px 140px 240px 180px repeat(4,140px) repeat(4,160px) repeat(4,140px) 140px`

                      const weekLabels = ['Week 1','Week 2','Week 3','Week 4']

                      const RowWrapper = ({ children }:{ children:React.ReactNode }) => (
                        <div className="grid items-center" style={{ gridTemplateColumns: headerCols }}>{children}</div>
                      )

                      const TitleCell = ({ children, className='' }:{ children:React.ReactNode; className?:string }) => (
                        <div className={cn('px-3 py-2 text-[12px] font-semibold uppercase tracking-wide', className)}>{children}</div>
                      )

                      const Cell = ({ children, className='' }:{ children:React.ReactNode; className?:string }) => (
                        <div className={cn('px-3 py-3 text-sm', className)}>{children}</div>
                      )

                      // Header: two rows (group titles then week labels)
                      return (
                        <div>
                          {/* Group titles */}
                          <RowWrapper>
                            <TitleCell>Number</TitleCell>
                            <TitleCell>Municipality / City</TitleCell>
                            <TitleCell>No. of Barangay</TitleCell>
                            <TitleCell>Minimum No. of Reports (Constant) / Day</TitleCell>
                            <TitleCell>Target No. of Barangays per Day</TitleCell>
                            <TitleCell>No. of Days to Complete a C/M</TitleCell>
                            <TitleCell>Frequency of Visit for Every Barangay within a Week</TitleCell>
                            <TitleCell>Minimum No. of Reports (Constant) / Week</TitleCell>
                            <TitleCell className="col-span-4 text-center">Actual No. of Report / Week</TitleCell>
                            <TitleCell className="col-span-4 text-center">No. of Report Attended / Week</TitleCell>
                            <TitleCell className="col-span-4 text-center">% of Efficiency (Attended / Minimum) * 100</TitleCell>
                            <TitleCell className="text-center">Overall %</TitleCell>
                          </RowWrapper>

                          {/* Week subheaders */}
                          <RowWrapper>
                            <div />
                            <div />
                            <div />
                            <div />
                            <div />
                            <div />
                            <div />
                            <div />
                            {weekLabels.map((w) => (<TitleCell key={`a-${w}`} className="text-center">{w}</TitleCell>))}
                            {weekLabels.map((w) => (<TitleCell key={`b-${w}`} className="text-center">{w}</TitleCell>))}
                            {weekLabels.map((w) => (<TitleCell key={`c-${w}`} className="text-center">{w}</TitleCell>))}
                            <div />
                          </RowWrapper>

                          {/* Rows grouped by district */}
                          {[1,2,3].map((dist) => (
                            <div key={`dist-${dist}`}>
                              <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-foreground/70 bg-black/5 dark:bg-white/5 rounded-md m-2 inline-flex items-center gap-2">
                                <span>{dist}st District</span>
                                <Badge variant="secondary">{data.filter(d=>d.district===dist).length} municipalities</Badge>
                              </div>
                              {data.filter(d=>d.district===dist).map((row) => {
                                const minPerWeek = row.frequencyPerWeek * row.minPerDay * row.barangays
                                const efficiencyWeeks = row.attended.map((att,i)=> minPerWeek ? Math.round((att/minPerWeek)*100) : 0)
                                const overall = Math.round((efficiencyWeeks.reduce((a,b)=>a+b,0)/efficiencyWeeks.length) || 0)
                                return (
                                  <RowWrapper key={row.name}>
                                    <Cell>{row.idx}</Cell>
                                    <Cell className="font-medium">{row.name}</Cell>
                                    <Cell>{row.barangays}</Cell>
                                    <Cell>{row.minPerDay}</Cell>
                                    <Cell>{row.targetPerDay}</Cell>
                                    <Cell>{row.daysToComplete}</Cell>
                                    <Cell>{row.frequencyPerWeek}</Cell>
                                    <Cell>{minPerWeek}</Cell>
                                    {row.actual.map((v,i)=>(<Cell key={`act-${i}`} className="text-blue-600 font-medium text-center">{v}</Cell>))}
                                    {row.attended.map((v,i)=>(<Cell key={`att-${i}`} className={cn('text-center', v>0? 'text-green-600':'text-red-500')}>{v}</Cell>))}
                                    {efficiencyWeeks.map((v,i)=>(<Cell key={`eff-${i}`} className="text-center text-purple-600">{v}%</Cell>))}
                                    <Cell className="text-center font-semibold">{overall}%</Cell>
                                  </RowWrapper>
                                )
                              })}
                            </div>
                          ))}
                        </div>
                      )
                    })()}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>
            <TabsContent value="top" className="space-y-4">
              <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] p-6">
                <div className="flex flex-col items-center justify-center gap-4 text-center">
                  <img
                    src="/images/456.jpg"
                    alt="Under maintenance"
                    className="w-full max-w-md rounded-xl border border-black/5 dark:border-white/10 shadow-sm object-contain"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                  />
                  <div className="text-sm text-foreground/70">
                    Top Performers is under maintenance.
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <AlertDialog open={!!pending} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Save</AlertDialogTitle>
            <AlertDialogDescription>
              Save patrol count {pending?.value} for {pending?.dateKey}?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>Save</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

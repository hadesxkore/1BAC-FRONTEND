import React, { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter as AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'
import { toast } from 'sonner'
import { Search, Shield, MapPin, User as UserIcon, Mail, Phone, Pencil, Trash } from 'lucide-react'

const API_BASE = (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:5000'

const MUNICIPALITIES = [
  'Abucay','Bagac','Balanga City','Dinalupihan','Hermosa','Limay','Mariveles','Morong','Orani','Orion','Pilar','Samal'
]

const ACCESS_LEVELS = [
  'Action Center','Command Center','IPatroller','Quarry Site Monitoring','Incidents','Viewing'
]

const DEPARTMENTS = [
  'Agriculture','PG-ENRO'
]

function accessLevelToRole(level: string): 'admin' | 'police' | 'barangay' {
  switch (level) {
    case 'Command Center':
      return 'admin'
    case 'Action Center':
    case 'IPatroller':
    case 'Quarry Site Monitoring':
      return 'police'
    case 'Incidents':
    case 'Viewing':
    default:
      return 'barangay'
  }
}

export default function Users() {
  const [open, setOpen] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [municipality, setMunicipality] = useState<string>('')
  const [accessLevel, setAccessLevel] = useState<string>('Action Center')
  const [department, setDepartment] = useState<string>('')
  const [selectedRole, setSelectedRole] = useState<'user'|'admin'>('user')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [contact, setContact] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState<'all'|'users'|'admin'>('all')
  const [q, setQ] = useState('')
  const [filterAccess, setFilterAccess] = useState<string>('All Access')
  const [rows, setRows] = useState<Array<any>>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const pageSize = 12
  // Edit/Delete state
  const [editOpen, setEditOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [eEmail, setEEmail] = useState('')
  const [eMunicipality, setEMunicipality] = useState<string>('')
  const [eUsername, setEUsername] = useState('')
  const [eDepartment, setEDepartment] = useState<string>('')
  const [eContact, setEContact] = useState('')
  const [eRole, setERole] = useState<'admin'|'police'|'barangay'>('barangay')
  const [ePassword, setEPassword] = useState('')
  const [eConfirm, setEConfirm] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const role = useMemo(() => {
    const mapped = accessLevelToRole(accessLevel)
    if (selectedRole === 'admin') return 'admin'
    // ensure non-admin for "User" selection
    return mapped === 'admin' ? 'barangay' : mapped
  }, [accessLevel, selectedRole])

  // sanitize PH contact: must be digits only and start with 9; we store only the 10 digits after +63
  const onContactChange = (v: string) => {
    const digits = v.replace(/\D/g, '')
    let val = digits
    if (val.length > 0 && val[0] !== '9') {
      // if starts with 0 and then 9, strip leading 0
      if (val[0] === '0' && val[1] === '9') val = val.slice(1)
      else val = '9' + val.slice(1)
    }
    setContact(val.slice(0, 10))
  }

  async function load() {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (activeTab === 'admin') params.set('role', 'admin')
      if (q) params.set('q', q)
      const res = await fetch(`${API_BASE}/api/auth/users?${params.toString()}`, { credentials: 'include' })
      if (!res.ok) throw new Error('Failed to load users')
      const data = await res.json()
      let list = Array.isArray(data.users) ? data.users : []
      if (activeTab === 'users') {
        list = list.filter((u: any) => (u.role ?? '').toLowerCase() !== 'admin')
      }
      setRows(list)
    } catch {
      setRows([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() // eslint-disable-next-line
  }, [activeTab])

  // Reset page when data changes or query changes
  useEffect(() => { setPage(1) }, [q, activeTab])
  useEffect(() => { if ((page-1) * pageSize >= rows.length) setPage(1) }, [rows])

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const visibleRows = useMemo(() => {
    const start = (page - 1) * pageSize
    return rows.slice(start, start + pageSize)
  }, [rows, page])

  const toLocalContact = (v?: string | null) => {
    if (!v) return ''
    const digits = String(v).replace(/\D/g, '')
    if (digits.startsWith('63') && digits.length >= 12) return digits.slice(2, 12)
    if (digits.startsWith('9')) return digits.slice(0, 10)
    if (digits.startsWith('0') && digits[1] === '9') return digits.slice(1, 11)
    return digits.slice(0, 10)
  }

  const openEdit = (r: any) => {
    setEditId(r.id)
    setEEmail(r.email || '')
    setEMunicipality(r.municipality || '')
    setEUsername(r.username || '')
    setEDepartment(r.department || '')
    setEContact(toLocalContact(r.contact))
    setERole((r.role || 'barangay') as any)
    setEPassword(''); setEConfirm('')
    setEditOpen(true)
  }

  const onEContactChange = (v: string) => {
    const digits = v.replace(/\D/g, '')
    let val = digits
    if (val.length > 0 && val[0] !== '9') {
      if (val[0] === '0' && val[1] === '9') val = val.slice(1)
      else val = '9' + val.slice(1)
    }
    setEContact(val.slice(0, 10))
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!editId) return
    if (ePassword && eConfirm && ePassword !== eConfirm) {
      toast.error('Passwords do not match')
      return
    }
    if (eContact && !/^9\d{9}$/.test(eContact)) {
      toast.error('Contact must be 10 digits and start with 9')
      return
    }
    try {
      const body: any = {
        email: eEmail || undefined,
        role: eRole,
        municipality: eMunicipality || undefined,
        username: eUsername || undefined,
        department: eDepartment || undefined,
        contact: eContact ? `+63${eContact}` : undefined,
        password: ePassword || undefined,
      }
      const res = await fetch(`${API_BASE}/api/auth/users/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({} as any))
        throw new Error(data?.message || 'Failed to update user')
      }
      toast.success('User updated')
      setEditOpen(false)
      load()
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update user')
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`${API_BASE}/api/auth/users/${id}`, { method: 'DELETE', credentials: 'include' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({} as any))
        throw new Error(data?.message || 'Failed to delete user')
      }
      toast.success('User deleted')
      setDeletingId(null)
      load()
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete user')
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (password && confirm && password !== confirm) {
      toast.error('Passwords do not match')
      return
    }
    if (contact && !/^9\d{9}$/.test(contact)) {
      toast.error('Contact must be 10 digits and start with 9 (e.g., 9XX XXX XXXX)')
      return
    }
    try {
      setSubmitting(true)
      const payload: any = {
        role,
        municipality,
        username: username || undefined,
        firstName: firstName || undefined,
        lastName: lastName || undefined,
        department: department || undefined,
        contact: contact ? `+63${contact}` : undefined,
      }
      if (email) payload.email = email
      if (password) payload.password = password

      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({} as any))
        throw new Error(data?.message || 'Failed to create user')
      }
      toast.success('User created')
      setOpen(false)
      setFirstName(''); setLastName(''); setEmail(''); setMunicipality(''); setDepartment(''); setUsername(''); setPassword(''); setConfirm(''); setContact('')
      load()
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create user')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Users</h1>
          <p className="text-sm text-foreground/60">Create and manage user accounts.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-600/90">Create User</Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl w-[680px] p-0">
            <div className="flex max-h-[70vh] flex-col">
              {/* Fixed Header */}
              <div className="px-6 pt-5 pb-3 border-b">
                <DialogHeader>
                  <DialogTitle>Create New User</DialogTitle>
                  <DialogDescription>Add a new user to the system.</DialogDescription>
                </DialogHeader>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
              <form id="create-user-form" className="grid gap-4" onSubmit={handleCreate}>
              {/* Identity */}
              <div>
                <h3 className="text-sm font-semibold mb-3">Identity</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="grid gap-2">
                    <Label htmlFor="first">First Name</Label>
                    <Input id="first" value={firstName} onChange={(e)=>setFirstName(e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="last">Last Name</Label>
                    <Input id="last" value={lastName} onChange={(e)=>setLastName(e.target.value)} />
                  </div>
                  <div className="grid gap-2 md:col-span-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Access */}
              <div>
                <h3 className="text-sm font-semibold mb-3">Access & Organization</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="grid gap-2">
                    <Label>Role</Label>
                    <Select value={selectedRole} onValueChange={(v)=>setSelectedRole(v as any)}>
                      <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Access Level</Label>
                    <Select value={accessLevel} onValueChange={setAccessLevel}>
                      <SelectTrigger><SelectValue placeholder="Select access level" /></SelectTrigger>
                      <SelectContent>
                        {ACCESS_LEVELS.map((a)=> (
                          <SelectItem key={a} value={a}>{a}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Municipality</Label>
                    <Select value={municipality} onValueChange={setMunicipality}>
                      <SelectTrigger><SelectValue placeholder="Select municipality" /></SelectTrigger>
                      <SelectContent>
                        {MUNICIPALITIES.map((m)=> (
                          <SelectItem key={m} value={m}>{m}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2 md:col-span-2">
                    <Label>Department</Label>
                    <Select value={department} onValueChange={setDepartment}>
                      <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                      <SelectContent>
                        {DEPARTMENTS.map((d)=> (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Contact */}
              <div>
                <h3 className="text-sm font-semibold mb-3">Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-3 items-start">
                  <div className="grid gap-2">
                    <Label>Country Code</Label>
                    <Input value={'+63'} readOnly className="bg-muted/40 h-10" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="contact">Mobile Number</Label>
                    <Input
                      id="contact"
                      inputMode="numeric"
                      pattern="^[0-9]*$"
                      value={contact}
                      onChange={(e)=>onContactChange(e.target.value)}
                      placeholder="9XX XXX XXXX"
                      className="h-10"
                    />
                    
                  </div>
                  <div className="md:col-span-2 text-[11px] text-foreground/60 -mt-1">Must start with 9 and be 10 digits total.</div>
                </div>
              </div>

              {/* Divider before security */}
              <Separator className="my-4" />

              {/* Security (last) */}
              <div>
                <h3 className="text-sm font-semibold mb-3">Security</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="grid gap-2 md:col-span-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" value={username} onChange={(e)=>setUsername(e.target.value)} placeholder="johndoe" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="confirm">Confirm Password</Label>
                    <Input id="confirm" type="password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} />
                  </div>
                </div>
              </div>

              </form>
              </div>

              {/* Fixed Footer */}
              <div className="px-6 py-3 border-t bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button>
                  <Button type="submit" form="create-user-form" disabled={submitting} className="bg-blue-600 hover:bg-blue-600/90">
                    {submitting ? 'Creating…' : 'Create User'}
                  </Button>
                </DialogFooter>
              </div>
            </div>
          
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters & Tabs */}
      <div className="mt-6">
        <Tabs value={activeTab} onValueChange={(v)=>setActiveTab(v as any)}>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <TabsList className="w-full lg:w-auto">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="admin">Admin</TabsTrigger>
            </TabsList>
            <div className="flex items-center gap-2 w-full lg:w-auto">
              <div className="relative w-full lg:w-80">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/50" />
                <Input
                  placeholder="Search by email or username"
                  className="pl-8"
                  value={q}
                  onChange={(e)=>setQ(e.target.value)}
                  onKeyDown={(e)=>{ if (e.key==='Enter') load() }}
                />
              </div>
              <Select value={filterAccess} onValueChange={(v)=>{ setFilterAccess(v); const role = accessLevelToRole(v); setActiveTab(v==='All Access' ? 'all' : (role==='admin' ? 'admin' : 'users')); }}>
                <SelectTrigger className="w-44"><SelectValue placeholder="Filter access" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Access">All Access</SelectItem>
                  {ACCESS_LEVELS.map((lv)=> (<SelectItem key={lv} value={lv}>{lv}</SelectItem>))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={load}>Apply</Button>
            </div>
          </div>

          <TabsContent value={activeTab} className="mt-4">
            <div className="rounded-xl border bg-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Municipality</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Contact Number</TableHead>
                    <TableHead className="w-28 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading && (
                    <TableRow><TableCell colSpan={5}>Loading…</TableCell></TableRow>
                  )}
                  {!loading && rows.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-foreground/60">No users found.</TableCell></TableRow>
                  )}
                  {!loading && visibleRows.map((r)=> (
                    <TableRow key={r.id}>
                      <TableCell className="capitalize">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-blue-600" />
                          <span>{r.role || '-'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-emerald-600" />
                          <span>{r.municipality || '-'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <UserIcon className="h-4 w-4 text-slate-600" />
                          <span className="font-medium text-slate-800">{r.username || '-'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-indigo-600" />
                          <span className="text-indigo-800/90">{r.email || '-'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-rose-600" />
                          <span className="text-rose-800/90">{r.contact || '-'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="ghost" onClick={()=>openEdit(r)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <AlertDialog open={deletingId===r.id} onOpenChange={(op)=> setDeletingId(op ? r.id : null)}>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="ghost">
                                <Trash className="h-4 w-4 text-rose-600" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete user?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete the user account.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={()=>handleDelete(r.id)}>Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {/* Edit Dialog */}
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogContent className="max-w-2xl p-0">
                <div className="flex max-h-[70vh] flex-col">
                  <div className="px-6 pt-5 pb-3 border-b">
                    <DialogHeader>
                      <DialogTitle>Edit User</DialogTitle>
                      <DialogDescription>Update user information and security.</DialogDescription>
                    </DialogHeader>
                  </div>
                  <div className="flex-1 overflow-y-auto px-6 py-4">
                    <form id="edit-user-form" className="grid gap-4" onSubmit={handleUpdate}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="grid gap-2">
                          <Label htmlFor="e-email">Email</Label>
                          <Input id="e-email" type="email" value={eEmail} onChange={(e)=>setEEmail(e.target.value)} />
                        </div>
                        <div className="grid gap-2">
                          <Label>Role</Label>
                          <Select value={eRole} onValueChange={(v)=>setERole(v as any)}>
                            <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="police">Police</SelectItem>
                              <SelectItem value="barangay">Barangay</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label>Municipality</Label>
                          <Select value={eMunicipality} onValueChange={setEMunicipality}>
                            <SelectTrigger><SelectValue placeholder="Select municipality" /></SelectTrigger>
                            <SelectContent>
                              {MUNICIPALITIES.map((m)=> (
                                <SelectItem key={m} value={m}>{m}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="e-username">Username</Label>
                          <Input id="e-username" value={eUsername} onChange={(e)=>setEUsername(e.target.value)} />
                        </div>
                        <div className="grid gap-2">
                          <Label>Department</Label>
                          <Select value={eDepartment} onValueChange={setEDepartment}>
                            <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                            <SelectContent>
                              {DEPARTMENTS.map((d)=> (
                                <SelectItem key={d} value={d}>{d}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="e-contact">Mobile Number</Label>
                          <div className="grid grid-cols-[140px_1fr] gap-2">
                            <Input value={'+63'} readOnly className="bg-muted/40 h-10" />
                            <Input id="e-contact" inputMode="numeric" value={eContact} onChange={(e)=>onEContactChange(e.target.value)} placeholder="9XX XXX XXXX" className="h-10" />
                          </div>
                        </div>
                        <div className="grid gap-2 md:col-span-2">
                          <Label htmlFor="e-password">New Password</Label>
                          <Input id="e-password" type="password" value={ePassword} onChange={(e)=>setEPassword(e.target.value)} />
                        </div>
                        <div className="grid gap-2 md:col-span-2">
                          <Label htmlFor="e-confirm">Confirm Password</Label>
                          <Input id="e-confirm" type="password" value={eConfirm} onChange={(e)=>setEConfirm(e.target.value)} />
                        </div>
                      </div>
                    </form>
                  </div>
                  <div className="px-6 py-3 border-t bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <DialogFooter>
                      <Button type="button" variant="ghost" onClick={()=>setEditOpen(false)}>Cancel</Button>
                      <Button type="submit" form="edit-user-form" className="bg-blue-600 hover:bg-blue-600/90">Save Changes</Button>
                    </DialogFooter>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            {rows.length >= pageSize && (
              <div className="flex justify-end py-3">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious href="#" onClick={(e)=>{ e.preventDefault(); setPage((p)=> Math.max(1, p-1)) }} />
                    </PaginationItem>
                    {Array.from({ length: totalPages }).map((_, i) => i + 1).map((p) => (
                      <PaginationItem key={p}>
                        <PaginationLink href="#" isActive={p===page} onClick={(e)=>{ e.preventDefault(); setPage(p) }}>{p}</PaginationLink>
                      </PaginationItem>
                    ))}
                    {totalPages > 7 && <PaginationEllipsis />}
                    <PaginationItem>
                      <PaginationNext href="#" onClick={(e)=>{ e.preventDefault(); setPage((p)=> Math.min(totalPages, p+1)) }} />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

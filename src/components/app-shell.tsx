"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bell, Bot, ChevronDown, CircleHelp, Command, Inbox, LayoutDashboard, Menu, Plus, Search, Settings, Workflow, X } from "lucide-react";
import { useState } from "react";

const links = [{href:"/app",label:"Overview",icon:LayoutDashboard},{href:"/app/inbox",label:"Inbox",icon:Inbox,badge:"12"},{href:"/app/agents",label:"Agents",icon:Bot,badge:"5"},{href:"/app/automations",label:"Workflows",icon:Workflow},{href:"/app/analytics",label:"Analytics",icon:BarChart3}];

export function AppShell({children,title,subtitle,action}:{children:React.ReactNode,title:string,subtitle:string,action?:React.ReactNode}){
 const [open,setOpen]=useState(false); const path=usePathname();
 return <div className="app-bg min-h-screen text-slate-200">
  {open&&<button className="fixed inset-0 z-30 bg-black/70 lg:hidden" aria-label="Close navigation" onClick={()=>setOpen(false)}/>} 
  <aside className={`app-sidebar ${open?"translate-x-0":"-translate-x-full"} lg:translate-x-0`}>
   <div className="flex h-18 items-center justify-between px-5"><Link href="/" className="flex items-center gap-2 font-semibold"><span className="logo-mark">F</span> fist<span className="text-violet-400">agi</span></Link><button className="lg:hidden" onClick={()=>setOpen(false)}><X size={18}/></button></div>
   <div className="mx-3 mt-2 flex items-center gap-3 rounded-xl border border-white/8 bg-white/[.035] p-3"><div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 text-xs font-bold text-white">N</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">Northstar Labs</p><p className="text-[10px] text-slate-600">Growth workspace</p></div><ChevronDown size={14} className="text-slate-600"/></div>
   <nav className="mt-7 flex-1 px-3" aria-label="Workspace navigation"><p className="nav-heading">Workspace</p>{links.map(({href,label,icon:Icon,badge})=>{const active=href==="/app"?path===href:path.startsWith(href);return <Link href={href} key={href} onClick={()=>setOpen(false)} className={`nav-item ${active?"active":""}`}><Icon size={17}/>{label}{badge&&<span className="ml-auto rounded bg-white/5 px-1.5 py-0.5 text-[9px] text-slate-500">{badge}</span>}</Link>})}<p className="nav-heading mt-8">Manage</p><Link href="/app/settings" className={`nav-item ${path.startsWith("/app/settings")?"active":""}`}><Settings size={17}/>Integrations</Link><Link href="#" className="nav-item"><CircleHelp size={17}/>Help & support</Link></nav>
   <div className="m-3 rounded-xl border border-violet-400/15 bg-violet-500/[.07] p-4"><div className="mb-3 flex items-center gap-2 text-xs font-medium"><span className="grid h-6 w-6 place-items-center rounded-md bg-violet-500/20 text-violet-300"><Command size={13}/></span> Pro workspace</div><p className="text-[10px] leading-4 text-slate-500">2,840 of 5,000 agent runs used</p><div className="mt-2 h-1 overflow-hidden rounded bg-white/8"><div className="h-full w-[57%] rounded bg-gradient-to-r from-violet-500 to-cyan-400"/></div></div>
   <div className="flex items-center gap-3 border-t border-white/6 p-4"><div className="grid h-8 w-8 place-items-center rounded-full bg-cyan-300 text-xs font-bold text-slate-950">MK</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">Maya Kim</p><p className="text-[10px] text-slate-600">maya@northstar.io</p></div><ChevronDown size={14} className="text-slate-600"/></div>
  </aside>
  <div className="lg:pl-[248px]"><header className="app-topbar"><button className="lg:hidden" onClick={()=>setOpen(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="hidden items-center gap-2 text-slate-600 md:flex"><Search size={15}/><span className="text-xs">Search anything...</span><kbd>⌘ K</kbd></div><div className="ml-auto flex items-center gap-2"><button className="icon-button" aria-label="Notifications"><Bell size={17}/><i/></button><button className="button-primary compact"><Plus size={14}/> Invite</button></div></header>
   <main className="p-4 sm:p-6 lg:p-8"><div className="mx-auto max-w-[1380px]"><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1><p className="mt-1 text-sm text-slate-500">{subtitle}</p></div>{action}</div>{children}</div></main>
  </div>
 </div>
}

export const Panel=({children,className=""}:{children:React.ReactNode,className?:string})=><section className={`panel ${className}`}>{children}</section>;

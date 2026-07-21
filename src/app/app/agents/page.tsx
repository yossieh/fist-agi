"use client";
import Link from "next/link";
import { useState } from "react";
import { AppShell, Panel } from "@/components/app-shell";
import { agentTemplates } from "@/lib/agents";
import { Bot, MessageCircle, MoreHorizontal, Plus, Search, Sparkles } from "lucide-react";

const activeAgents=[
 {name:"Sales Concierge",slug:"sales",role:"Sales",conversations:"426",resolution:"72%",status:"Active",initials:"SC",color:"a0"},
 {name:"Support Guide",slug:"support",role:"Support",conversations:"318",resolution:"81%",status:"Active",initials:"SG",color:"a1"},
 {name:"Booking Coordinator",slug:"booking",role:"Booking",conversations:"247",resolution:"93%",status:"Active",initials:"BC",color:"a2"},
 {name:"Follow-up Assistant",slug:"follow-up",role:"Lifecycle",conversations:"89",resolution:"64%",status:"Paused",initials:"FA",color:"a3"},
];

export default function Agents(){const [query,setQuery]=useState(""); const shown=activeAgents.filter(a=>a.name.toLowerCase().includes(query.toLowerCase())); return <AppShell title="AI agents" subtitle="Deploy specialists that work alongside your team in every WhatsApp conversation." action={<Link className="button-primary" href="/app/agents/sales"><Plus size={15}/> Create agent</Link>}>
 <div className="agent-summary"><div><span><Bot size={16}/></span><p><b>4 active</b><small>Agents deployed</small></p></div><div><span><MessageCircle size={16}/></span><p><b>1,080</b><small>Conversations this month</small></p></div><div><span><Sparkles size={16}/></span><p><b>78%</b><small>Resolved without a human</small></p></div><p className="ml-auto max-w-xs text-[10px] leading-5 text-slate-500">Agents use approved knowledge, follow handoff rules, and keep your team in control.</p></div>
 <Panel className="mt-4"><div className="flex flex-wrap items-center gap-3 border-b border-white/6 pb-5"><div><h2 className="text-sm font-medium text-white">Your agents</h2><p className="mt-1 text-[10px] text-slate-600">Configured for Northstar Labs</p></div><label className="search-field ml-auto"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search agents" placeholder="Search agents..."/></label><select aria-label="Filter agents"><option>All statuses</option><option>Active</option><option>Paused</option></select></div><div className="agent-table"><div className="agent-table-head"><span>Agent</span><span>Conversations</span><span>AI resolution</span><span>Status</span><span/></div>{shown.map(a=><Link href={`/app/agents/${a.slug}`} className="agent-table-row" key={a.name}><div className="flex items-center gap-3"><span className={`agent-avatar ${a.color}`}>{a.initials}</span><div><p>{a.name}</p><span>{a.role} · WhatsApp</span></div></div><div><p>{a.conversations}</p><span>This month</span></div><div><p>{a.resolution}</p><span className="text-emerald-400">Healthy</span></div><span className={`status-chip ${a.status==="Active"?"active":"paused"}`}><i/>{a.status}</span><button aria-label={`Options for ${a.name}`} onClick={e=>e.preventDefault()}><MoreHorizontal size={17}/></button></Link>)}</div></Panel>
 <div className="mt-7 flex items-end justify-between"><div><h2 className="text-sm font-medium text-white">Start from a specialist</h2><p className="mt-1 text-[10px] text-slate-600">Five ready-made roles for common WhatsApp customer journeys.</p></div></div><div className="agent-template-grid mt-3">{agentTemplates.map(({slug,name,role,description,icon:Icon,color})=><Link href={`/app/agents/${slug}`} key={slug} className="agent-template"><div className={`template-icon ${color}`}><Icon size={19}/></div><span>{role}</span><h3>{name}</h3><p>{description}</p><b>Configure template →</b></Link>)}</div>
 </AppShell>}

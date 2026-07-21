import Link from "next/link";
import { ArrowRight, Bot, ChartNoAxesCombined, Check, Play, Sparkles, Workflow, Zap } from "lucide-react";

const features = [
  { icon: Bot, title: "Agents that know your business", copy: "Give every team a capable AI operator, grounded in your playbooks, tools, and customer context." },
  { icon: Workflow, title: "Workflows that run themselves", copy: "Connect triggers, decisions, and actions in a visual canvas built for real operating teams." },
  { icon: ChartNoAxesCombined, title: "Answers, not more dashboards", copy: "Track outcomes, ask questions in plain language, and turn live signals into the next best action." },
];

export default function Home() {
  return <main className="marketing min-h-screen overflow-hidden">
    <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 lg:px-8" aria-label="Main navigation">
      <Link href="/" className="flex items-center gap-2 text-lg font-semibold"><span className="logo-mark">F</span> fist<span className="text-violet-400">agi</span></Link>
      <div className="hidden items-center gap-8 text-sm text-slate-400 md:flex"><a href="#platform">Platform</a><a href="#process">How it works</a><a href="#customers">Customers</a></div>
      <Link href="/app" className="button-secondary">Open workspace <ArrowRight size={15}/></Link>
    </nav>

    <section className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 pb-24 pt-16 lg:grid-cols-[1fr_1.08fr] lg:px-8 lg:pb-32 lg:pt-24">
      <div className="relative z-10">
        <div className="eyebrow"><Sparkles size={14}/> The AI operating layer for modern teams</div>
        <h1 className="mt-7 max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-.055em] text-white sm:text-6xl lg:text-7xl">Build a business that <span className="gradient-text">runs itself.</span></h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">Deploy custom AI agents, automate the work between your tools, and see the pulse of your business—all from one adaptive workspace.</p>
        <div className="mt-9 flex flex-wrap gap-3"><Link href="/app" className="button-primary">Explore live demo <ArrowRight size={16}/></Link><a href="#preview" className="button-ghost"><Play size={15} fill="currentColor"/> See it in action</a></div>
        <div className="mt-8 flex flex-wrap gap-5 text-xs text-slate-500"><span className="flex items-center gap-2"><Check size={14} className="text-cyan-400"/> No credit card</span><span className="flex items-center gap-2"><Check size={14} className="text-cyan-400"/> Live in minutes</span><span className="flex items-center gap-2"><Check size={14} className="text-cyan-400"/> Enterprise-ready</span></div>
      </div>
      <div id="preview" className="hero-glow relative">
        <div className="product-window">
          <div className="flex items-center justify-between border-b border-white/8 px-5 py-4"><div className="flex gap-1.5"><i/><i/><i/></div><span className="text-[10px] uppercase tracking-[.2em] text-slate-600">Live operations</span><Zap size={14} className="text-cyan-400"/></div>
          <div className="grid grid-cols-[90px_1fr] sm:grid-cols-[120px_1fr]">
            <div className="border-r border-white/8 p-3"><div className="mb-6 h-6 w-6 rounded-lg bg-violet-500/30"/>{[1,2,3,4].map((n)=><div key={n} className={`mb-3 h-2 rounded-full ${n===1?'w-full bg-violet-400/50':'w-3/4 bg-white/8'}`}/>)}</div>
            <div className="space-y-4 p-4 sm:p-6"><div><p className="text-[10px] uppercase tracking-widest text-slate-600">Command center</p><p className="mt-1 text-sm font-medium">Good morning, Maya</p></div><div className="grid grid-cols-3 gap-2">{[["$48.2k","Revenue"],["1,284","Tasks run"],["94.8%","Success"]].map(([a,b])=><div key={b} className="mini-stat"><strong>{a}</strong><span>{b}</span></div>)}</div><div className="preview-chart"><div className="chart-line"/><span className="bar h-[28%]"/><span className="bar h-[42%]"/><span className="bar h-[38%]"/><span className="bar h-[60%]"/><span className="bar h-[52%]"/><span className="bar h-[76%]"/><span className="bar h-[86%]"/></div><div className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[.025] p-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500/20 text-violet-300"><Bot size={15}/></span><div className="flex-1"><p className="text-xs">Pipeline agent enriched 24 leads</p><p className="mt-1 text-[10px] text-slate-600">2 minutes ago • 96% confidence</p></div><span className="status-dot"/></div></div>
          </div>
        </div>
      </div>
    </section>

    <section id="customers" className="border-y border-white/6 bg-white/[.015] py-7"><p className="text-center text-xs uppercase tracking-[.24em] text-slate-600">Trusted by ambitious operators at</p><div className="mx-auto mt-5 flex max-w-4xl flex-wrap justify-center gap-x-12 gap-y-4 text-sm font-semibold tracking-wide text-slate-500"><span>Northstar</span><span>ARCSTONE</span><span>Capsule</span><span>Motion</span><span>STRUCTURE</span></div></section>

    <section id="platform" className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32"><div className="section-label">One intelligent workspace</div><div className="mt-4 grid gap-6 lg:grid-cols-2"><h2 className="text-4xl font-semibold tracking-[-.04em] text-white sm:text-5xl">Your best operator,<br/>multiplied.</h2><p className="max-w-xl text-lg leading-8 text-slate-400">Fist AGI turns the knowledge trapped in your team into always-on systems that qualify, coordinate, analyze, and act.</p></div><div className="mt-14 grid gap-4 md:grid-cols-3">{features.map(({icon:Icon,title,copy},i)=><article key={title} className="feature-card"><div className={`feature-icon fi-${i}`}><Icon size={21}/></div><h3>{title}</h3><p>{copy}</p><Link href="/app" className="mt-6 inline-flex items-center gap-2 text-sm text-slate-300">Explore capability <ArrowRight size={14}/></Link></article>)}</div></section>

    <section id="process" className="mx-auto max-w-7xl px-5 pb-24 lg:px-8 lg:pb-32"><div className="rounded-[2rem] border border-white/8 bg-white/[.025] p-7 sm:p-12"><div className="section-label">From intent to impact</div><h2 className="mt-4 max-w-xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">Automate meaningful work in three moves.</h2><div className="mt-12 grid gap-8 md:grid-cols-3">{[["01","Connect your context","Bring in the tools and knowledge your team already trusts."],["02","Design the operator","Describe the outcome, set guardrails, and choose its capabilities."],["03","Scale what works","Launch, observe every decision, and improve with real performance data."]].map(([n,t,c])=><div key={n}><span className="font-mono text-xs text-violet-400">{n}</span><div className="my-4 h-px bg-gradient-to-r from-violet-500/50 to-transparent"/><h3 className="font-medium text-white">{t}</h3><p className="mt-3 text-sm leading-6 text-slate-500">{c}</p></div>)}</div></div></section>

    <section className="mx-auto max-w-4xl px-5 pb-24 text-center lg:pb-32"><div className="eyebrow mx-auto w-fit"><Zap size={14}/> Start building today</div><h2 className="mt-6 text-4xl font-semibold tracking-[-.04em] text-white sm:text-5xl">Put your business in motion.</h2><p className="mx-auto mt-5 max-w-xl text-slate-400">Explore a fully realized AI workspace and see what your team could accomplish with an always-on operating layer.</p><Link href="/app" className="button-primary mt-8">Enter the workspace <ArrowRight size={16}/></Link></section>
    <footer className="border-t border-white/6"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-8 text-xs text-slate-600 sm:flex-row lg:px-8"><Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-300"><span className="logo-mark small">F</span> fistagi</Link><p>© 2026 Fist AGI. Intelligence, operationalized.</p><div className="flex gap-6"><a href="#platform">Platform</a><a href="#">Privacy</a><a href="#">Security</a></div></div></footer>
  </main>
}

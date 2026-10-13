import Link from "next/link";
import {MARKETING_COPY} from "@/lib/config/marketing";
const links=[{href:"/#how-it-works",label:"How it works"},{href:"/pricing",label:"Pricing"},{href:"/security",label:"Security"}];
export function SiteHeader(){return <header className="site-header"><Link className="wordmark" href="/" aria-label="LedgerLift home"><span className="wordmark-mark" aria-hidden>LL</span><span>LedgerLift</span></Link><nav className="nav-links" aria-label="Main navigation">{links.map(link=><Link href={link.href} key={link.href}>{link.label}</Link>)}</nav><Link className="button button-small button-dark" href="/demo">{MARKETING_COPY.demoWorkspaceLabel} <span aria-hidden>→</span></Link></header>}

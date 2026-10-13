export type Availability="Live pilot"|"Demo"|"Beta"|"Planned";
export function StatusPill({status}:{status:Availability}){return <span className={"status-pill status-"+status.toLowerCase().replace(" ","-")}>{status}</span>}

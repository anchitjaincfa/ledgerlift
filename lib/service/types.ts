import type {Money} from "@/lib/domain/money";
export type ScenarioId="happy_path"|"external_case"|"disputes_reversals"|"data_gaps"|"empty"|"oct_23_cliff";
type MetricBase={label:string;delta?:string;tone?:"default"|"good"|"warn"};
export type MoneyMetric=MetricBase&{kind?:"money";value:Money};
export type CountMetric=MetricBase&{kind:"count";value:number};
export type Metric=MoneyMetric|CountMetric;
export type Finding={id:string;type:string;marketplace:string;status:string;amount:Money;deadline:string;sku:string;confidence:number;reason:string};
export type Claim={id:string;caseId?:string;status:string;settlement:string;amount:Money;items:number;deadline:string;assignee:string;channel:string};
export type Activity={id:string;title:string;detail:string;at:string;actor:string};
export type DashboardQuery={scenario:ScenarioId;metrics:Metric[];findings:Finding[];claims:Claim[];activities:Activity[];atRiskCount:number};
export interface LedgerLiftService{getDashboard(scenario:ScenarioId):Promise<DashboardQuery>;reset(scenario:ScenarioId):Promise<void>}

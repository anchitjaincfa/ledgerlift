import type { Money } from "../domain/money";
import type { ScenarioId } from "../service/types";
type MetricBase=Readonly<{
 label:string;delta?:string;tone?:"default"|"good"|"warn";
}>;
export type DemoMetric=
 | (MetricBase&Readonly<{kind?:"money";value:Money}>)
 | (MetricBase&Readonly<{kind:"count";value:number}>);
export type DemoFinding=Readonly<{
 id:string;type:string;marketplace:string;status:string;amount:Money;
 deadline:string;sku:string;confidence:number;reason:string;
}>;
export type DemoClaim=Readonly<{
 id:string;caseId?:string;status:string;settlement:string;amount:Money;
 items:number;deadline:string;assignee:string;channel:string;
}>;
export type DemoActivity=Readonly<{
 id:string;title:string;detail:string;at:string;actor:string;
}>;
export type DemoDashboardQuery=Readonly<{
 scenario:ScenarioId;metrics:readonly DemoMetric[];findings:readonly DemoFinding[];
 claims:readonly DemoClaim[];activities:readonly DemoActivity[];atRiskCount:number;
}>;
export interface DomainDemoService{
 getDashboard(scenario:ScenarioId):Promise<DemoDashboardQuery>;
 reset(scenario:ScenarioId):Promise<void>;
}

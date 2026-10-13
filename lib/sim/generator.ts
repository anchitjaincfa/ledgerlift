import type { DiscrepancyKind } from "../domain/types";
import { AMAZON_US_WINDOWS } from "../policies/amazon-us";
import type { GroundTruth, SimulationDataset } from "./ground-truth";
export type SimulatedInventoryEvent = Readonly<{
  id:string;occurredAt:string;fnsku:string;quantity:number;kind:DiscrepancyKind;
  unitValueMinor:number;resolvesAutomatically:boolean;
}>;
const addDays=(date:string,days:number):string=>{
  const value=new Date(date+"T00:00:00.000Z");
  value.setUTCDate(value.getUTCDate()+days);
  return value.toISOString().slice(0,10);
};
export const generateSimulation = (
  seed: number, count=24, anchorDate="2026-08-01",
): SimulationDataset<SimulatedInventoryEvent> => {
  let state=seed|0;
  const random=():number=>{ state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296; };
  const kinds:readonly DiscrepancyKind[]=["inbound","fc_operations","customer_return","removal_lost"];
  const rows:SimulatedInventoryEvent[]=[];const groundTruth:GroundTruth[]=[];
  for(let index=0;index<count;index+=1){
    const kind=kinds[Math.floor(random()*kinds.length)];
    const occurredAt=addDays(anchorDate,Math.floor(random()*60));
    const quantity=1+Math.floor(random()*4);
    const unitValueMinor=500+Math.floor(random()*7500);
    const resolvesAutomatically=random()<0.2;
    const id="sim-"+seed+"-"+String(index+1).padStart(3,"0");
    rows.push({id,occurredAt,fnsku:"FNSKU-"+String(100+Math.floor(random()*20)),
      quantity,kind,unitValueMinor,resolvesAutomatically});
    const window=AMAZON_US_WINDOWS[kind];
    groundTruth.push({discrepancyId:id,shouldDetect:!resolvesAutomatically,
      expectedKind:kind,expectedAmountMinor:quantity*unitValueMinor,
      expectedClaimableOn:addDays(occurredAt,window.maturityDays),
      expectedDeadline:addDays(occurredAt,window.deadlineDays),
      expectedAttribution:"none"});
  }
  return {seed,rows,groundTruth};
};

import { usd } from "../domain/money";
import type { ScenarioId } from "../service/types";
import type { DemoDashboardQuery } from "./types";
export const DEMO_CLOCK="2026-10-13T16:00:00.000Z";
export type DemoScenario=Readonly<{
  id:ScenarioId;name:string;headline:string;description:string;dashboard:DemoDashboardQuery;
}>;
const activity=(id:string,title:string,detail:string,at:string,actor:string)=>({
  id,title,detail,at,actor,
});
export const demoScenarios:Readonly<Record<ScenarioId,DemoScenario>>={
  happy_path:{
    id:"happy_path",name:"Happy path",headline:"From discrepancy to attributable recovery",
    description:"A complete recovery with exact attribution and an auditable managed fee.",
    dashboard:{
      scenario:"happy_path",
      metrics:[
        {label:"Recovered",value:usd(8000),delta:"+$80.00",tone:"good"},
        {label:"Managed fee",value:usd(1600),tone:"default"},
        {kind:"count",label:"At-risk findings",value:0,delta:"Recovered",tone:"good"},
      ],
      findings:[
        {id:"disc-happy-1",type:"Inbound shortage",marketplace:"Amazon US",
          status:"recovered",amount:usd(8000),deadline:"2026-10-23",sku:"FNSKU-HAPPY",
          confidence:0.99,reason:"Shipment received one unit short"},
      ],
      claims:[
        {id:"claim-happy-1",caseId:"CASE-8080",status:"accepted",settlement:"paid",
          amount:usd(8000),items:1,deadline:"2026-10-23",assignee:"LedgerLift",
          channel:"Managed"},
      ],
      activities:[
        activity("act-h-3","Recovery attributed","$80.00 matched by case ID, FNSKU, and quantity",
          "2026-10-13T15:20:00.000Z","Rules engine"),
        activity("act-h-2","Claim accepted","Amazon accepted case CASE-8080",
          "2026-10-12T18:00:00.000Z","Amazon"),
        activity("act-h-1","Discrepancy detected","Inbound shortage matured into a claimable finding",
          "2026-10-08T09:00:00.000Z","Detection engine"),
      ],
      atRiskCount:0,
    },
  },
  external_case:{
    id:"external_case",name:"External case",headline:"Keep recovery attribution honest",
    description:"A seller-filed case remains visible, but cannot auto-bill without an exact match.",
    dashboard:{
      scenario:"external_case",
      metrics:[
        {label:"Observed recovery",value:usd(12800),tone:"good"},
        {label:"Billable",value:usd(0),delta:"Awaiting match",tone:"warn"},
        {label:"External cases",value:usd(12800),delta:"1 case"},
      ],
      findings:[
        {id:"disc-ext-1",type:"FC operations",marketplace:"Amazon US",status:"claimable",
          amount:usd(12800),deadline:"2026-11-02",sku:"FNSKU-EXT",confidence:0.86,
          reason:"Case was opened outside LedgerLift"},
      ],
      claims:[
        {id:"claim-ext-1",caseId:"SELLER-441",status:"filed",settlement:"pending",
          amount:usd(12800),items:2,deadline:"2026-11-02",assignee:"Seller",
          channel:"External"},
      ],
      activities:[activity("act-e-1","External case imported",
        "Case ID is known; item-level settlement identity is still incomplete",
        "2026-10-13T12:00:00.000Z","Import")],
      atRiskCount:1,
    },
  },
  disputes_reversals:{
    id:"disputes_reversals",name:"Disputes & reversals",
    headline:"Every reversal carries its fee credit",
    description:"A partial reversal reduces net recovery and credits the proportional fee.",
    dashboard:{
      scenario:"disputes_reversals",
      metrics:[
        {label:"Gross recovery",value:usd(8000),tone:"good"},
        {label:"Reversed",value:usd(2000),delta:"-$20.00",tone:"warn"},
        {label:"Fee credit",value:usd(400),delta:"$4.00",tone:"good"},
      ],
      findings:[
        {id:"disc-rev-1",type:"Customer return",marketplace:"Amazon US",status:"in_claim",
          amount:usd(8000),deadline:"2026-11-20",sku:"FNSKU-REV",confidence:1,
          reason:"Attributable settlement later partially reversed"},
      ],
      claims:[
        {id:"claim-rev-1",caseId:"CASE-REV-20",status:"accepted",
          settlement:"partially_reversed",amount:usd(6000),items:1,
          deadline:"2026-11-20",assignee:"LedgerLift",channel:"Managed"},
      ],
      activities:[
        activity("act-r-2","Fee credit posted","$4.00 credited after a $20.00 reversal",
          "2026-10-13T14:00:00.000Z","Billing engine"),
        activity("act-r-1","Recovery posted","$80.00 recovery generated a $16.00 fee",
          "2026-10-11T14:00:00.000Z","Billing engine"),
      ],
      atRiskCount:1,
    },
  },
  data_gaps:{
    id:"data_gaps",name:"Data gaps",headline:"Know what the evidence cannot prove",
    description:"Incomplete report identity routes settlements to review instead of billing.",
    dashboard:{
      scenario:"data_gaps",
      metrics:[
        {label:"Unattributed",value:usd(23100),tone:"warn"},
        {label:"Billable",value:usd(0)},
        {kind:"count",label:"Rows needing review",value:1,delta:"1 row",tone:"warn"},
      ],
      findings:[
        {id:"disc-gap-1",type:"Removal lost",marketplace:"Amazon US",status:"claimable",
          amount:usd(23100),deadline:"2027-01-15",sku:"FNSKU-UNKNOWN",confidence:0.52,
          reason:"Missing case ID or item quantity; reverification required"},
      ],
      claims:[],
      activities:[activity("act-g-1","Import quarantined",
        "One report row lacks the identity needed for safe attribution",
        "2026-10-13T10:00:00.000Z","Import")],
      atRiskCount:1,
    },
  },
  empty:{
    id:"empty",name:"Clean account",headline:"Nothing needs attention",
    description:"A verified account with no active discrepancies or claims.",
    dashboard:{scenario:"empty",metrics:[
      {label:"Recovered",value:usd(0)},{kind:"count",label:"At risk",value:0},
      {kind:"count",label:"Open claims",value:0}],
      findings:[],claims:[],activities:[],atRiskCount:0},
  },
  oct_23_cliff:{
    id:"oct_23_cliff",name:"Oct 23 cliff",headline:"Inbound claims hit the transition cutoff",
    description:"Pre-transition inbound findings are prioritized before the Oct 23 deadline.",
    dashboard:{
      scenario:"oct_23_cliff",
      metrics:[
        {label:"Due by Oct 23",value:usd(42700),delta:"2 findings",tone:"warn"},
        {label:"Ready to file",value:usd(28600),tone:"good"},
        {label:"Needs evidence",value:usd(14100),tone:"warn"},
      ],
      findings:[
        {id:"disc-cliff-1",type:"Inbound shortage",marketplace:"Amazon US",status:"claimable",
          amount:usd(28600),deadline:"2026-10-23",sku:"FNSKU-CLIFF-A",confidence:0.97,
          reason:"Transition cutoff shortens the natural 30-day window"},
        {id:"disc-cliff-2",type:"Inbound damage",marketplace:"Amazon US",status:"maturing",
          amount:usd(14100),deadline:"2026-10-23",sku:"FNSKU-CLIFF-B",confidence:0.79,
          reason:"Evidence must be verified before the transition cutoff"},
      ],
      claims:[],
      activities:[activity("act-c-1","Deadline risk escalated",
        "Two inbound findings must be resolved by Oct 23",
        "2026-10-13T16:00:00.000Z","Policy engine")],
      atRiskCount:2,
    },
  },
};

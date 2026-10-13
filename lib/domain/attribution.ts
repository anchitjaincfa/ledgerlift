import { canAutoAttribute, isCaseItemMatch } from "./guards";
import type { Attribution, ClaimCase, Settlement, SettlementStatus } from "./types";
export const attributeSettlement=(
 claims:readonly ClaimCase[],settlement:Settlement,
 prior:readonly Attribution[]=[],
):Attribution=>{
 const candidates=claims.filter((claim)=>isCaseItemMatch(claim,settlement));
 if(candidates.length!==1)
  return{settlementId:settlement.id,method:"unattributed",attributable:false,
   reason:candidates.length===0
    ?"No matching case ID and FNSKU"
    :"Ambiguous case and item match requires manual review"};
 return canAutoAttribute(candidates[0],settlement,prior);
};
export const deriveSettlementStatus=(
 claimedMinor:number,postedMinor:number,reversedMinor:number,
):SettlementStatus=>{
 if(claimedMinor<=0)return"none";
 if(postedMinor===0&&reversedMinor===0)return"pending";
 const net=postedMinor-reversedMinor;
 if(net<=0)return"reversed";
 if(net>=claimedMinor)return"paid";
 if(reversedMinor>0)return"partially_reversed";
 return"partially_paid";
};

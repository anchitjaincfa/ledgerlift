import type { ImportIssue,ImportReport,ImportResult,ImportedTransaction } from "./types";
const aliases:Readonly<Record<string,readonly string[]>>={
 transactionId:["transaction-id","transaction id","reimbursement-id","id"],
 transactionType:["transaction-type","transaction type","type","reason"],
 postedAt:["posted-date","posted date","approval-date","date"],
 amount:["amount","total","amount-total"],caseId:["case-id","case id","caseid"],
 fnsku:["fnsku","fulfillment-network-sku"],
 quantity:["quantity","quantity-reimbursed-total","qty"],
 reversesTransactionId:["reverses-transaction-id","original-transaction-id"],
};
const cells=(line:string):string[]=>{
 const output:string[]=[];let value="";let quoted=false;
 for(let index=0;index<line.length;index+=1){const char=line[index];
  if(char==='"'){if(quoted&&line[index+1]==='"'){value+='"';index+=1;}else quoted=!quoted;}
  else if(char===","&&!quoted){output.push(value.trim());value="";}else value+=char;
 }output.push(value.trim());return output;
};
const field=(raw:Readonly<Record<string,string>>,canonical:string):string=>
 aliases[canonical]?.map((name)=>raw[name]).find((value)=>Boolean(value))??"";
const parseMinor=(value:string):number|undefined=>{
 const normalized=value.replace(/[$,\s]/g,"").replace(/^\((.*)\)$/,"-$1");
 if(!/^-?\d+(\.\d{1,2})?$/.test(normalized))return undefined;
 const minor=Math.round(Number(normalized)*100);
 return Number.isSafeInteger(minor)?minor:undefined;
};
export const parseMarketplaceCsv=(
 csv:string,options:{sourceFile:string;report:ImportReport;fileChecksum?:string},
):ImportResult=>{
 const physical=csv.replace(/^\uFEFF/,"").split(/\r?\n/);
 const first=physical.findIndex((line)=>line.trim().length>0);
 if(first<0)return{rows:[],issues:[{row:1,message:"File is empty",severity:"error"}]};
 const headers=cells(physical[first]).map((header)=>header.trim().toLowerCase());
 const rows:ImportedTransaction[]=[];const issues:ImportIssue[]=[];
 const seen=new Set<string>();
 for(let index=first+1;index<physical.length;index+=1){
  if(!physical[index].trim())continue;
  const values=cells(physical[index]);
  const raw=Object.fromEntries(headers.map((header,column)=>[header,values[column]??""]));
  const transactionId=field(raw,"transactionId");const transactionType=field(raw,"transactionType");
  const postedAt=field(raw,"postedAt");const amountMinor=parseMinor(field(raw,"amount"));
  const quantityText=field(raw,"quantity");const quantity=quantityText?Number(quantityText):undefined;
  const sourceRow=index+1;
  if(!transactionId)issues.push({row:sourceRow,field:"transactionId",message:"Missing transaction ID",severity:"error"});
  if(!transactionType)issues.push({row:sourceRow,field:"transactionType",message:"Missing transaction type",severity:"error"});
  if(!postedAt||!Number.isFinite(Date.parse(postedAt)))
   issues.push({row:sourceRow,field:"postedAt",message:"Invalid posted date",severity:"error"});
  if(amountMinor===undefined)issues.push({row:sourceRow,field:"amount",message:"Invalid monetary amount",severity:"error"});
  if(quantity!==undefined&&(!Number.isSafeInteger(quantity)||quantity<=0))
   issues.push({row:sourceRow,field:"quantity",message:"Quantity must be positive",severity:"error"});
  const rowIdentity=transactionId+":"+field(raw,"fnsku")+":"+sourceRow;
  if(seen.has(rowIdentity))issues.push({row:sourceRow,field:"transactionId",
   message:"Duplicate transaction item row",severity:"error"});
  seen.add(rowIdentity);
  if(issues.some((issue)=>issue.row===sourceRow&&issue.severity==="error"))continue;
  rows.push({sourceFile:options.sourceFile,fileChecksum:options.fileChecksum??options.sourceFile,
   sourceRow,transactionId,report:options.report,transactionType,
   postedAt:new Date(postedAt).toISOString(),amountMinor:amountMinor as number,
   caseId:field(raw,"caseId")||undefined,fnsku:field(raw,"fnsku")||undefined,
   quantity,reversesTransactionId:field(raw,"reversesTransactionId")||undefined,raw});
 }return{rows,issues};
};

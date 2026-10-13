export type Money=Readonly<{minor:number;currency:"USD";readonly __brand:"Money"}>;
export const usd=(minor:number):Money=>{if(!Number.isSafeInteger(minor))throw new Error("Money must use integer minor units");return{minor,currency:"USD",__brand:"Money"}};
export const addMoney=(a:Money,b:Money):Money=>{if(a.currency!==b.currency)throw new Error("Currency mismatch");return usd(a.minor+b.minor)};
export const feeFor=(base:Money,bps:number):Money=>usd(Math.round(base.minor*bps/10000));
export const formatMoney=(m:Money)=>new Intl.NumberFormat("en-US",{style:"currency",currency:m.currency,maximumFractionDigits:0}).format(m.minor/100);

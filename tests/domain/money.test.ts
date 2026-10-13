import { describe,expect,it } from "vitest";
import { addMoney,feeFor,formatMoney,subtractMoney,usd } from "../../lib/domain/money";
describe("money",()=>{
  it("keeps arithmetic in integer minor units",()=>{
    expect(addMoney(usd(101),usd(299)).minor).toBe(400);
    expect(subtractMoney(usd(400),usd(299)).minor).toBe(101);
    expect(feeFor(usd(333),2_000).minor).toBe(67);
    expect(formatMoney(usd(12345))).toBe("$123.45");
  });
  it("rejects unsafe minor units",()=>expect(()=>usd(1.2)).toThrow(/integer/));
});

export type GroundTruth = Readonly<{
  discrepancyId: string; shouldDetect: boolean; expectedKind: string;
  expectedAmountMinor: number; expectedClaimableOn: string;
  expectedDeadline: string; expectedAttribution?: "exact" | "none";
}>;
export type SimulationDataset<T> = Readonly<{
  seed: number; rows: readonly T[]; groundTruth: readonly GroundTruth[];
}>;

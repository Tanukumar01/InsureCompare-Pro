export type MismatchSeverity = "low" | "medium" | "high" | "critical";

export type MismatchItem = {
  clause: string;
  referenceText: string;
  comparisonText: string;
  severity: MismatchSeverity;
  explanation: string;
  recommendation: string;
};

export type ComparisonFinding = {
  summary: string;
  mismatchCount: number;
  mismatches: MismatchItem[];
};

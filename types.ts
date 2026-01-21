export type IncidentType = "accident" | "theft" | "fire" | "water damage";
/**
 * A branded type for policies
 */
export type PolicyID = `POL${number}`;

export type Claim = {
  policyId: PolicyID;
  incidentType: IncidentType;
  incidentDate: Date;
  amountClaimed: number;
};

export type Policy = {
  policyId: PolicyID;
  startDate: Date;
  endDate: Date;
  deductible: number;
  coverageLimit: number;
  coveredIncidents: IncidentType[];
};

export type ReasonCode =
  | "APPROVED"
  | "POLICY_INACTIVE"
  | "NOT_COVERED"
  | "ZERO_PAYOUT";

export type ApprovedEvaluation = {
  approved: true;
  payout: number;
  reasonCode: "APPROVED";
};

export type FailedEvaluation = {
  approved: false;
  reasonCode: ReasonCode;
  payout: 0;
};

/**
 * The result returned from claim processing
 */
export type Evaluation = ApprovedEvaluation | FailedEvaluation;

/**
 * A "rule" that can be added to the rule engine
 * It allows for very flexible and "windowing" of results by allowing partial evaluations
 * but it can also just return a reason code for a rule.
 * Returning false means the claim passed the rule
 */
export type InsuranceRule = (
  policy: Policy,
  claim: Claim,
) => Partial<ApprovedEvaluation> | ReasonCode | false;

/**
 * Abstracts policy storage
 */
export interface PolicyStore {
  addPolicies(policies: Policy[]): void;
  getPolicy(policyID: PolicyID): Policy | undefined;
}

export interface ClaimsProcessingService {
  processClaim(claim: Claim): Evaluation;
}

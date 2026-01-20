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

/**
 * The result returned from claim processing
 */
export type Evaluation = {
  approved: boolean;
  payout: number;
  reasonCode: ReasonCode;
};

/**
 * A "rule" that can be added to the rule engine
 */
export type InsuranceRule = (claim: Claim) => Evaluation;

/**
 * Abstracts policy storage
 */
export interface PolicyStore {
  addPolicies(policies: Policy[]): void;
  getPolicy(policyID: PolicyID): Policy;
}

export interface ClaimsProcessingService {
  processClaim(claim: Claim): Evaluation;
}

import type {
  Claim,
  ClaimsProcessingService,
  Evaluation,
  Policy,
  PolicyID,
  PolicyStore,
} from "./types";

export class RuleBasedClaimsProcessingService implements ClaimsProcessingService {
  private policyStore: PolicyStore;
  constructor(policyStore: PolicyStore) {
    this.policyStore = policyStore;
  }
  processClaim(claim: Claim): Evaluation {
    throw new Error("Method not implemented.");
  }
}

export class MapBasedPolicyStore implements PolicyStore {
  private store: Map<PolicyID, Policy> = new Map();
  addPolicies(policies: Policy[]): void {
    throw new Error("Method not implemented.");
  }
  getPolicy(policyID: PolicyID): Policy {
    throw new Error("Method not implemented.");
  }
}

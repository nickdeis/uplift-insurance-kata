import { RULES_CONFIG } from "./rules.ts";
import type {
  ApprovedEvaluation,
  Claim,
  ClaimsProcessingService,
  Evaluation,
  InsuranceRule,
  Policy,
  PolicyID,
  PolicyStore,
} from "./types";

function isApprovedEvaluation(
  evaluation: Partial<Evaluation>,
): evaluation is ApprovedEvaluation {
  return !!(
    evaluation.approved &&
    evaluation.reasonCode === "APPROVED" &&
    typeof evaluation.payout === "number" &&
    evaluation.payout > 0
  );
}

export class RuleBasedClaimsProcessingService implements ClaimsProcessingService {
  private policyStore: PolicyStore;
  /**
   * Rules are designed to be executed in a certain order
   */
  private rules: InsuranceRule[] = RULES_CONFIG;
  constructor(policyStore: PolicyStore) {
    this.policyStore = policyStore;
  }
  processClaim(claim: Claim): Evaluation {
    //A rule will handle it's existence
    const policy = this.policyStore.getPolicy(claim.policyId)!;
    let windowEvaluation: Partial<ApprovedEvaluation> = {};
    for (const rule of this.rules) {
      const result = rule(policy, claim);
      //If false, continue on
      if (!result) {
        continue;
      }
      //We can fail early
      if (typeof result === "string") {
        //This is always helpful in rule engines
        if (rule.name) {
          console.log(
            `Claim with policy id ${policy.policyId} failed on rule ${rule.name}`,
          );
        }
        return { reasonCode: result, approved: false, payout: 0 };
      }
      //Apply naive window evaluation
      if (typeof result === "object") {
        windowEvaluation = { ...windowEvaluation, ...result };
      }
    }
    const evaluation = {
      ...windowEvaluation,
      approved: true,
      reasonCode: "APPROVED",
    } as Partial<Evaluation>;
    if (isApprovedEvaluation(evaluation)) {
      return evaluation;
    } else {
      throw new Error(
        `FATAL: Claim processing failed to evaluate approval. See the claims on policy ${policy.policyId}`,
      );
    }
  }
}

export class MapBasedPolicyStore implements PolicyStore {
  private store: Map<PolicyID, Policy> = new Map();
  addPolicies(policies: Policy[]): void {
    for (const policy of policies) {
      this.store.set(policy.policyId, policy);
    }
  }
  getPolicy(policyID: PolicyID): Policy | undefined {
    return this.store.get(policyID);
  }
}

import { describe, test } from "node:test";
import assert from "node:assert";
import {
  RuleBasedClaimsProcessingService,
  MapBasedPolicyStore,
} from "./index.ts";
import type { Claim, Evaluation, Policy } from "./types.ts";

test("MapBasedPolicyStore", () => {
  test("should add and retrieve a policy", () => {
    const store = new MapBasedPolicyStore();
    const policy: Policy = {
      policyId: "POL123",
      startDate: new Date("2023-01-01"),
      endDate: new Date("2024-01-01"),
      deductible: 500,
      coverageLimit: 10000,
      coveredIncidents: ["accident", "fire"],
    };

    store.addPolicies([policy]);
    const retrievedPolicy = store.getPolicy("POL123");

    assert.deepStrictEqual(retrievedPolicy, policy);
  });
});

type RuleUnitTest = {
  claim: Claim;
  expectedResult: Evaluation;
  testName: string;
};

test("RuleBasedClaimsProcessingService", () => {
  const policies: Policy[] = [
    {
      policyId: "POL123",
      startDate: new Date("2023-01-01"),
      endDate: new Date("2024-01-01"),
      deductible: 500,
      coverageLimit: 10000,
      coveredIncidents: ["accident", "fire"],
    },
    {
      policyId: "POL111",
      startDate: new Date("2023-01-01"),
      endDate: new Date("2023-12-31"),
      deductible: 500,
      coverageLimit: 10000,
      coveredIncidents: ["accident", "fire"],
    },
    {
      policyId: "POL122",
      startDate: new Date("2023-01-01"),
      endDate: new Date("2024-01-01"),
      deductible: 500,
      coverageLimit: 10000,
      coveredIncidents: ["accident", "fire"],
    },
  ];
  const policyStore = new MapBasedPolicyStore();
  policyStore.addPolicies(policies);
  const rulesBasedService = new RuleBasedClaimsProcessingService(policyStore);

  const testCases: RuleUnitTest[] = [
    {
      testName: "should approve a valid claim",
      claim: {
        policyId: "POL123",
        incidentType: "fire",
        incidentDate: new Date("2023-06-15"),
        amountClaimed: 3000,
      },
      expectedResult: {
        approved: true,
        payout: 2500,
        reasonCode: "APPROVED",
      },
    },
    {
      testName: "should reject a claim for an inactive policy",
      claim: {
        policyId: "POL111",
        incidentType: "fire",
        incidentDate: new Date("2024-01-01"),
        amountClaimed: 3000,
      },
      expectedResult: {
        approved: false,
        payout: 0,
        reasonCode: "POLICY_INACTIVE",
      },
    },
    {
      testName: "should reject a claim for an uncovered incident",
      claim: {
        policyId: "POL122",
        incidentType: "theft",
        incidentDate: new Date("2023-06-15"),
        amountClaimed: 3000,
      },
      expectedResult: {
        approved: false,
        payout: 0,
        reasonCode: "NOT_COVERED",
      },
    },
    {
      testName: "Should return zero payout for a claim below the deductible",
      claim: {
        policyId: "POL123",
        incidentType: "fire",
        incidentDate: new Date("2023-06-15"),
        amountClaimed: 400,
      },
      expectedResult: {
        approved: false,
        payout: 0,
        reasonCode: "ZERO_PAYOUT",
      },
    },
    {
      testName: "Should cap the payout at the coverage limit",
      claim: {
        policyId: "POL123",
        incidentType: "fire",
        incidentDate: new Date("2023-06-15"),
        amountClaimed: 3000,
      },
      expectedResult: {
        approved: true,
        payout: 2500,
        reasonCode: "APPROVED",
      },
    },
    {
      testName: "Should return POLICY_INACTIVE when the policy doesn't exist",
      claim: {
        policyId: "POL999",
        incidentType: "fire",
        incidentDate: new Date("2023-06-15"),
        amountClaimed: 3000,
      },
      expectedResult: {
        approved: false,
        payout: 0,
        reasonCode: "POLICY_INACTIVE",
      },
    },
  ];

  testCases.forEach(({ testName, claim, expectedResult }) => {
    test(testName, () => {
      const result = rulesBasedService.processClaim(claim);
      assert.deepStrictEqual(result, expectedResult);
    });
  });
});

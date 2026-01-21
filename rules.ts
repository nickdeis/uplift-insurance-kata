import type { InsuranceRule } from "./types.ts";
//Policy is inactive because it doesn't exist
const policyDoesNotExist: InsuranceRule = (policy) =>
  !policy && "POLICY_INACTIVE";
const notCovered: InsuranceRule = ({ coveredIncidents }, { incidentType }) =>
  !coveredIncidents.includes(incidentType) && "NOT_COVERED";

const policyInactive: InsuranceRule = (
  { startDate, endDate },
  { incidentDate },
) =>
  !(
    incidentDate.valueOf() <= endDate.valueOf() &&
    startDate.valueOf() <= incidentDate.valueOf()
  ) && "POLICY_INACTIVE";

const zeroPayout: InsuranceRule = (
  { deductible, coverageLimit },
  { amountClaimed },
) => {
  const payout = amountClaimed - deductible;
  if (payout <= 0) return "ZERO_PAYOUT";
  //Since payout is over coverageLimit, it's not covered
  if (coverageLimit < payout) return "NOT_COVERED";
  return { payout };
};

export const RULES_CONFIG = [
  policyDoesNotExist,
  zeroPayout,
  policyInactive,
  notCovered,
];

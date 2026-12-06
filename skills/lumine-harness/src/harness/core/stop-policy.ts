import { loadProjectConfig } from "./project-config.ts";
import { evaluateWorkspaceStopGate } from "./workspace-gate.ts";
import type { HarnessHookDecision, HarnessProduct, HarnessSessionInput, UnknownRecord } from "./contracts.ts";

export const DEFAULT_AUTONOMY_POLICY = Object.freeze({ maxContinuationChain: 20, noProgressThreshold: 2 });
export interface AutonomyPolicy { maxContinuationChain: number; noProgressThreshold: number; }
export interface StopCheckResult { ok: boolean; output?: string; }
export interface StopPolicyOptions { root: string; autonomy?: Partial<AutonomyPolicy>; runCheck?: (root: string) => StopCheckResult; }
type RuntimeHookInput = HarnessSessionInput & { raw?: UnknownRecord };
const HOST_CONTINUATION_LIMITS: Readonly<Partial<Record<HarnessProduct, number>>> = Object.freeze({});

function positiveInteger(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function resolveAutonomyPolicy(root: string, product: HarnessProduct, override: Partial<AutonomyPolicy> = {}): AutonomyPolicy {
  const configured = loadProjectConfig(root).autonomy;
  return {
    maxContinuationChain: Math.min(positiveInteger(override.maxContinuationChain ?? configured.maxContinuationChain, 20), HOST_CONTINUATION_LIMITS[product] ?? Infinity),
    noProgressThreshold: positiveInteger(override.noProgressThreshold ?? configured.noProgressThreshold, 2)
  };
}

/**
 * Stateless objective stop gate entrypoint shared by all host adapters.
 * Evaluates actual workspace diff + verification receipts rather than text-level WORK_STATUS ceremonies.
 */
export function evaluateStopPolicy(input: RuntimeHookInput, options: StopPolicyOptions): HarnessHookDecision {
  return evaluateWorkspaceStopGate(input, options);
}

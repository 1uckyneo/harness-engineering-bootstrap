/** The shared Node policy is pure: importing Core never rejects an embedded host. */
const MINIMUM_NODE_VERSION = "22.18.0";
export const SUPPORTED_NODE_RANGE = `>=${MINIMUM_NODE_VERSION}`;
export const SUPPORTED_NODE_ENGINES = SUPPORTED_NODE_RANGE;
export const RECOMMENDED_NODE_VERSION = "LTS";
export const UNSUPPORTED_NODE_RUNTIME = "UNSUPPORTED_NODE_RUNTIME";
export type RuntimeLocale = "zh-CN" | "en";
export interface NodeRuntimeInspection {
  ok: boolean;
  runtime: "node";
  currentVersion: string;
  supportedRange: string;
  recommendedVersion: string;
  code?: typeof UNSUPPORTED_NODE_RUNTIME;
  message?: string;
  remediation?: string;
}

/** Stable Node releases at or above the minimum may start the Runtime. */
export function isSupportedNodeVersion(version: string): boolean {
  const match = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(version);
  if (!match) return false;
  const major = Number(match[1]), minor = Number(match[2]);
  const [minimumMajor, minimumMinor, minimumPatch] = MINIMUM_NODE_VERSION.split(".").map(Number);
  const patch = Number(match[3]);
  return major > minimumMajor || (major === minimumMajor &&
    (minor > minimumMinor || (minor === minimumMinor && patch >= minimumPatch)));
}

export function inspectNodeRuntime(version: string, locale: RuntimeLocale = "en"): NodeRuntimeInspection {
  const result: NodeRuntimeInspection = {
    ok: isSupportedNodeVersion(version),
    runtime: "node",
    currentVersion: version,
    supportedRange: SUPPORTED_NODE_RANGE,
    recommendedVersion: RECOMMENDED_NODE_VERSION,
  };
  if (!result.ok) {
    result.code = UNSUPPORTED_NODE_RUNTIME;
    result.message = locale === "zh-CN"
      ? `当前 Node.js ${version} 不受支持。支持范围：${SUPPORTED_NODE_RANGE}。`
      : `Node.js ${version} is not supported. Supported versions: ${SUPPORTED_NODE_RANGE}.`;
    result.remediation = locale === "zh-CN"
      ? "请使用满足最低版本的 Node.js 正式版（推荐当前 LTS）。CLI 或宿主 Hook 可通过 LUMINE_NODE 单独指定 Node。"
      : "Use a stable Node.js release that meets the minimum (a current LTS is recommended). Set LUMINE_NODE to select a dedicated executable for the CLI or host Hook.";
  }
  return result;
}

export class NodeRuntimeError extends Error {
  readonly code = UNSUPPORTED_NODE_RUNTIME;
  readonly diagnostic: NodeRuntimeInspection;
  constructor(diagnostic: NodeRuntimeInspection) {
    super(`[${UNSUPPORTED_NODE_RUNTIME}] ${diagnostic.message} ${diagnostic.remediation}`);
    this.name = "NodeRuntimeError";
    this.diagnostic = diagnostic;
  }
}

export function assertNodeRuntime(version: string, locale: RuntimeLocale = "en"): void {
  const diagnostic = inspectNodeRuntime(version, locale);
  if (!diagnostic.ok) throw new NodeRuntimeError(diagnostic);
}

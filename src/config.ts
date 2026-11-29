import { readFileSync, statSync } from "node:fs";
import { isAddress, isHex, type Address, type Hex } from "viem";

/**
 * Aphrodel MCP server settings, all from the environment. Defaults point at Aphrodel on Robinhood Chain (4663), so a client
 * that sets only `APHRODEL_API_KEY` gets the counterparty tools; agent tools also need the session signer's key file.
 */
export interface McpConfig {
  apiUrl: string;
  /** Counterparty tools (checks, credits, data queries); may be issued during the session by a pack purchase. */
  apiKey: string | null;
  /** Where a key issued during the session is saved (mode 600); null keeps it in memory for the session only. */
  apiKeyFile: string | null;
  rpcUrl: string;
  chainId: number;
  attestor: Address;
  module: Address;
  /** Session signer key, read from a file only readable by its owner (mode 600). Null: no agent tools. */
  agentKey: Hex | null;
  /** A payment worth more than this (USD) needs `confirm: true` in the call. */
  maxPaymentUsd: number;
  /** The Aphrodel site, where an owner opens an approval link. */
  siteUrl: string;
}

/** Aphrodel v1 addresses come from the fresh deployment (deployments/4663.json); null until then. */
const ATTESTOR_4663: Address | null = "0x96Fa1422B5f03cA038b71a4320A8F821F00aF97d";
const MODULE_4663: Address | null = "0x3F496403EDa144Bc6506cbf95c763F2cc6FE577A";

function addr(env: NodeJS.ProcessEnv, name: string, dflt: Address | null): Address {
  const v = env[name] || dflt;
  if (!v) throw new Error(`Set ${name} to the Aphrodel contract address for this chain`);
  if (!isAddress(v)) throw new Error(`${name} expects a 0x address`);
  return v as Address;
}

/** Reads the session signer's key. The file must not be readable by group or others (mode 600 or stricter). */
export function readKeyFile(path: string): Hex {
  const mode = statSync(path).mode & 0o777;
  if (mode & 0o077) throw new Error(`${path} has mode ${mode.toString(8)}; run chmod 600 so only you can read it`);
  const raw = readFileSync(path, "utf8").trim();
  // Three shapes: the key alone, JSON with privateKey, or the agent.env file the dashboard saves (APHRODEL_SIGNER_KEY=0x...).
  const fromEnvFile = /^\s*APHRODEL_SIGNER_KEY\s*=\s*["']?(0x[0-9a-fA-F]+)["']?\s*$/m.exec(raw)?.[1];
  const key = (fromEnvFile ?? (raw.startsWith("{") ? (JSON.parse(raw) as { privateKey?: string }).privateKey : raw)) ?? "";
  if (!isHex(key) || key.length !== 66) throw new Error(`${path} should contain one 32 byte private key, 0x prefixed`);
  return key as Hex;
}

export function loadMcpConfig(env: NodeJS.ProcessEnv = process.env): McpConfig {
  const max = env.APHRODEL_MCP_MAX_PAYMENT_USD === undefined || env.APHRODEL_MCP_MAX_PAYMENT_USD === "" ? 1 : Number(env.APHRODEL_MCP_MAX_PAYMENT_USD);
  if (!Number.isFinite(max) || max < 0) throw new Error("APHRODEL_MCP_MAX_PAYMENT_USD expects a USD amount of 0 or more");
  const chainId = Number(env.APHRODEL_CHAIN_ID ?? 4663);
  if (!Number.isInteger(chainId) || chainId <= 0) throw new Error("APHRODEL_CHAIN_ID expects a positive integer chain id");
  return {
    apiUrl: (env.APHRODEL_API_URL || "https://api.aphrodel.me").replace(/\/+$/, ""),
    siteUrl: (env.APHRODEL_SITE_URL || "https://aphrodel.me").replace(/\/+$/, ""),
    apiKey: env.APHRODEL_API_KEY || null,
    apiKeyFile: env.APHRODEL_API_KEY_FILE || null,
    rpcUrl: env.APHRODEL_RPC_URL || "https://rpc.mainnet.chain.robinhood.com",
    chainId,
    attestor: addr(env, "APHRODEL_ATTESTOR", ATTESTOR_4663),
    module: addr(env, "APHRODEL_MODULE", MODULE_4663),
    agentKey: env.APHRODEL_AGENT_KEY_FILE ? readKeyFile(env.APHRODEL_AGENT_KEY_FILE) : null,
    maxPaymentUsd: max,
  };
}

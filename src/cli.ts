#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { loadMcpConfig } from "./config.js";
import { createAphrodelMcpServer } from "./server.js";

/** stdio entry point: `aphrodel-mcp` (configure it in an MCP client; settings come from the environment). */
const server = createAphrodelMcpServer({ config: loadMcpConfig() });
await server.connect(new StdioServerTransport());

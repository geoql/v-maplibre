import type { JsonRpcResponse } from '~~/server/types/mcp';

/** JSON-RPC 2.0 success response. */
export function jsonRpcSuccess(
  id: number | string | null,
  result: Record<string, unknown>,
): JsonRpcResponse {
  return { jsonrpc: '2.0', id, result };
}

/** JSON-RPC 2.0 error response. */
export function jsonRpcFailure(
  id: number | string | null,
  code: number,
  message: string,
): JsonRpcResponse {
  return { jsonrpc: '2.0', id, error: { code, message } };
}

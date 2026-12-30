/** Host half: an owner-only route over DSH's permanent Session deletion. */

const ROUTE = '/api/conversation-deletion/delete'
const CORDIS_ORIGINAL = Symbol.for('cordis.original')
const CORDIS_EFFECT = Symbol.for('cordis.effect')

const FAILURES = {
  WorkspaceUnknownSessionError: { status: 404, code: 'conversation-deletion/not-found' },
  WorkspaceSessionDeleteOriginError: { status: 409, code: 'conversation-deletion/not-allowed' },
  WorkspaceSessionDeleteUnsupportedError: { status: 501, code: 'conversation-deletion/unsupported' },
  WorkspaceSessionReleaseTimeoutError: { status: 409, code: 'conversation-deletion/release-timeout' },
  SessionAlreadyOwnedError: { status: 409, code: 'conversation-deletion/in-use' },
}

export const inject = ['connection', 'workspaceRegistry']

function json(body, status = 200) {
  return Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
}

function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function originalOf(value) {
  return value !== null && typeof value === 'object'
    ? Reflect.get(value, CORDIS_ORIGINAL) ?? value
    : value
}

/**
 * DSH keeps the session controller's live Agent effect on its fiber. A
 * Session already opened in this app therefore still holds its write handle
 * after deleteSession asks running work to stop. Release that root Agent
 * before the registry retries its deletion reservation.
 */
async function releaseLiveAgent(ctx, sessionId) {
  const agents = ctx.get?.('agents')
  if (agents === undefined || agents.get(sessionId) === undefined) return false
  const controller = ctx.get?.('sessionController')
  if (controller === undefined) return false
  const disposables = originalOf(controller)?.ctx?.fiber?._disposables
  if (disposables === undefined || typeof disposables[Symbol.iterator] !== 'function') return false
  // shortcut: 0.4.0-rc.2 exposes no per-Agent disposer; its session controller owns this labeled effect. Revisit when DSH offers a public release API.
  const label = `agentLoop.lifecycle(${sessionId})`
  let released = false
  for (const dispose of [...disposables]) {
    if (dispose?.[CORDIS_EFFECT]?.label !== label) continue
    await dispose()
    released = true
  }
  return released && agents.get(sessionId) === undefined
}

async function deleteSession(ctx, sessionId) {
  try {
    return await ctx.workspaceRegistry.deleteSession(sessionId)
  } catch (error) {
    if (!isObject(error) || error.name !== 'SessionAlreadyOwnedError') throw error
    if (!await releaseLiveAgent(ctx, sessionId)) throw error
    return await ctx.workspaceRegistry.deleteSession(sessionId)
  }
}

function failureResponse(error) {
  const known = error !== null && typeof error === 'object' && typeof error.name === 'string'
    ? FAILURES[error.name]
    : undefined
  return json({
    code: known?.code ?? 'conversation-deletion/failed',
    message: messageOf(error),
  }, known?.status ?? 500)
}

/**
 * Register the route. Connection admits only an authenticated owner Peer on
 * exact routes, so this destructive action stays user-only.
 */
export function apply(ctx) {
  ctx.effect(() => ctx.connection.fetch.register({
    path: ROUTE,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: async (request) => {
      let input
      try {
        input = await request.json()
      } catch {
        return json({ code: 'conversation-deletion/invalid-request', message: 'Request body must be valid JSON.' }, 400)
      }
      const sessionId = isObject(input) ? input.sessionId : undefined
      if (typeof sessionId !== 'string' || sessionId.length === 0) {
        return json({ code: 'conversation-deletion/invalid-request', message: 'A non-empty sessionId is required.' }, 400)
      }
      try {
        const deletedSessionIds = await deleteSession(ctx, sessionId)
        return json({ deletedSessionIds })
      } catch (error) {
        return failureResponse(error)
      }
    },
  }), 'conversation-deletion: host route')
}

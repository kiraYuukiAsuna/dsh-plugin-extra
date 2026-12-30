import assert from 'node:assert/strict'
import { apply, inject } from '../index.js'

function registration(deleteSession, extras = {}) {
  let route
  const ctx = {
    connection: { fetch: { register(value) { route = value; return async () => {} } } },
    workspaceRegistry: { deleteSession },
    effect(callback) { callback() },
    ...extras,
  }
  apply(ctx)
  return route
}

async function post(route, body) {
  return route.fetch(new Request('http://localhost/api/conversation-deletion/delete', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
  }))
}

assert.deepEqual(inject, ['connection', 'workspaceRegistry'])
const route = registration(async (sessionId) => [sessionId, `${sessionId}-child`])
assert.equal(route.path, '/api/conversation-deletion/delete')
assert.deepEqual(route.methods, ['POST'])

const ok = await post(route, JSON.stringify({ sessionId: 'root' }))
assert.equal(ok.status, 200)
assert.deepEqual(await ok.json(), { deletedSessionIds: ['root', 'root-child'] })
assert.equal(ok.headers.get('cache-control'), 'no-store')

for (const body of ['{', '{}', '{"sessionId":""}', '{"sessionId":42}']) {
  const invalid = await post(route, body)
  assert.equal(invalid.status, 400)
  assert.equal((await invalid.json()).code, 'conversation-deletion/invalid-request')
}

for (const [name, status, code] of [
  ['WorkspaceUnknownSessionError', 404, 'conversation-deletion/not-found'],
  ['WorkspaceSessionDeleteOriginError', 409, 'conversation-deletion/not-allowed'],
  ['WorkspaceSessionDeleteUnsupportedError', 501, 'conversation-deletion/unsupported'],
  ['WorkspaceSessionReleaseTimeoutError', 409, 'conversation-deletion/release-timeout'],
  ['SessionAlreadyOwnedError', 409, 'conversation-deletion/in-use'],
]) {
  const failed = registration(async () => {
    const error = new Error(name)
    error.name = name
    throw error
  })
  const response = await post(failed, JSON.stringify({ sessionId: 'root' }))
  assert.equal(response.status, status)
  const value = await response.json()
  assert.equal(value.code, code)
  assert.equal(value.message, name)
}

const effectMeta = Symbol.for('cordis.effect')
const originalService = Symbol.for('cordis.original')
let agentLive = true
let effectDisposed = 0
let deleteAttempts = 0
const fiber = { _disposables: [] }
const disposeAgent = async () => {
  effectDisposed += 1
  agentLive = false
  fiber._disposables = fiber._disposables.filter(entry => entry !== disposeAgent)
}
disposeAgent[effectMeta] = { label: 'agentLoop.lifecycle(live)' }
fiber._disposables.push(disposeAgent)
const retried = registration(async (sessionId) => {
  deleteAttempts += 1
  if (deleteAttempts === 1) {
    const error = new Error('session is owned')
    error.name = 'SessionAlreadyOwnedError'
    throw error
  }
  assert.equal(sessionId, 'live')
  assert.equal(agentLive, false)
  return [sessionId]
}, {
  get(name) {
    if (name === 'agents') return { get: id => (agentLive && id === 'live' ? { id } : undefined) }
    if (name === 'sessionController') return { [originalService]: { ctx: { fiber } } }
    return undefined
  },
})
const retriedResponse = await post(retried, JSON.stringify({ sessionId: 'live' }))
assert.equal(retriedResponse.status, 200)
assert.deepEqual(await retriedResponse.json(), { deletedSessionIds: ['live'] })
assert.equal(effectDisposed, 1)
assert.equal(deleteAttempts, 2)

console.log('conversation-deletion host route: ok')

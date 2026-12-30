import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const source = await readFile(fileURLToPath(new URL('../client.js', import.meta.url)), 'utf8')
let registration
let respond = () => new Response('unexpected request', { status: 500 })
const calls = []
const context = {
  window: { __ModuleLoader__: { load(value) { registration = value } } },
  fetch: async (url, init) => {
    calls.push({ url, init })
    return respond(url, init)
  },
  Response,
  console,
}
vm.runInNewContext(source, context, { filename: 'client.js' })
assert.equal(registration.id, '@local/conversation-deletion')
const plugin = registration.factory((name) => {
  assert.equal(name, 'react')
  return { createElement() { throw new Error('rendering is not part of this logic test') } }
})
assert.deepEqual(JSON.parse(JSON.stringify(plugin.inject)), ['contextMenus', 'remoteAccess', 'slots', 'locale', 'sessions', 'uiWorkspace'])

function harness(rows, response, allowed = true) {
  const state = {
    refreshCalls: 0,
    startCalls: 0,
    notifications: [],
    registrations: [],
    menu: null,
  }
  const ctx = {
    effect(callback) { callback() },
    locale: {
      register() { return () => {} },
      bind() { return key => key },
    },
    slots: {
      inject(_name, callback) { callback() },
      register(options, Component) {
        state.registrations.push({ options, Component })
        return () => {}
      },
    },
    remoteAccess: {
      source() { return { getSnapshot: () => allowed } },
    },
    sessions: {
      list: { getSnapshot: () => ({ byId: rows }) },
      async refresh() { state.refreshCalls += 1 },
    },
    uiWorkspace: {
      startSession() { state.startCalls += 1 },
    },
    contextMenus: {
      register(contribution) {
        state.menu = contribution
        return () => {}
      },
      notify(text, success) { state.notifications.push({ text, success }) },
    },
  }
  plugin.apply(ctx)
  respond = response
  const overlay = state.registrations.find(entry => entry.options.name === 'shell.overlay')
  return {
    get refreshCalls() { return state.refreshCalls },
    get startCalls() { return state.startCalls },
    get notifications() { return state.notifications },
    get menu() { return state.menu },
    overlay: overlay.options.inject(),
  }
}

const rootMenu = harness(
  { root: { id: 'root', retainedBy: { mainView: 1 } } },
  async () => Response.json({ deletedSessionIds: ['root'] }),
).menu
assert.equal(rootMenu.id, 'conversationDeletion.delete')
assert.equal(rootMenu.target, 'session')
assert.equal(rootMenu.order, 700)
const actions = rootMenu.resolve({ sessionId: 'root', displayTitle: 'Test chat' })
assert.equal(actions.length, 1)
assert.deepEqual(
  JSON.parse(JSON.stringify({
    id: actions[0].id,
    label: actions[0].label,
    danger: actions[0].danger,
    afterContent: actions[0].afterContent,
    separatorBefore: actions[0].separatorBefore,
    icon: actions[0].icon,
  })),
  {
    id: 'delete',
    label: 'menu.delete',
    danger: true,
    afterContent: true,
    separatorBefore: true,
    icon: { key: 'conversationDeletion.delete' },
  },
)
assert.equal(harness({}, async () => Response.json({ deletedSessionIds: [] }), false)
  .menu.resolve({ sessionId: 'root', displayTitle: '' }).length, 0)

const selected = harness(
  {
    root: { id: 'root', retainedBy: {} },
    child: { id: 'child', retainedBy: { mainView: 1 } },
  },
  async () => Response.json({ deletedSessionIds: ['root', 'child'] }),
)
const action = selected.menu.resolve({ sessionId: 'root', displayTitle: 'Parent chat' })[0]
action.run()
assert.equal(selected.overlay.hooks.request.getSnapshot().sessionId, 'root')
await selected.overlay.confirmDelete('root')
assert.equal(selected.startCalls, 1, 'deleting a session whose child is on screen must navigate away')
assert.equal(selected.refreshCalls, 2)
assert.deepEqual(selected.notifications, [{ text: 'toast.deleted', success: true }])
assert.equal(calls.at(-1).url, 'api/conversation-deletion/delete')
assert.equal(calls.at(-1).init.method, 'POST')
assert.deepEqual(JSON.parse(calls.at(-1).init.body), { sessionId: 'root' })

const background = harness(
  {
    current: { id: 'current', retainedBy: { mainView: 1 } },
    other: { id: 'other', retainedBy: {} },
  },
  async () => Response.json({ deletedSessionIds: ['other'] }),
)
await background.overlay.confirmDelete('other')
assert.equal(background.startCalls, 0, 'a background deletion must not disturb the current view')
assert.equal(background.notifications.length, 1)

const refused = harness(
  { root: { id: 'root', retainedBy: { mainView: 1 } } },
  async () => Response.json({ code: 'conversation-deletion/unsupported', message: 'no delete' }, { status: 501 }),
)
await assert.rejects(refused.overlay.confirmDelete('root'), (error) => {
  assert.equal(error.code, 'conversation-deletion/unsupported')
  assert.equal(error.message, 'no delete')
  return true
})
assert.equal(refused.startCalls, 0)
assert.equal(refused.refreshCalls, 2, 'an HTTP refusal refreshes the list in case releasing the Agent hid its row')
assert.equal(refused.notifications.length, 0)

console.log('conversation-deletion client behavior: ok')

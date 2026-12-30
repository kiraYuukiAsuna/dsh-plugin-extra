window.__ModuleLoader__.load({
  id: '@local/conversation-deletion',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'conversationDeletion'
    const ACCESS_ENDPOINT = 'conversationDeletion/deleteSession'
    const ROUTE = 'api/conversation-deletion/delete'

    const en = {
      close: 'Close',
      cancel: 'Cancel',
      'menu.delete': 'Delete conversation',
      'dialog.title': 'Delete conversation?',
      'dialog.untitled': 'Untitled conversation',
      'dialog.desc': 'This permanently deletes “{title}” and its subagent and side conversations. This cannot be undone.',
      'dialog.detail': 'Forked conversations are kept.',
      'dialog.confirm': 'Delete permanently',
      'dialog.deleting': 'Deleting…',
      'dialog.pending': 'Deleting the conversation and its stored history…',
      'toast.deleted': 'Conversation deleted',
      'errors.notFound': 'This conversation no longer exists.',
      'errors.unsupported': 'This installation’s storage backend does not support permanent deletion.',
      'errors.releaseTimeout': 'The conversation is still running work and could not be released in time. Try again shortly.',
      'errors.inUse': 'This conversation is still in use. Close it in any other open window or process, then try again.',
      'errors.notAllowed': 'This conversation cannot be deleted from here.',
      'errors.unauthorized': 'Only the local owner can delete a conversation.',
      'errors.network': 'Could not reach DeepSeek Harness to delete the conversation.',
      'errors.failed': 'Could not delete the conversation: {message}',
    }

    const zh = {
      close: '关闭',
      cancel: '取消',
      'menu.delete': '删除会话',
      'dialog.title': '删除会话？',
      'dialog.untitled': '未命名会话',
      'dialog.desc': '将永久删除“{title}”及其子代理会话和侧边会话，此操作无法撤销。',
      'dialog.detail': '分叉出的会话会保留。',
      'dialog.confirm': '永久删除',
      'dialog.deleting': '正在删除…',
      'dialog.pending': '正在删除会话和已保存的历史记录…',
      'toast.deleted': '会话已删除',
      'errors.notFound': '该会话已不存在。',
      'errors.unsupported': '当前存储后端不支持永久删除。',
      'errors.releaseTimeout': '会话中仍有任务在运行，暂时无法释放。请稍后重试。',
      'errors.inUse': '该会话仍被占用。请在其他窗口或进程中关闭后重试。',
      'errors.notAllowed': '无法在这里删除该会话。',
      'errors.unauthorized': '只有本机所有者可以删除会话。',
      'errors.network': '无法连接 DeepSeek Harness，未能删除会话。',
      'errors.failed': '无法删除会话：{message}',
    }

    const STYLES = `
      .conversation-deletion-dialog {
        box-sizing: border-box;
        width: min(420px, calc(100vw - 48px));
        max-height: calc(100vh - 48px);
        margin: auto;
        padding: 0;
        overflow: auto;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 14px;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        box-shadow: 0 16px 48px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
        font-family: inherit;
      }
      .conversation-deletion-dialog::backdrop {
        background: color-mix(in srgb, var(--dsw-alias-bg-base) 60%, transparent);
        backdrop-filter: blur(4px);
      }
      .conversation-deletion-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        padding: 22px 24px 12px;
      }
      .conversation-deletion-heading {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        min-width: 0;
      }
      .conversation-deletion-title {
        margin: 0;
        font-size: 16px;
        line-height: 24px;
        font-weight: 500;
      }
      .conversation-deletion-warning {
        flex: none;
        margin-top: 3px;
        color: var(--dsw-alias-state-warn-primary);
      }
      .conversation-deletion-close {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        cursor: pointer;
      }
      .conversation-deletion-close:hover:not(:disabled) {
        background: var(--dsw-alias-bg-layer-1);
      }
      .conversation-deletion-close:disabled {
        cursor: not-allowed;
        opacity: 0.4;
      }
      .conversation-deletion-description {
        margin: 0;
        padding: 0 24px;
        font-size: 14px;
        line-height: 22px;
        color: var(--dsw-alias-label-primary);
      }
      .conversation-deletion-body {
        display: flex;
        flex-direction: column;
        min-width: 0;
        margin-top: 8px;
        padding: 0 24px;
      }
      .conversation-deletion-detail,
      .conversation-deletion-status,
      .conversation-deletion-error {
        margin: 0;
        font-size: 13px;
        line-height: 20px;
        color: var(--dsw-alias-label-secondary);
      }
      .conversation-deletion-status,
      .conversation-deletion-error {
        margin-top: 12px;
      }
      .conversation-deletion-error {
        color: var(--dsw-alias-state-error-primary);
      }
      .conversation-deletion-footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        padding: 20px 24px 24px;
      }
      .conversation-deletion-button {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 36px;
        padding: 0 14px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 10px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 14px;
        line-height: 22px;
        cursor: pointer;
      }
      .conversation-deletion-button:hover:not(:disabled) {
        background: var(--dsw-alias-bg-layer-1);
      }
      .conversation-deletion-button:focus-visible,
      .conversation-deletion-close:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .conversation-deletion-button:disabled {
        cursor: not-allowed;
        opacity: 0.4;
      }
      .conversation-deletion-button-danger {
        color: var(--dsw-alias-state-error-primary);
      }
    `

    function createStore(initial) {
      let value = initial
      const listeners = new Set()
      return {
        getSnapshot: () => value,
        subscribe: (listener) => {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        set: (next) => {
          if (next === value) return
          value = next
          for (const listener of [...listeners]) listener()
        },
      }
    }

    function messageOf(error) {
      if (error !== null && typeof error === 'object' && typeof error.message === 'string' && error.message !== '') {
        return error.message
      }
      return String(error)
    }

    async function postDelete(sessionId) {
      let response
      try {
        response = await fetch(ROUTE, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        })
      } catch (cause) {
        const failure = new Error(messageOf(cause))
        failure.code = 'conversation-deletion/network'
        throw failure
      }
      let payload = null
      try {
        payload = await response.json()
      } catch {
        // A non-JSON refusal is reported from its HTTP status below.
      }
      if (!response.ok) {
        const failure = new Error(
          payload !== null && typeof payload === 'object' && typeof payload.message === 'string'
            ? payload.message
            : `HTTP ${response.status}`,
        )
        failure.code = payload !== null && typeof payload === 'object' && typeof payload.code === 'string'
          ? payload.code
          : response.status === 401 || response.status === 403
            ? 'conversation-deletion/unauthorized'
            : 'conversation-deletion/failed'
        failure.status = response.status
        throw failure
      }
      if (payload === null || typeof payload !== 'object'
        || !Array.isArray(payload.deletedSessionIds)
        || !payload.deletedSessionIds.every(id => typeof id === 'string')) {
        const failure = new Error('Unexpected delete response.')
        failure.code = 'conversation-deletion/failed'
        throw failure
      }
      return payload
    }

    function errorText(error, t) {
      const code = error !== null && typeof error === 'object' ? error.code : undefined
      switch (code) {
        case 'conversation-deletion/not-found': return t('errors.notFound')
        case 'conversation-deletion/unsupported': return t('errors.unsupported')
        case 'conversation-deletion/release-timeout': return t('errors.releaseTimeout')
        case 'conversation-deletion/in-use': return t('errors.inUse')
        case 'conversation-deletion/not-allowed': return t('errors.notAllowed')
        case 'conversation-deletion/unauthorized': return t('errors.unauthorized')
        case 'conversation-deletion/network': return t('errors.network')
        default: return t('errors.failed', { message: messageOf(error) })
      }
    }

    function DeleteDialog({
      useRequest, confirmDelete, close, t,
    }) {
      const request = useRequest(value => value)
      if (request === null) return null
      return h(DeleteConfirmForm, {
        key: request.sessionId,
        request,
        confirmDelete,
        close,
        t,
      })
    }

    function WarningIcon() {
      return h('svg', {
        width: 18,
        height: 18,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        className: 'conversation-deletion-warning',
      },
      h('path', {
        d: 'M12 4.5 3.5 19h17L12 4.5Z',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M12 9.5v4.5M12 16.8v0.2',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
      }))
    }

    function CloseIcon() {
      return h('svg', {
        width: 14,
        height: 14,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
      }, h('path', {
        d: 'M6 6l12 12M18 6 6 18',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
      }))
    }

    function TrashIcon() {
      return h('svg', {
        width: 16,
        height: 16,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
      }, h('path', {
        d: 'M4 7h16M9 7V4.8c0-0.4 0.3-0.8 0.8-0.8h4.4c0.5 0 0.8 0.4 0.8 0.8V7m-8.5 0 0.8 12c0 0.6 0.5 1 1 1h6.8c0.5 0 1-0.4 1-1l0.8-12M10 11v5.5M14 11v5.5',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }))
    }

    function DeleteConfirmForm({
      request, confirmDelete, close, t,
    }) {
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState(null)
      const dialogRef = React.useRef(null)
      const cancelRef = React.useRef(null)
      const titleId = React.useId()
      const descriptionId = React.useId()
      React.useEffect(() => {
        const dialog = dialogRef.current
        if (dialog === null) return
        if (!dialog.open) dialog.showModal()
        cancelRef.current?.focus()
        return () => {
          if (dialog.open) dialog.close()
        }
      }, [])
      const closeIfIdle = React.useCallback(() => {
        if (!busy) close()
      }, [busy, close])
      const confirm = React.useCallback(() => {
        if (busy) return
        setBusy(true)
        setError(null)
        confirmDelete(request.sessionId).then(() => {
          setBusy(false)
          close()
        }).catch((reason) => {
          setBusy(false)
          setError(errorText(reason, t))
        })
      }, [busy, close, confirmDelete, request.sessionId, t])
      const displayTitle = request.displayTitle.trim() === ''
        ? t('dialog.untitled')
        : request.displayTitle
      return h('dialog', {
        ref: dialogRef,
        className: 'conversation-deletion-dialog',
        role: 'dialog',
        'aria-modal': true,
        'aria-labelledby': titleId,
        'aria-describedby': descriptionId,
        onCancel: (event) => {
          event.preventDefault()
          closeIfIdle()
        },
        onClick: (event) => {
          if (event.target === event.currentTarget) closeIfIdle()
        },
      },
      h('style', null, STYLES),
      h('div', { className: 'conversation-deletion-header' },
        h('div', { className: 'conversation-deletion-heading' },
          h(WarningIcon),
          h('h2', { id: titleId, className: 'conversation-deletion-title' }, t('dialog.title')),
        ),
        h('button', {
          type: 'button',
          className: 'conversation-deletion-close',
          'aria-label': t('close'),
          disabled: busy,
          onClick: closeIfIdle,
        }, h(CloseIcon)),
      ),
      h('p', {
        id: descriptionId,
        className: 'conversation-deletion-description',
      }, t('dialog.desc', { title: displayTitle })),
      h('div', { className: 'conversation-deletion-body' },
        h('p', { className: 'conversation-deletion-detail' }, t('dialog.detail')),
        busy && h('div', {
          role: 'status',
          'aria-live': 'polite',
          className: 'conversation-deletion-status',
        }, t('dialog.pending')),
        error !== null && h('div', {
          role: 'alert',
          className: 'conversation-deletion-error',
        }, error),
      ),
      h('div', { className: 'conversation-deletion-footer' },
        h('button', {
          ref: cancelRef,
          type: 'button',
          className: 'conversation-deletion-button',
          disabled: busy,
          onClick: closeIfIdle,
        }, t('cancel')),
        h('button', {
          type: 'button',
          className: 'conversation-deletion-button conversation-deletion-button-danger',
          disabled: busy,
          onClick: confirm,
        }, busy ? t('dialog.deleting') : t('dialog.confirm')),
      ))
    }

    function apply(ctx) {
      const pending = createStore(null)
      const requestDelete = (sessionId, displayTitle) => {
        pending.set({ sessionId, displayTitle: typeof displayTitle === 'string' ? displayTitle : '' })
      }
      const close = () => { pending.set(null) }
      const refreshSessions = async () => {
        try {
          // A refresh already in flight can predate the deletion; await it, then request a fresh snapshot.
          await ctx.sessions.refresh()
          await ctx.sessions.refresh()
        } catch (error) {
          console.warn('conversation deletion: refreshing the session list failed', error)
        }
      }
      const confirmDelete = async (sessionId) => {
        const viewedIds = new Set()
        for (const row of Object.values(ctx.sessions.list.getSnapshot().byId)) {
          if ((row.retainedBy?.mainView ?? 0) > 0 && typeof row.id === 'string') viewedIds.add(row.id)
        }
        let result
        try {
          result = await postDelete(sessionId)
        } catch (error) {
          // Releasing a live Agent can hide its row before a later refusal; restore the Host-authoritative list.
          if (typeof error?.status === 'number') await refreshSessions()
          throw error
        }
        const deletedIds = new Set(result.deletedSessionIds)
        if (deletedIds.size === 0) deletedIds.add(sessionId)
        await refreshSessions()
        if ([...viewedIds].some(id => deletedIds.has(id))) {
          try {
            ctx.uiWorkspace.startSession()
          } catch (error) {
            console.warn('conversation deletion: leaving the deleted conversation failed', error)
          }
        }
        ctx.contextMenus.notify(t('toast.deleted'), true)
        return result
      }

      const t = ctx.locale.bind(NS)
      ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'conversation-deletion: dictionaries')
      ctx.slots.inject('contextMenu.icon', () => ctx.slots.register({
        name: 'contextMenu.icon',
        key: 'conversationDeletion.delete',
      }, TrashIcon))
      ctx.effect(() => ctx.contextMenus.register({
        id: 'conversationDeletion.delete',
        target: 'session',
        order: 700,
        observe: ({ sessionId }) => [
          ctx.locale,
          ctx.remoteAccess.source('session', sessionId, ACCESS_ENDPOINT),
        ],
        resolve: ({ sessionId, displayTitle }) => ctx.remoteAccess
          .source('session', sessionId, ACCESS_ENDPOINT).getSnapshot()
          ? [{
              id: 'delete',
              label: t('menu.delete'),
              icon: { key: 'conversationDeletion.delete' },
              danger: true,
              separatorBefore: true,
              afterContent: true,
              run: () => { requestDelete(sessionId, displayTitle) },
            }]
          : [],
      }), 'conversation-deletion: session menu')
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'conversation-deletion.confirm',
        locale: NS,
        inject: () => ({ hooks: { request: pending }, confirmDelete, close }),
      }, DeleteDialog))
    }

    return {
      inject: ['contextMenus', 'remoteAccess', 'slots', 'locale', 'sessions', 'uiWorkspace'],
      apply,
    }
  },
})

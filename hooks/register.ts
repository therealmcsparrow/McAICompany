import type { Register } from 'claude-code'

// Shows "aico vX.Y.Z" on the status line once per session. No tool-call hooks.
const SEMVER = /^\d+\.\d+\.\d+$/

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    try {
      const json = JSON.parse((await $.fs.read(`${$.plugin.root}/.claude-plugin/plugin.json`)).replace(/^﻿/, ''))
      if (typeof json?.version === 'string' && SEMVER.test(json.version)) $.ui.status(`aico v${json.version}`)
    } catch {
      // unreadable manifest: show nothing
    }
    return next(e)
  })
}

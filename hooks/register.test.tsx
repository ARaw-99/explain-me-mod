import { expect, test } from 'claude-code/testing'

test('«Explicar» en el menú muestra la respuesta en la tarjeta', async ($, on) => {
  on('ui.invalidate', () => ({ value: undefined }))
  const prompts: unknown[] = []
  on('session.messages', () => ({
    value: [
      { role: 'assistant', text: 'Intro.\n\nUsa el modelo idempotente.', toolUses: [] },
      { role: 'user', text: 'otra cosa', toolUses: [] },
    ],
  }))
  on('model.complete', (_, e) => (prompts.push(e.prompt), {
    value: {
      isAnswered: true,
      text: 'Significa X.',
      usage: {
        input_tokens: 1,
output_tokens: 1,
        cache_read_input_tokens: 0,
        cache_creation_input_tokens: 0,
      },
    },
  }))

  const menu = await $.ui.mount({
    plugin: 'explicar',
    surface: 'desktop',
    component: 'ContextMenu',
    props: { selection: { text: 'idempotente' } },
  })
  await menu.press({ key: 'explicar' })

  const band = await $.ui.mount({
    plugin: 'explicar',
    surface: 'desktop',
    component: 'AbovePrompt',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80, scroll: { offset: 0, bodyRows: 20 }, view: {} },
  })
  expect((await band.find({ type: 'Text', text: /Significa/ }))?.text).toBe(
    'Significa X.',
  )
  await band.unmount()
  expect(prompts[0]).toBe(
    '<contexto>Usa el modelo idempotente.</contexto>\n<texto>idempotente</texto>',
  )
  await menu.unmount()
})

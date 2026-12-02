/**
 * Simulador "Janela de contexto": visualiza quais mensagens de uma conversa
 * cabem no limite de tokens e quais o modelo "esquece".
 */
import { h, replaceChildren, simFrame, slider, stat } from '../../lib/dom';
import { num, pct } from '../../lib/format';
import { planContext, SAMPLE_CONVERSATION, type Message } from './context';

export function createContextSimulator(): HTMLElement {
  let windowSize = 512;
  let reserved = 64;
  const messages: Message[] = SAMPLE_CONVERSATION.map((m) => ({ ...m }));

  const meter = h('div', { class: 'meter', role: 'img', 'aria-label': 'Ocupação da janela de contexto' });
  const statsBox = h('div', { class: 'stats' });
  const list = h('ol', { class: 'chat' });
  const verdict = h('p', { class: 'callout' });

  function render() {
    const plan = planContext(messages, windowSize, reserved);

    // Barra empilhada: uma fatia por mensagem incluída + reserva + livre.
    replaceChildren(
      meter,
      messages.map((m, i) =>
        plan.included[i]
          ? h('div', {
              class: `seg role-${roleClass(m.role)}`,
              style: `width:${(plan.tokens[i]! / windowSize) * 100}%`,
              title: `${m.role}: ${plan.tokens[i]} tokens`,
            })
          : null,
      ),
      h('div', { class: 'seg reserved', style: `width:${(plan.reserved / windowSize) * 100}%`, title: 'reservado para a resposta' }),
    );

    const forgotten = plan.included.filter((x) => !x).length;
    replaceChildren(
      statsBox,
      stat('Janela', `${num(windowSize, 0)} tokens`),
      stat('Ocupado pela conversa', `${num(plan.used, 0)} (${pct(plan.used / windowSize, 0)})`),
      stat('Reservado p/ resposta', num(plan.reserved, 0)),
      stat('Mensagens esquecidas', num(forgotten, 0), forgotten ? 'warn' : ''),
    );

    replaceChildren(
      list,
      messages.map((m, i) =>
        h(
          'li',
          { class: `msg role-${roleClass(m.role)} ${plan.included[i] ? '' : 'forgotten'}` },
          h('span', { class: 'msg-role' }, m.role, ' · ', `${plan.tokens[i]} tokens`, plan.included[i] ? '' : ' · fora da janela'),
          h('span', { class: 'msg-text' }, m.text),
        ),
      ),
    );

    // A mensagem com o fato "alergia" é a de índice 1.
    const remembers = plan.included[1];
    verdict.className = `callout ${remembers ? 'ok' : 'warn'}`;
    verdict.textContent = remembers
      ? 'O modelo ainda "vê" que a Ana é alérgica a amendoim: ele pode sugerir um petisco seguro.'
      : 'A mensagem sobre a alergia saiu da janela! O modelo não tem mais essa informação e pode sugerir, por exemplo, amendoim torrado.';
  }

  const input = h('input', { type: 'text', placeholder: 'Escreva uma nova mensagem e pressione Enter…', 'aria-label': 'Nova mensagem' });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      messages.push({ role: messages.length % 2 === 0 ? 'assistente' : 'usuário', text: input.value.trim() });
      input.value = '';
      render();
    }
  });

  const controls = h(
    'div',
    { class: 'controls' },
    slider({
      label: 'Tamanho da janela de contexto:', min: 64, max: 1024, step: 16, value: windowSize,
      format: (v) => `${v} tokens`,
      hint: 'Modelos reais vão de alguns milhares a mais de um milhão de tokens.',
      onInput: (v) => { windowSize = v; render(); },
    }).el,
    slider({
      label: 'Reserva para a resposta:', min: 0, max: 256, step: 16, value: reserved,
      format: (v) => `${v} tokens`,
      hint: 'A resposta gerada também ocupa a janela.',
      onInput: (v) => { reserved = v; render(); },
    }).el,
  );

  render();

  return simFrame(
    'Janela de contexto',
    'Uma conversa de exemplo, em que a Ana conta um fato importante logo no começo. Diminua a janela (ou adicione mensagens) e veja quando o modelo deixa de "lembrar" desse fato.',
    controls,
    meter,
    statsBox,
    verdict,
    list,
    input,
  );
}

function roleClass(role: Message['role']): string {
  return role === 'sistema' ? 'system' : role === 'usuário' ? 'user' : 'assistant';
}

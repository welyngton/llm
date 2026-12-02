/**
 * Lógica da janela de contexto: dado um limite de tokens, quais mensagens
 * de uma conversa ainda "cabem" na memória de curto prazo do modelo?
 *
 * Estratégia simulada (a mais comum em chats): o prompt de sistema fica
 * sempre; depois incluímos as mensagens da mais recente para a mais antiga
 * até o espaço acabar. O que sobra é "esquecido" — o modelo literalmente
 * não recebe aquele texto.
 */

export type Role = 'sistema' | 'usuário' | 'assistente';

export interface Message {
  role: Role;
  text: string;
}

/**
 * Estimativa grosseira de tokens: ~4 caracteres por token.
 * Em português o número real costuma ser um pouco maior que em inglês,
 * porque os tokenizadores são treinados majoritariamente com inglês.
 */
export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export interface ContextPlan {
  /** Para cada mensagem (mesma ordem da entrada): está no contexto? */
  included: boolean[];
  /** Tokens de cada mensagem. */
  tokens: number[];
  /** Tokens usados pelas mensagens incluídas. */
  used: number;
  /** Espaço reservado para a resposta do modelo. */
  reserved: number;
  /** Espaço livre restante. */
  free: number;
}

/**
 * Decide quais mensagens entram na janela.
 * @param messages   conversa completa (a primeira pode ser de sistema)
 * @param windowSize tamanho total da janela de contexto, em tokens
 * @param reserved   tokens reservados para a resposta que será gerada
 */
export function planContext(messages: readonly Message[], windowSize: number, reserved: number): ContextPlan {
  const tokens = messages.map((m) => estimateTokens(m.text));
  const included = messages.map(() => false);
  let budget = windowSize - reserved;

  // 1) Mensagens de sistema são sempre mantidas (se couberem).
  messages.forEach((m, i) => {
    if (m.role === 'sistema' && tokens[i]! <= budget) {
      included[i] = true;
      budget -= tokens[i]!;
    }
  });

  // 2) Da mais nova para a mais antiga, até o orçamento acabar.
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i]!.role === 'sistema') continue;
    if (tokens[i]! > budget) break; // a partir daqui, tudo mais antigo é esquecido
    included[i] = true;
    budget -= tokens[i]!;
  }

  const used = tokens.reduce((sum, t, i) => sum + (included[i] ? t : 0), 0);
  return { included, tokens, used, reserved, free: Math.max(0, windowSize - reserved - used) };
}

/** Conversa de exemplo: um fato importante é dito logo no início. */
export const SAMPLE_CONVERSATION: Message[] = [
  { role: 'sistema', text: 'Você é um assistente prestativo que responde em português.' },
  { role: 'usuário', text: 'Oi! Meu nome é Ana e eu sou alérgica a amendoim.' },
  { role: 'assistente', text: 'Prazer, Ana! Vou lembrar da sua alergia a amendoim. Como posso ajudar?' },
  { role: 'usuário', text: 'Quero planejar um jantar para seis amigos no sábado. Pode sugerir um cardápio com entrada, prato principal e sobremesa?' },
  { role: 'assistente', text: 'Claro! Entrada: salada de folhas com manga e molho de limão. Prato principal: risoto de cogumelos com parmesão. Sobremesa: mousse de maracujá. Tudo sem amendoim.' },
  { role: 'usuário', text: 'Ótimo. E quanto tempo eu preciso para preparar tudo? Quero começar à tarde e servir às oito da noite.' },
  { role: 'assistente', text: 'Comece a mousse às 15h para dar tempo de gelar. Às 18h30 prepare a salada e às 19h comece o risoto, que leva cerca de 40 minutos e deve ser servido na hora.' },
  { role: 'usuário', text: 'Perfeito. Que bebida combina com o risoto? Alguns amigos não bebem álcool.' },
  { role: 'assistente', text: 'Um vinho branco seco combina bem. Para quem não bebe, uma limonada com hortelã ou água com gás e rodelas de limão-siciliano são ótimas opções.' },
  { role: 'usuário', text: 'Agora sugira um petisco para servir antes do jantar. Lembre do que eu te disse no início!' },
];

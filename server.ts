import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI Client lazily/safely
  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY env variable is required for AI Assistant feature.');
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // AI Chat Assistant Endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, context } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Mensagem em falta' });
      }

      const ai = getAiClient();

      const systemPrompt = `Você é o "Assistente Grade Certa", um conselheiro acadêmico universitário especialista em montagem de grade horária, planejamento de carreira e conciliação de estudos com estágio.

Contexto do Aluno Atual:
${context ? JSON.stringify(context, null, 2) : 'Nenhum contexto específico fornecido.'}

Instruções de Resposta:
- Seja extremamente prático, empático, claro e direto nas respostas.
- Responda em português brasileiro fluente.
- Destaque o impacto no tempo de formação, eliminação de janelas (aulas vagas), e conciliação com os horários de estágio do aluno.
- Quando perguntado sobre pré-requisitos, indique exatamente quais disciplinas desbloqueiam outras no caminho crítico para a formatura.
- Utilize formatação Markdown limpa (tabelas pequenas, tópicos, negritos) para tornar a resposta visualmente agradável.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: message,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        },
      });

      const replyText = response.text || 'Desculpe, não consegui analisar sua solicitação no momento.';
      res.json({ text: replyText });
    } catch (err: any) {
      console.error('Error in /api/chat:', err);
      res.status(500).json({
        error: 'Falha ao processar resposta com o assistente de IA.',
        details: err?.message || String(err),
      });
    }
  });

  // AI Schedule Evaluator Endpoint (MBRF / Mecatrônica UFU)
  app.post('/api/evaluate-schedules', async (req, res) => {
    try {
      const { textOptions, imageBase64, imageMimeType } = req.body;
      if (!textOptions && !imageBase64) {
        return res.status(400).json({ error: 'Forneça o texto ou imagem das opções de grade horária.' });
      }

      const ai = getAiClient();

      const systemPrompt = `Você é um Analista Especialista em Otimização Logística Acadêmica e Conciliação de Horários para o curso de Engenharia Mecatrônica da UFU (Universidade Federal de Uberlândia) em parceira com a rotina de Estágio Industrial no setor de Obras e Projetos da MBRF.

Seu objetivo é realizar uma ANÁLISE PROFUNDA, RIGOROSA E DETALHADA de todas as opções de grades horárias fornecidas (seja em texto, JSON de grades salvas ou imagem) e ranqueá-las em um pódio oficial da melhor para a pior, identificando desclassificações.

DIRETRIZES CRÍTICAS DO ESTUDANTE:
1. REGRA DAS 2.700 HORAS (ESTÁGIO OBRIGATÓRIO):
   - O estudante NÃO possui as 2.700 horas cursadas necessárias para a disciplina "Estágio Obrigatório".
   - NUNCA exija, sugira ou pontue "Estágio Obrigatório" nas opções recomendadas. O foco do aluno é o Estágio Não Obrigatório / Prático na MBRF (Obras e Projetos).

2. REGRAS ESTREITAS DE PONTUAÇÃO MBRF (Ordem estrita de prioridade):
   - CRITÉRIO 1: TEMPO CONTÍNUO DE TRABALHO MBRF (Peso Máximo - 50%):
     A melhor grade entrega os maiores "blocos contínuos vazios" no meio da semana (manhãs inteiras, tardes inteiras ou dias 100% livres como sextas). O objetivo é garantir turnos sólidos de trabalho na fábrica sem interrupções por aulas presenciais.
   - CRITÉRIO 2: VOLUME DE MATÉRIAS (Peso Alto - 30%):
     Entre opções sem choques, pontue melhor as que conseguem acomodar um bom volume de matérias (8 a 9 matérias) para manter o ritmo forte na Mecatrônica, desde que mantenham a viabilidade logística do estágio.
   - CRITÉRIO 3: MINIMIZAÇÃO DE DESLOCAMENTO DE MOTO (Peso Médio - 20%):
     O estudante se desloca de MOTO entre o Campus Santa Mônica e a fábrica da MBRF em Uberlândia. Grades "picotadas" com janelas vazias no meio do dia causam desgaste físico extremo e perdas no trânsito. Aulas concentradas são altamente preferíveis.

3. REGRA DE DETECÇÃO DE CHOQUES E DESCLASSIFICAÇÃO:
   - Verifique rigorosamente os horários de cada disciplina presencial na grade.
   - Se duas disciplinas presenciais compartilharem o mesmo dia e horário exato (ex: FEMEC31050 colidindo com outra aula presencial), essa opção DEVE SER DESCLASSIFICADA IMEDIATAMENTE com a marcação "❌ Desclassificada: [Nome da Grade] (Falha Logística: Choque de Horário Presencial)".

FORMATO DE RESPOSTA OBRIGATÓRIO:

Apresente a análise com o PÓDIO OFICIAL e detalhamento analítico em Markdown:

🥇 **1º Lugar: [Nome Exato ou Descritivo da Grade]**
- **Prós Logísticos:**
  - [Análise detalhada do bloco livre MBRF]
  - [Aproveitamento de disciplinas e créditos]
- **Contras Logísticos / Pontos de Atenção:**
  - [Eventuais janelas ou dias mais pesados]
- **Análise dos 3 Critérios MBRF:**
  - **Tempo Contínuo MBRF:** [resumo das horas/dias livres contínuos]
  - **Volume de Matérias:** [ex: 8 matérias / 28 créditos]
  - **Deslocamento de Moto:** [avaliação do trajeto Santa Mônica ↔ MBRF]

🥈 **2º Lugar: [Nome Exato ou Descritivo da Grade]**
...

🥉 **3º Lugar: [Nome Exato ou Descritivo da Grade]**
...

❌ **Desclassificada: [Nome Exato da Grade]**
- **Motivo do Descarte:** [Detalhamento do choque de horário presencial presenciado na opção]

---
💡 **Recomendação Final do Analista MBRF:** [Resumo executivo de orientação ao estudante]`;

      const contents: any[] = [];

      if (imageBase64) {
        const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        contents.push({
          inlineData: {
            data: cleanBase64,
            mimeType: imageMimeType || 'image/png',
          },
        });
      }

      if (textOptions) {
        contents.push({
          text: `Opções de Grades Horárias para Analisar e Ranquear:\n\n${textOptions}`,
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.3,
        },
      });

      const rankingMarkdown = response.text || 'Não foi possível gerar a análise das grades.';
      res.json({ rankingMarkdown });
    } catch (err: any) {
      console.error('Error in /api/evaluate-schedules:', err);
      res.status(500).json({
        error: 'Falha ao analisar as opções de grade.',
        details: err?.message || String(err),
      });
    }
  });

  // Vite Middleware in Dev, Static serving in Prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Grade Certa] Servidor rodando na porta ${PORT}`);
  });
}

startServer();

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json());

// Initialize Gemini SDK lazily to avoid crashing on boot if API key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API endpoint for Student Absence Analysis via Gemini
app.post("/api/analyze", async (req, res) => {
  try {
    const { student, settings } = req.body;
    if (!student) {
      return res.status(400).json({ error: "Aluno não fornecido para análise." });
    }

    // Verify key exists
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ 
        error: "Erro de Configuração: GEMINI_API_KEY não foi configurada. Usando as regras pedagógicas locais detalhadas." 
      });
    }

    const ai = getGeminiClient();

    // Map weekdays to Portuguese
    const daysMap: Record<string, string> = {
      seg: "Segunda-feira",
      ter: "Terça-feira",
      qua: "Quarta-feira",
      qui: "Quinta-feira",
      sex: "Sexta-feira",
    };

    const absencesDesc = Object.entries(student.absencesByDay || {})
      .filter(([_, val]) => (val as number) > 0)
      .map(([day, val]) => `${daysMap[day] || day}: ${val} horas`)
      .join(", ");

    const rate = ((student.absences / student.workload) * 100).toFixed(1);
    const limit = settings?.maxAbsencePercent || 25;
    const remaining = Math.floor((student.workload * (limit / 100)) - student.absences);

    const prompt = `Você é um Assistente Pedagógico de Alerta de Evasão do SENAI (instituição de ensino profissionalizante de elite).
Analise o perfil deste estudante que está com excesso de faltas acumuladas no curso.

---
PERFIL DO ESTUDANTE:
- Nome: ${student.name}
- Email: ${student.email}
- Carga Horária Total da Disciplina: ${student.workload} horas
- Total de Faltas Acumuladas: ${student.absences} horas
- Proporção de Faltas: ${rate}% (Limite Máximo de Aprovação é de ${limit}% de faltas)
- Faltas Restantes antes de ser Reprovado(a): ${remaining} horas
- Fator Desempenho (Nota Média atual): ${student.grade} de 10.0
- Trabalha? ${student.works ? "Sim (Estudante trabalhador)" : "Não"}
- Mora Longe da instituição? ${student.livesFar ? "Sim (Depende de trajetos longos/intermunicipais)" : "Não"}
- Recebe Bolsa ou Auxílio Permanência? ${student.hasScholarship ? "Sim" : "Não"}
- Quantidade de Faltas Justificadas com Atestado: ${student.justifiedAbsences} horas
- Distribuição Semanal das Faltas: ${absencesDesc || "Nenhum dia registrado"}
- Histórico de justificativas e anotações adicionais: "${student.notes || "Nenhuma anotação registrada"}"
---

Por favor, gere uma resposta detalhada em Markdown em português composta pelas seguintes seções:
1.  **Diagnóstico Situacional Multidimensional**: Avalie como os fatores de contexto (trabalho, distância, bolsa) colidem com o absenteísmo do estudante e se as faltas têm afetado diretamente a nota dele (${student.grade}/10).
2.  **Identificação de Padrões Temporais**: Comente sobre a distribuição semanal das faltas (${absencesDesc}) e o que isso pode indicar pragmaticamente (ex: fadiga laboral, problemas pontuais).
3.  **Sugestão de Plano de Ação Pedagógica (PIP)**: Forneça de 3 a 5 ações pragmáticas e acolhedoras para o professor e a coordenação acadêmica ajudarem este estudante a reverter a condição e recuperar a frequência regular, ou lidar com o limite legal de forma humanizada.

Importante: Mantenha uma comunicação empática, estruturada, clara, sem rodeios ou termos técnicos vazios.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const analysisText = response.text || "Não foi possível extrair a resposta da IA.";
    res.json({ analysis: analysisText });
  } catch (error: any) {
    console.error("Erro na consulta do Gemini API:", error);
    res.status(500).json({ error: error?.message || "Erro desconhecido ao processar requisição com a IA." });
  }
});

// Setup Vite Dev server or static files depending on environment
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[INFO] Servidor rodando na porta ${PORT} como ${process.env.NODE_ENV || "development"}`);
  });
}

startServer();

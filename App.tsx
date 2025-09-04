import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { FormattedReport } from './types';
import InputPanel from './components/InputPanel';
import OutputPanel from './components/OutputPanel';

const App: React.FC = () => {
  const [inputText, setInputText] = useState<string>(`*Relatório Diário de Atividades (Aramar)*
*03/09/25 (Quarta-feira)*

*Presenças*

*Eduardo (Supervisão)*
*Carlos Rodrigo*
*Diego Constermani*
*Cléber Oliveira*
*Raphael Paiva*

*Atividades*

*AVI/AVS*
✅ *Caldeiraria acompanhando o IQ no ensaio de LP do reparo da RNC O38/25 M, costado + tampa de fechamento lado de 90° (em andamento)*
✅ *Preparação na região do reparo da RNC 054/25 M, UT 3 e 5 p/ ensaio de UT (concluída)*
✅ *Preparação na região do reparo da RNC 051/25 M, UT 1, p/ ensaio de UT (concluída)*

*Anel de seguimento inferior externo (Eixo de 90° @ 180°)*
✅ *Remoção de indicações dos sulcos dos reparos da RNC 060/25 M, UT's 2/5/6/ e 8 (concluída e LP em andamento)*

*Anel de seguimento superior externo (Eixo de 270° @ 90°)*
✅ *Preparação p/ ensaio de UT dos reparos da RNC 057/25 M, UT's 2/6/8/9/12 e 14 pelo lado de ré e vante (concluída)*

*Setor 1 inferior (Cav C)*
✅ *Preparação do cordão de revenimento da RNC 047/25 M, pelo lado de vante p/ ensaio de dureza (concluída)*`);
  const [structuredReport, setStructuredReport] = useState<FormattedReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      setError("Por favor, insira um relatório de produção.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setStructuredReport(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      
      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: 'O título do relatório, ex: "Atividades do dia DD/MM/AA"' },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: 'O título da seção (SOLDAGEM, CALDEIRARIA, INSPEÇÃO).' },
                icon: { type: Type.STRING, description: 'O emoji do ícone para a seção (🔧, 💼, 🔍).' },
                groups: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING, description: 'O nome do grupo (ex: GRUPO 28 AVI + AVS).' },
                      activities: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            status: { 
                              type: Type.STRING, 
                              enum: ['Aprovado / Concluído', 'Em Andamento', 'Com Indicações'],
                              description: 'O status da atividade.'
                            },
                            description: { type: Type.STRING, description: 'A descrição detalhada da atividade.' }
                          },
                          required: ['status', 'description']
                        }
                      }
                    },
                    required: ['name', 'activities']
                  }
                }
              },
              required: ['title', 'icon', 'groups']
            }
          }
        },
        required: ['title', 'sections']
      };
      
      const prompt = `
      Analise o seguinte relatório de produção diário e estruture-o em um objeto JSON, seguindo o formato do exemplo.

      **Exemplo de formato de saída:**
      - O título principal deve ser "Atividades do dia DD/MM/AA".
      - Divida as atividades em seções: "SOLDAGEM", "CALDEIRARIA" e "INSPEÇÃO". Se uma seção não for mencionada, omita-a.
      - Atribua o ícone correto a cada seção: "SOLDAGEM" -> "🔧", "CALDEIRARIA" -> "💼", "INSPEÇÃO" -> "🔍".
      - Dentro de cada seção, agrupe as atividades por grupo (ex: "GRUPO 28 AVI + AVS", "Anel de seguimento inferior externo").
      - Para cada atividade, determine o status:
        - "Aprovado / Concluído" (se a atividade foi finalizada com sucesso, concluída, aprovada, ✅).
        - "Em Andamento" (se a atividade está em andamento, em processo, 80% concluído).
        - "Com Indicações" (se foram encontradas indicações, problemas ou se a atividade requer atenção).
      - Ignore informações como "Presenças".

      **Relatório para analisar:**
      """
      ${inputText}
      """
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: responseSchema,
        },
      });

      const jsonText = response.text.trim();
      const parsedReport = JSON.parse(jsonText) as FormattedReport;
      setStructuredReport(parsedReport);

    } catch (e) {
      console.error(e);
      setError("Falha ao gerar o relatório. O modelo de IA pode estar temporariamente indisponível. Por favor, tente novamente mais tarde.");
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col">
       <header className="py-4 border-b border-gray-700">
         <div className="container mx-auto px-4 lg:px-8">
            <h1 className="text-2xl font-bold text-gray-100">Analisador de Relatório de Produção</h1>
            <p className="text-sm text-gray-400">Um template inteligente para estruturar relatórios de produção diários usando IA.</p>
         </div>
       </header>
       <main className="flex-grow container mx-auto px-4 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            <InputPanel 
              inputText={inputText}
              setInputText={setInputText}
              onGenerate={handleGenerate}
              isLoading={isLoading}
            />
            <OutputPanel
              report={structuredReport}
              isLoading={isLoading}
              error={error}
            />
          </div>
       </main>
    </div>
  );
};

export default App;
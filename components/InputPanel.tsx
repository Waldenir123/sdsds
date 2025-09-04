import React from 'react';

interface InputPanelProps {
  inputText: string;
  setInputText: (text: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const InputPanel: React.FC<InputPanelProps> = ({ inputText, setInputText, onGenerate, isLoading }) => {
  return (
    <div className="flex flex-col bg-gray-800 rounded-lg p-6 h-full">
      <h2 className="text-lg font-semibold mb-4 text-gray-200">Relatório Não Estruturado</h2>
      <textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder="Cole seu relatório de produção diário aqui..."
        className="flex-grow w-full bg-gray-900 border border-gray-700 rounded-md p-4 text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition resize-none"
        aria-label="Entrada do relatório de produção"
      />
      <button
        onClick={onGenerate}
        disabled={isLoading}
        className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition-colors flex items-center justify-center"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Gerando...
          </>
        ) : (
          'Gerar Relatório'
        )}
      </button>
    </div>
  );
};

export default InputPanel;
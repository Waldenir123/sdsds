import React, { useState, useEffect } from 'react';
import { FormattedReport, ActivityStatus } from '../types';

interface OutputPanelProps {
  report: FormattedReport | null;
  isLoading: boolean;
  error: string | null;
}

const OutputPanel: React.FC<OutputPanelProps> = ({ report, isLoading, error }) => {
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);

  useEffect(() => {
    if (copiedWhatsapp) {
      const timer = setTimeout(() => setCopiedWhatsapp(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copiedWhatsapp]);

  const statusToEmoji = (status: ActivityStatus) => {
    switch (status) {
      case ActivityStatus.Aprovado: return '🟢';
      case ActivityStatus.EmAndamento: return '🟡';
      case ActivityStatus.ComIndicacoes: return '🔴';
      default: return '⚪️';
    }
  };

  const handleCopyToWhatsapp = () => {
    if (!report) return;

    let reportText = `*${report.title}*\n\n`;
    reportText += '*Legenda de Status:*\n';
    reportText += '🟢 Aprovado / Concluído\n';
    reportText += '🟡 Em Andamento\n';
    reportText += '🔴 Com Indicações\n\n';

    report.sections.forEach(section => {
      reportText += `${section.icon} *${section.title.toUpperCase()}*\n`;
      section.groups.forEach(group => {
        reportText += `*${group.name}*\n`;
        group.activities.forEach(activity => {
          reportText += `${statusToEmoji(activity.status)} ${activity.description}\n`;
        });
      });
       reportText += '\n';
    });

    navigator.clipboard.writeText(reportText.trim());
    setCopiedWhatsapp(true);
  };

  const handleDownloadCSV = () => {
    if (!report) return;

    const headers = ['Seção', 'Grupo', 'Status', 'Descrição'];

    const escapeCsvField = (field: string) => {
      if (/[",\n\r]/.test(field)) {
        return `"${field.replace(/"/g, '""')}"`;
      }
      return field;
    };

    const rows = report.sections.flatMap(section =>
      section.groups.flatMap(group =>
        group.activities.map(activity =>
          [
            escapeCsvField(section.title),
            escapeCsvField(group.name),
            escapeCsvField(activity.status),
            escapeCsvField(activity.description)
          ].join(',')
        )
      )
    );

    const csvString = [headers.join(','), ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });

    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "relatorio_producao.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-gray-400">
          <svg className="animate-spin h-8 w-8 text-blue-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="text-lg">Analisando Relatório...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-full text-center text-red-400">
          <p>{error}</p>
        </div>
      );
    }

    if (!report) {
      return (
        <div className="flex items-center justify-center h-full text-center text-gray-500">
          <p>Seu relatório estruturado aparecerá aqui.</p>
        </div>
      );
    }
    
    return (
       <div className="text-gray-300 font-mono text-sm">
        <div className="flex justify-between items-start mb-6">
          <h3 className="text-lg font-bold text-gray-100">{report.title}</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyToWhatsapp}
              className="bg-green-600 hover:bg-green-700 text-xs text-white font-bold py-2 px-3 rounded-md transition-colors whitespace-nowrap"
              title="Copiar para WhatsApp"
            >
              {copiedWhatsapp ? 'Copiado!' : 'Copiar para WhatsApp'}
            </button>
            <button
              onClick={handleDownloadCSV}
              className="bg-blue-600 hover:bg-blue-700 text-xs text-white font-bold py-2 px-3 rounded-md transition-colors whitespace-nowrap"
              title="Baixar CSV (Excel)"
            >
              Baixar CSV (Excel)
            </button>
          </div>
        </div>

        <div className="bg-gray-900/50 p-3 rounded-md border border-gray-700 mb-6">
          <p className="font-semibold text-gray-400 mb-2">Legenda de Status:</p>
          <div className="space-y-1">
            <p><span>🟢</span> Aprovado / Concluído</p>
            <p><span>🟡</span> Em Andamento</p>
            <p><span>🔴</span> Com Indicações</p>
          </div>
        </div>
        
        <div className="space-y-6">
          {report.sections.map((section, sectionIndex) => (
            <div key={sectionIndex}>
              <h4 className="text-md font-bold text-gray-100 border-b border-gray-600 pb-2 mb-3 flex items-center">
                <span className="text-xl mr-2">{section.icon}</span>
                {section.title.toUpperCase()}
              </h4>
              <div className="space-y-4">
                {section.groups.map((group, groupIndex) => (
                  <div key={groupIndex}>
                    <p className="font-semibold text-gray-400 mb-2">{group.name}</p>
                    <ul className="space-y-2 pl-2">
                      {group.activities.map((activity, activityIndex) => (
                        <li key={activityIndex} className="flex items-start">
                          <span className="mr-2">{statusToEmoji(activity.status)}</span>
                          <span>{activity.description}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  return (
    <div className="bg-gray-800 rounded-lg p-6 h-full overflow-y-auto">
      <h2 className="text-lg font-semibold mb-4 text-gray-200 sticky top-0 bg-gray-800 pb-4 -mt-6 pt-6">Relatório Estruturado</h2>
      <div className="mt-2">
        {renderContent()}
      </div>
    </div>
  );
};

export default OutputPanel;

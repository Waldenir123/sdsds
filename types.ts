export enum ActivityStatus {
  Aprovado = 'Aprovado / Concluído',
  EmAndamento = 'Em Andamento',
  ComIndicacoes = 'Com Indicações',
}

export interface Activity {
  status: ActivityStatus;
  description: string;
}

export interface ActivityGroup {
  name: string;
  activities: Activity[];
}

export interface ReportSection {
  title: string;
  icon: string;
  groups: ActivityGroup[];
}

export interface FormattedReport {
  title: string;
  sections: ReportSection[];
}

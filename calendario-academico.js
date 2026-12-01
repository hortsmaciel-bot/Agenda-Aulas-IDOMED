/* Calendário acadêmico oficial (vale para todas as unidades).
   Dentro de cada período abaixo, os feriados são SOMENTE os listados aqui (os feriados calculados e os
   feriados locais das unidades deixam de valer), e os períodos de provas ficam bloqueados para os professores.
   Para incluir o 2º semestre, copie o bloco de 2027.1, ajuste as datas e mantenha a vírgula entre os blocos.
   Datas no formato AAAA-MM-DD. */
window.CAL_ACADEMICO = [
  {
    nome: 'Calendário acadêmico 2027.1',
    fonte: 'Calendário Acadêmico Medicina 2027.1 · Aluno · Centro Sul (versão 1, 23/11/2026)',
    ini: '2027-01-01',
    fim: '2027-06-30',
    feriados: {
      '2027-01-01': { nome: 'Confraternização Universal', tipo: 'Feriado nacional' },
      '2027-01-20': { nome: 'Dia de São Sebastião', tipo: 'Feriado municipal (Ribeirão Preto)' },
      '2027-02-08': { nome: 'Carnaval', tipo: 'Feriado' },
      '2027-02-09': { nome: 'Carnaval', tipo: 'Feriado' },
      '2027-02-10': { nome: 'Quarta-feira de Cinzas', tipo: 'Feriado' },
      '2027-03-26': { nome: 'Sexta-feira Santa', tipo: 'Feriado nacional' },
      '2027-04-21': { nome: 'Tiradentes', tipo: 'Feriado nacional' },
      '2027-05-01': { nome: 'Dia do Trabalho', tipo: 'Feriado nacional' },
      '2027-05-27': { nome: 'Corpus Christi', tipo: 'Feriado' },
      '2027-06-19': { nome: 'Aniversário de Ribeirão Preto', tipo: 'Feriado municipal (Ribeirão Preto)' },
      '2027-06-29': { nome: 'São Pedro', tipo: 'Feriado municipal (São Luís)' }
    },
    provas: [
      { ini: '2027-04-05', fim: '2027-04-14', nome: 'PR1' },
      { ini: '2027-04-26', fim: '2027-05-04', nome: 'PR1 · calouros' },
      { ini: '2027-06-14', fim: '2027-06-22', nome: 'PR2' },
      { ini: '2027-06-22', fim: '2027-06-24', nome: '2ª chamada' },
      { ini: '2027-06-24', fim: '2027-06-28', nome: 'Prova final' },
      { ini: '2027-06-28', fim: '2027-06-29', nome: 'Prova substitutiva' }
    ]
  }
];

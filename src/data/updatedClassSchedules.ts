import { DisciplineClassOption, Discipline } from '../types';

export const UPDATED_CLASS_SCHEDULES: Record<string, DisciplineClassOption[]> = {
  // Direito e Legislação
  FADIR49111: [
    {
      id: 'FADIR49111-T1',
      disciplineCode: 'FADIR49111',
      theoryClassCode: 'Turma T1',
      theorySlots: [
        { day: 3, start: '19:00', end: '21:40', type: 'teorica', classCode: 'T1', room: 'FADIR' },
      ],
    },
  ],

  // 1. Resistência dos Materiais
  FEMEC31050: [
    {
      id: 'FEMEC31050-V',
      disciplineCode: 'FEMEC31050',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 2, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
        { day: 3, start: '10:40', end: '12:20', type: 'teorica', classCode: 'V' },
        { day: 4, start: '08:50', end: '10:40', type: 'teorica', classCode: 'V' },
      ],
    },
  ],

  // 2. Sistemas Operacionais
  FACOM49060: [
    {
      id: 'FACOM49060-V',
      disciplineCode: 'FACOM49060',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 2, start: '16:50', end: '18:30', type: 'teorica', classCode: 'V' },
        { day: 4, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
      ],
    },
  ],

  // 3. Transferência de Calor I
  FEMEC41060: [
    {
      id: 'FEMEC41060-V-VA',
      disciplineCode: 'FEMEC41060',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '16:50', end: '18:30', type: 'teorica', classCode: 'V' },
        { day: 3, start: '16:50', end: '18:30', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VA / VB',
      practicalSlots: [
        { day: 5, start: '07:10', end: '08:50', type: 'pratica', classCode: 'VA/VB' },
      ],
    },
  ],

  // 4. Dinâmica de Máquinas
  FEMEC41061: [
    {
      id: 'FEMEC41061-V',
      disciplineCode: 'FEMEC41061',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
        { day: 3, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
      ],
    },
  ],

  // 5. Sistemas de Controle Hidráulicos e Pneumáticos
  FEMEC41080: [
    {
      id: 'FEMEC41080-V-VAVC',
      disciplineCode: 'FEMEC41080',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 4, start: '14:50', end: '17:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VA / VC',
      practicalSlots: [
        { day: 3, start: '07:10', end: '08:50', type: 'pratica', classCode: 'VA/VC' },
      ],
    },
    {
      id: 'FEMEC41080-V-VBVD',
      disciplineCode: 'FEMEC41080',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 4, start: '14:50', end: '17:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VB / VD',
      practicalSlots: [
        { day: 3, start: '08:50', end: '10:40', type: 'pratica', classCode: 'VB/VD' },
      ],
    },
    {
      id: 'FEMEC41080-V-VEVF',
      disciplineCode: 'FEMEC41080',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 4, start: '14:50', end: '17:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VE / VF',
      practicalSlots: [
        { day: 3, start: '10:40', end: '12:20', type: 'pratica', classCode: 'VE/VF' },
      ],
    },
  ],

  // 6. Controle de Sistemas Lineares
  FEMEC42060: [
    {
      id: 'FEMEC42060-V-VAVB',
      disciplineCode: 'FEMEC42060',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 2, start: '08:50', end: '10:40', type: 'teorica', classCode: 'V' },
        { day: 5, start: '13:10', end: '14:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VA / VB',
      practicalSlots: [
        { day: 1, start: '08:00', end: '09:40', type: 'pratica', classCode: 'VA/VB' },
      ],
    },
    {
      id: 'FEMEC42060-V-VCVD',
      disciplineCode: 'FEMEC42060',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 2, start: '08:50', end: '10:40', type: 'teorica', classCode: 'V' },
        { day: 5, start: '13:10', end: '14:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VC / VD',
      practicalSlots: [
        { day: 1, start: '09:50', end: '11:30', type: 'pratica', classCode: 'VC/VD' },
      ],
    },
  ],

  // 7. Elementos de Construção Mecânica
  FEMEC42062: [
    {
      id: 'FEMEC42062-V',
      disciplineCode: 'FEMEC42062',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '13:10', end: '14:50', type: 'teorica', classCode: 'V' },
        { day: 3, start: '13:10', end: '14:50', type: 'teorica', classCode: 'V' },
      ],
    },
  ],

  // 8. Eletrônica Digital
  FEELT49040: [
    {
      id: 'FEELT49040-V-VE',
      disciplineCode: 'FEELT49040',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 4, start: '08:50', end: '10:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VE',
      practicalSlots: [
        { day: 2, start: '14:50', end: '16:50', type: 'pratica', classCode: 'VE' },
      ],
    },
    {
      id: 'FEELT49040-V-VI',
      disciplineCode: 'FEELT49040',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 4, start: '08:50', end: '10:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VI',
      practicalSlots: [
        { day: 4, start: '10:40', end: '12:20', type: 'pratica', classCode: 'VI' },
      ],
    },
  ],

  // 9. Arquitetura de Redes de Computadores
  FACOM49070: [
    {
      id: 'FACOM49070-V',
      disciplineCode: 'FACOM49070',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 2, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
        { day: 5, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
      ],
    },
  ],

  // 10. Conversão de Energia e Máquinas Elétricas
  FEELT49070: [
    {
      id: 'FEELT49070-V-VAVB',
      disciplineCode: 'FEELT49070',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 2, start: '10:40', end: '12:20', type: 'teorica', classCode: 'V' },
        { day: 4, start: '13:10', end: '14:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VA / VB',
      practicalSlots: [
        { day: 5, start: '10:40', end: '12:20', type: 'pratica', classCode: 'VA/VB' },
      ],
    },
  ],

  // 11. Mecânica dos Fluidos I (FEMEC41050)
  FEMEC41050: [
    {
      id: 'FEMEC41050-V-VC',
      disciplineCode: 'FEMEC41050',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '09:50', end: '11:30', type: 'teorica', classCode: 'V' },
        { day: 5, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VC',
      practicalSlots: [
        { day: 3, start: '13:10', end: '14:50', type: 'pratica', classCode: 'VC' },
      ],
    },
    {
      id: 'FEMEC41050-V-VA',
      disciplineCode: 'FEMEC41050',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '09:50', end: '11:30', type: 'teorica', classCode: 'V' },
        { day: 5, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VA',
      practicalSlots: [
        { day: 3, start: '14:50', end: '16:50', type: 'pratica', classCode: 'VA' },
      ],
    },
    {
      id: 'FEMEC41050-V-VB',
      disciplineCode: 'FEMEC41050',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '09:50', end: '11:30', type: 'teorica', classCode: 'V' },
        { day: 5, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VB',
      practicalSlots: [
        { day: 3, start: '16:50', end: '18:30', type: 'pratica', classCode: 'VB' },
      ],
    },
    {
      id: 'FEMEC41050-V-VD',
      disciplineCode: 'FEMEC41050',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '09:50', end: '11:30', type: 'teorica', classCode: 'V' },
        { day: 5, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VD',
      practicalSlots: [
        { day: 5, start: '16:50', end: '18:30', type: 'pratica', classCode: 'VD' },
      ],
    },
  ],

  // Mecânica dos Fluidos I (FEMEC42072 alias)
  FEMEC42072: [
    {
      id: 'FEMEC42072-V-VC',
      disciplineCode: 'FEMEC42072',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '09:50', end: '11:30', type: 'teorica', classCode: 'V' },
        { day: 5, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VC',
      practicalSlots: [
        { day: 3, start: '13:10', end: '14:50', type: 'pratica', classCode: 'VC' },
      ],
    },
    {
      id: 'FEMEC42072-V-VA',
      disciplineCode: 'FEMEC42072',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '09:50', end: '11:30', type: 'teorica', classCode: 'V' },
        { day: 5, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VA',
      practicalSlots: [
        { day: 3, start: '14:50', end: '16:50', type: 'pratica', classCode: 'VA' },
      ],
    },
    {
      id: 'FEMEC42072-V-VB',
      disciplineCode: 'FEMEC42072',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '09:50', end: '11:30', type: 'teorica', classCode: 'V' },
        { day: 5, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VB',
      practicalSlots: [
        { day: 3, start: '16:50', end: '18:30', type: 'pratica', classCode: 'VB' },
      ],
    },
    {
      id: 'FEMEC42072-V-VD',
      disciplineCode: 'FEMEC42072',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '09:50', end: '11:30', type: 'teorica', classCode: 'V' },
        { day: 5, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VD',
      practicalSlots: [
        { day: 5, start: '16:50', end: '18:30', type: 'pratica', classCode: 'VD' },
      ],
    },
  ],

  // 12. Instrumentação
  FEMEC41070: [
    {
      id: 'FEMEC41070-V-VAVB',
      disciplineCode: 'FEMEC41070',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VA / VB',
      practicalSlots: [
        { day: 1, start: '13:10', end: '14:50', type: 'pratica', classCode: 'VA/VB' },
      ],
    },
    {
      id: 'FEMEC41070-V-VC',
      disciplineCode: 'FEMEC41070',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VC',
      practicalSlots: [
        { day: 1, start: '14:50', end: '16:50', type: 'pratica', classCode: 'VC' },
      ],
    },
  ],

  // 13. Controle Digital de Sistemas
  FEMEC42071: [
    {
      id: 'FEMEC42071-V-VAVB',
      disciplineCode: 'FEMEC42071',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 4, start: '08:50', end: '11:30', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VA / VB',
      practicalSlots: [
        { day: 3, start: '08:50', end: '10:40', type: 'pratica', classCode: 'VA/VB' },
      ],
    },
  ],

  // 14. Processos de Fabricação Mecânica
  FEMEC42073: [
    {
      id: 'FEMEC42073-V-VCVD',
      disciplineCode: 'FEMEC42073',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 3, start: '16:50', end: '18:30', type: 'teorica', classCode: 'V' },
        { day: 4, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VC / VD',
      practicalSlots: [
        { day: 4, start: '14:50', end: '16:50', type: 'pratica', classCode: 'VC/VD' },
      ],
    },
    {
      id: 'FEMEC42073-V-VGVH',
      disciplineCode: 'FEMEC42073',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 3, start: '16:50', end: '18:30', type: 'teorica', classCode: 'V' },
        { day: 4, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VG / VH',
      practicalSlots: [
        { day: 4, start: '16:50', end: '18:30', type: 'pratica', classCode: 'VG/VH' },
      ],
    },
  ],

  // 15. Processamento Digital de Sinais
  FEELT49080: [
    {
      id: 'FEELT49080-V',
      disciplineCode: 'FEELT49080',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 3, start: '10:40', end: '12:20', type: 'teorica', classCode: 'V' },
        { day: 4, start: '08:50', end: '10:40', type: 'teorica', classCode: 'V' },
      ],
    },
  ],

  // 16. Sistemas Digitais para Mecatrônica
  FEELT49081: [
    {
      id: 'FEELT49081-V-VD',
      disciplineCode: 'FEELT49081',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 3, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VD',
      practicalSlots: [
        { day: 3, start: '08:50', end: '10:40', type: 'pratica', classCode: 'VD' },
      ],
    },
    {
      id: 'FEELT49081-V-VB',
      disciplineCode: 'FEELT49081',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 3, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VB',
      practicalSlots: [
        { day: 4, start: '08:50', end: '10:40', type: 'pratica', classCode: 'VB' },
      ],
    },
  ],

  // 17. Eletrônica de Potência para Mecatrônica
  FEMEC42080: [
    {
      id: 'FEMEC42080-V-VA',
      disciplineCode: 'FEMEC42080',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 4, start: '13:10', end: '15:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VA',
      practicalSlots: [
        { day: 5, start: '07:10', end: '08:50', type: 'pratica', classCode: 'VA' },
      ],
    },
    {
      id: 'FEMEC42080-V-VB',
      disciplineCode: 'FEMEC42080',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 4, start: '13:10', end: '15:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VB',
      practicalSlots: [
        { day: 5, start: '08:50', end: '10:40', type: 'pratica', classCode: 'VB' },
      ],
    },
    {
      id: 'FEMEC42080-V-VC',
      disciplineCode: 'FEMEC42080',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 4, start: '13:10', end: '15:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VC',
      practicalSlots: [
        { day: 5, start: '10:40', end: '12:20', type: 'pratica', classCode: 'VC' },
      ],
    },
  ],

  // 18. Gestão dos Sistemas de Produção
  FEMEC42081: [
    {
      id: 'FEMEC42081-V',
      disciplineCode: 'FEMEC42081',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 5, start: '14:50', end: '17:40', type: 'teorica', classCode: 'V' },
      ],
    },
  ],

  // 19. Redes Industriais
  FEMEC42082: [
    {
      id: 'FEMEC42082-V-VAVB',
      disciplineCode: 'FEMEC42082',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 2, start: '14:50', end: '16:50', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VA / VB',
      practicalSlots: [
        { day: 2, start: '10:40', end: '12:20', type: 'pratica', classCode: 'VA/VB' },
      ],
    },
  ],

  // 20. Simulação de Sistemas Automatizados
  FEMEC42083: [
    {
      id: 'FEMEC42083-V-VAVB',
      disciplineCode: 'FEMEC42083',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 4, start: '16:00', end: '17:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turmas VA / VB',
      practicalSlots: [
        { day: 2, start: '08:50', end: '10:40', type: 'pratica', classCode: 'VA/VB' },
      ],
    },
  ],

  // 21. Administração
  FAGEN49090: [
    {
      id: 'FAGEN49090-U',
      disciplineCode: 'FAGEN49090',
      theoryClassCode: 'Turma U',
      theorySlots: [
        { day: 1, start: '08:50', end: '10:40', type: 'teorica', classCode: 'U' },
        { day: 3, start: '07:10', end: '08:50', type: 'teorica', classCode: 'U' },
      ],
    },
  ],

  // 22. Robótica
  FEMEC42094: [
    {
      id: 'FEMEC42094-V-VA',
      disciplineCode: 'FEMEC42094',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 5, start: '07:10', end: '09:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VA',
      practicalSlots: [
        { day: 3, start: '13:10', end: '14:50', type: 'pratica', classCode: 'VA' },
      ],
    },
    {
      id: 'FEMEC42094-V-VB',
      disciplineCode: 'FEMEC42094',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 5, start: '07:10', end: '09:40', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VB',
      practicalSlots: [
        { day: 3, start: '14:50', end: '16:50', type: 'pratica', classCode: 'VB' },
      ],
    },
  ],

  // 23. Fabricação Assistida por Computador
  FEMEC41094: [
    {
      id: 'FEMEC41094-U',
      disciplineCode: 'FEMEC41094',
      theoryClassCode: 'Turma U',
      theorySlots: [
        { day: 3, start: '08:50', end: '10:40', type: 'teorica', classCode: 'U' },
      ],
    },
  ],

  // 24. Automação Industrial
  FEMEC42091: [
    {
      id: 'FEMEC42091-V-VA',
      disciplineCode: 'FEMEC42091',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '10:40', end: '12:20', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VA',
      practicalSlots: [
        { day: 2, start: '13:10', end: '14:50', type: 'pratica', classCode: 'VA' },
      ],
    },
    {
      id: 'FEMEC42091-V-VB',
      disciplineCode: 'FEMEC42091',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 1, start: '10:40', end: '12:20', type: 'teorica', classCode: 'V' },
      ],
      practicalClassCode: 'Turma VB',
      practicalSlots: [
        { day: 2, start: '14:50', end: '16:50', type: 'pratica', classCode: 'VB' },
      ],
    },
  ],

  // 25. Instalações Elétricas Industriais
  FEMEC42092: [
    {
      id: 'FEMEC42092-V',
      disciplineCode: 'FEMEC42092',
      theoryClassCode: 'Turma V',
      theorySlots: [
        { day: 2, start: '08:50', end: '10:40', type: 'teorica', classCode: 'V' },
        { day: 4, start: '07:10', end: '08:50', type: 'teorica', classCode: 'V' },
      ],
    },
  ],

  // 26. Projeto de Fim de Curso I
  FEMEC42093: [
    {
      id: 'FEMEC42093-VA-VZ',
      disciplineCode: 'FEMEC42093',
      theoryClassCode: 'Turmas VA~VZ',
      theorySlots: [],
      practicalClassCode: 'Turmas VA~VZ',
      practicalSlots: [
        { day: 6, start: '08:50', end: '10:40', type: 'pratica', classCode: 'VA~VZ' },
      ],
    },
  ],

  // Projeto de Fim de Curso 2
  FEMEC42100: [
    {
      id: 'FEMEC42100-VA-VZ',
      disciplineCode: 'FEMEC42100',
      theoryClassCode: 'Turmas VA~VZ',
      theorySlots: [],
      practicalClassCode: 'Turmas VA~VZ',
      practicalSlots: [
        { day: 6, start: '10:40', end: '12:20', type: 'pratica', classCode: 'VA~VZ' },
      ],
    },
  ],

  // 27. Economia
  IEUFU49090: [
    {
      id: 'IEUFU49090-U',
      disciplineCode: 'IEUFU49090',
      theoryClassCode: 'Turma U',
      theorySlots: [
        { day: 1, start: '07:10', end: '08:50', type: 'teorica', classCode: 'U' },
        { day: 2, start: '07:10', end: '08:50', type: 'teorica', classCode: 'U' },
      ],
    },
  ],
};

// Aliases for matching alternate codes if present in user state or data
const CODE_ALIASES: Record<string, string> = {
  FEMEC31050: 'FEMEC31050', // Resistência dos Materiais
  FEMEC41060: 'FEMEC41060', // Transferência de Calor I
  FEMEC41081: 'FEMEC41061', // Dinâmica de Máquinas
  FEMEC41090: 'FEMEC41060', // Transferência de Calor I
  FEELT42092: 'FEMEC42092', // Instalações Elétricas Industriais
};

export function applyUpdatedSchedules(disciplines: Discipline[]): Discipline[] {
  if (!Array.isArray(disciplines)) return [];
  return disciplines.map((d) => {
    let options: DisciplineClassOption[] | undefined;
    const lowerName = (d.name || '').toLowerCase();

    // Match by exact name first to prevent code mismatches!
    if (lowerName.includes('resistência dos materiais') || lowerName.includes('resistencia dos materiais')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC31050'];
    } else if (lowerName.includes('transferência de calor') || lowerName.includes('transferencia de calor')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC41060'];
    } else if (lowerName.includes('sistemas operacionais')) {
      options = UPDATED_CLASS_SCHEDULES['FACOM49060'];
    } else if (lowerName.includes('dinâmica de máquinas') || lowerName.includes('dinamica de maquinas')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC41061'];
    } else if (lowerName.includes('controle hidráulicos') || lowerName.includes('sistemas de controle hidr') || lowerName.includes('hidráulicos e pneumáticos')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC41080'];
    } else if (lowerName.includes('controle de sistemas lineares')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42060'];
    } else if (lowerName.includes('elementos de construção') || lowerName.includes('elementos de construcao')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42062'];
    } else if (lowerName.includes('eletrônica digital') || lowerName.includes('eletronica digital')) {
      options = UPDATED_CLASS_SCHEDULES['FEELT49040'];
    } else if (lowerName.includes('redes de computadores')) {
      options = UPDATED_CLASS_SCHEDULES['FACOM49070'];
    } else if (lowerName.includes('conversão de energia') || lowerName.includes('conversao de energia')) {
      options = UPDATED_CLASS_SCHEDULES['FEELT49070'];
    } else if (lowerName.includes('mecanica dos solidos') || lowerName.includes('mecânica dos sólidos') || lowerName.includes('mecânica dos solidos') || lowerName.includes('mecanica dos sólidos')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC41050'];
    } else if (lowerName.includes('mecanica dos fluidos i') || lowerName.includes('mecânica dos fluidos i') || lowerName.includes('mecânica dos fluídos i') || lowerName.includes('mecanica dos fluídos i')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42072'];
    } else if (lowerName.includes('instrumentação') || lowerName.includes('instrumentacao')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC41070'];
    } else if (lowerName.includes('controle digital de sistemas')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42071'];
    } else if (lowerName.includes('processos de fabricação') || lowerName.includes('processos de fabricacao')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42073'];
    } else if (lowerName.includes('processamento digital de sinais')) {
      options = UPDATED_CLASS_SCHEDULES['FEELT49080'];
    } else if (lowerName.includes('sistemas digitais para mecatrônica') || lowerName.includes('sistemas digitais para mecatronica')) {
      options = UPDATED_CLASS_SCHEDULES['FEELT49081'];
    } else if (lowerName.includes('eletrônica de potência') || lowerName.includes('eletronica de potencia')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42080'];
    } else if (lowerName.includes('gestão dos sistemas de produção') || lowerName.includes('gestao dos sistemas de producao')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42081'];
    } else if (lowerName.includes('redes industriais')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42082'];
    } else if (lowerName.includes('simulação de sistemas automatizados') || lowerName.includes('simulacao de sistemas automatizados')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42083'];
    } else if (lowerName.includes('administração') || lowerName.includes('administracao')) {
      options = UPDATED_CLASS_SCHEDULES['FAGEN49090'];
    } else if (lowerName.includes('robótica') || lowerName.includes('robotica')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42094'];
    } else if (lowerName.includes('fabricação assistida por computador') || lowerName.includes('fabricacao assistida por computador')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC41094'];
    } else if (lowerName.includes('automação industrial') || lowerName.includes('automacao industrial')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42091'];
    } else if (lowerName.includes('instalações elétricas') || lowerName.includes('instalacoes eletricas')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42092'];
    } else if (lowerName.includes('projeto de fim de curso 2') || lowerName.includes('projeto de fim de curso ii')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42100'];
    } else if (lowerName.includes('projeto de fim de curso i') || lowerName.includes('projeto de fim de curso 1')) {
      options = UPDATED_CLASS_SCHEDULES['FEMEC42093'];
    } else if (lowerName.includes('economia')) {
      options = UPDATED_CLASS_SCHEDULES['IEUFU49090'];
    } else if (lowerName.includes('direito e legislação') || lowerName.includes('direito e legislacao')) {
      options = UPDATED_CLASS_SCHEDULES['FADIR49111'];
    } else {
      options = UPDATED_CLASS_SCHEDULES[d.code];
      if (!options && CODE_ALIASES[d.code]) {
        options = UPDATED_CLASS_SCHEDULES[CODE_ALIASES[d.code]];
      }
    }

    if (options && options.length > 0) {
      const targetCode = options[0]?.disciplineCode || d.code;
      return {
        ...d,
        code: targetCode,
        classOptions: options.map((opt) => ({
          ...opt,
          disciplineCode: targetCode,
        })),
      };
    }
    return d;
  });
}

import {
  Discipline,
  ScheduleSlot,
  InternshipConfig,
  ScheduleCombination,
  SelectedClassChoice,
  DayOfWeek,
} from '../types';

// Convert "HH:MM" to minutes from midnight
export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

// Check if two time intervals overlap on the same day
export function slotsOverlap(slot1: ScheduleSlot, slot2: ScheduleSlot): boolean {
  if (slot1.day !== slot2.day) return false;
  const start1 = timeToMinutes(slot1.start);
  const end1 = timeToMinutes(slot1.end);
  const start2 = timeToMinutes(slot2.start);
  const end2 = timeToMinutes(slot2.end);

  return Math.max(start1, start2) < Math.min(end1, end2);
}

// Check if a slot overlaps with Internship Hours
export function slotOverlapsInternship(slot: ScheduleSlot, config: InternshipConfig, noAttendance?: boolean): boolean {
  if (noAttendance) return false; // Professor não faz chamada -> sem conflito de horário com estágio!
  if (config.periodType === 'none' || config.periodType === 'flexible' || config.isIntercalated) return false;
  if (slot.day > 5) return false; // Weekend doesn't conflict with weekday internship usually

  const slotStart = timeToMinutes(slot.start);
  const slotEnd = timeToMinutes(slot.end);

  let internStart = timeToMinutes(config.startHour);
  let internEnd = timeToMinutes(config.endHour);

  if (config.periodType === 'morning') {
    internStart = timeToMinutes('07:00');
    internEnd = timeToMinutes('12:00');
  } else if (config.periodType === 'afternoon') {
    internStart = timeToMinutes('12:00');
    internEnd = timeToMinutes('18:00');
  } else if (config.periodType === 'night') {
    internStart = timeToMinutes('18:00');
    internEnd = timeToMinutes('22:00');
  }

  return Math.max(slotStart, internStart) < Math.min(slotEnd, internEnd);
}

// Calculate total window hours (janelas) in a day
function calculateDayWindowHours(slots: ScheduleSlot[]): number {
  if (slots.length <= 1) return 0;
  // Sort slots by start time
  const sorted = [...slots].sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
  let totalGapMinutes = 0;

  for (let i = 0; i < sorted.length - 1; i++) {
    const currentEnd = timeToMinutes(sorted[i].end);
    const nextStart = timeToMinutes(sorted[i + 1].start);
    if (nextStart > currentEnd) {
      totalGapMinutes += nextStart - currentEnd;
    }
  }

  return Math.round((totalGapMinutes / 60) * 10) / 10;
}

// Calculate longest continuous free block during 07:00 - 19:00 across Mon-Fri
function calculateMaxContinuousFreeHours(
  allSlots: ScheduleSlot[],
  internshipConfig: InternshipConfig
): number {
  const days: DayOfWeek[] = [1, 2, 3, 4, 5];
  let maxFreeHoursAllWeek = 0;

  for (const day of days) {
    const daySlots = allSlots
      .filter((s) => s.day === day)
      .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    // Measure free blocks between 07:00 (420 min) and 19:00 (1140 min)
    const dayStart = timeToMinutes('07:00');
    const dayEnd = timeToMinutes('19:00');

    if (daySlots.length === 0) {
      maxFreeHoursAllWeek = Math.max(maxFreeHoursAllWeek, (dayEnd - dayStart) / 60);
      continue;
    }

    let previousEnd = dayStart;
    let dayMaxBlock = 0;

    for (const slot of daySlots) {
      const sStart = Math.max(dayStart, timeToMinutes(slot.start));
      const sEnd = Math.min(dayEnd, timeToMinutes(slot.end));

      if (sStart > previousEnd) {
        dayMaxBlock = Math.max(dayMaxBlock, (sStart - previousEnd) / 60);
      }
      previousEnd = Math.max(previousEnd, sEnd);
    }

    if (dayEnd > previousEnd) {
      dayMaxBlock = Math.max(dayMaxBlock, (dayEnd - previousEnd) / 60);
    }

    maxFreeHoursAllWeek = Math.max(maxFreeHoursAllWeek, dayMaxBlock);
  }

  return Math.round(maxFreeHoursAllWeek * 10) / 10;
}

// Main optimization function
export function generateOptimalCombinations(
  disciplines: Discipline[],
  internshipConfig: InternshipConfig
): ScheduleCombination[] {
  // 1. Identify eligible disciplines (prerequisites satisfied, min hours met, and not completed)
  const completedDisciplines = disciplines.filter((d) => d.status === 'concluida');
  const completedCodes = new Set(completedDisciplines.map((d) => d.code));
  const totalCompletedHours = completedDisciplines.reduce((acc, d) => acc + (d.workload || 0), 0);

  const eligibleDisciplines = disciplines.filter((d) => {
    if (d.status === 'concluida') return false;
    // Check special minimum completed hours requirement (e.g., 2700h for Estágio Obrigatório)
    if (d.minHoursRequired && totalCompletedHours < d.minHoursRequired) {
      return false; // Student lacks required completed hours (e.g. < 2700h for Estágio Obrigatório)
    }
    // Must satisfy all prerequisites
    const prereqsSatisfied = d.prerequisites.every((pr) => completedCodes.has(pr));
    return prereqsSatisfied;
  });

  if (eligibleDisciplines.length === 0) {
    return [];
  }

  // Sort eligible disciplines:
  // 1. Currently 'em_andamento' first (user actively selected or enrolled)
  // 2. Mandatory ('obrigatoria') over elective
  // 3. Earlier periods first (to clear bottlenecks)
  const sortedEligible = [...eligibleDisciplines].sort((a, b) => {
    if (a.status === 'em_andamento' && b.status !== 'em_andamento') return -1;
    if (a.status !== 'em_andamento' && b.status === 'em_andamento') return 1;
    if (a.type === 'obrigatoria' && b.type !== 'obrigatoria') return -1;
    if (a.type !== 'obrigatoria' && b.type === 'obrigatoria') return 1;
    return a.period - b.period;
  });

  const maxTarget = Math.max(2, internshipConfig.maxDisciplines || 5);
  // Pick up to 16 top eligible disciplines to keep search efficient yet comprehensive
  const candidatePool = sortedEligible.slice(0, 16);

  const combinationsMap = new Map<string, ScheduleCombination>();
  let combEvaluatedCount = 0;

  // Search strategy: Backtracking aiming for combinations from maxTarget down to min(2, maxTarget - 2)
  const minTarget = Math.max(1, maxTarget - 2);

  function searchCombinations(
    poolIdx: number,
    currentSelection: SelectedClassChoice[]
  ) {
    if (combEvaluatedCount > 600) return;

    // Whenever we reach a valid size (between minTarget and maxTarget), evaluate
    if (currentSelection.length >= minTarget) {
      evaluateAndAddCombination(currentSelection);
    }

    if (currentSelection.length >= maxTarget || poolIdx >= candidatePool.length) {
      return;
    }

    for (let i = poolIdx; i < candidatePool.length; i++) {
      const disc = candidatePool[i];

      // Don't select the same discipline twice
      if (currentSelection.some((c) => c.disciplineCode === disc.code)) continue;

      for (const classOpt of disc.classOptions) {
        const allSlots: ScheduleSlot[] = [
          ...classOpt.theorySlots,
          ...(classOpt.practicalSlots || []),
        ];

        const choice: SelectedClassChoice = {
          disciplineCode: disc.code,
          disciplineName: disc.name,
          classOptionId: classOpt.id,
          theoryCode: classOpt.theoryClassCode,
          practicalCode: classOpt.practicalClassCode,
          slots: allSlots,
          color: disc.color || '#3b82f6',
          noAttendance: disc.noAttendance || false,
        };

        // Check internal class conflict with already selected classes in current branch
        let conflict = false;
        for (const existingChoice of currentSelection) {
          for (const existingSlot of existingChoice.slots) {
            for (const newSlot of allSlots) {
              if (slotsOverlap(existingSlot, newSlot)) {
                conflict = true;
                break;
              }
            }
            if (conflict) break;
          }
          if (conflict) break;
        }

        if (!conflict) {
          searchCombinations(i + 1, [...currentSelection, choice]);
        }
      }
    }
  }

  function evaluateAndAddCombination(selection: SelectedClassChoice[]) {
    combEvaluatedCount++;
    const allSlots = selection.flatMap((s) => s.slots);
    const conflicts: string[] = [];

    // Check internship overlap or intercalated compatibility
    let isInternshipCompatible = true;
    let intercalatedInfo = '';

    if (internshipConfig.isIntercalated || internshipConfig.periodType === 'flexible') {
      const intercalated = evaluateIntercalatedInternship(selection, internshipConfig);
      isInternshipCompatible = intercalated.isCompatible;
      intercalatedInfo = intercalated.reason;
      if (!isInternshipCompatible) {
        conflicts.push(intercalated.reason);
      }
    } else if (internshipConfig.periodType !== 'none') {
      for (const choice of selection) {
        if (choice.noAttendance) continue; // Professor não faz chamada! Ignora conflitos
        for (const slot of choice.slots) {
          if (slotOverlapsInternship(slot, internshipConfig, choice.noAttendance)) {
            isInternshipCompatible = false;
            conflicts.push(
              `Conflito em ${choice.disciplineName} (${slot.classCode}) na ${getDayName(slot.day)} às ${slot.start}-${slot.end} com horário de estágio`
            );
          }
        }
      }
    }

    // Days with classes
    const daysSet = new Set(allSlots.map((s) => s.day));
    const commuteDays = daysSet.size;

    // Calculate windows per day
    let totalWindowHours = 0;
    for (const day of [1, 2, 3, 4, 5] as DayOfWeek[]) {
      const daySlots = allSlots.filter((s) => s.day === day);
      totalWindowHours += calculateDayWindowHours(daySlots);
    }

    const freeHoursContinuous = calculateMaxContinuousFreeHours(allSlots, internshipConfig);

    // Sum credits and workload
    let totalCredits = 0;
    let totalWorkload = 0;
    for (const sel of selection) {
      const disc = disciplines.find((d) => d.code === sel.disciplineCode);
      if (disc) {
        totalCredits += disc.credits;
        totalWorkload += disc.workload;
      }
    }

    // === SCORING ALGORITHM STRICTLY ALIGNED WITH MBRF / MECATRÔNICA UFU RUBRIC ===
    // Priority 1: Continuous Work Time for MBRF (Weight: Max - 50 pts)
    // Priority 2: Volume of Disciplines / Credits (Weight: High - 30 pts)
    // Priority 3: Commute & Schedule Compactness (Weight: Medium - 20 pts)
    let score = 0;

    // --- CRITÉRIO 1: TEMPO CONTÍNUO DE TRABALHO (Máx 50 pts) ---
    // Count full free days (e.g. Fridays or days with 0 presencial classes)
    const fullFreeDaysCount = 5 - commuteDays;
    const continuousBlockScore = Math.min(30, freeHoursContinuous * 5); // Reward 5h/6h free blocks
    const freeDaysBonus = fullFreeDaysCount * 6; // Each 100% free weekday adds 6 pts
    const crit1Score = Math.min(50, continuousBlockScore + freeDaysBonus);
    score += crit1Score;

    // --- CRITÉRIO 2: VOLUME DE MATÉRIAS (Máx 30 pts) ---
    const disciplineRatio = selection.length / Math.max(1, maxTarget);
    const volumeScore = Math.min(24, disciplineRatio * 24);
    const creditBonus = Math.min(6, totalCredits * 0.25);
    const crit2Score = Math.min(30, volumeScore + creditBonus);
    score += crit2Score;

    // --- CRITÉRIO 3: MINIMIZAÇÃO DE DESLOCAMENTO DE MOTO (Máx 20 pts) ---
    // Penalize fragmented "picotadas" schedules with gap windows (janelas)
    const windowPenalty = totalWindowHours * 4; // Severe penalty for gap hours
    const edgeConcentrationBonus = (5 - commuteDays) * 2; // Bonus for fewer trip days
    const crit3Score = Math.max(0, 20 - windowPenalty + edgeConcentrationBonus);
    score += crit3Score;

    // Penalty if internship conflict occurs
    if (!isInternshipCompatible) {
      score -= Math.min(60, conflicts.length * 20);
    }

    const finalScore = Math.min(100, Math.max(5, Math.round(score)));

    // Generate Pros and Cons based strictly on the 3 criteria
    const prosLogisticos: string[] = [];
    const contrasLogisticos: string[] = [];

    // Crit 1 Pros/Cons
    if (freeHoursContinuous >= 5 || fullFreeDaysCount > 0) {
      const freeDaysStr = fullFreeDaysCount > 0 ? ` (+${fullFreeDaysCount} dia(s) 100% livre(s))` : '';
      prosLogisticos.push(
        `Garante turno contínuo sólido de até ${freeHoursContinuous.toFixed(1)}h livres/dia para o estágio em Obras e Projetos na MBRF${freeDaysStr}.`
      );
    } else {
      contrasLogisticos.push(
        `Turno contínuo para estágio restrito a ${freeHoursContinuous.toFixed(1)}h livres, podendo fracionar a rotina na MBRF.`
      );
    }

    // Crit 2 Pros/Cons
    if (selection.length >= maxTarget) {
      prosLogisticos.push(
        `Acomoda carga cheia (${selection.length} matérias / ${totalCredits} cr), acelerando a conclusão da Engenharia Mecatrônica.`
      );
    } else {
      contrasLogisticos.push(
        `Grade reduzida com ${selection.length} matérias (${totalCredits} cr), prorrogando algumas disciplinas do período.`
      );
    }

    // Crit 3 Pros/Cons
    if (totalWindowHours === 0) {
      prosLogisticos.push(
        `Grade 100% compacta (zero janelas de espera), eliminando o desgaste do deslocamento de moto entre Santa Mônica e a fábrica.`
      );
    } else {
      contrasLogisticos.push(
        `Apresenta ${totalWindowHours}h de janelas "picotadas" no meio do dia, exigindo 'vai e volta' de moto desgastante.`
      );
    }

    // Ghosts
    const ghostCount = selection.filter((s) => s.noAttendance).length;
    if (ghostCount > 0) {
      prosLogisticos.push(
        `Possui ${ghostCount} matéria(s) 'sem chamada' (professores sem controle presencial), contabilizadas como TEMPO LIVRE para estagiar.`
      );
    }

    // Free block description
    const freeBlocksDescription = fullFreeDaysCount > 0
      ? `${fullFreeDaysCount} dia(s) útil(eis) totalmente livre(s) + turno contínuo de até ${freeHoursContinuous.toFixed(1)}h.`
      : `Turno diário livre de até ${freeHoursContinuous.toFixed(1)}h contínuas.`;

    // Commute assessment
    const commuteAssessment = totalWindowHours === 0
      ? `Excelente! Aulas concentradas sem idas e vindas de moto entre Santa Mônica e MBRF.`
      : `Risco de desgaste com ${totalWindowHours}h de janelas e deslocamentos fracionados no trânsito de Uberlândia.`;

    // Podium title
    let podiumTitle = `${selection.length} Matérias | Bloco MBRF: ${freeHoursContinuous.toFixed(0)}h Livres`;
    if (isInternshipCompatible) {
      if (freeHoursContinuous >= 5 && totalWindowHours === 0) {
        podiumTitle = `Perfeita p/ MBRF: ${freeHoursContinuous.toFixed(0)}h Livres Sem Janelas (${selection.length} Matérias)`;
      } else if (fullFreeDaysCount > 0) {
        podiumTitle = `Dia Total Livre + ${selection.length} Matérias Mecatrônica`;
      }
    } else {
      podiumTitle = `FALHA LOGÍSTICA: ${conflicts.length} Conflito(s) Presencial(is)`;
    }

    let rankingReason = `Grade com ${selection.length} matérias (${totalCredits} cr). `;
    if (isInternshipCompatible) {
      rankingReason += `Excelente conciliação Santa Mônica ↔ MBRF com ${freeHoursContinuous.toFixed(1)}h livres contínuas.`;
    } else {
      rankingReason += `Conflita com horários presenciais de aula/estágio.`;
    }

    // Key map by sorted discipline codes to deduplicate discipline sets, keeping highest scoring turma combination
    const sortedCodesKey = selection
      .map((s) => s.disciplineCode)
      .sort()
      .join('::');

    const existingComb = combinationsMap.get(sortedCodesKey);
    if (!existingComb || finalScore > existingComb.score) {
      combinationsMap.set(sortedCodesKey, {
        id: `comb-${sortedCodesKey}-${Date.now()}`,
        rank: 0,
        score: finalScore,
        selectedClasses: selection,
        hasConflict: conflicts.length > 0,
        conflicts,
        continuousFreeHours: freeHoursContinuous,
        windowHours: Math.round(totalWindowHours * 10) / 10,
        commuteDays,
        totalCredits,
        totalWorkload,
        totalDisciplines: selection.length,
        isInternshipCompatible,
        rankingReason,
        podiumTitle,
        prosLogisticos,
        contrasLogisticos,
        freeBlocksDescription,
        commuteAssessment,
      });
    }
  }

  searchCombinations(0, []);

  const allCombinations = Array.from(combinationsMap.values());

  if (allCombinations.length === 0) {
    return [];
  }

  // Find max disciplines present among generated combinations
  const maxDisciplinesFound = Math.max(...allCombinations.map((c) => c.totalDisciplines));

  // Filter out tiny combinations if significantly larger combinations are available,
  // unless user maxTarget is small
  const filteredCombinations = allCombinations.filter((c) => {
    // If we have 5 or 4 discipline combinations, drop 1 or 2 discipline combinations
    if (maxDisciplinesFound >= 4 && c.totalDisciplines < Math.max(3, maxDisciplinesFound - 1)) {
      return false;
    }
    return true;
  });

  // Sort by score descending (so highest discipline count & compatible combinations come first!)
  filteredCombinations.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.totalDisciplines !== a.totalDisciplines) return b.totalDisciplines - a.totalDisciplines;
    return b.totalCredits - a.totalCredits;
  });

  // Pick top 10 unique combinations and set rank
  const rankedResults = filteredCombinations.slice(0, 10).map((comb, index) => ({
    ...comb,
    rank: index + 1,
  }));

  return rankedResults;
}

export function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export interface IntercalatedAnalysis {
  isCompatible: boolean;
  totalValidWeeklyHours: number;
  targetWeeklyHours: number;
  minBlockHours: number;
  validDaysCount: number;
  reason: string;
}

export function evaluateIntercalatedInternship(
  selectionOrSlots: SelectedClassChoice[] | ScheduleSlot[],
  config: InternshipConfig
): IntercalatedAnalysis {
  let allSlots: ScheduleSlot[] = [];
  if (Array.isArray(selectionOrSlots) && selectionOrSlots.length > 0 && 'disciplineCode' in selectionOrSlots[0]) {
    const choices = selectionOrSlots as SelectedClassChoice[];
    allSlots = choices.filter((c) => !c.noAttendance).flatMap((c) => c.slots);
  } else {
    allSlots = selectionOrSlots as ScheduleSlot[];
  }

  const minBlockHours = config.minIntercalatedBlockHours || 3;
  const targetDaily = config.dailyHours > 0 ? config.dailyHours : 6;
  const targetWeekly = config.targetWeeklyHours || (targetDaily * 5); // ex: 30h para 6h/dia

  const dayStartMin = timeToMinutes(config.startHour || '07:00');
  const dayEndMin = timeToMinutes(config.endHour || '19:00');

  let totalValidWeeklyHours = 0;
  let validDaysCount = 0;

  for (const day of [1, 2, 3, 4, 5] as DayOfWeek[]) {
    // Filter class slots on this day within working hours
    const daySlots = allSlots
      .filter((s) => s.day === day)
      .filter((s) => {
        const sStart = timeToMinutes(s.start);
        const sEnd = timeToMinutes(s.end);
        return Math.max(sStart, dayStartMin) < Math.min(sEnd, dayEndMin);
      })
      .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    // Calculate free gaps during working hours
    let currentPointer = dayStartMin;
    let dayUsableHours = 0;

    for (const slot of daySlots) {
      const sStart = Math.max(dayStartMin, timeToMinutes(slot.start));
      const sEnd = Math.min(dayEndMin, timeToMinutes(slot.end));

      if (sStart > currentPointer) {
        const gapHours = (sStart - currentPointer) / 60;
        if (gapHours >= minBlockHours) {
          dayUsableHours += gapHours;
        }
      }
      currentPointer = Math.max(currentPointer, sEnd);
    }

    if (dayEndMin > currentPointer) {
      const gapHours = (dayEndMin - currentPointer) / 60;
      if (gapHours >= minBlockHours) {
        dayUsableHours += gapHours;
      }
    }

    if (dayUsableHours >= minBlockHours) {
      validDaysCount++;
    }

    // Limit day contribution to targetDaily or actual usable hours
    totalValidWeeklyHours += Math.min(targetDaily + 1, dayUsableHours);
  }

  const roundedWeekly = Math.round(totalValidWeeklyHours * 10) / 10;
  const isCompatible = roundedWeekly >= targetWeekly || (roundedWeekly >= targetWeekly - 3 && validDaysCount >= 4);

  let reason = '';
  if (isCompatible) {
    reason = `Estágio intercalado compatível: ${roundedWeekly}h/sem disponíveis em blocos de no mínimo ${minBlockHours}h (turnos de 3h, 4h, 5h ou 6h/dia em ${validDaysCount} dias).`;
  } else {
    reason = `Incompatível: apenas ${roundedWeekly}h/sem disponíveis em blocos ≥ ${minBlockHours}h (meta: ${targetWeekly}h/sem).`;
  }

  return {
    isCompatible,
    totalValidWeeklyHours: roundedWeekly,
    targetWeeklyHours: targetWeekly,
    minBlockHours,
    validDaysCount,
    reason,
  };
}

export function getDayName(day: DayOfWeek): string {
  const map: Record<DayOfWeek, string> = {
    1: 'Segunda-feira',
    2: 'Terça-feira',
    3: 'Quarta-feira',
    4: 'Quinta-feira',
    5: 'Sexta-feira',
    6: 'Sábado',
  };
  return map[day] || '';
}

export function getShortDayName(day: DayOfWeek): string {
  const map: Record<DayOfWeek, string> = {
    1: 'Seg',
    2: 'Ter',
    3: 'Qua',
    4: 'Qui',
    5: 'Sex',
    6: 'Sáb',
  };
  return map[day] || '';
}

export function isValidDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

export function isTaskOverdue(deadline, status, today = new Date()) {
  const deadlineDate = new Date(`${deadline}T00:00:00.000Z`);
  const todayDate = new Date(Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  ));
  return status !== 'Concluída' && deadlineDate < todayDate;
}

export function getTaskPriority(deadline, today = new Date()) {
  const deadlineDate = new Date(`${deadline}T00:00:00.000Z`);
  const todayDate = new Date(Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  ));
  const daysUntilDeadline = (deadlineDate - todayDate) / 86_400_000;

  if (daysUntilDeadline < 0) {
    return 'Alta';
  }

  if (daysUntilDeadline <= 5) {
    return 'Média';
  }

  return 'Baixa';
}

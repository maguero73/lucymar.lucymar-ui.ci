export function formatDateYYYYMMDD(dateString) {
  if (!dateString) return '';
  
  // Tomamos solo la parte de la fecha (YYYY-MM-DD) para evitar desfases de zona horaria
  const [year, month, day] = dateString.split('T')[0].split('-');
  return `${year}/${month}/${day}`;
}
function formatDate(date?: string | null, fallback = "NO DISPONIBLE"): string {
  if (!date) {
    return fallback;
  }

  return new Date(date).toLocaleDateString("es-ES");
}

export default formatDate;

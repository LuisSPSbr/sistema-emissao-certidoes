export function mascararDocumento(documento) {
  if (!documento) return '-';

  const apenasNumeros = String(documento).replace(/\D/g, '');

  if (apenasNumeros.length === 11) {
    return `***.${apenasNumeros.slice(3, 6)}.${apenasNumeros.slice(6, 9)}-**`;
  }

  if (apenasNumeros.length === 14) {
    return `**.${apenasNumeros.slice(2, 5)}.${apenasNumeros.slice(5, 8)}/${apenasNumeros.slice(8, 12)}-**`;
  }

  return documento;
}

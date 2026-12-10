/**
 * Valida nombres de recursos cloud.
 * Debe comenzar con una letra minuscula.
 * Solo permite letras minusculas, numeros y guiones.
 * No permite terminar con un guion.
 * Longitud maxima de 24 caracteres.
 */
export function isValidResourceName(name: string): boolean {
  const regex = /^[a-z](?:[a-z0-9-]{0,22}[a-z0-9])?$/;
  return regex.test(name);
}

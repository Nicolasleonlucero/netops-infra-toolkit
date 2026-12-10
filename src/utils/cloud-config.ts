/**
 * Configuracion segura de acceso a la nube.
 * Las credenciales se obtienen desde variables
 * de entorno y no se almacenan en el codigo.
 */

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Variable de entorno requerida: ${name}`);
  }

  return value;
}

export const CLOUD_CONFIG = {
  provider: 'aws',
  region: process.env.AWS_REGION || 'us-east-1',

  get accessKeyId(): string {
    return getRequiredEnv('AWS_ACCESS_KEY_ID');
  },

  get secretAccessKey(): string {
    return getRequiredEnv('AWS_SECRET_ACCESS_KEY');
  }
};

export function getDatabaseConnectionString(): string {
  const dbPassword = getRequiredEnv('DB_PASSWORD');

  return `postgres://admin:${encodeURIComponent(dbPassword)}@db.internal:5432/infra`;
}

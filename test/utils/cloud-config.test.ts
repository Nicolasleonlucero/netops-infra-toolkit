import { randomUUID } from 'crypto';

describe('Cloud configuration', () => {
  const originalEnv = process.env;

  const loadConfig = () =>
    import('../../src/utils/cloud-config');

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };

    delete process.env.AWS_REGION;
    delete process.env.AWS_ACCESS_KEY_ID;
    delete process.env.AWS_SECRET_ACCESS_KEY;
    delete process.env.DB_PASSWORD;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  test('utiliza la region predeterminada', async () => {
    const { CLOUD_CONFIG } = await loadConfig();

    expect(CLOUD_CONFIG.provider).toBe('aws');
    expect(CLOUD_CONFIG.region).toBe('us-east-1');
  });

  test('utiliza la region configurada', async () => {
    process.env.AWS_REGION = 'us-west-2';

    const { CLOUD_CONFIG } = await loadConfig();

    expect(CLOUD_CONFIG.region).toBe('us-west-2');
  });

  test('obtiene el identificador de acceso desde el entorno', async () => {
    const value = randomUUID();
    process.env.AWS_ACCESS_KEY_ID = value;

    const { CLOUD_CONFIG } = await loadConfig();

    expect(CLOUD_CONFIG.accessKeyId).toBe(value);
  });

  test('obtiene la clave secreta desde el entorno', async () => {
    const value = randomUUID();
    process.env.AWS_SECRET_ACCESS_KEY = value;

    const { CLOUD_CONFIG } = await loadConfig();

    expect(CLOUD_CONFIG.secretAccessKey).toBe(value);
  });

  test('rechaza la ausencia del identificador de acceso', async () => {
    const { CLOUD_CONFIG } = await loadConfig();

    expect(() => CLOUD_CONFIG.accessKeyId)
      .toThrow('Variable de entorno requerida: AWS_ACCESS_KEY_ID');
  });

  test('rechaza la ausencia de la clave secreta', async () => {
    const { CLOUD_CONFIG } = await loadConfig();

    expect(() => CLOUD_CONFIG.secretAccessKey)
      .toThrow('Variable de entorno requerida: AWS_SECRET_ACCESS_KEY');
  });

  test('genera la cadena de conexion a la base de datos', async () => {
    const value = randomUUID();
    process.env.DB_PASSWORD = value;

    const { getDatabaseConnectionString } = await loadConfig();

    expect(getDatabaseConnectionString()).toBe(
      `postgres://admin:${value}@db.internal:5432/infra`
    );
  });

  test('codifica caracteres especiales de la contrasena', async () => {
    const value = randomUUID();
    process.env.DB_PASSWORD = value + ':@/';

    const { getDatabaseConnectionString } = await loadConfig();

    expect(getDatabaseConnectionString()).toBe(
      `postgres://admin:${value}%3A%40%2F@db.internal:5432/infra`
    );
  });

  test('rechaza la ausencia de la contrasena', async () => {
    const { getDatabaseConnectionString } = await loadConfig();

    expect(() => getDatabaseConnectionString())
      .toThrow('Variable de entorno requerida: DB_PASSWORD');
  });
});

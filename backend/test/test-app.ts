import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { Sequelize } from 'sequelize-typescript';
import supertest from 'supertest';

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgres://aerobalance:aerobalance@localhost:5432/aerobalance_test';

export interface TestApp {
  app: NestExpressApplication;
  /** A client that keeps its cookies, like a browser. */
  client: () => ReturnType<typeof supertest.agent>;
}

/** Starts the real server on an empty test database. Only the calculation server is replaced. */
export async function startTestApp(calcServer: object): Promise<TestApp> {
  if (!new URL(TEST_DATABASE_URL).pathname.endsWith('_test')) {
    throw new Error('Refusing to erase a database whose name lacks "_test"');
  }
  const database = new Sequelize(TEST_DATABASE_URL, { logging: false });
  await database.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  await database.close();

  process.env.DATABASE_URL = TEST_DATABASE_URL;
  process.env.JWT_SECRET = 'a secret that is only used by the tests';
  const { AppModule } = await import('../src/app.module.js');
  const { configureApp } = await import('../src/configure-app.js');
  const { CalcServerClient } =
    await import('../src/calculations/calc-server.client.js');

  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(CalcServerClient)
    .useValue(calcServer)
    .compile();
  const app = module.createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();
  return { app, client: () => supertest.agent(app.getHttpServer()) };
}

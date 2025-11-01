// api/index.ts
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import express from 'express';

// Tentativa resiliente de carregar o AppModule compilado em `dist` (produção)
// e cair para o fonte em `src` (desenvolvimento/local).
function loadAppModule(): any {
  try {
    // se o build foi feito e `dist` está incluído, prefira o módulo compilado
    // (caminho relativo ao arquivo `api/index.ts` em runtime)

    const mod = require('../dist/src/app.module');
    if (mod && mod.AppModule) return mod.AppModule;
  } catch (e) {
    // ignorar e tentar fallback
  }

  // fallback para o código fonte (útil em dev / em alguns builders)

  const devMod = require('../src/app.module');
  return devMod.AppModule;
}

let cachedHandler: any = null;

async function createHandler() {
  const server = express();
  const adapter = new ExpressAdapter(server);
  const AppModule = loadAppModule();

  // envolver em try/catch para logar falhas de inicialização claramente
  try {
    const app = await NestFactory.create(AppModule, adapter);
    app.enableCors(); // ou configure com origem específica
    await app.init();
    return server;
  } catch (err) {
    // Re-throw com logging para que os logs do Vercel capturem o stack

    console.error(
      'Failed to create Nest handler:',
      err && err.stack ? err.stack : err,
    );
    throw err;
  }
}

export default async function handler(req: Request, res: Response) {
  try {
    if (!cachedHandler) {
      cachedHandler = await createHandler();
    }
    cachedHandler(req, res);
  } catch (err) {
    // Em caso de erro durante a inicialização, responder 500 e logar

    console.error(
      'Server invocation failed:',
      err && err.stack ? err.stack : err,
    );
    res.statusCode = 500;
    res.setHeader('content-type', 'application/json');
    res.end(
      JSON.stringify({
        error: 'FUNCTION_INVOCATION_FAILED',
        details: String(err),
      }),
    );
  }
}

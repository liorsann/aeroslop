import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Environment } from '../config/environment.js';
import type {
  ArrangementRequest,
  ArrangementResponse,
  SummaryRequest,
  SummaryResponse,
} from './calc-server.types.js';

const TIMEOUT_MS = 15_000;

/** Problems the calculation server can report that the user is able to fix. */
const MESSAGES: Record<string, string> = {
  FUEL_CONSUMED_EXCEEDS_TOTAL: 'צריכת הדלק גדולה מכמות הדלק שיש במטוס',
  NO_FEASIBLE_ARRANGEMENT: 'אין סידור שבו לכל המטענים יש תחנה מתאימה',
};

@Injectable()
export class CalcServerClient {
  private readonly logger = new Logger(CalcServerClient.name);
  private readonly baseUrl: string;

  constructor(config: ConfigService<Environment, true>) {
    this.baseUrl = config.get('CALC_SERVER_URL', { infer: true });
  }

  summary(request: SummaryRequest): Promise<SummaryResponse> {
    return this.post('summary', request);
  }

  arrangement(request: ArrangementRequest): Promise<ArrangementResponse> {
    return this.post('arrangement', request);
  }

  private async post<T>(path: string, body: object): Promise<T> {
    let response: Response;
    let payload: unknown;
    try {
      response = await fetch(`${this.baseUrl}/api/calculations/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      payload = await response.json();
    } catch (error) {
      this.logger.error(`Calculation server is unreachable: ${String(error)}`);
      throw unavailable();
    }
    if (response.ok) {
      return payload as T;
    }
    const { code } = payload as { code?: string };
    if (code && MESSAGES[code]) {
      throw new BadRequestException(MESSAGES[code]);
    }
    this.logger.error(
      `Calculation server answered ${response.status}: ${JSON.stringify(payload)}`,
    );
    throw unavailable();
  }
}

function unavailable(): ServiceUnavailableException {
  return new ServiceUnavailableException(
    'שרת החישובים לא זמין כרגע. נסו שוב בעוד רגע',
  );
}

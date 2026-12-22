import { Controller, Get } from '@nestjs/common';

/** Tells Docker that the server has started. */
@Controller('health')
export class HealthController {
  @Get()
  check(): { status: string } {
    return { status: 'ok' };
  }
}

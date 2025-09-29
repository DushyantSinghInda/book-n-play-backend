import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get()
  @ApiOperation({ summary: 'Get API information' })
  @ApiResponse({
    status: 200,
    description: 'Returns API information and status',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Welcome to BookMyTurf API' },
        version: { type: 'string', example: '1.0.0' },
        documentation: { type: 'string', example: '/api/docs' },
        status: { type: 'string', example: 'healthy' },
        timestamp: { type: 'string', example: '2025-09-23T17:00:00.000Z' },
      },
    },
  })
  getHello(): object {
    return this.appService.getHello();
  }

  @Get('health')
  @ApiOperation({ summary: 'Get health status' })
  @ApiResponse({
    status: 200,
    description: 'Returns application health status',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        uptime: { type: 'number', example: 123.456 },
        timestamp: { type: 'string', example: '2025-09-23T17:00:00.000Z' },
        environment: { type: 'string', example: 'development' },
      },
    },
  })
  getHealth(): object {
    return this.appService.getHealth();
  }
}

import { Controller, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { TransferService } from './transfer.service';

@Controller('transfers')
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  @Get('hospital/:hospitalId')
  async getByHospital(
    @Param('hospitalId') hospitalId: string,
    @Query('direction') direction: 'outgoing' | 'incoming' = 'outgoing',
  ) {
    return this.transferService.findByHospitalId(hospitalId, direction);
  }

  @Post()
  async create(@Body() body: any) {
    return this.transferService.create(body);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.transferService.updateStatus(id, status);
  }
}

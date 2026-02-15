import { Controller, Post, Body, Get, Param, Query } from '@nestjs/common';
import { HospitalService } from './hospital.service';

@Controller('hospitals')
export class HospitalController {
  constructor(private readonly hospitalService: HospitalService) {}

  @Post('register')
  async register(@Body() body: any) {
    const hospital = await this.hospitalService.create(body);
    const { password, ...result } = hospital;
    return result;
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    const hospital = await this.hospitalService.validateCredentials(body.email, body.password);
    if (!hospital) {
      return { success: false, message: 'Invalid credentials' };
    }
    const { password, ...result } = hospital;
    return { success: true, hospital: result };
  }

  @Get()
  async getAll() {
    const hospitals = await this.hospitalService.findAll();
    return hospitals.map(({ password, ...rest }) => rest);
  }

  @Get('district/:districtId')
  async getByDistrict(@Param('districtId') districtId: string) {
    const hospitals = await this.hospitalService.findByDistrict(districtId);
    return hospitals.map(({ password, ...rest }) => rest);
  }

  @Get('suggest/by-dept')
  async getSuggested(
    @Query('department') department: string,
    @Query('districtId') districtId?: string,
  ) {
    const hospitals = await this.hospitalService.findSuggestedHospitals(department, districtId);
    return hospitals.map(({ password, ...rest }) => rest);
  }

  @Get(':id')
  async getHospital(@Param('id') id: string) {
    const hospital = await this.hospitalService.findById(id);
    if (!hospital) {
      return { message: 'Hospital not found' };
    }
    const { password, ...result } = hospital;
    return result;
  }
}

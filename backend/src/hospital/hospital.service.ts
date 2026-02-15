import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hospital } from '../entities/hospital.entity';
import { Department } from '../entities/department.entity';
import { DepartmentType } from '../entities/department.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class HospitalService implements OnModuleInit {
  constructor(
    @InjectRepository(Hospital)
    private hospitalRepository: Repository<Hospital>,
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
  ) {}

  async onModuleInit() {
    await this.seedHospitals();
  }

  private async seedHospitals() {
    const sampleHospitals = [
      {
        name: 'Chennai General',
        email: 'chennai@pulse.ai',
        password: 'password123',
        districtId: 'chennai',
        location: 'Anna Salai, Chennai',
        type: 'General',
        availableBeds: 50,
        source: 'Bootstrap',
      },
      {
        name: 'Coimbatore General',
        email: 'coimbatore@pulse.ai',
        password: 'password123',
        districtId: 'coimbatore',
        location: 'Avinashi Road, Coimbatore',
        type: 'Specialty',
        availableBeds: 30,
        source: 'Bootstrap',
      },
      {
        name: 'Madurai Medical Center',
        email: 'madurai@pulse.ai',
        password: 'password123',
        districtId: 'madurai',
        location: 'KK Nagar, Madurai',
        type: 'General',
        availableBeds: 25,
        source: 'Bootstrap',
      },
    ];

    for (const data of sampleHospitals) {
      let hospital = await this.hospitalRepository.findOne({ 
        where: { email: data.email },
        relations: ['departments'] 
      });
      
      if (!hospital) {
        console.log(`Seeding sample hospital: ${data.name}`);
        const hashedPassword = await bcrypt.hash(data.password, 10);
        hospital = await this.hospitalRepository.save({
          ...data,
          password: hashedPassword,
        });
      } else if (hospital.name !== data.name) {
        console.log(`Updating hospital name: ${hospital.name} -> ${data.name}`);
        hospital.name = data.name;
        hospital = await this.hospitalRepository.save(hospital);
      }

      // Seed departments if they don't exist for this hospital
      const existingDepts = await this.departmentRepository.find({ where: { hospitalId: hospital.id } });
      if (existingDepts.length === 0) {
        console.log(`Seeding departments for hospital: ${hospital.name}`);
        const departmentsToSeed = [
          DepartmentType.EMERGENCY,
          DepartmentType.GENERAL_MEDICINE,
          DepartmentType.CARDIOLOGY,
          DepartmentType.PEDIATRICS,
        ];

        for (const deptName of departmentsToSeed) {
          await this.departmentRepository.save({
            name: deptName,
            hospitalId: hospital.id,
            isActive: true,
          });
        }
      }
    }
  }

  async create(hospitalData: Partial<Hospital>): Promise<Hospital> {
    if (!hospitalData.password) {
      throw new Error('Password is required');
    }
    const hashedPassword = await bcrypt.hash(hospitalData.password, 10);
    const hospital = this.hospitalRepository.create({
      ...hospitalData,
      password: hashedPassword,
    });
    return this.hospitalRepository.save(hospital);
  }

  async findById(id: string): Promise<Hospital | null> {
    return this.hospitalRepository.findOne({ 
      where: { id },
      relations: ['departments'] 
    });
  }

  async findAll(): Promise<Hospital[]> {
    return this.hospitalRepository.find();
  }

  async findByDistrict(districtId: string): Promise<Hospital[]> {
    return this.hospitalRepository.find({ where: { districtId } });
  }

  async findSuggestedHospitals(departmentName: string, districtId?: string): Promise<Hospital[]> {
    const query = this.hospitalRepository
      .createQueryBuilder('hospital')
      .leftJoinAndSelect('hospital.departments', 'department')
      .where('department.name = :departmentName', { departmentName })
      .andWhere('department.isActive = :isActive', { isActive: true })
      .andWhere('hospital.availableBeds > 0');

    if (districtId) {
      query.andWhere('hospital.districtId = :districtId', { districtId });
    }

    return query.orderBy('hospital.availableBeds', 'DESC').getMany();
  }

  async validatePassword(hospital: Hospital, password: string): Promise<boolean> {
    return bcrypt.compare(password, hospital.password);
  }

  async findByEmail(email: string): Promise<Hospital | null> {
    return this.hospitalRepository.findOne({ where: { email }, relations: ['departments'] });
  }

  async validateCredentials(email: string, password: string): Promise<Hospital | null> {
    const hospital = await this.findByEmail(email);
    if (!hospital) {
      return null;
    }
    const isValid = await this.validatePassword(hospital, password);
    return isValid ? hospital : null;
  }
}

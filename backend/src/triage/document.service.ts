import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import FormData from 'form-data';
import axios from 'axios';

@Injectable()
export class DocumentService {
  private readonly logger = new Logger(DocumentService.name);
  private readonly flaskUrl: string;

  constructor(private configService: ConfigService) {
    this.flaskUrl = this.configService.get<string>('FLASK_URL') || 'http://localhost:5000';
  }

  async extractData(file: Express.Multer.File): Promise<any> {
    const formData = new FormData();
    formData.append('file', fs.createReadStream(file.path), {
      filename: file.originalname,
      contentType: file.mimetype,
    });

    try {
      this.logger.log(`Sending document to Flask for extraction: ${file.originalname}`);
      const response = await axios.post(`${this.flaskUrl}/extract`, formData, {
        headers: {
          ...formData.getHeaders(),
        },
      });

      return response.data;
    } catch (error) {
      this.logger.error(`Document extraction failed: ${error.message}`);
      if (error.response) {
        this.logger.error(`Flask error: ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    } finally {
      // Clean up temp file
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    }
  }
}

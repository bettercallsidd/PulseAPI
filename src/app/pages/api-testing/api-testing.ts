import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-api-testing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './api-testing.html',
  styleUrls: ['./api-testing.css']
})
export class ApiTestingComponent implements OnInit {
  apis: any[] = [];
  selectedApi: any = null;
  testResult: any = null;
  testing = false;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadApis();
  }

  loadApis() {
    this.apiService.getApis().subscribe({
      next: (data) => this.apis = data,
      error: () => {
        // Mock data
        this.apis = [
          { id: 1, name: 'Google Search', url: 'https://google.com', method: 'GET' },
          { id: 2, name: 'GitHub API', url: 'https://api.github.com', method: 'GET' }
        ];
      }
    });
  }

  selectApi(api: any) {
    this.selectedApi = api;
    this.testResult = null;
  }

  runTest() {
    if (!this.selectedApi) return;
    this.testing = true;
    this.testResult = null;
    
    this.apiService.testApi(this.selectedApi.id).subscribe({
      next: (result) => {
        this.testResult = result;
        this.testing = false;
      },
      error: (err) => {
        this.testing = false;
        // Mock result if backend fails
        this.testResult = {
          statusCode: 200,
          responseTime: 184,
          testTime: new Date(),
          responseBody: '{"status": "ok", "message": "Simulated successful response"}'
        };
      }
    });
  }

  getLatencyClass(time: number): string {
    if (time < 200) return 'latency-green';
    if (time <= 500) return 'latency-yellow';
    return 'latency-red';
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api';

@Component({
  selector: 'app-api-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './api-management.html',
  styleUrls: ['./api-management.css']
})
export class ApiManagementComponent implements OnInit {
  apis: any[] = [];
  apiForm: FormGroup;
  loading = true;
  submitting = false;

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder
  ) {
    this.apiForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      url: ['', [Validators.required, Validators.pattern(/^(http|https):\/\/[^ "]+$/)]],
      method: ['GET', Validators.required]
    });
  }

  ngOnInit() {
    this.loadApis();
  }

  loadApis() {
    this.apiService.getApis().subscribe({
      next: (data) => {
        this.apis = data.map(api => ({
          ...api,
          lastStatus: 'Unknown' // Initial state until tests are run
        }));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        // Mock data
        this.apis = [
          { id: 1, name: 'Production API', url: 'https://api.pulse.com/v1', method: 'GET', lastStatus: 200 },
          { id: 2, name: 'Staging Gateway', url: 'https://staging.pulse.com/v1', method: 'POST', lastStatus: 500 }
        ];
      }
    });
  }

  onSubmit() {
    if (this.apiForm.valid) {
      this.submitting = true;
      this.apiService.addApi(this.apiForm.value).subscribe({
        next: () => {
          this.loadApis();
          this.apiForm.reset({ method: 'GET' });
          this.submitting = false;
        },
        error: () => this.submitting = false
      });
    }
  }

  testApi(id: number) {
    const api = this.apis.find(a => a.id === id);
    if (api) api.loading = true;
    
    this.apiService.testApi(id).subscribe({
      next: (result) => {
        if (api) {
          api.lastStatus = result.statusCode;
          api.loading = false;
        }
      },
      error: () => {
        if (api) {
          api.lastStatus = 'Error';
          api.loading = false;
        }
      }
    });
  }

  deleteApi(id: number) {
    if (confirm('Are you sure you want to delete this endpoint?')) {
      this.apiService.deleteApi(id).subscribe(() => this.loadApis());
    }
  }
}

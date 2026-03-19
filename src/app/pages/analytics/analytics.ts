import { Component, OnInit, ViewChildren, QueryList, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics.html',
  styleUrls: ['./analytics.css']
})
export class AnalyticsComponent implements OnInit {
  apis: any[] = [];
  selectedApiId: number | null = null;
  history: any[] = [];
  loading = false;
  expandedResultId: number | null = null;
  charts: Chart[] = [];

  @ViewChildren('historyLineChart') lineChartCanvas!: QueryList<ElementRef<HTMLCanvasElement>>;
  @ViewChildren('historyPieChart') pieChartCanvas!: QueryList<ElementRef<HTMLCanvasElement>>;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.apiService.getApis().subscribe({
      next: (data) => {
        this.apis = data;
        if (this.apis.length > 0) this.selectApi(this.apis[0].id);
      },
      error: () => {
        // Mock APIs
        this.apis = [
          { id: 1, name: 'Production API' },
          { id: 2, name: 'Staging Gateway' }
        ];
        if (this.apis.length > 0) this.selectApi(this.apis[0].id);
      }
    });
  }

  selectApi(id: number) {
    this.selectedApiId = id;
    this.loading = true;
    this.apiService.getApiResults(id).subscribe({
      next: (data) => {
        this.history = data;
        this.loading = false;
        setTimeout(() => this.updateCharts(), 100);
      },
      error: () => {
        this.loading = false;
        // Mock history
        this.history = [
          { statusCode: 200, responseTime: 120, testTime: new Date(Date.now() - 3600000) },
          { statusCode: 200, responseTime: 145, testTime: new Date(Date.now() - 7200000) },
          { statusCode: 500, responseTime: 3000, testTime: new Date(Date.now() - 10800000) },
          { statusCode: 200, responseTime: 110, testTime: new Date(Date.now() - 14400000) },
          { statusCode: 200, responseTime: 130, testTime: new Date(Date.now() - 18000000) }
        ];
        setTimeout(() => this.updateCharts(), 100);
      }
    });
  }

  toggleResult(id: number) {
    this.expandedResultId = this.expandedResultId === id ? null : id;
  }

  updateCharts() {
    // Destroy existing charts to prevent memory leaks and overlay issues
    this.charts.forEach(chart => chart.destroy());
    this.charts = [];

    this.initLineChart();
    this.initPieChart();
  }

  initLineChart() {
    const canvas = this.lineChartCanvas.first?.nativeElement;
    if (!canvas || this.history.length === 0) return;

    const sortedHistory = [...this.history].sort((a, b) => new Date(a.testTime).getTime() - new Date(b.testTime).getTime());
    const labels = sortedHistory.map(h => new Date(h.testTime).toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      timeZone: 'Asia/Kolkata'
    }));
    const data = sortedHistory.map(h => h.responseTime);

    const chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Latency (ms)',
          data: data,
          borderColor: '#4a6cf7',
          backgroundColor: 'rgba(74, 108, 247, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          pointRadius: 4,
          pointBackgroundColor: '#4a6cf7'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8' } },
          x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
        }
      }
    });
    this.charts.push(chart);
  }

  initPieChart() {
    const canvas = this.pieChartCanvas.first?.nativeElement;
    if (!canvas || this.history.length === 0) return;

    const successful = this.history.filter(h => h.statusCode >= 200 && h.statusCode < 300).length;
    const failed = this.history.length - successful;

    const chart = new Chart(canvas, {
      type: 'pie',
      data: {
        labels: ['Success', 'Failure'],
        datasets: [{
          data: [successful, failed],
          backgroundColor: ['#10b981', '#ef4444'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', padding: 10 }
          }
        }
      }
    });
    this.charts.push(chart);
  }
}

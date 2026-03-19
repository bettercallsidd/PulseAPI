import { Component, OnInit, AfterViewInit, ViewChildren, QueryList, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit, AfterViewInit {
  metrics: any = null;
  loading = true;
  
  @ViewChildren('responseChart') responseChartCanvas!: QueryList<ElementRef<HTMLCanvasElement>>;
  @ViewChildren('statusChart') statusChartCanvas!: QueryList<ElementRef<HTMLCanvasElement>>;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadMetrics();
  }

  ngAfterViewInit() {
    // Charts will be initialized once metrics are loaded and DOM is updated
  }

  loadMetrics() {
    this.apiService.getDashboardAnalytics().subscribe({
      next: (data) => {
        this.metrics = data;
        this.loading = false;
        setTimeout(() => this.initCharts(), 100);
      },
      error: () => {
        this.loading = false;
        // Mock data if backend is not running
        this.metrics = {
          totalApisMonitored: 12,
          totalTestsExecuted: 1450,
          averageResponseTimeMs: 124,
          numberOfFailedApis: 2
        };
        setTimeout(() => this.initCharts(), 100);
      }
    });
  }

  initCharts() {
    this.initResponseTrendChart();
    this.initStatusPieChart();
  }

  initResponseTrendChart() {
    const canvas = this.responseChartCanvas.first?.nativeElement;
    if (!canvas) return;

    new Chart(canvas, {
      type: 'line',
      data: {
        labels: ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
        datasets: [{
          label: 'Avg Latency (ms)',
          data: [120, 135, 125, 150, 140, 130, 124],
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
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: false,
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#94a3b8' }
          },
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8' }
          }
        }
      }
    });
  }

  initStatusPieChart() {
    const canvas = this.statusChartCanvas.first?.nativeElement;
    if (!canvas) return;

    const successful = this.metrics.totalTestsExecuted - (this.metrics.numberOfFailedApis * 10); // Mocking failure test count
    const failed = this.metrics.numberOfFailedApis * 10;

    new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Success', 'Failure'],
        datasets: [{
          data: [successful, failed],
          backgroundColor: ['#10b981', '#ef4444'],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', padding: 20 }
          }
        },
        cutout: '70%'
      }
    });
  }
}

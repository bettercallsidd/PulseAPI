import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:5103/api';

  constructor(private http: HttpClient) { }

  private get userId(): string {
    return localStorage.getItem('userId') || '0';
  }

  getApis(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/apis?userId=${this.userId}`);
  }

  addApi(api: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/apis?userId=${this.userId}`, api);
  }

  deleteApi(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/apis/${id}`);
  }

  testApi(id: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/apis/test/${id}`, {});
  }

  getApiResults(id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/apis/results/${id}`);
  }

  getDashboardAnalytics(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/analytics/dashboard?userId=${this.userId}`);
  }

  // Auth Methods
  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/auth/login`, credentials);
  }

  register(userData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/auth/register`, userData);
  }
}

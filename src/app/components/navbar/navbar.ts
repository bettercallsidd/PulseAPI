import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class NavbarComponent implements OnInit {
  isMenuOpen = false;
  isProfileOpen = false;
  userName: string | null = null;

  constructor(private router: Router) {}

  ngOnInit() {
    this.checkUser();
    // Watch for login events (simplified for this stage)
    setInterval(() => this.checkUser(), 1000);
  }

  checkUser() {
    this.userName = localStorage.getItem('userName');
  }

  toggleProfile() {
    this.isProfileOpen = !this.isProfileOpen;
  }

  logout() {
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    this.isProfileOpen = false;
    this.router.navigate(['/login']);
  }
}

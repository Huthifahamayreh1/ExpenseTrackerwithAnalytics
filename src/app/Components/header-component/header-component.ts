import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from "@angular/router";
import { FinanceService } from '../../services/finance';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
@Component({
  standalone: true,
  selector: 'app-header-component',
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './header-component.html',
  styleUrls: ['./header-component.css'],
})
export class HeaderComponent {
  currentDate: Date = new Date();
  _fs = inject(FinanceService);
  _fp = inject(FormBuilder);
  showSignUpForm = false;
  signinForm = this._fp.group({
    username: [''],
    email: [''],
    password: [''],
  });
  loginForm = this._fp.group({
    username: [''],
    password: [''],
  });
  showLoginForm = false;
  isLoggedIn = false;
  loggedInUsername = '';

  constructor() {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const session = localStorage.getItem('session');
      if (session) {
        try {
          const sessionData = JSON.parse(session);
          this.isLoggedIn = true;
          this.loggedInUsername = sessionData.username;
        } catch (e) {
          // Invalid session data, clear it
          localStorage.removeItem('session');
        }
      }
    }
  }

  toggleLogin() {
    this.showLoginForm = !this.showLoginForm;
  }
  toggleSignUp() {
    this.showSignUpForm = !this.showSignUpForm;
  }

  onSignIn() {
    const { username, password, email } = this.signinForm.value;
    if (username && password && email) {
      this._fs.signUp(username, email, password).subscribe(success => {
        if (success) {
          this.signinForm.reset();
          this.showSignUpForm = false;
          this._fs.getFinances().subscribe();
          alert('Sign up successful! You can now sign in.');
        } else {
          alert('Sign up failed. Please try again.');
        }
      });
    } else {
      alert('Please fill in all fields.');
    }
  }
  onLogin() {
    const { username, password } = this.loginForm.value;
    if (username && password) {
      this._fs.isLoggedIn(username, password).subscribe(response => {
        if (response.success) {
          // Check if we're in the browser before accessing localStorage
          if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
            localStorage.setItem('session', JSON.stringify({ username }));
          }
          this.showLoginForm = false;
          this.isLoggedIn = true;
          this.loggedInUsername = username;
          alert('Login successful!');
        } else {
          alert('Login failed: ' + response.message);
        }
      });
    } else {
      alert('Please fill in all fields.');
    }
  }

  onLogout() {
    // Check if we're in the browser before accessing localStorage
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem('session');
    }
    this.showLoginForm = false;
    this.isLoggedIn = false;
    this.loggedInUsername = '';
    alert('Logged out successfully!');
    this._fs.getFinances().subscribe();
  }

}
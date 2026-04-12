import { Component, inject, OnInit } from '@angular/core';
import { FinanceService } from '../../services/finance';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit {
  _fp = inject(FormBuilder);
  _fs = inject(FinanceService);
  private storageKey = 'expenseTrackerSettings';

  private get _isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }
  
  settingsForm = this._fp.group({
    username: ['zero'],
    email: ['zero@example.com'],
    currency: ['JOD'],
    darkMode: [false],
  });

  ngOnInit() {
    if (this._isBrowser) {
      const savedSettings = localStorage.getItem(this.storageKey);
      if (savedSettings) {
        this.settingsForm.patchValue(JSON.parse(savedSettings));
        const darkMode = this.settingsForm.get('darkMode')?.value;
        if (darkMode) {
          document.body.classList.add('dark-theme');
        }
      }
    }

    this.settingsForm.get('darkMode')?.valueChanges.subscribe((isDark: boolean | null) => {
      if (isDark !== null) {
        if (isDark) {
          document.body.classList.add('dark-theme');
        } else {
          document.body.classList.remove('dark-theme');
        }
        this.saveSettings();
      }
    });

    this.settingsForm.get('currency')?.valueChanges.subscribe(() => this.saveSettings());
  }

  private saveSettings() {
    if (!this._isBrowser) {
      return;
    }
    localStorage.setItem(this.storageKey, JSON.stringify(this.settingsForm.value));
  }

  onClearAll() {
    if (confirm('Are you sure you want to clear all transactions? This action cannot be undone.')) {
      this._fs.clearAllTransactions().subscribe({
        next: () => {
          alert('All transactions have been cleared!');
        },
        error: (err) => {
          console.error('Error:', err);
          alert('Failed to clear transactions!');
        }
      });
    }
  }

}

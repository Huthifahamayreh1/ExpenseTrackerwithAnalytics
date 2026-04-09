import { Component, inject } from '@angular/core';
import { FinanceService, Transaction } from '../../services/finance';
import { AsyncPipe, CurrencyPipe } from '@angular/common';
import { CommonModule } from '@angular/common';
import { map } from 'rxjs/operators';

@Component({
  standalone: true,
  selector: 'app-transaction-list',
  imports: [AsyncPipe, CurrencyPipe, CommonModule],
  templateUrl: './transaction-list.html',
  styleUrls: ['./transaction-list.css'],
})
export class TransactionList {
  query = '';
  filterType: 'all' | 'income' | 'expense' = 'all';
  sortField: 'date' | 'amount' = 'date';
  sortDirection: 'desc' | 'asc' = 'desc';
  ShowSuccessMessage = false;
  _fs = inject(FinanceService);

  transactions$ = this.loadTransactions();

  private loadTransactions() {
    return this._fs.getFinances().pipe(
      map(transactions => this.applyFilters(transactions))
    );
  }

  private applyFilters(transactions: Transaction[]) {
    let filtered = [...transactions];

    if (this.query.trim()) {
      const query = this.query.trim().toLowerCase();
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query)
      );
    }

    if (this.filterType !== 'all') {
      filtered = filtered.filter(t => t.type === this.filterType);
    }

    filtered.sort((a, b) => {
      const valueA = this.sortField === 'amount' ? a.amount : new Date(a.date).getTime();
      const valueB = this.sortField === 'amount' ? b.amount : new Date(b.date).getTime();
      return this.sortDirection === 'asc' ? valueA - valueB : valueB - valueA;
    });

    return filtered;
  }

  onSearch(value: string) {
    this.query = value;
    this.transactions$ = this.loadTransactions();
  }

  onFilterType(value: string) {
    this.filterType = value as 'all' | 'income' | 'expense';
    this.transactions$ = this.loadTransactions();
  }

  onSort(value: string) {
    const [field, direction] = value.split('-');
    this.sortField = field as 'date' | 'amount';
    this.sortDirection = direction as 'asc' | 'desc';
    this.transactions$ = this.loadTransactions();
  }

  exportCsv() {
    this._fs.getFinances().subscribe(transactions => {
      const rows = [
        ['Date', 'Title', 'Category', 'Type', 'Amount'],
        ...transactions.map(t => [
          t.date.toISOString().slice(0, 10),
          t.title,
          t.category,
          t.type,
          t.amount.toFixed(2)
        ])
      ];

      const csvContent = rows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'transactions.csv';
      link.click();
      URL.revokeObjectURL(link.href);
    });
  }

  onDelete(id: string) {
    if (confirm('Are you sure you want to delete this transaction?')) {
      this._fs.deleteFinance(id).subscribe({
        next: () => {
          this.ShowSuccessMessage = true;
          this.transactions$ = this.loadTransactions();
          setTimeout(() => {
            this.ShowSuccessMessage = false;
          }, 3000);
        }
      });
    }
  }
}

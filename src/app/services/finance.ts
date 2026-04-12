import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: Date;
  category: string;
  type: 'income' | 'expense';
}

@Injectable({
  providedIn: 'root',
})
export class FinanceService {
  private _storageKey = 'finances';

  private get _isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  constructor() {
    if (this._isBrowser && this._getFromLocalStorage().length === 0) {
      this._saveToLocalStorage([
        {
          id: '1',
          title: 'Salary',
          amount: 3000,
          date: new Date('2024-04-01'),
          category: 'Salary',
          type: 'income'
        },
        {
          id: '2',
          title: 'Groceries',
          amount: 150,
          date: new Date('2024-04-02'),
          category: 'Food',
          type: 'expense'
        },
        {
          id: '3',
          title: 'Rent',
          amount: 800,
          date: new Date('2024-04-01'),
          category: 'Rent',
          type: 'expense'
        }
      ]);
    }
  }

  getFinances(): Observable<Transaction[]> {
    return of(this._getFromLocalStorage());
  }
  


  addFinance(finance: Transaction): Observable<any> {
    const current = this._getFromLocalStorage();
    this._saveToLocalStorage([...current, finance]);
    console.log('Added transaction:', finance);
    return of({ success: true });
  }

  getTotalBalance(): Observable<number> {
    
    return this.getFinances().pipe(
      map(transactions => transactions.reduce((total, transaction) => {
        return transaction.type === 'income' ? total + transaction.amount : total - transaction.amount;
      }, 0))
    );
  }

  getExpensesByCategory(): Observable<{ [category: string]: number }> {
    return this.getFinances().pipe(
      map(transactions => {
        const expenses = transactions.filter(t => t.type === 'expense');
        return expenses.reduce((acc, transaction) => {
          if (!acc[transaction.category]) {
            acc[transaction.category] = 0;
          }
          acc[transaction.category] += transaction.amount;
          return acc;
        }, {} as { [category: string]: number });
      })
    );
  }

  filterTransactions(query: string, minAmount: number): Observable<Transaction[]> {
    return this.getFinances().pipe(
      map(transactions => transactions.filter(t => {
        const matchesName = t.title.toLowerCase().includes(query.toLowerCase());
        const matchesAmount = t.amount >= minAmount;
        return matchesName && matchesAmount;
      }))
    );
  }

  getSortedFinances(): Observable<Transaction[]> {
    return this.getFinances().pipe(
      map(transactions => transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()))
    );
  }

  clearAllTransactions(): Observable<any> {
    this._saveToLocalStorage([]);
    return of({ success: true });
  }

  getRecentTransactions(limit: number = 5): Observable<Transaction[]> {
    return this.getFinances().pipe(
      map(transactions => transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, limit))
    );
  }

  deleteFinance(id: string): Observable<any> {
    const current = this._getFromLocalStorage();
    const updated = current.filter(t => t.id !== id);
    this._saveToLocalStorage(updated);
    return of({ success: true });
  }

  getFinanceById(id: string): Observable<Transaction | undefined> {
    return this.getFinances().pipe(
      map(transactions => transactions.find(transaction => transaction.id === id))
    );
  }

  updateFinance(finance: Transaction): Observable<any> {
    const current = this._getFromLocalStorage();
    const updated = current.map(item => item.id === finance.id ? finance : item);
    this._saveToLocalStorage(updated);
    return of({ success: true });
  }

  getTotalIncome(): Observable<number> {
    return this.getFinances().pipe(
      map(transactions => transactions.reduce((total, transaction) => {
        return transaction.type === 'income' ? total + transaction.amount : total;
      }, 0))
    );
  }

  getTotalExpense(): Observable<number> {
    return this.getFinances().pipe(
      map(transactions => transactions.reduce((total, transaction) => {
        return transaction.type === 'expense' ? total + transaction.amount : total;
      }, 0))
    );
  }

  private _saveToLocalStorage(transactions: Transaction[]): void {
    if (!this._isBrowser) {
      return;
    }
    localStorage.setItem(this._storageKey, JSON.stringify(transactions));
  }

  private _getFromLocalStorage(): Transaction[] {
    if (!this._isBrowser) {
      return [];
    }

    const data = localStorage.getItem(this._storageKey);
    if (!data) {
      return [];
    }
    const parsed = JSON.parse(data) as any[];
    return parsed.map(item => ({
      ...item,
      date: new Date(item.date)
    }));
  }
  signUp(username: string, email: string, password: string): Observable<{ success: boolean; message: string }> {
    if (username && email && password) {
      if (!this._isBrowser) {
        return of({ success: false, message: 'Registration not available on server' });
      }
      const user = {
        username: username.trim(),
        email: email.trim(),
        password: password.trim()
      };
      localStorage.setItem('user', JSON.stringify(user));
      return of({ success: true, message: 'User registered successfully' });
    }
    return of({ success: false, message: 'All fields are required' });
  }

  isLoggedIn(username: string, password: string): Observable<{ success: boolean; token?: string; message?: string }> {
    if (!this._isBrowser) {
      return of({ success: false, message: 'Authentication not available on server' });
    }

    const userData = localStorage.getItem('user');
    if (!userData) {
      return of({ success: false, message: 'No registered user found' });
    }

    const user = JSON.parse(userData) as { username: string; email: string; password: string };
    if ((user.username === username || user.email === username) && user.password === password) {
      return of({ success: true, token: 'fake-token' });
    }

    return of({ success: false, message: 'Invalid credentials' });
  }
}

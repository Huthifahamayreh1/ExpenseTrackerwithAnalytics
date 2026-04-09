import { Component, inject } from '@angular/core';
import { FinanceService } from '../../services/finance';
import { map, combineLatest } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-analytics-chart',
  imports: [AsyncPipe, CommonModule],
  templateUrl: './analytics-chart.html',
  styleUrls: ['./analytics-chart.css'],
})
export class AnalyticsChart {
  _fs = inject(FinanceService);

  totalIncome$ = this._fs.getTotalIncome();
  totalExpense$ = this._fs.getTotalExpense();
  balance$ = this._fs.getTotalBalance();
  categoriesData$ = this._fs.getExpensesByCategory();
  expenseRatio$ = combineLatest([this._fs.getTotalExpense(), this._fs.getTotalIncome()]).pipe(
    map(([expense, income]) => {
      if (income === 0) return 0;
      return (expense / income) * 100;
    })
  );
  isExpenseHigher$ = combineLatest([this._fs.getTotalExpense(), this._fs.getTotalIncome()]).pipe(
    map(([expense, income]) => expense > income)
  );
}

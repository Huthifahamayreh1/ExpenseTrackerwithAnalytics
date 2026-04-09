import { Component,inject } from '@angular/core';
import { FinanceService } from '../../services/finance';
import { AsyncPipe, CurrencyPipe } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-summary-cards',
  imports: [AsyncPipe, CurrencyPipe],
  templateUrl: './summary-cards.html',
  styleUrls: ['./summary-cards.css'],
})
export class SummaryCards {
  _fs=inject(FinanceService);

  totalIncome$=this._fs.getTotalIncome();
  totalExpense$=this._fs.getTotalExpense();
  balance$=this._fs.getTotalBalance();
}

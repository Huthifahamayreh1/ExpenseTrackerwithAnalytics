import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { BlankLayout } from './layout/blank-layout/blank-layout';
import { TransactionForm } from './Components/transaction-form/transaction-form';
import { TransactionList } from './Components/transaction-list/transaction-list';
import { SummaryCards } from './Components/summary-cards/summary-cards';
import { AnalyticsChart } from './Components/analytics-chart/analytics-chart';
import { Settings } from './Components/settings/settings';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: SummaryCards },
      { path: 'transactions', component: TransactionList },
      { path: 'analytics', component: AnalyticsChart },
      { path: 'settings', component: Settings }
    ]
  },
  {
    path: 'add-transaction',
    component: BlankLayout,
    children: [
      { path: '', component: TransactionForm }
    ]
  },
  { path: '**', redirectTo: '' }
];

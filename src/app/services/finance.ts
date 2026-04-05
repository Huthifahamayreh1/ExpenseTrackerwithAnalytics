import { Injectable, inject } from '@angular/core'; // استخدام inject أحدث
import { HttpClient } from '@angular/common/http';
import { Observable,map } from 'rxjs';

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
  
  private http = inject(HttpClient);
  private apiUrl = '/api/finances';

  getFinances(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(this.apiUrl);
  }

  addFinance(finance: Transaction): Observable<any> {
    return this.http.post(this.apiUrl, finance);
  
  }
  getTotalBalance(): Observable<number> {
    return this.getFinances().pipe(
      map(transactions => {return transactions.reduce((total, transaction) => {
        return transaction.type === 'income' ? total + transaction.amount : total - transaction.amount;
      }, 0)})
    );
}
getExpensesByCategory(): Observable<{ [category: string]: number }> {
  return this.getFinances().pipe(
    map(transactions => {
      const expenses=transactions.filter(t=>t.type==='expense');
      return expenses.reduce((acc, transaction) => {
        if(!acc[transaction.category]){
          acc[transaction.category]=0;
        }
        acc[transaction.category]+=transaction.amount;
        return acc;
      },{} as{[category:string]:number});  
}) 
);
}
filterTransactions(qurey:string,minAmout:number):Observable<Transaction[]>{
  return this. getFinances().pipe(
    map(transactions =>{ return transactions.filter(t=>{
      const matchesName=t.title.toLowerCase().includes(qurey.toLowerCase());
      const matchesAmount=t.amount>=minAmout;
      return matchesName && matchesAmount;
});
})
  );
}
getSortedFinances():Observable<Transaction[]>{
  return this.getFinances().pipe(
    map(transactions =>{ return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); })

  );
}
getRecentTransactions(limit:number=5):Observable<Transaction[]>{
  return this.getFinances().pipe(
    map(transactions =>{return transactions.sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime()).slice(0,limit);})
  )
}
}
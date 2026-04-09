import { Component,inject } from '@angular/core';
import { FinanceService, Transaction } from '../../services/finance';
import { FormBuilder, FormGroup, Validators,ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
@Component({
  standalone: true,
  selector: 'app-transaction-form',
  imports: [ReactiveFormsModule],
  templateUrl: './transaction-form.html',
  styleUrls: ['./transaction-form.css'],
})
export class TransactionForm {
  
  _fp = inject(FormBuilder);
  _fs = inject(FinanceService);
  showSuccessMessage = false;
  private _router = inject(Router);
  transactionForm= this._fp.nonNullable.group({
    title:['', [Validators.required, Validators.minLength(3)]],
    amount:[0,[Validators.required,Validators.min(0.01)]],
    date:[new Date().toISOString().split('T')[0], Validators.required],
    category:['',Validators.required],
    type:['expense' as 'income' | 'expense',Validators.required]
  });

  onSubmit(){

    if(this.transactionForm.valid){
      const formValues = this.transactionForm.getRawValue();
      const transaction:Transaction={
        ...formValues,
        id:Date.now().toString(),
        date: new Date(formValues.date)
        
      };
      this._fs.addFinance(transaction as any).subscribe({
        next:()=>{

          this.transactionForm.reset({date:new Date().toISOString().split('T')[0],type:'expense'});
          this.showSuccessMessage=true;
          setTimeout(() => {
            this.showSuccessMessage = false;
                      this._router.navigate(['/transactions']);

          }, 3000);

        },
        error: (err) => {
          console.error('Error:', err);
          alert('Failed to save transaction!');
        }
    
      
        
      });
      
    
    }
  }
}

import { Component } from '@angular/core';
import { SupplierExplorerComponent } from './components/supplier-explorer/supplier-explorer.component';
import { ToastComponent } from './components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SupplierExplorerComponent, ToastComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {}

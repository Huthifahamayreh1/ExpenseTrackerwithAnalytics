import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-blank-layout',
  imports: [RouterOutlet],
  templateUrl: './blank-layout.html',
  styleUrls: ['./blank-layout.css'],
})
export class BlankLayout {}

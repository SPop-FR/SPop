import { Component } from '@angular/core';
import { GenericError } from '../generic-error/generic-error';

@Component({
  imports: [GenericError],
  selector: 'app-forbidden',
  styleUrl: './forbidden.scss',
  templateUrl: './forbidden.html',
})
export class Forbidden {}

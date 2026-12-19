import { Component } from '@angular/core';
import { GenericError } from '../generic-error/generic-error';

@Component({
  imports: [GenericError],
  selector: 'app-unauthorized',
  styleUrl: './unauthorized.scss',
  templateUrl: './unauthorized.html',
})
export class Unauthorized {}

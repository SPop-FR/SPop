import { Component } from '@angular/core';
import { GenericError } from '../generic-error/generic-error';

@Component({
  imports: [GenericError],
  selector: 'app-server-error',
  styleUrl: './server-error.scss',
  templateUrl: './server-error.html',
})
export class ServerError {}

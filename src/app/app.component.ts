import { Component, inject } from '@angular/core';
import { SamePageAnchorsService } from './cms/same-page-anchors.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'akkicsb2c';

  constructor() {
    // "#section" links in CMS text (the FAQ menu) scroll to their section.
    inject(SamePageAnchorsService).install();
  }
}

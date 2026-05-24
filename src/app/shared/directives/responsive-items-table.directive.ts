import {
  AfterViewInit,
  Directive,
  ElementRef,
  OnDestroy,
  NgZone,
} from '@angular/core';

/**
 * Auto-applies on every `.items-table` (the BEM grid used in the form pages).
 * Reads column labels from `.items-table__head > .items-table__cell` and
 * stamps each `.items-table__row > .items-table__cell` with the matching
 * `data-label` so the responsive-card styles in styles.css can render
 * "label: value" rows on mobile.
 */
@Directive({
  selector: '.items-table',
  standalone: false,
})
export class ResponsiveItemsTableDirective implements AfterViewInit, OnDestroy {
  private observer?: MutationObserver;

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    this.apply();
    this.zone.runOutsideAngular(() => {
      const body = this.host.nativeElement.querySelector('.items-table__body') || this.host.nativeElement;
      this.observer = new MutationObserver(() => this.apply());
      this.observer.observe(body, { childList: true, subtree: true });
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private apply(): void {
    const root = this.host.nativeElement;
    const headCells = root.querySelectorAll<HTMLElement>('.items-table__head > .items-table__cell');
    if (!headCells.length) return;
    const labels = Array.from(headCells).map(c => (c.textContent || '').trim());

    const rows = root.querySelectorAll<HTMLElement>('.items-table__row');
    rows.forEach(row => {
      const cells = row.children;
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i] as HTMLElement;
        if (!cell.classList.contains('items-table__cell')) continue;
        if (cell.hasAttribute('data-label')) continue;
        const label = labels[i];
        if (label) cell.setAttribute('data-label', label);
      }
    });
  }
}

import {
  AfterViewInit,
  Directive,
  ElementRef,
  OnDestroy,
  NgZone,
} from '@angular/core';

/**
 * Auto-applies on every Bootstrap `.table`. Reads column names from <thead>
 * and stamps each <td> with `data-label="<header>"` so the responsive-card
 * styles in styles.css can show the label next to each value on mobile.
 *
 * Opt-out: add class `table--no-stack` on the <table> (handled in CSS).
 */
@Directive({
  selector: 'table.table',
  standalone: false,
})
export class ResponsiveTableDirective implements AfterViewInit, OnDestroy {
  private observer?: MutationObserver;

  constructor(private host: ElementRef<HTMLTableElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    this.apply();
    this.zone.runOutsideAngular(() => {
      const tbody = this.host.nativeElement.querySelector('tbody');
      if (!tbody) return;
      this.observer = new MutationObserver(() => this.apply());
      this.observer.observe(tbody, { childList: true, subtree: false });
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private apply(): void {
    const table = this.host.nativeElement;
    const ths = table.querySelectorAll<HTMLTableCellElement>('thead > tr > th');
    if (!ths.length) return;
    const labels = Array.from(ths).map(th => (th.textContent || '').trim());

    const rows = table.querySelectorAll<HTMLTableRowElement>('tbody > tr');
    rows.forEach(row => {
      const cells = row.children;
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i] as HTMLTableCellElement;
        if (cell.tagName !== 'TD') continue;
        if (cell.hasAttribute('data-label')) continue;
        if (cell.hasAttribute('colspan')) continue;
        const label = labels[i];
        if (label) cell.setAttribute('data-label', label);
      }
    });
  }
}

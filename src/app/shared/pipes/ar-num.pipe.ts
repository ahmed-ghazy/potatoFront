import { Pipe, PipeTransform } from '@angular/core';

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/**
 * Converts every ASCII digit (0-9) in the value to its Arabic-Indic
 * equivalent (٠-٩). Other characters pass through unchanged, so it is
 * safe for IDs, counts, mixed strings, and pre-formatted numbers.
 */
@Pipe({ name: 'arNum', standalone: false })
export class ArNumPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    if (value === null || value === undefined || value === '') return '';
    const str = typeof value === 'number' ? String(value) : value;
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code >= 48 && code <= 57) {
        out += AR_DIGITS[code - 48];
      } else {
        out += str[i];
      }
    }
    return out;
  }
}

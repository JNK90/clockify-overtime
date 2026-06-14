import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

dayjs.extend(weekday);
dayjs.extend(isSameOrBefore);

@customElement('date-range-picker')
export class DateRangePicker extends LitElement {
  @property({ type: String })
  start: string = '';

  @property({ type: String })
  end: string = '';

  render() {
    return html`
      <div>
        <label for="start">Start</label>
        <input
          id="start"
          type="date"
          .value=${this.start}
          @change=${(e: Event) => {
            this.start = (e.target as HTMLInputElement).value;
            this.dispatchEvent(new CustomEvent('date-range-changed', {
              detail: { start: this.start, end: this.end },
            }));
          }}
        />
      </div>
      <div>
        <label for="end">End</label>
        <input
          id="end"
          type="date"
          .value=${this.end}
          @change=${(e: Event) => {
            this.end = (e.target as HTMLInputElement).value;
            this.dispatchEvent(new CustomEvent('date-range-changed', {
              detail: { start: this.start, end: this.end },
            }));
          }}
        />
      </div>
    `;
  }
}

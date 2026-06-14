import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { OvertimeResult, HolidayResult, WeekSummary } from '../models/calculations';
import { decimalToTime } from '../services/overtime';

@customElement('results-display')
export class ResultsDisplay extends LitElement {
  @property({ type: Object })
  overtimeResult: OvertimeResult | null = null;

  @property({ type: Object })
  holidayResult: HolidayResult | null = null;

  render() {
    return html`
      ${this.overtimeResult ? html`
        <div class="output">
          <label>Total work days:</label>
          <p>${this.overtimeResult.totalWorkDays}</p>
        </div>
        <div class="output">
          <label>Total time to work:</label>
          <p>${decimalToTime(this.overtimeResult.totalTimeToWork)}</p>
        </div>
        <div class="output">
          <label>Total hours worked:</label>
          <p>${decimalToTime(this.overtimeResult.totalHoursWorked)}</p>
        </div>
        <div class="output">
          <label>Overtime:</label>
          <p>${decimalToTime(this.overtimeResult.overtime)}</p>
        </div>
        <div class="output">
          <label>Weekly summary:</label>
          <ul>
            ${this.overtimeResult.weeklySummary.map((w: WeekSummary) => html`
              <li>Week ${w.weekNo} - ${decimalToTime(w.worked)}: ${decimalToTime(w.overtime)}</li>
            `)}
          </ul>
        </div>
      ` : ''}

      ${this.holidayResult ? html`
        <div class="output">
          <label>Used Holiday (in days):</label>
          <p>${this.holidayResult.usedDays} (${this.holidayResult.remainingDays} left)</p>
          <ul>
            ${this.holidayResult.details.map((d) => html`
              <li>${d.date}: ${d.hours}</li>
            `)}
          </ul>
        </div>
      ` : ''}
    `;
  }
}

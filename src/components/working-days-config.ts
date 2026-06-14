import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { WorkingDaysPreset } from '../models/settings';

@customElement('working-days-config')
export class WorkingDaysConfig extends LitElement {
  @property({ type: String })
  preset: WorkingDaysPreset = 'mon-fri';

  @property({ type: Array })
  workingDays: number[] = [1, 2, 3, 4, 5];

  private weekdays = [
    { value: 1, label: 'Mon' },
    { value: 2, label: 'Tue' },
    { value: 3, label: 'Wed' },
    { value: 4, label: 'Thu' },
    { value: 5, label: 'Fri' },
    { value: 6, label: 'Sat' },
    { value: 7, label: 'Sun' },
  ];

  render() {
    return html`
      <div>
        <label for="working-days-preset">Working days</label>
        <select
          id="working-days-preset"
          .value=${this.preset}
          @change=${(e: Event) => {
            const preset = (e.target as HTMLSelectElement).value as WorkingDaysPreset;
            this.preset = preset;
            this.applyPreset(preset);
            this.dispatchEvent(new CustomEvent('preset-changed', {
              detail: { preset, workingDays: this.workingDays },
            }));
          }}
        >
          <option value="mon-fri">Monday – Friday</option>
          <option value="every-day">Every day</option>
          <option value="custom">Custom</option>
        </select>
      </div>
      ${this.preset === 'custom' ? html`
        <div class="days">
          ${this.weekdays.map((day) => html`
            <label>
              <input
                type="checkbox"
                value=${String(day.value)}
                .checked=${this.workingDays.includes(day.value)}
                @change=${(e: Event) => this.handleDayChange(e, day.value)}
              />
              ${day.label}
            </label>
          `)}
        </div>
      ` : ''}
    `;
  }

  private handleDayChange(e: Event, value: number): void {
    const checked = (e.target as HTMLInputElement).checked;
    if (checked && !this.workingDays.includes(value)) {
      this.workingDays = [...this.workingDays, value];
    } else if (!checked) {
      this.workingDays = this.workingDays.filter((d) => d !== value);
    }
    this.dispatchEvent(new CustomEvent('working-days-changed', {
      detail: { workingDays: this.workingDays },
    }));
  }

  private applyPreset(preset: WorkingDaysPreset): void {
    switch (preset) {
      case 'mon-fri':
        this.workingDays = [1, 2, 3, 4, 5];
        break;
      case 'every-day':
        this.workingDays = [1, 2, 3, 4, 5, 6, 7];
        break;
      case 'custom':
        break;
    }
    this.requestUpdate();
  }
}

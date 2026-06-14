import { html, LitElement } from 'lit';
import { customElement, state, property } from 'lit/decorators.js';
import '@awesome.me/webawesome/dist/components/button/button.js';
import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import type { Settings } from '../models/settings';
import type { HolidayResult } from '../models/calculations';
import { loadSettings, saveSettings } from '../services/storage';
import { getUserAndWorkspaceId, getClockifyEntries } from '../services/clockify';
import { calculateHoliday } from '../services/holiday';
import './date-range-picker';
import './results-display';

dayjs.extend(weekday);
dayjs.extend(isSameOrBefore);

@customElement('holiday-form')
export class HolidayForm extends LitElement {
  @property({ type: String })
  apiKey: string = '';

  @state()
  private _settings: Partial<Settings> = {};

  @state()
  private _holidayResult: HolidayResult | null = null;

  @state()
  private _isLoading = false;

  connectedCallback(): void {
    super.connectedCallback();
    const storedSettings = loadSettings();
    this._settings = {
      start: storedSettings.start ?? dayjs().startOf('year').format('YYYY-MM-DD'),
      end: storedSettings.end ?? dayjs().format('YYYY-MM-DD'),
      pto: storedSettings.pto ?? 30,
      workingHoursPerDay: storedSettings.workingHoursPerDay ?? 7.6,
    };
  }

  render() {
    return html`
      <div class="glass">
        <date-range-picker
          .start=${this._settings.start ?? ''}
          .end=${this._settings.end ?? ''}
          @date-range-changed=${(e: CustomEvent) => {
            this._settings.start = e.detail.start;
            this._settings.end = e.detail.end;
            saveSettings(this._settings);
          }}
        ></date-range-picker>

        <div>
          <label for="pto">PTO / Year</label>
          <input
            id="pto"
            type="number"
            .value=${String(this._settings.pto ?? 30)}
            @change=${(e: Event) => {
              this._settings.pto = Number((e.target as HTMLInputElement).value);
              saveSettings(this._settings);
            }}
          />
        </div>

        <div>
          <label for="working-hours-per-day-holiday">Working Hours / Day</label>
          <input
            id="working-hours-per-day-holiday"
            type="number"
            step="0.1"
            .value=${String(this._settings.workingHoursPerDay ?? 7.6)}
            @change=${(e: Event) => {
              this._settings.workingHoursPerDay = Number((e.target as HTMLInputElement).value);
              saveSettings(this._settings);
            }}
          />
        </div>

        <wa-button
          ?loading=${this._isLoading}
          @click=${this.calculateHoliday}
        >
          Calculate Holiday
        </wa-button>

        <results-display .holidayResult=${this._holidayResult}></results-display>
      </div>
    `;
  }

  private async calculateHoliday(): Promise<void> {
    this._isLoading = true;
    try {
      const start = dayjs(this._settings.start ?? '');
      const end = dayjs(this._settings.end ?? '');

      const { userId, workspaceId } = await getUserAndWorkspaceId(this.apiKey);
      const entries = await getClockifyEntries(start, end, workspaceId, userId, this.apiKey);

      this._holidayResult = calculateHoliday(
        entries,
        this._settings.workingHoursPerDay ?? 7.6,
        this._settings.pto ?? 30,
      );
    } catch (error) {
      console.error('Holiday calculation failed:', error);
    } finally {
      this._isLoading = false;
    }
  }
}

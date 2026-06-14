import { html, LitElement } from 'lit';
import { customElement, state, property } from 'lit/decorators.js';
import '@awesome.me/webawesome/dist/components/button/button.js';
import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import type { Settings } from '../models/settings';
import type { OvertimeResult, HolidayResult } from '../models/calculations';
import { loadSettings, saveSettings } from '../services/storage';
import { getUserAndWorkspaceId, getClockifyEntries } from '../services/clockify';
import { calculateOvertime } from '../services/overtime';
import { calculateHoliday } from '../services/holiday';
import './working-days-config';
import './date-range-picker';
import './results-display';

dayjs.extend(weekday);
dayjs.extend(isSameOrBefore);

@customElement('overtime-form')
export class OvertimeForm extends LitElement {
  @property({ type: String })
  apiKey: string = '';

  @state()
  private _settings: Partial<Settings> = {};

  @state()
  private _overtimeResult: OvertimeResult | null = null;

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
      workingHoursPerDay: storedSettings.workingHoursPerDay ?? 7.6,
      pto: storedSettings.pto ?? 30,
      workingDaysPreset: storedSettings.workingDaysPreset ?? 'mon-fri',
      workingDays: storedSettings.workingDays ?? [1, 2, 3, 4, 5],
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
          <label for="working-hours-per-day">Working Hours / Day</label>
          <input
            id="working-hours-per-day"
            type="number"
            step="0.1"
            .value=${String(this._settings.workingHoursPerDay ?? 7.6)}
            @change=${(e: Event) => {
              this._settings.workingHoursPerDay = Number((e.target as HTMLInputElement).value);
              saveSettings(this._settings);
            }}
          />
        </div>

        <working-days-config
          .preset=${this._settings.workingDaysPreset ?? 'mon-fri'}
          .workingDays=${this._settings.workingDays ?? [1, 2, 3, 4, 5]}
          @preset-changed=${(e: CustomEvent) => {
            this._settings.workingDaysPreset = e.detail.preset;
            this._settings.workingDays = e.detail.workingDays;
            saveSettings(this._settings);
          }}
          @working-days-changed=${(e: CustomEvent) => {
            this._settings.workingDays = e.detail.workingDays;
            saveSettings(this._settings);
          }}
        ></working-days-config>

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

        <wa-button
          ?loading=${this._isLoading}
          @click=${this.calculate}
        >
          Calculate Overtime
        </wa-button>

        <results-display
          .overtimeResult=${this._overtimeResult}
          .holidayResult=${this._holidayResult}
        ></results-display>
      </div>
    `;
  }

  private async calculate(): Promise<void> {
    this._isLoading = true;
    try {
      const start = dayjs(this._settings.start ?? '');
      const end = dayjs(this._settings.end ?? '');

      const { userId, workspaceId } = await getUserAndWorkspaceId(this.apiKey);
      const entries = await getClockifyEntries(start, end, workspaceId, userId, this.apiKey);

      this._overtimeResult = calculateOvertime(
        start,
        end,
        this._settings.workingDays ?? [1, 2, 3, 4, 5],
        this._settings.workingHoursPerDay ?? 7.6,
        entries,
      );

      this._holidayResult = calculateHoliday(
        entries,
        this._settings.workingHoursPerDay ?? 7.6,
        this._settings.pto ?? 30,
      );
    } catch (error) {
      console.error('Calculation failed:', error);
    } finally {
      this._isLoading = false;
    }
  }
}

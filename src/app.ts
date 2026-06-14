import '@awesome.me/webawesome/dist/styles/webawesome.css';
import '@awesome.me/webawesome/dist/components/tab-group/tab-group.js';
import '@awesome.me/webawesome/dist/components/input/input.js';
import '@awesome.me/webawesome/dist/components/button/button.js';
import { html, LitElement } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import './components/overtime-form';
import './components/holiday-form';

@customElement('overtime-app')
export class App extends LitElement {
  @state()
  private _apiKey: string = '';

  @state()
  private _hasApiKey: boolean = false;

  render() {
    return html`
      <wa-input
        placeholder="API Key"
        password-toggle
        autocomplete="current-password"
        .value=${this._apiKey}
        @input=${(e: Event) => {
          this._apiKey = (e.target as HTMLInputElement).value;
          this._hasApiKey = this._apiKey.length > 0;
        }}
      ></wa-input>

      ${this._hasApiKey ? html`
        <wa-tab-group>
          <wa-tab panel="overtime">Overtime</wa-tab>
          <wa-tab panel="holiday">Holiday</wa-tab>

          <wa-tab-panel name="overtime">
            <overtime-form .apiKey=${this._apiKey}></overtime-form>
          </wa-tab-panel>
          <wa-tab-panel name="holiday">
            <holiday-form .apiKey=${this._apiKey}></holiday-form>
          </wa-tab-panel>
        </wa-tab-group>
      ` : ''}
    `;
  }
}
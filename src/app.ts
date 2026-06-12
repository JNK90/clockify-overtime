import '@awesome.me/webawesome/dist/styles/webawesome.css';
import '@awesome.me/webawesome/dist/components/tab-group/tab-group.js';
import '@awesome.me/webawesome/dist/components/input/input.js';
import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, state } from "lit/decorators.js";

@customElement('overtime-app')
export class App extends LitElement {

    @state()
    private _apiKey: string = '';

    handleInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        this._apiKey = input.value
    }

    protected shouldUpdate(changedProperties: PropertyValues): boolean {
        return (changedProperties.size === 1 && changedProperties.has('_apiKey'));
    }

    render() {
        const tabs = html`
        <wa-tab-group>
            <wa-tab panel="overtime">Overtime</wa-tab>
            <wa-tab panel="holiday">Holiday</wa-tab>

            <wa-tab-panel name="overtime">This is the overtime panel</wa-tab-panel>
            <wa-tab-panel name="holiday">This is the holiday panel</wa-tab-panel>
        </wa-tab-group>
        `

        return html`
        <wa-input placeholder="API Key" password-toggle @blur=${this.handleInput}></wa-input>
        ${this._apiKey ? tabs : nothing}      
    `;
    }
}
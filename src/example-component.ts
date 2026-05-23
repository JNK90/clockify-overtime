import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";

@customElement('example-component')
export class ExampleComponent extends LitElement {
  render() {
    return html`
      <div>Hello from MyElement!</div>
    `;
  }
}
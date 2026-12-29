# MCU CalcKit

STM32 & 8051 calculators that write the C code for you.

**Live site:** https://basic67.github.io/mcu-calckit/
**Pro (Waffo):** https://pancake.waffo.ai/store/mcu-calckit-voh5g236/product/PROD_3yGkxfE8F1ZZsbEefdR7dC?type=onetime&currency=USD&success_url=https://43-108-111-67.sslip.io/claim
**Version:** 1.2.0 (see [CHANGELOG.md](CHANGELOG.md))

Timer prescalers, baud-rate registers, ADC scaling, voltage dividers, LED
resistors and RC filters — every free calculator emits a ready-to-paste C
snippet for Keil, STM32CubeIDE or PlatformIO. Out-of-range inputs are flagged
live and code generation pauses until they are fixed.

## Free (web)

- **Timer** — STM32 update frequency from PSC/ARR; 8051 Timer0 mode 1 (12T) reload
- **Baud rate** — STM32 USART BRR (16× oversampling); 8051 Timer1 mode 2 with SMOD
- **ADC** — raw count ↔ voltage, LSB size, integer millivolt snippet
  (convention: `voltage = raw / (2^bits − 1) × Vref`)
- **Voltage divider** — Vout, current, resistor power, ADC scaling code
- **LED resistor** — exact value, nearest E24, actual current, power
- **RC filter** — cutoff, time constant, exact digital IIR coefficient
  `α = 1 − exp(−dt/τ)` (approximation shown for comparison)
- **Modbus RTU** — read-frame builder (FC01/02/03/04) with CRC16 and frame timing
- **PID simulator** — first-order plant step response, overshoot / settling

## CalcKit Pro (offline package, $12 one-time)

10 Pro tool categories (some bundle related calculators): PCB trace width
(IPC-2221), STM32 clock tree / PLL search, UART baud error & oversampling,
ADC sampling & divider, timer PSC/ARR reverse solver, I2C pull-up + crystal
load + LED, power filter cap + DC-DC inductor, op-amp gain & Sallen-Key,
PWM/servo, battery divider / ADC scaling — plus full Modbus write frames,
parser and C export, PID Ziegler–Nichols tuner with anti-windup C export, and
saved presets / project profiles. Pro is delivered as a complete offline HTML
package; it is **not** part of this public repository.

See the [pricing page](https://basic67.github.io/mcu-calckit/pricing.html)
for the free/Pro comparison.

## Landing pages

Each free calculator also has a standalone page (e.g.
`stm32-timer-calculator.html`) for search traffic. They are generated from
`index.html` — after editing a calculator, run `node tools/build-landing.mjs`
(this also regenerates `sitemap.xml`).

## Run locally

The site is plain static HTML with no build step and no dependencies:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

Opening `index.html` directly in a browser also works.

## Tests

Formula known-value tests and validation-guard checks (free tools only,
no dependencies, Node ≥ 18):

```sh
node tests/formulas.test.mjs
```

## Notes & assumptions

- STM32 timer clock is the timer input clock — some timers run at 2× the APB
  clock when the APB prescaler is not 1.
- 8051 calculations assume the classic 12T machine cycle; STC 6T/1T modes
  are not covered.
- Modbus frame timing assumes 11 bits per character; the minimum silent gap
  is 3.5 character times, fixed at 1.75 ms above 19200 baud.
- CalcKit is a calculation aid, not a substitute for the datasheet. Verify
  all values against your device documentation and hardware.

## License

Generated C code snippets are yours to use in personal and commercial
projects without attribution. The CalcKit Pro package itself may not be
resold, redistributed or publicly re-hosted. See the
[Terms of Service](https://basic67.github.io/mcu-calckit/tos.html).

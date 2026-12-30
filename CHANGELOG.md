# Changelog

## 1.11.1 — unreleased

### Fixed
- README free-calculator list completed (12 calculators) and changelog
  release dates filled in for 1.4.0–1.11.0.

## 1.11.0 — 2026-12-30

### Changed
- Landing-page SEO copy expanded (title/meta/H1/body/FAQ per calculator),
  corrected to match actual free-tier features. Generated via
  tools/build-landing.mjs; corrected copy kept in docs-seo-copy.md.

## 1.10.0 — 2026-12-30

### Added
- Stepper motor calculator (12th free calculator): pulses/rev, RPM,
  linear speed, acceleration ramp and STM32 timer planning with
  generated C code and a built-in self-test (136/136).

## 1.9.0 — 2026-12-30

### Added
- Industrial interface calculator (11th free calculator): RS-485
  fail-safe bias/termination and 4-20 mA loop budget/ADC scaling with
  NE43 bands, generated C code and a built-in self-test (24/24).

## 1.8.2 — 2026-12-30

### Fixed
- Pricing and tools pages now say 10 free calculators (was 6) and list
  the NTC, battery-life, CRC and CAN calculators.

## 1.8.1 — 2026-12-30

### Fixed
- Site-wide version unification: every page footer now shows the same
  version (subpages and earlier landing pages had kept older numbers).

## 1.8.0 — 2026-12-29 (after 1.7.0)

### Added
- CAN bit timing calculator (10th free calculator + landing page):
  BRP/BS1/BS2/SJW search for target baud rate and sample point,
  BTR register value and HAL code (classic bxCAN ranges).

## 1.7.0 — 2026-12-29 (after 1.6.0)

### Added
- Generic CRC calculator (9th free calculator + landing page): CRC-8,
  CRC-8/MAXIM, CRC-16/MODBUS, CCITT-FALSE, XMODEM, X25, CRC-32, CRC-32C
  over hex or ASCII input, with parameters, byte order and C code.
  Verified against the standard "123456789" check values.

## 1.6.0 — 2026-12-29 (after 1.5.0)

### Added
- Battery life calculator (8th free calculator + landing page):
  duty-cycled average current and life from capacity, usable fraction,
  sleep/active currents and wake timing, with self-discharge caveats.

## 1.5.0 — 2026-12-29 (after 1.4.0)

### Added
- NTC thermistor calculator (7th free calculator + landing page):
  Beta-equation conversion both ways, ADC divider temperature readout
  with rail-saturation warnings, and C code with fault detection.

## 1.4.0 — 2026-12-29 (after 1.3.0)

### Added
- Voltage divider E24 reverse solver (homepage card + divider landing
  page): target Vout + desired total resistance searches E12/E24/E96
  standard pairs (100 Ω – 9.1 MΩ), shows the top 5 with error, current
  and Thevenin resistance, and can apply the best pair to the calculator.

## 1.3.0 — unreleased (submit after 1.2.0)

### Added
- Shareable URL parameters on every calculator: "Copy share link" encodes
  the tool and its inputs (e.g. `?tool=timer&tm-clk=72&tm-psc=71&tm-arr=999`);
  opening a link restores the inputs and recalculates. Unknown parameters
  are ignored and select values are validated.
- One free preset slot on the homepage (localStorage): save the current
  tool's inputs, load them back later, or clear. Pro removes the limit
  (unlimited presets & project profiles); pricing copy updated to match.
- `share.js` shared by homepage, Modbus, PID and the generated landing pages.

## 1.2.0 — unreleased (submit after 1.1.0)

### Added
- Six standalone search landing pages, one per free calculator (STM32 timer,
  UART baud rate, ADC, voltage divider, LED resistor, RC filter), each with
  the working calculator, formula, worked example and FAQ.
- `tools/build-landing.mjs` regenerates the landing pages and `sitemap.xml`
  from `index.html` so calculator code cannot drift between pages.
- `sitemap.xml` (with lastmod) and `robots.txt`; homepage links to each landing page.
- Landing-page wording tightened after independent review: ADC exact value
  and denominator convention, LED resistor-vs-LED power, RC approximation
  range, divider headroom/Thevenin note, 8051 12T premise; WebApplication
  structured data with @id/isPartOf and og:image.

All notable changes to MCU CalcKit are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/);
versioning follows [Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-29

### Added
- Unified input validation across all free calculators: out-of-range values
  show an explicit error, results are blanked and C code generation pauses
  (copy button disabled) until the input is fixed.
- README, this changelog, VERSION file, and formula known-value tests
  (`node tests/formulas.test.mjs`).
- Modbus FC02 (read discrete inputs) in the free frame builder.
- RC filter now shows both exact (`1 − exp(−dt/τ)`) and approximate
  (`dt/(τ+dt)`) digital coefficients; the snippet uses the exact value.

### Fixed
- Pro preview examples: timer solver example corrected to PSC 71 / ARR 999
  for 72 MHz → 1 kHz (was PSC 7199 / ARR 9999 = 1 Hz); ADC sampling
  example corrected to 166.7 kSPS with the cycle count spelled out.
- Pro copy for baud, ADC and battery divider now states what it adds over
  the free calculators (8× oversampling, sampling-time design, pack-voltage
  scaling).
- Voltage divider with R2 = 0 no longer emits C code dividing by zero.
- RC filter with zero/negative R or C no longer emits `Infinity` results or
  invalid C (`Infinityf`).
- LED calculator rejects Vf ≥ supply instead of returning a negative resistor.
- Baud calculator rejects BRR < 16 (invalid mantissa) and BRR > 65535.
- Modbus builder rejects broadcast reads (slave 0), quantities above the
  protocol limits (125 registers / 2000 coils), address-space overflow, and
  no longer silently clamps slave address or quantity.
- ADC raw count above full scale and divider Vout above ADC Vref are flagged.
- Timer PSC/ARR above the 16-bit range are flagged; 8051 overflow no longer
  reports the target interval as the actual interval.
- PID simulator now applies the output limits instead of ignoring them,
  rejects non-positive Ts/τ/length instead of silently substituting defaults,
  and only reports "settled" when the loop actually settles within ±2%.

### Changed
- Copy aligned with behaviour: "Input-checked" instead of "Error-checked";
  Pro described consistently as 10 tool categories across home, tools and
  pricing pages; pricing free column marks excluded features with ✗.
- Frequencies are formatted adaptively (Hz/kHz/MHz) instead of scientific
  notation.

## [1.0.0] - 2026-12-28

- Initial public release: 6 free STM32/8051 calculators with C snippets,
  Modbus RTU read-frame builder, PID simulator, Pro preview and pricing pages.

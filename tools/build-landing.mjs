// Generates the six SEO landing pages + sitemap.xml from index.html so the
// calculator markup and code stay identical to the homepage (no drift).
// Run after editing index.html:  node tools/build-landing.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const index = readFileSync(join(root, "index.html"), "utf8");
const SITE = "https://basic67.github.io/mcu-calckit/";

const style = index.match(/<style>([\s\S]*?)<\/style>/)[1];
const script = index.match(/<script>([\s\S]*?)<\/script>/)[1];
const helpers = script.slice(script.indexOf("const $="), script.indexOf("/* tabs */"));

const SECTIONS = { timer: "TIMER", baud: "BAUD", adc: "ADC", divider: "DIVIDER", led: "LED", rc: "RC", ntc: "NTC", battery: "BATTERY", crc: "CRC", can: "CAN" };
const ORDER = Object.keys(SECTIONS);
function calcSource(key) {
  const start = script.indexOf("/* " + SECTIONS[key] + " */");
  const i = ORDER.indexOf(key);
  const end = i + 1 < ORDER.length
    ? script.indexOf("/* " + SECTIONS[ORDER[i + 1]] + " */")
    : script.indexOf("const recalcs=");
  return script.slice(start, end).trim();
}
function cardHtml(key) {
  const start = index.indexOf(`<section class="card`);
  const re = new RegExp(`<section class="card[^"]*" id="card-${key}">[\\s\\S]*?</section>`);
  const m = index.match(re);
  if (!m) throw new Error("card not found: " + key);
  return m[0].replace('class="card"', 'class="card active"');
}

const PAGES = [
  {
    key: "timer", file: "stm32-timer-calculator.html", fn: "calcTimer",
    title: "STM32 Timer Calculator \u2013 Prescaler, ARR & PWM | MCU CalcKit",
    desc: "Free STM32 timer calculator: turn clock, PSC and ARR into update frequency and period, with input checks and generated C code.",
    h1: "STM32 Timer Prescaler & ARR Calculator",
    intro: "Enter the timer clock, prescaler (PSC) and auto-reload (ARR) to get the counter tick, update-event frequency and period — with HAL initialization code you can paste straight into STM32CubeIDE. Switch the family selector for classic 8051 Timer0 mode 1 reload values (TH0/TL0) at 12T.",
    body: `<h2>How it works</h2><p>This calculator works out STM32 timer timing from the register values you already have. Enter the timer kernel clock together with your prescaler (PSC) and auto-reload (ARR) values, and it returns the counter tick rate, update-event frequency and period. A PSC/ARR solver that finds register pairs for a target frequency is part of CalcKit Pro. The arithmetic is the standard counter model: f_update = f_timer / ((PSC + 1) × (ARR + 1)). Worked example: a 72 MHz timer clock targeting a 1 kHz update event. Set PSC = 71 and ARR = 999. The counter then ticks at 72 MHz / 72 = 1 MHz and reloads every 1 000 ticks, giving 1 MHz / 1 000 = 1 kHz exactly, with zero rounding error. The page also generates the C code: a timer time-base init with your exact register values, ready to paste, so the number you verified on the page is the number the firmware runs.</p>
<h2>FAQ</h2><h3>Does the update-event frequency equal the PWM frequency?</h3><p>On an edge-aligned up-counting timer they are the same number. Center-aligned modes output at half the counter frequency, so halve the result for those modes.</p><h3>Why can't I hit my target frequency exactly?</h3><p>(PSC + 1) × (ARR + 1) has to divide the timer clock evenly. When no register pair divides cleanly, adjust PSC/ARR and read the actual frequency the tool reports; the Pro solver searches for the closest pair automatically.</p><h3>Which clock value should I enter?</h3><p>The timer kernel clock — the number after the RCC muxes and prescalers, not the raw bus clock. On many STM32 families the timer clock is doubled when the APB prescaler is greater than 1, so copy the value from your clock tree report.</p>`,
  },
  {
    key: "baud", file: "uart-baud-rate-calculator.html", fn: "calcBaud",
    title: "UART Baud Rate Calculator \u2013 BRR & Error | MCU CalcKit",
    desc: "Free UART baud rate calculator: get the USART BRR divider for your clock, the actual baud rate and error, plus ready-to-paste C code.",
    h1: "UART Baud Rate Calculator (BRR Divider & Error)",
    intro: "Get the STM32 USART BRR register value, actual baud rate and error for any USART clock and target baud — or switch to 8051 for the Timer1 mode 2 reload (TH1) and SMOD setting. Errors above the ~2% UART budget are flagged live.",
    body: `<h2>How it works</h2><p>This calculator converts between your peripheral clock and the baud rate, in both directions. It models the classical oversampling-by-16 divider used by the STM32 USART and most UART peripherals: USARTDIV = f_PCLK / (16 × baud), written to the BRR register as an integer mantissa plus a 4-bit fractional part. Because that fraction can only land on sixteenths, the achieved rate is rarely the requested one — the tool reports the actual baud and the error against target. Worked example: a 16 MHz peripheral clock at 115 200 baud gives USARTDIV = 8.6806, which rounds to 8 + 11/16 = 8.6875. The hardware therefore runs at 16 MHz / (16 × 8.6875) = 115 108 baud, an error of −0.08 % — the exact number the page shows. Oversampling-by-8 (OVER8) comparison is part of CalcKit Pro. The C code generator emits the UART init with this BRR value baked in, so the divider you checked is the one you ship.</p>
<h2>FAQ</h2><h3>How much baud rate error is acceptable?</h3><p>The tool only reports the number, not a verdict. Divider quantization is the cause, and tolerable error depends on frame length and link quality; short 8N1 links usually tolerate a couple of percent, but compare against your receiver's specification.</p><h3>Does it support oversampling by 8?</h3><p>The free calculator models oversampling by 16. OVER8 encoding and the 16× vs 8× error comparison are in CalcKit Pro.</p><h3>Can I use it for non-STM32 UARTs?</h3><p>The oversampling-by-16 model matches most classical UART peripherals, and the page also covers the classic 8051 TH1 reload calculation.</p>`,
  },
  {
    key: "adc", file: "adc-calculator.html", fn: "calcAdc",
    title: "ADC Calculator \u2013 Code to Voltage & LSB | MCU CalcKit",
    desc: "Free ADC calculator: convert codes to voltage, check LSB size and full-scale range, and generate the C conversion function for your reference.",
    h1: "ADC Code-to-Voltage Calculator",
    intro: "Convert ADC raw counts to voltage and back for 8, 10, 12, 14 or 16-bit resolution, see the LSB size, and copy an integer-only millivolt conversion that is safe on Cortex-M3 and 8051 cores without an FPU.",
    body: `<h2>How it works</h2><p>This calculator works both directions between ADC code and input voltage, and sizes the quantization steps alongside. For an N-bit converter with reference voltage Vref it uses the full-scale convention LSB = Vref / (2^N − 1) and Vin = code × Vref / (2^N − 1), with code spanning 0 to 2^N − 1, applied consistently everywhere on the page. Worked example: a 12-bit ADC with a 3.3 V reference has LSB = 3.3 / 4095 ≈ 0.806 mV per step. A reading of 2048 decodes to about 1.6508 V — exactly mid-scale, which makes it a handy sanity check of the analog front end before you trust anything else. Inputs outside 0–Vref are flagged as clamped rather than silently converted. The C code generator emits a conversion function with your reference voltage baked in as a constant — one line per channel, no hand-rolled arithmetic drifting away from what you verified here.</p>
<h2>FAQ</h2><h3>Should the denominator be 2^N or 2^N − 1?</h3><p>This calculator uses LSB = Vref / (2^N − 1) consistently, so full-scale code maps exactly to Vref. Some datasheets use 2^N; the difference is under 1 LSB at 12 bits, but mixing conventions causes off-by-one confusion.</p><h3>What happens above full scale?</h3><p>Codes and voltages outside the 0–Vref range are explicitly marked as clamped, so a saturated reading never looks like a valid measurement.</p><h3>How do I choose sampling time for a high-impedance source?</h3><p>Source resistance and the ADC sampling capacitor set a minimum acquisition time; that sampling-time and source-impedance design tool is in CalcKit Pro.</p>`,
  },
  {
    key: "divider", file: "voltage-divider-calculator.html", fn: "calcDivider",
    title: "Voltage Divider Calculator \u2013 Solve Vout | MCU CalcKit",
    desc: "Free voltage divider calculator: solve output voltage, find E12/E24/E96 resistor pairs for a target, see current draw, plus C code.",
    h1: "Voltage Divider Calculator (Forward + E24 Solver)",
    intro: "Size an R1/R2 divider for ADC inputs and level shifting: output voltage, ratio, current, resistor power and the maximum input your ADC reference allows — plus integer scaling code to recover the input voltage in firmware.",
    body: `<h2>How it works</h2><p>Enter Vin, R1 and R2 and the calculator applies the divider rule Vout = Vin × R2 / (R1 + R2), reporting output voltage, standing current, resistor dissipation and the maximum input before a 3.3 V ADC saturates — with headroom warnings, since a no-margin limit plus resistor tolerance can push Vout over full scale. Worked example: scaling a 5 V sensor signal into a 3.3 V ADC front end. R1 = 10 kΩ on top and R2 = 4.7 kΩ to ground gives Vout = 5 × 4 700 / 14 700 = 1.60 V, with a divider current of 5 V / 14.7 kΩ ≈ 0.34 mA — worth checking before it becomes a battery problem. The reverse solver searches standard E12/E24/E96 pairs for a target Vout at your desired total resistance and ranks them by output error, showing divider current and Thévenin resistance for each pair. The C code generator emits the multiplier-and-divisor constants for that channel, so firmware applies the exact same scaling the page just verified.</p>
<h2>FAQ</h2><h3>Can it solve for a resistor instead of Vout?</h3><p>Yes — the reverse solver searches standard-value pairs for your target output and total resistance, and can fill the best pair back into the forward calculator.</p><h3>How much does a load change the result?</h3><p>A load resistor sits in parallel with the bottom resistor, lowering its effective value and pulling Vout down. The Thévenin resistance the tool reports tells you how stiff the divider is against loading and ADC sampling.</p><h3>What do resistor tolerances do to Vout?</h3><p>At the no-headroom input limit, ±1 % resistors can already push Vout past ADC full scale. Design for margin — the page warns when you are close to the limit.</p>`,
  },
  {
    key: "led", file: "led-resistor-calculator.html", fn: "calcLed",
    title: "LED Resistor Calculator \u2013 Current Limiting | MCU CalcKit",
    desc: "Free LED resistor calculator: size the current-limiting resistor and its power rating, snap to E24 values, with generated C code.",
    h1: "LED Current-Limiting Resistor Calculator",
    intro: "Enter supply voltage, LED forward voltage and target current to get the exact series resistance, the nearest E24 standard value, the actual current that value produces, and the resistor power rating you need.",
    body: `<h2>How it works</h2><p>This calculator sizes the series resistor for an LED: R = (V_supply − Vf) / I_target. It reports the power the resistor dissipates (not the LED's own dissipation), snaps to the nearest E24 value with the resulting actual current, and rejects impossible inputs such as Vf at or above the supply instead of printing a negative resistor. Worked example: a red LED with Vf = 2.0 V on a 5 V rail at 10 mA needs R = (5 − 2) / 0.01 = 300 Ω — an exact E24 value, so no substitution error. The resistor dissipates 3 V × 10 mA = 30 mW, comfortably inside a standard ¼ W part. Vf drifts with temperature and part spread, so leave current margin and pick a resistor rated well above the computed dissipation — at least 1/8 W for the worked example.</p>
<h2>FAQ</h2><h3>What if I don't know the LED's forward voltage?</h3><p>Start from the datasheet typical value at your intended current. The tool's editable defaults for common colors (about 2.0 V red, 3.0–3.2 V blue and white) are starting points, not measurements — replace them with your part's numbers.</p><h3>Can I drive the LED straight from a GPIO pin?</h3><p>GPIO pins have a maximum current stated in the MCU datasheet. The calculator flags when your requested current exceeds a limit you enter, so the check is against your part, not a generic guess.</p><h3>Does it handle multiple LEDs?</h3><p>Enter the summed forward voltage of the string as Vf; if it meets or exceeds the supply, the calculator reports the error instead of a meaningless resistor value.</p>`,
  },
  {
    key: "rc", file: "rc-filter-calculator.html", fn: "calcRc",
    title: "RC Filter Calculator \u2013 Cutoff Frequency | MCU CalcKit",
    desc: "Free RC filter calculator: compute cutoff frequency and time constant from R and C, with exact digital filter coefficient and C code.",
    h1: "RC Filter Cutoff Frequency Calculator",
    intro: "Get the −3 dB cutoff frequency, time constant and settling time of an RC low-pass filter, plus the matching first-order digital IIR coefficient for your sample rate — using the exact discretization, with the common approximation shown for comparison.",
    body: `<h2>How it works</h2><p>This calculator converts between R, C and cutoff frequency for first-order RC filters using fc = 1 / (2πRC). Enter R and C to get cutoff frequency, time constant, rise time and settling time; a first-order section rolls off at −20 dB per decade above cutoff. Worked example: R = 1 kΩ with C = 100 nF gives fc = 1 / (2π × 1000 × 100 × 10⁻⁹) = 1.59 kHz. The page also gives the exact digital coefficient α = 1 − exp(−Ts/τ) for your sample rate, and shows the common Ts/(Ts+τ) approximation next to it — that approximation is only valid when Ts ≪ τ. The C code generator emits a first-order IIR filter — an exponential moving average — tuned to the same −3 dB point at your sample rate, so the digital path matches the analog filter you just sized.</p>
<h2>FAQ</h2><h3>Low-pass or high-pass?</h3><p>The same fc = 1 / (2πRC) sets the corner for both; this page sizes the RC pair and the matching digital coefficient.</p><h3>What RC do I need to smooth a PWM output?</h3><p>A common starting point is a cutoff at least 100× below the PWM frequency for roughly −40 dB of ripple suppression; check the resulting settling time on the page against how fast your signal must respond.</p><h3>Does a load on the output matter?</h3><p>Yes — a load in parallel with the resistor lowers the effective resistance and raises the cutoff. Keep the load well above R, or buffer the output.</p>`,
  },
  {
    key: "ntc", file: "ntc-thermistor-calculator.html", fn: "calcNtc",
    title: "NTC Thermistor Calculator \u2013 B-Parameter | MCU CalcKit",
    desc: "Free NTC thermistor calculator: convert resistance and temperature with the B-parameter equation, with divider math and generated C code.",
    h1: "NTC Thermistor Calculator (B-Parameter)",
    intro: "Convert between temperature and resistance with the Beta equation, and turn an ADC raw count from a fixed-resistor divider straight into degrees Celsius — with copy-ready C code and rail-fault detection.",
    body: `<h2>How it works</h2><p>This calculator converts between NTC resistance and temperature using the two-point B-parameter equation: R(T) = R25 × exp(B × (1/T − 1/298.15)), with T in kelvin. Worked example: a 10 kΩ at 25 °C thermistor with B = 3950, queried at 50 °C (323.15 K). The exponent term is 3950 × (1/323.15 − 1/298.15) = −1.025, so R = 10 kΩ × e^(−1.025) ≈ 3.59 kΩ. Run the same numbers backwards and it returns the temperature for a measured resistance. The page also does the divider step in one go: give it the pull-up resistor and it converts raw ADC codes into temperature directly, rather than stopping at ohms. Rail-saturated ADC readings are flagged as faults rather than converted. The C code generator emits the Beta conversion routine with your R25 and B constants in place, including a fault return for railed inputs.</p>
<h2>FAQ</h2><h3>When should I use B-parameter instead of Steinhart–Hart?</h3><p>The B equation is a two-point fit: it is exact at its two calibration temperatures and error grows away from them. For wide spans, check the error against the datasheet R/T table; this calculator implements the Beta model.</p><h3>Where does the B value come from?</h3><p>The thermistor datasheet — it pairs with the stated R25, so enter the two numbers as a set. Common 10 kΩ parts use B around 3435 or 3950, but the tool takes whatever your part specifies.</p><h3>Does self-heating affect the reading?</h3><p>The divider current dissipates power in the thermistor and biases it warm. The page reports divider current so you can check self-heating against the datasheet dissipation constant.</p>`,
  },
  {
    key: "battery", file: "battery-life-calculator.html", fn: "calcBattery",
    title: "Battery Life Calculator \u2013 Runtime Estimate | MCU CalcKit",
    desc: "Free battery life calculator: estimate runtime from capacity, usable fraction and duty-cycled sleep/active current.",
    h1: "Battery Life & Runtime Calculator",
    intro: "Estimate how long a duty-cycled design runs: enter capacity, usable fraction, sleep current and the wake-up current, duration and period to get average current and battery life in hours, days and years.",
    body: `<h2>How it works</h2><p>This calculator turns a battery spec and a current profile into a runtime estimate. The core is hours = capacity (mAh) / average current (mA), where the average comes from your duty cycle: I_avg = Σ (duty × I). Worked example: a 2 000 mAh cell behind a radio that draws 50 mA while active for 20 % of the time and 0.5 mA asleep for the rest. The average is 0.2 × 50 + 0.8 × 0.5 = 10.4 mA, so runtime = 2000 / 10.4 ≈ 192 h, about eight days — and the per-term breakdown shows the active bursts account for 10 of those 10.4 mA, telling you where optimization actually pays. A usable-capacity percentage derates for cutoff voltage, temperature and aging, and estimates beyond about five years are flagged because self-discharge then dominates. The C code emits the average-current and lifetime constants for your firmware power budget.</p>
<h2>FAQ</h2><h3>Should I compute in mAh or Wh?</h3><p>This calculator works in mAh at the cell. Behind a DC-DC, first convert the load current to cell-side current using the converter efficiency and voltage ratio, then enter that.</p><h3>Why is my measured runtime shorter than rated?</h3><p>Usable capacity is below rated capacity because of cutoff voltage, temperature and age. The derating field lets you apply a factor and see the adjusted estimate rather than blaming the calculator.</p><h3>My device sleeps 98 % of the time — does sleep current still matter?</h3><p>Often yes: with 0.98 × 0.5 mA asleep and 0.02 × 50 mA active, the sleep term is roughly a third of the 1.49 mA average. The tool prints each term's contribution so you can see which one dominates before you optimize the wrong rail.</p>`,
  },
  {
    key: "crc", file: "crc-calculator.html", fn: "calcCrc",
    title: "CRC Calculator \u2013 CRC-8/16/32 & C Code | MCU CalcKit",
    desc: "Free CRC calculator: CRC-8/16/32 presets including Modbus and CCITT, hex or text input, byte order and generated C code.",
    h1: "CRC Calculator (CRC-8/16/32)",
    intro: "Compute CRC-8, CRC-16 and CRC-32 checksums over hex bytes or ASCII text — Modbus, CCITT, XMODEM, X25, Dallas/MAXIM, IEEE and Castagnoli variants — with parameters, byte order and copy-ready C code.",
    body: `<h2>How it works</h2><p>This calculator covers the CRC variants embedded work actually uses — CRC-8, CRC-8/MAXIM, CRC-16/MODBUS, CCITT-FALSE, XMODEM, X25, CRC-32 and CRC-32C — and prints every parameter (polynomial, init, reflection, final XOR) plus both byte orders, so a result can be matched line-by-line against a datasheet. Input can be typed as ASCII text or as hex bytes, with whitespace ignored. Worked example: the string "123456789" through the CRC-16/Modbus preset (polynomial 0x8005, reflected input and output, init 0xFFFF, no final XOR) produces 0x4B37 — the published check value for that variant, which makes it a ready-made end-to-end test for your tool chain. The C code generator emits a compact bitwise implementation with the parameters baked in, including reflection helpers where the variant needs them; for bulk data you can generate a table from the same polynomial.</p>
<h2>FAQ</h2><h3>Why doesn't my CRC match the one in the datasheet?</h3><p>Almost always parameterization, not math: reflection, initial value, or final XOR differ between variants. The page prints every parameter it used so you can align yours one field at a time.</p><h3>Which generated C version should I use?</h3><p>The generated bitwise routine is small and fast enough for frames. For bulk data, generate a 256-entry table from the same polynomial.</p><h3>Can it take binary data, not just text?</h3><p>Yes — hex mode accepts arbitrary byte values, including zero bytes, and ignores whitespace between them. ASCII mode is only for plain text input.</p>`,
  },
  {
    key: "can", file: "can-bit-timing-calculator.html", fn: "calcCan",
    title: "CAN Bit Timing Calculator \u2013 Sample Point | MCU CalcKit",
    desc: "Free CAN bit timing calculator: get prescaler, BS1/BS2, sample point and SJW for your clock and bit rate, with register-ready C code.",
    h1: "CAN Bit Timing & Sample Point Calculator",
    intro: "Enter the CAN peripheral clock, target baud rate and desired sample point; the solver searches prescaler, BS1 and BS2 combinations for the closest baud rate and sample point, and gives the bxCAN BTR register value.",
    body: `<h2>How it works</h2><p>This calculator converts between CAN peripheral clock, prescaler and the bit-timing segments, using the bxCAN-style model: one bit is built from the sync segment plus BS1 and BS2 time quanta (TQ), and the sample point sits at the end of BS1, at (1 + BS1) / NBT of the bit. Enter your peripheral clock, target rate and desired sample point, and it searches prescaler, BS1, BS2 and SJW combinations (classic bxCAN ranges), reporting the exact sample point and bit-rate error. Worked example: a 32 MHz CAN clock at 500 kbit/s. With prescaler = 4, one TQ is 125 ns, so a 2 µs bit is 16 TQ. BS1 = 11 TQ and BS2 = 4 TQ place the sample point at 12/16 = 75 % of the bit. The C code generator emits the timing register values as C, ready for bxCAN-style init, so the numbers you verified here are the ones the peripheral loads.</p>
<h2>FAQ</h2><h3>What sample point should I choose?</h3><p>What matters most is that every node on the bus agrees. Networks commonly run between 75 % and 87.5 %; if you are joining an existing bus, match it rather than re-deriving it.</p><h3>My clock doesn't divide to the target bit rate — now what?</h3><p>The solver searches all legal combinations and reports the closest achievable rate with its error; if nothing lands within 2 %, it says so instead of printing a bad setting. A clock that divides exactly is always preferable.</p><h3>Does it handle CAN FD?</h3><p>This calculator covers classic CAN (bxCAN ranges). FDCAN peripherals allow wider BS1/BS2 ranges — check your reference manual and adapt the segments.</p>`,
  },
];

const NAV = `<header><div class="wrap nav">
  <a class="logo" href="index.html">MCU <span>CalcKit</span></a>
  <nav><a href="index.html#calculators">Free Calculators</a><a href="tools.html">Engineering Tools 🔒 Pro</a><a href="modbus.html">Modbus</a><a href="pid.html">PID</a><a href="pricing.html">Pricing</a></nav>
</div></header>`;

function page(p) {
  const others = PAGES.filter((x) => x.key !== p.key)
    .map((x) => `<a href="${x.file}">${x.h1.replace(/ \(.*\)/, "")}</a>`).join(" · ");
  const ld = JSON.stringify({
    "@context": "https://schema.org", "@type": "WebApplication",
    "@id": SITE + p.file + "#app",
    name: p.h1, applicationCategory: "DeveloperApplication",
    operatingSystem: "Web", url: SITE + p.file,
    isPartOf: { "@type": "WebSite", "@id": SITE + "#website", name: "MCU CalcKit", url: SITE },
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  });
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
<link rel="canonical" href="${SITE}${p.file}">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${p.file}">
<meta property="og:image" content="${SITE}og.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${ld}</script>
<style>${style}
.page{padding:40px 0 10px}.page h1{font-size:clamp(28px,4.5vw,40px);margin:0 0 12px}.page .intro{color:var(--muted);font-size:17px;max-width:760px;margin:0 0 26px}
.prose{max-width:760px}.prose h2{font-size:21px;margin:30px 0 8px}.prose h3{font-size:16px;margin:18px 0 4px}.prose p{color:var(--muted)}
.related{margin:36px 0 0;color:var(--muted);font-size:15px;line-height:2}
</style>
</head>
<body>
${NAV}
<div class="wrap page">
<h1>${p.h1}</h1>
<p class="intro">${p.intro}</p>
${cardHtml(p.key)}
<div class="prose">${p.body}</div>
<section class="features" style="margin-top:36px">
<div class="feature"><h3>🔒 CalcKit Pro</h3><p>10 Pro tool categories, full Modbus &amp; PID, saved presets — one offline package, $12 once. <a href="pricing.html">See pricing →</a></p></div>
<div class="feature"><h3>More free tools</h3><p><a href="modbus.html">Modbus RTU frame builder</a> and <a href="pid.html">PID simulator</a> are free too.</p></div>
</section>
<p class="related">All calculators: ${others} · <a href="index.html#calculators">All 6 on one page</a></p>
</div>
<footer><div class="wrap">
  <span>© 2026 MCU CalcKit · v1.11.0</span>
  <nav><a href="pricing.html">Pricing</a><a href="tos.html">Terms of Service</a><a href="privacy.html">Privacy Policy</a></nav>
</div></footer>
<script src="share.js"></script>
<script>
"use strict";
${helpers}
document.querySelectorAll(".copy").forEach(b=>b.addEventListener("click",()=>{
  if(b.disabled)return;
  navigator.clipboard.writeText($(b.dataset.copy).textContent).then(()=>{b.textContent="Copied ✓";setTimeout(()=>b.textContent="Copy C code",1500)});
}));
${calcSource(p.key)}
document.querySelectorAll("input,select").forEach(el=>el.addEventListener("input",${p.fn}));
if(window.CalcKitShare){CalcKitShare.applyUrlParams();CalcKitShare.wireShareButtons();}
const applyBtn=document.getElementById("dv-apply");
if(applyBtn)applyBtn.addEventListener("click",()=>{
  if(typeof dvBest==="undefined"||!dvBest)return;
  document.getElementById("dv-r1").value=dvBest.r1/1e3;
  document.getElementById("dv-r2").value=dvBest.r2/1e3;
  ${p.fn}();solveDivider();
});
${p.fn}();
if(typeof solveDivider==="function")solveDivider();
</script>
</body>
</html>
`;
}

for (const p of PAGES) {
  writeFileSync(join(root, p.file), page(p));
  console.log("wrote", p.file);
}

const urls = ["", "tools.html", "modbus.html", "pid.html", "pricing.html",
  ...PAGES.map((p) => p.file),
  "industrial-interface-calculator.html", "stepper-motor-calculator.html"];
const lastmod = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${lastmod}</lastmod></url>`).join("\n")}
</urlset>
`;
writeFileSync(join(root, "sitemap.xml"), sitemap);
console.log("wrote sitemap.xml");

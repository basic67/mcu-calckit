// MCU CalcKit formula known-value tests (free tools only).
// No dependencies. Run: node tests/formulas.test.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(root, f), "utf8");

let passed = 0, failed = 0;
function check(name, cond, detail = "") {
  if (cond) { passed++; console.log("  ok  " + name); }
  else { failed++; console.log("FAIL  " + name + (detail ? " — " + detail : "")); }
}
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

// --- Timer ---
check("STM32 timer 72MHz PSC71 ARR999 = 1kHz", near(72e6 / ((71 + 1) * (999 + 1)), 1000));
check("8051 timer 12MHz 1ms counts=1000 reload=0xFC18",
  Math.round(0.001 * 12e6 / 12) === 1000 && 65536 - 1000 === 0xFC18);

// --- Baud ---
check("STM32 baud 72MHz/115200 BRR=625 error 0",
  Math.round(72e6 / 115200) === 625 && near(72e6 / 625, 115200));
check("8051 baud 11.0592MHz/9600 TH1=0xFD error 0",
  Math.round(256 - (1 / 32) * 11.0592e6 / 12 / 9600) === 0xFD);

// --- ADC ---
check("ADC 12-bit raw2048 @3.3V = 1.6504V, LSB 0.8059mV",
  near(2048 / 4095 * 3.3, 1.6504, 1e-4) && near(3.3 / 4095 * 1000, 0.8059, 1e-4));

// --- Divider ---
check("Divider 12V 30k/10k Vout=3V I=0.3mA",
  near(12 * 10 / 40, 3) && near(12 / 40000 * 1000, 0.3));

// --- LED ---
check("LED 5V Vf2 10mA R=300ohm P=30mW",
  near((5 - 2) / 0.01, 300) && near(3 * 3 / 300 * 1000, 30));

// --- RC ---
check("RC 10k/100nF fc=159.15Hz tau=1ms alphaExact=0.63212 @1kHz",
  near(1 / (2 * Math.PI * 1e4 * 1e-7), 159.1549, 1e-3) &&
  near(1 - Math.exp(-0.001 / 0.001), 0.63212, 1e-4));

// --- Modbus CRC: use the crc16 implementation shipped in modbus.html ---
const modbus = read("modbus.html");
const crcSrc = modbus.match(/function crc16\(bytes\)\{.*\}/)[0];
const crc16 = new Function(crcSrc + "; return crc16;")();
const frame = [0x01, 0x03, 0x00, 0x00, 0x00, 0x0A];
const crc = crc16(frame);
check("Modbus CRC 01 03 0000 000A -> C5 CD (low byte first)",
  (crc & 0xFF) === 0xC5 && (crc >> 8) === 0xCD, "crc=0x" + crc.toString(16));

// --- PID: use the simulate() implementation shipped in pid.html ---
const pid = read("pid.html");
const simSrc = pid.match(/function simulate\([\s\S]*?\n\}\n/)[0];
const simulate = new Function(simSrc + "; return simulate;")();
const def = simulate(2, 1, 0.05, 0.01, 1, 1, 1, 10, 0, 1000);
check("PID defaults settle, final≈0.994", def.settle !== null && near(def.final, 0.994, 0.01),
  "settle=" + def.settle + " final=" + def.final);
const hot = simulate(10, 1, 0.05, 0.01, 1, 1, 1, 10, 0, 1000);
check("PID Kp=10 does not settle in 10s window (verdict must not claim settled)",
  hot.settle === null && near(hot.final, 0.967, 0.01), "final=" + hot.final);
const sat = simulate(2, 1, 0.05, 0.01, 1, 1, 1, 10, 0, 0.5);
check("PID output limits are applied (umax=0.5 caps final below setpoint)",
  sat.final < 0.6, "final=" + sat.final);

// --- Validation guards present in shipped pages ---
const index = read("index.html");
const guards = [
  [index, "PSC must be an integer 0–65535", "timer PSC guard"],
  [index, "BRR ≥ 16", "baud BRR guard"],
  [index, "Raw count must be an integer", "ADC raw guard"],
  [index, "R2 must be > 0", "divider R2 guard"],
  [index, "Vf must be below the supply", "LED Vf guard"],
  [index, "Resistance R must be > 0", "RC R guard"],
  [index, "btn.disabled=errors.length>0", "copy disabled on error"],
  [modbus, "broadcast, which is write-only", "modbus broadcast-read guard"],
  [modbus, "qtyMax=isCoil?2000:125", "modbus quantity limits"],
  [modbus, "startRaw+qtyRaw>65536", "modbus address overflow guard"],
  [pid, "Sample period Ts must be > 0", "PID Ts guard"],
  [pid, "settled in simulation", "PID settled verdict"],
];
for (const [src, needle, name] of guards) check("guard: " + name, src.includes(needle));

// --- No invalid-code paths left in copy ---
check("index does not claim Error-checked", !index.includes("Error-checked"));
const tools = read("tools.html");
check("timer solver example PSC71/ARR999 = 1kHz at 72MHz",
  tools.includes("PSC 71, ARR 999") && near(72e6 / ((71 + 1) * (999 + 1)), 1000));
check("ADC sampling example 14MHz/84 cycles = 166.7kSPS",
  tools.includes("166.7 kSPS") && near(14e6 / 84 / 1000, 166.7, 0.1));
check("no stale wrong examples", !tools.includes("PSC 7199, ARR 9999") && !tools.includes("83.3 kSPS"));
for (const f of ["stm32-timer-calculator.html","uart-baud-rate-calculator.html","adc-calculator.html",
  "voltage-divider-calculator.html","led-resistor-calculator.html","rc-filter-calculator.html","ntc-thermistor-calculator.html","battery-life-calculator.html","crc-calculator.html","can-bit-timing-calculator.html"]) {
  const html = read(f);
  check("landing " + f, html.includes('rel="canonical"') && html.includes('class="card active"') &&
    html.includes("CalcKit Pro") && html.includes("v1.11.0"));
}
const sitemap = read("sitemap.xml");
check("sitemap lists landing pages", sitemap.includes("stm32-timer-calculator.html") && sitemap.includes("rc-filter-calculator.html"));
const share = read("share.js");
check("share.js params+preset", share.includes("applyUrlParams") && share.includes("mcu-calckit-free-preset") && share.includes("shareUrl"));
check("index share+preset UI", index.includes("Copy share link") && index.includes("Free preset (1 slot)") && index.includes('src="share.js"'));
check("modbus/pid share", read("modbus.html").includes('data-tool="modbus"') && read("pid.html").includes('data-tool="pid"'));
check("pricing free preset slot", read("pricing.html").includes("1 free preset slot"));
check("E24 solver UI+logic", index.includes("E24 reverse solver") && index.includes("solveDivider") && index.includes("dv-apply"));
check("divider landing solver", read("voltage-divider-calculator.html").includes("E24 reverse solver"));
check("NTC calculator", index.includes("NTC Thermistor Calculator") && index.includes("calcNtc"));
check("battery calculator", index.includes("Battery Life Calculator") && index.includes("calcBattery"));
check("CRC calculator", index.includes("CRC Calculator") && index.includes("computeCrc"));
check("CAN calculator", index.includes("CAN Bit Timing Calculator") && index.includes("calcCan"));
check("free count copy", !index.includes("6 free calculators"));
check("version consistent", read("VERSION").trim() === "1.11.0" && index.includes("v1.11.0"));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

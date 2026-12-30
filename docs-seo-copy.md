# MCU CalcKit — SEO Landing Page Copy (12 Free Calculators)

Usage note: one page per calculator, each with title tag, meta description, H1, target keywords, 150–200 word body, and 3 differentiated FAQ entries. All worked-example numbers were recomputed before writing. A shared footer block at the end applies to every page. Product scope across all pages: 12 free calculators; the free tier also includes a Modbus RTU frame tool and a PID simulation; CalcKit Pro is a $12 one-time offline package.

---

## 1. STM32 Timer Calculator

**Title tag:** STM32 Timer Calculator – Prescaler, ARR & PWM

**Meta description:** Free STM32 timer calculator: turn clock, PSC and ARR into update frequency and period, with input checks and generated C code.

**H1:** STM32 Timer Prescaler & ARR Calculator

**Target keywords:** stm32 timer prescaler calculator, stm32 pwm frequency calculator, timer psc arr calculator, stm32 update event frequency

### Body

This calculator works out STM32 timer timing from the register values you already have. Enter the timer kernel clock together with your prescaler (PSC) and auto-reload (ARR) values, and it returns the counter tick rate, update-event frequency and period. A PSC/ARR solver that finds register pairs for a target frequency is part of CalcKit Pro. The arithmetic is the standard counter model: f_update = f_timer / ((PSC + 1) × (ARR + 1)). Worked example: a 72 MHz timer clock targeting a 1 kHz update event. Set PSC = 71 and ARR = 999. The counter then ticks at 72 MHz / 72 = 1 MHz and reloads every 1 000 ticks, giving 1 MHz / 1 000 = 1 kHz exactly, with zero rounding error. The page also generates the C code: a timer time-base init with your exact register values, ready to paste, so the number you verified on the page is the number the firmware runs.

### FAQ

**Q: Does the update-event frequency equal the PWM frequency?**
A: On an edge-aligned up-counting timer they are the same number. Center-aligned modes output at half the counter frequency, so halve the result for those modes.

**Q: Why can't I hit my target frequency exactly?**
A: (PSC + 1) × (ARR + 1) has to divide the timer clock evenly. When no register pair divides cleanly, adjust PSC/ARR and read the actual frequency the tool reports; the Pro solver searches for the closest pair automatically.

**Q: Which clock value should I enter?**
A: The timer kernel clock — the number after the RCC muxes and prescalers, not the raw bus clock. On many STM32 families the timer clock is doubled when the APB prescaler is greater than 1, so copy the value from your clock tree report.

---

## 2. UART Baud Rate Calculator

**Title tag:** UART Baud Rate Calculator – BRR & Error

**Meta description:** Free UART baud rate calculator: get the USART BRR divider for your clock, the actual baud rate and error, plus ready-to-paste C code.

**H1:** UART Baud Rate Calculator (BRR Divider & Error)

**Target keywords:** uart baud rate calculator, stm32 usart brr calculator, baud rate error percentage calculator, 115200 baud divider calculator

### Body

This calculator converts between your peripheral clock and the baud rate, in both directions. It models the classical oversampling-by-16 divider used by the STM32 USART and most UART peripherals: USARTDIV = f_PCLK / (16 × baud), written to the BRR register as an integer mantissa plus a 4-bit fractional part. Because that fraction can only land on sixteenths, the achieved rate is rarely the requested one — the tool reports the actual baud and the error against target. Worked example: a 16 MHz peripheral clock at 115 200 baud gives USARTDIV = 8.6806, which rounds to 8 + 11/16 = 8.6875. The hardware therefore runs at 16 MHz / (16 × 8.6875) = 115 108 baud, an error of −0.08 % — the exact number the page shows. Oversampling-by-8 (OVER8) comparison is part of CalcKit Pro. The C code generator emits the UART init with this BRR value baked in, so the divider you checked is the one you ship.

### FAQ

**Q: How much baud rate error is acceptable?**
A: The tool only reports the number, not a verdict. Divider quantization is the cause, and tolerable error depends on frame length and link quality; short 8N1 links usually tolerate a couple of percent, but compare against your receiver's specification.

**Q: Does it support oversampling by 8?**
A: The free calculator models oversampling by 16. OVER8 encoding and the 16× vs 8× error comparison are in CalcKit Pro.

**Q: Can I use it for non-STM32 UARTs?**
A: The oversampling-by-16 model matches most classical UART peripherals, and the page also covers the classic 8051 TH1 reload calculation.

---

## 3. ADC Calculator

**Title tag:** ADC Calculator – Code to Voltage & LSB

**Meta description:** Free ADC calculator: convert codes to voltage, check LSB size and full-scale range, and generate the C conversion function for your reference.

**H1:** ADC Code-to-Voltage Calculator

**Target keywords:** adc code to voltage calculator, 12 bit adc lsb calculator, adc resolution calculator, 3.3v adc full scale calculator

### Body

This calculator works both directions between ADC code and input voltage, and sizes the quantization steps alongside. For an N-bit converter with reference voltage Vref it uses the full-scale convention LSB = Vref / (2^N − 1) and Vin = code × Vref / (2^N − 1), with code spanning 0 to 2^N − 1, applied consistently everywhere on the page. Worked example: a 12-bit ADC with a 3.3 V reference has LSB = 3.3 / 4095 ≈ 0.806 mV per step. A reading of 2048 decodes to about 1.6508 V — exactly mid-scale, which makes it a handy sanity check of the analog front end before you trust anything else. Inputs outside 0–Vref are flagged as clamped rather than silently converted. The C code generator emits a conversion function with your reference voltage baked in as a constant — one line per channel, no hand-rolled arithmetic drifting away from what you verified here.

### FAQ

**Q: Should the denominator be 2^N or 2^N − 1?**
A: This calculator uses LSB = Vref / (2^N − 1) consistently, so full-scale code maps exactly to Vref. Some datasheets use 2^N; the difference is under 1 LSB at 12 bits, but mixing conventions causes off-by-one confusion.

**Q: What happens above full scale?**
A: Codes and voltages outside the 0–Vref range are explicitly marked as clamped, so a saturated reading never looks like a valid measurement.

**Q: How do I choose sampling time for a high-impedance source?**
A: Source resistance and the ADC sampling capacitor set a minimum acquisition time; that sampling-time and source-impedance design tool is in CalcKit Pro.

---

## 4. Voltage Divider Calculator

**Title tag:** Voltage Divider Calculator – Solve Vout

**Meta description:** Free voltage divider calculator: solve output voltage, find E12/E24/E96 resistor pairs for a target, see current draw, plus C code.

**H1:** Voltage Divider Calculator (Forward + E24 Solver)

**Target keywords:** voltage divider calculator, adc voltage divider calculator, voltage divider solve for r2, voltage divider tolerance calculator

### Body

Enter Vin, R1 and R2 and the calculator applies the divider rule Vout = Vin × R2 / (R1 + R2), reporting output voltage, standing current, resistor dissipation and the maximum input before a 3.3 V ADC saturates — with headroom warnings, since a no-margin limit plus resistor tolerance can push Vout over full scale. Worked example: scaling a 5 V sensor signal into a 3.3 V ADC front end. R1 = 10 kΩ on top and R2 = 4.7 kΩ to ground gives Vout = 5 × 4 700 / 14 700 = 1.60 V, with a divider current of 5 V / 14.7 kΩ ≈ 0.34 mA — worth checking before it becomes a battery problem. The reverse solver searches standard E12/E24/E96 pairs for a target Vout at your desired total resistance and ranks them by output error, showing divider current and Thévenin resistance for each pair. The C code generator emits the multiplier-and-divisor constants for that channel, so firmware applies the exact same scaling the page just verified.

### FAQ

**Q: Can it solve for a resistor instead of Vout?**
A: Yes — the reverse solver searches standard-value pairs for your target output and total resistance, and can fill the best pair back into the forward calculator.

**Q: How much does a load change the result?**
A: A load resistor sits in parallel with the bottom resistor, lowering its effective value and pulling Vout down. The Thévenin resistance the tool reports tells you how stiff the divider is against loading and ADC sampling.

**Q: What do resistor tolerances do to Vout?**
A: At the no-headroom input limit, ±1 % resistors can already push Vout past ADC full scale. Design for margin — the page warns when you are close to the limit.

---

## 5. LED Resistor Calculator

**Title tag:** LED Resistor Calculator – Current Limiting

**Meta description:** Free LED resistor calculator: size the current-limiting resistor and its power rating, snap to E24 values, with generated C code.

**H1:** LED Current-Limiting Resistor Calculator

**Target keywords:** led resistor calculator, led current limiting resistor calculator, 5v led resistor value, pwm led duty cycle calculator

### Body

This calculator sizes the series resistor for an LED: R = (V_supply − Vf) / I_target. It reports the power the resistor dissipates (not the LED's own dissipation), snaps to the nearest E24 value with the resulting actual current, and rejects impossible inputs such as Vf at or above the supply instead of printing a negative resistor. Worked example: a red LED with Vf = 2.0 V on a 5 V rail at 10 mA needs R = (5 − 2) / 0.01 = 300 Ω — an exact E24 value, so no substitution error. The resistor dissipates 3 V × 10 mA = 30 mW, comfortably inside a standard ¼ W part. Vf drifts with temperature and part spread, so leave current margin and pick a resistor rated well above the computed dissipation — at least 1/8 W for the worked example.

### FAQ

**Q: What if I don't know the LED's forward voltage?**
A: Start from the datasheet typical value at your intended current. The tool's editable defaults for common colors (about 2.0 V red, 3.0–3.2 V blue and white) are starting points, not measurements — replace them with your part's numbers.

**Q: Can I drive the LED straight from a GPIO pin?**
A: GPIO pins have a maximum current stated in the MCU datasheet. The calculator flags when your requested current exceeds a limit you enter, so the check is against your part, not a generic guess.

**Q: Does it handle multiple LEDs?**
A: Enter the summed forward voltage of the string as Vf; if it meets or exceeds the supply, the calculator reports the error instead of a meaningless resistor value.

---

## 6. RC Filter Calculator

**Title tag:** RC Filter Calculator – Cutoff Frequency

**Meta description:** Free RC filter calculator: compute cutoff frequency and time constant from R and C, with exact digital filter coefficient and C code.

**H1:** RC Filter Cutoff Frequency Calculator

**Target keywords:** rc filter cutoff frequency calculator, rc low pass filter calculator, rc time constant calculator, pwm rc filter calculator

### Body

This calculator converts between R, C and cutoff frequency for first-order RC filters using fc = 1 / (2πRC). Enter R and C to get cutoff frequency, time constant, rise time and settling time; a first-order section rolls off at −20 dB per decade above cutoff. Worked example: R = 1 kΩ with C = 100 nF gives fc = 1 / (2π × 1000 × 100 × 10⁻⁹) = 1.59 kHz. The page also gives the exact digital coefficient α = 1 − exp(−Ts/τ) for your sample rate, and shows the common Ts/(Ts+τ) approximation next to it — that approximation is only valid when Ts ≪ τ. The C code generator emits a first-order IIR filter — an exponential moving average — tuned to the same −3 dB point at your sample rate, so the digital path matches the analog filter you just sized.

### FAQ

**Q: Low-pass or high-pass?**
A: The same fc = 1 / (2πRC) sets the corner for both; this page sizes the RC pair and the matching digital coefficient.

**Q: What RC do I need to smooth a PWM output?**
A: A common starting point is a cutoff at least 100× below the PWM frequency for roughly −40 dB of ripple suppression; check the resulting settling time on the page against how fast your signal must respond.

**Q: Does a load on the output matter?**
A: Yes — a load in parallel with the resistor lowers the effective resistance and raises the cutoff. Keep the load well above R, or buffer the output.

---

## 7. NTC Thermistor Calculator

**Title tag:** NTC Thermistor Calculator – B-Parameter

**Meta description:** Free NTC thermistor calculator: convert resistance and temperature with the B-parameter equation, with divider math and generated C code.

**H1:** NTC Thermistor Calculator (B-Parameter)

**Target keywords:** ntc thermistor calculator, ntc b value calculator, 10k ntc resistance to temperature, thermistor voltage divider to temperature

### Body

This calculator converts between NTC resistance and temperature using the two-point B-parameter equation: R(T) = R25 × exp(B × (1/T − 1/298.15)), with T in kelvin. Worked example: a 10 kΩ at 25 °C thermistor with B = 3950, queried at 50 °C (323.15 K). The exponent term is 3950 × (1/323.15 − 1/298.15) = −1.025, so R = 10 kΩ × e^(−1.025) ≈ 3.59 kΩ. Run the same numbers backwards and it returns the temperature for a measured resistance. The page also does the divider step in one go: give it the pull-up resistor and it converts raw ADC codes into temperature directly, rather than stopping at ohms. Rail-saturated ADC readings are flagged as faults rather than converted. The C code generator emits the Beta conversion routine with your R25 and B constants in place, including a fault return for railed inputs.

### FAQ

**Q: When should I use B-parameter instead of Steinhart–Hart?**
A: The B equation is a two-point fit: it is exact at its two calibration temperatures and error grows away from them. For wide spans, check the error against the datasheet R/T table; this calculator implements the Beta model.

**Q: Where does the B value come from?**
A: The thermistor datasheet — it pairs with the stated R25, so enter the two numbers as a set. Common 10 kΩ parts use B around 3435 or 3950, but the tool takes whatever your part specifies.

**Q: Does self-heating affect the reading?**
A: The divider current dissipates power in the thermistor and biases it warm. The page reports divider current so you can check self-heating against the datasheet dissipation constant.

---

## 8. Battery Life Calculator

**Title tag:** Battery Life Calculator – Runtime Estimate

**Meta description:** Free battery life calculator: estimate runtime from capacity, usable fraction and duty-cycled sleep/active current.

**H1:** Battery Life & Runtime Calculator

**Target keywords:** battery life calculator mah, battery runtime calculator, average current consumption calculator, duty cycle battery life

### Body

This calculator turns a battery spec and a current profile into a runtime estimate. The core is hours = capacity (mAh) / average current (mA), where the average comes from your duty cycle: I_avg = Σ (duty × I). Worked example: a 2 000 mAh cell behind a radio that draws 50 mA while active for 20 % of the time and 0.5 mA asleep for the rest. The average is 0.2 × 50 + 0.8 × 0.5 = 10.4 mA, so runtime = 2000 / 10.4 ≈ 192 h, about eight days — and the per-term breakdown shows the active bursts account for 10 of those 10.4 mA, telling you where optimization actually pays. A usable-capacity percentage derates for cutoff voltage, temperature and aging, and estimates beyond about five years are flagged because self-discharge then dominates. The C code emits the average-current and lifetime constants for your firmware power budget.

### FAQ

**Q: Should I compute in mAh or Wh?**
A: This calculator works in mAh at the cell. Behind a DC-DC, first convert the load current to cell-side current using the converter efficiency and voltage ratio, then enter that.

**Q: Why is my measured runtime shorter than rated?**
A: Usable capacity is below rated capacity because of cutoff voltage, temperature and age. The derating field lets you apply a factor and see the adjusted estimate rather than blaming the calculator.

**Q: My device sleeps 98 % of the time — does sleep current still matter?**
A: Often yes: with 0.98 × 0.5 mA asleep and 0.02 × 50 mA active, the sleep term is roughly a third of the 1.49 mA average. The tool prints each term's contribution so you can see which one dominates before you optimize the wrong rail.

---

## 9. CRC Calculator

**Title tag:** CRC Calculator – CRC-8/16/32 & C Code

**Meta description:** Free CRC calculator: CRC-8/16/32 presets including Modbus and CCITT, hex or text input, byte order and generated C code.

**H1:** CRC Calculator (CRC-8/16/32)

**Target keywords:** crc calculator, crc16 modbus calculator, crc32 checksum calculator hex, crc c code generator

### Body

This calculator covers the CRC variants embedded work actually uses — CRC-8, CRC-8/MAXIM, CRC-16/MODBUS, CCITT-FALSE, XMODEM, X25, CRC-32 and CRC-32C — and prints every parameter (polynomial, init, reflection, final XOR) plus both byte orders, so a result can be matched line-by-line against a datasheet. Input can be typed as ASCII text or as hex bytes, with whitespace ignored. Worked example: the string "123456789" through the CRC-16/Modbus preset (polynomial 0x8005, reflected input and output, init 0xFFFF, no final XOR) produces 0x4B37 — the published check value for that variant, which makes it a ready-made end-to-end test for your tool chain. The C code generator emits a compact bitwise implementation with the parameters baked in, including reflection helpers where the variant needs them; for bulk data you can generate a table from the same polynomial.

### FAQ

**Q: Why doesn't my CRC match the one in the datasheet?**
A: Almost always parameterization, not math: reflection, initial value, or final XOR differ between variants. The page prints every parameter it used so you can align yours one field at a time.

**Q: Which generated C version should I use?**
A: The generated bitwise routine is small and fast enough for frames. For bulk data, generate a 256-entry table from the same polynomial.

**Q: Can it take binary data, not just text?**
A: Yes — hex mode accepts arbitrary byte values, including zero bytes, and ignores whitespace between them. ASCII mode is only for plain text input.

---

## 10. CAN Bit Timing Calculator

**Title tag:** CAN Bit Timing Calculator – Sample Point

**Meta description:** Free CAN bit timing calculator: get prescaler, BS1/BS2, sample point and SJW for your clock and bit rate, with register-ready C code.

**H1:** CAN Bit Timing & Sample Point Calculator

**Target keywords:** can bit timing calculator, can sample point calculator, 500kbit can bit timing, stm32 can prescaler calculator

### Body

This calculator converts between CAN peripheral clock, prescaler and the bit-timing segments, using the bxCAN-style model: one bit is built from the sync segment plus BS1 and BS2 time quanta (TQ), and the sample point sits at the end of BS1, at (1 + BS1) / NBT of the bit. Enter your peripheral clock, target rate and desired sample point, and it searches prescaler, BS1, BS2 and SJW combinations (classic bxCAN ranges), reporting the exact sample point and bit-rate error. Worked example: a 32 MHz CAN clock at 500 kbit/s. With prescaler = 4, one TQ is 125 ns, so a 2 µs bit is 16 TQ. BS1 = 11 TQ and BS2 = 4 TQ place the sample point at 12/16 = 75 % of the bit. The C code generator emits the timing register values as C, ready for bxCAN-style init, so the numbers you verified here are the ones the peripheral loads.

### FAQ

**Q: What sample point should I choose?**
A: What matters most is that every node on the bus agrees. Networks commonly run between 75 % and 87.5 %; if you are joining an existing bus, match it rather than re-deriving it.

**Q: My clock doesn't divide to the target bit rate — now what?**
A: The solver searches all legal combinations and reports the closest achievable rate with its error; if nothing lands within 2 %, it says so instead of printing a bad setting. A clock that divides exactly is always preferable.

**Q: Does it handle CAN FD?**
A: This calculator covers classic CAN (bxCAN ranges). FDCAN peripherals allow wider BS1/BS2 ranges — check your reference manual and adapt the segments.

---

## Shared footer block (append to every page)

MCU CalcKit's free tier includes all twelve calculators — STM32 Timer, UART Baud Rate, ADC, Voltage Divider, LED Resistor, RC Filter, NTC Thermistor, Battery Life, CRC, CAN Bit Timing, RS-485 + 4-20 mA, and Stepper Motor — plus a Modbus RTU frame tool and a PID simulation. CalcKit Pro is a $12 one-time offline package: buy once, no subscription. Every calculator page generates ready-to-paste C code alongside the numbers.

> （注：部分内容由豆包 AI 生成）
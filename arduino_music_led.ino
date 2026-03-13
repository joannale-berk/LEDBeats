/**
 * LEDBeats — 3 Single LEDs + 2-channel RGB (Purple/Magenta)
 * ──────────────────────────────────────────────────────────
 * PINS:
 *   D9  → Red LED    (beat / kick)
 *   D10 → Blue LED   (bass)
 *   D5  → Green LED  (mids)
 *   D6  → RGB Blue leg  (purple/magenta)
 *   D8  → RGB Red leg   (purple/magenta) — digital only
 *
 * PROTOCOL (115200 baud, newline terminated):
 *   L1<0-255>,L2<0-255>,L3<0-255>,RR<0-255>,RB<0-255>\n
 *   L1=Red, L2=Blue, L3=Green, RR=RGB Red, RB=RGB Blue
 *
 * TEST in Serial Monitor (115200 baud, Newline):
 *   L10,L20,L30,RR255,RB255   → magenta/purple full on
 *   L10,L20,L30,RR255,RB0     → RGB red only
 *   L10,L20,L30,RR0,RB255     → RGB blue only
 *   L10,L20,L30,RR0,RB0       → all off
 */

const int PIN_RED   = 9;   // PWM
const int PIN_BLUE  = 10;  // PWM
const int PIN_GREEN = 5;   // PWM
const int PIN_RGB_R = 8;   // DIGITAL only (no PWM on D8)
const int PIN_RGB_B = 6;   // PWM

const int MAX_LEN = 40;
char buf[MAX_LEN + 1];
int  pos = 0;

void setup() {
  Serial.begin(115200);
  pinMode(PIN_RED,   OUTPUT);
  pinMode(PIN_BLUE,  OUTPUT);
  pinMode(PIN_GREEN, OUTPUT);
  pinMode(PIN_RGB_R, OUTPUT);
  pinMode(PIN_RGB_B, OUTPUT);
  analogWrite(PIN_RED,   0);
  analogWrite(PIN_BLUE,  0);
  analogWrite(PIN_GREEN, 0);
  digitalWrite(PIN_RGB_R, LOW);
  analogWrite(PIN_RGB_B,  0);
  Serial.println("LEDBeats Ready — 3LED + RGB Purple");
}

void loop() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') {
      buf[pos] = '\0';
      if (pos > 0) parseLine(buf);
      pos = 0;
    } else {
      if (pos < MAX_LEN) buf[pos++] = c;
      else pos = 0;
    }
  }
}

void parseLine(const char* line) {
  int l1=-1, l2=-1, l3=-1, rr=-1, rb=-1;
  int matched = sscanf(line, "L1%d,L2%d,L3%d,RR%d,RB%d", &l1, &l2, &l3, &rr, &rb);
  if (matched == 5 && l1 >= 0) {
    analogWrite(PIN_RED,   constrain(l1, 0, 255));
    analogWrite(PIN_BLUE,  constrain(l2, 0, 255));
    analogWrite(PIN_GREEN, constrain(l3, 0, 255));
    // D8 is digital only — on if > 64
    digitalWrite(PIN_RGB_R, constrain(rr, 0, 255) > 64 ? HIGH : LOW);
    analogWrite(PIN_RGB_B,  constrain(rb, 0, 255));
  }
}

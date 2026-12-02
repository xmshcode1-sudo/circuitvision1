# CircuitVision compile service: Arduino sketch -> Uno firmware (.hex) with a real avr-gcc.
# Deployed as its OWN Vercel project (root directory tools/compile-service).
FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends gcc-avr g++-avr binutils-avr avr-libc git ca-certificates \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /opt/arduino
# Official Arduino AVR core and the libraries students expect (pinned tags).
RUN git clone --depth 1 --branch 1.8.6 https://github.com/arduino/ArduinoCore-avr.git core \
 && for l in Servo:1.2.2 LiquidCrystal:1.0.7 Stepper:1.1.3 SD:1.3.0; do n=${l%%:*}; v=${l##*:}; git clone --depth 1 --branch $v https://github.com/arduino-libraries/$n.git libs-$n || true; done \
 && git clone --depth 1 --branch 1.4.6 https://github.com/adafruit/DHT-sensor-library.git libs-DHT \
 && git clone --depth 1 --branch 1.11.9 https://github.com/adafruit/Adafruit_Sensor.git libs-Adafruit_Sensor \
 && git clone --depth 1 --branch 1.1.1 https://github.com/adafruit/Adafruit_BusIO.git libs-Adafruit_BusIO \
 && git clone --depth 1 --branch 1.12.1 https://github.com/adafruit/Adafruit-GFX-Library.git libs-Adafruit_GFX \
 && git clone --depth 1 --branch 2.5.9 https://github.com/adafruit/Adafruit_SSD1306.git libs-Adafruit_SSD1306 \
 && git clone --depth 1 --branch 1.0.8 https://github.com/arduino-libraries/Keypad.git libs-Keypad || true
WORKDIR /app
COPY server.js .
ENV PORT=80
EXPOSE 80
CMD ["node", "server.js"]

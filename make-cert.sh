#!/bin/sh
# Creates a self-signed certificate so phones on the same Wi-Fi can use the microphone (HTTPS required).
mkdir -p certs
IP=$(ipconfig getifaddr en0 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}')
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -keyout certs/key.pem -out certs/cert.pem \
  -subj "/CN=here-is-your-bus" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1${IP:+,IP:$IP}"
echo "Open https://${IP:-<your-LAN-IP>}:3443 on your phone (accept the certificate warning)."

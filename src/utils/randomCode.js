const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateRandomCode(prefix = "PROMO", length = 8) {
  let value = "";
  for (let index = 0; index < length; index += 1) {
    value += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return `${prefix}-${value}`;
}

module.exports = { generateRandomCode };

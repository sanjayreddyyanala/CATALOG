const fs = require('fs');

// Read JSON input
const data = JSON.parse(fs.readFileSync('input2.json', 'utf-8'));

// Helper to convert a string number in arbitrary base to BigInt
function parseBigInt(valueStr, base) {
  const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
  let result = 0n;
  const bigBase = BigInt(base);

  for (const char of valueStr.toLowerCase()) {
    const digit = BigInt(chars.indexOf(char));
    if (digit < 0n || digit >= bigBase) {
      throw new Error(`Invalid digit '${char}' for base ${base}`);
    }
    result = result * bigBase + digit;
  }
  return result;
}

// Rational number class for exact fraction arithmetic using BigInt
class Rational {
  constructor(numerator, denominator = 1n) {
    if (denominator === 0n) throw new Error('Denominator cannot be zero');
    this.n = numerator;
    this.d = denominator;
    this.normalize();
  }

  // Normalize the fraction to keep denominator positive and gcd reduced
  normalize() {
    if (this.d < 0n) {
      this.n = -this.n;
      this.d = -this.d;
    }
    const g = gcd(this.n < 0n ? -this.n : this.n, this.d);
    this.n /= g;
    this.d /= g;
  }

  add(other) {
    const numerator = this.n * other.d + other.n * this.d;
    const denominator = this.d * other.d;
    return new Rational(numerator, denominator);
  }

  multiply(other) {
    return new Rational(this.n * other.n, this.d * other.d);
  }

  divide(other) {
    if (other.n === 0n) throw new Error('Division by zero');
    return new Rational(this.n * other.d, this.d * other.n);
  }

  toString() {
    if (this.d === 1n) return this.n.toString();
    return `${this.n.toString()}/${this.d.toString()}`;
  }

  toIntegerIfPossible() {
    if (this.d === 1n) return this.n;
    throw new Error(`Fraction is not an integer: ${this.toString()}`);
  }
}

// Euclid's algorithm for gcd
function gcd(a, b) {
  while (b !== 0n) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

// Decode input points from JSON to array of [x: BigInt, y: BigInt]
function decodePointsBigInt(data) {
  const points = [];
  for (const key in data) {
    if (key !== 'keys') {
      const x = BigInt(key);
      const base = parseInt(data[key]['base']);
      const yValue = parseBigInt(data[key]['value'], base);
      points.push([x, yValue]);
    }
  }
  return points;
}

// Lagrange interpolation at x=0 to find constant term using rational arithmetic
function lagrangeConstantRational(points) {
  let result = new Rational(0n, 1n);
  const n = points.length;

  for (let i = 0; i < n; i++) {
    let numerator = new Rational(1n, 1n);
    let denominator = new Rational(1n, 1n);

    for (let j = 0; j < n; j++) {
      if (i !== j) {
        numerator = numerator.multiply(new Rational(-points[j][0], 1n));              // (0 - x_j)
        denominator = denominator.multiply(new Rational(points[i][0] - points[j][0], 1n));  // (x_i - x_j)
      }
    }

    const term = new Rational(points[i][1], 1n).multiply(numerator).divide(denominator);
    result = result.add(term);
  }

  return result;
}

// Main execution
try {
  const points = decodePointsBigInt(data);
  const constantTerm = lagrangeConstantRational(points);
  
  // Try to convert to integer if denominator is 1 else provide fraction
  try {
    const intResult = constantTerm.toIntegerIfPossible();
    console.log('Constant term c (integer):', intResult.toString());
  } catch {
    console.log('Constant term c (fraction):', constantTerm.toString());
  }
} catch (error) {
  console.error('Error:', error.message);
}

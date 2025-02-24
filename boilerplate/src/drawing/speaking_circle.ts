
// Define viseme shapes (values can be adjusted for realism)
let visemes = {
  A: {width: 80, height: 60},  // Open wide
  O: {width: 50, height: 50},  // Round mouth
  M: {width: 20, height: 10},  // Closed lips (M, P, B)
  S: {width: 30, height: 20},  // Slightly open, narrow for sibilants
};

// Interpolate between visemes based on frequency bands
function getMouthShape(frequencySet: number[]): { width: number, height: number } {
  let lowFreq = avg(frequencySet.slice(0, 512));         // Low frequencies
  let midFreq = avg(frequencySet.slice(512, 1536));      // Mid frequencies
  let highFreq = avg(frequencySet.slice(1536, 2048));    // High frequencies

  // Map to core visemes: Open mouth (A), closed lips (M), sibilants (S)
  let mouthShape = {
    width: 0,
    height: 0
  };

  // Blend between A and O for low frequency (open vowel sounds)
  if (lowFreq > 0.3) {
    mouthShape.width = lerp(visemes.A.width, visemes.O.width, lowFreq);
    mouthShape.height = lerp(visemes.A.height, visemes.O.height, lowFreq);
  }

  // Blend between M and S for mid frequencies (lip movements for consonants)
  if (midFreq > 0.2) {
    mouthShape.width = lerp(visemes.M.width, visemes.S.width, midFreq);
    mouthShape.height = lerp(visemes.M.height, visemes.S.height, midFreq);
  }

  // Fine detail for high frequencies (sibilants, SH, T sounds)
  if (highFreq > 0.1) {
    mouthShape.width -= map(highFreq, 0, 1, 0, 10);  // Narrow the mouth
    mouthShape.height -= map(highFreq, 0, 1, 0, 5);  // Flatten for precision
  }

  return mouthShape;
}

// Lerp function for smooth interpolation
function lerp(start: number, stop: number, amt: number): number {
  return start + (stop - start) * amt;
}

// Draw the mouth based on the shape
function drawMouth(x: number, y: number, mouthShape: { width: number, height: number }): void {
  let w = mouthShape.width;
  let h = mouthShape.height;

  // Draw mouth using ellipses for simplicity, or curves for more realism
  console.log(`Drawing ellipse at (${x}, ${y}) with width: ${w} and height: ${h}`);
  // Here, you'd use an actual drawing library or p5.js to draw the ellipse
}

// Helper function to calculate the average of an array
function avg(arr: number[]): number {
  let sum = arr.reduce((a, b) => a + b, 0);
  return sum / arr.length;
}

// Map function to scale values from one range to another
function map(value: number, start1: number, stop1: number, start2: number, stop2: number): number {
  return start2 + (stop2 - start2) * ((value - start1) / (stop1 - start1));
}

// Example usage in an animation loop
function animateMouth(frequencySet: number[]): void {
  let mouthShape = getMouthShape(frequencySet);
  drawMouth(200, 300, mouthShape);
}

// Example frequency set
let frequencySet = new Array(2048).fill(0).map(() => Math.random());  // Random frequencies for testing

// Animate the mouth with the test frequency set
animateMouth(frequencySet);

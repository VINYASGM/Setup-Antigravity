#!/usr/bin/env node
/**
 * knowledge-injector.js
 * Antigravity PreInvocation Lifecycle Hook Handler
 *
 * Debounced per official Antigravity hooks specification:
 * - Only injects on invocationNum === 0 (start of a user turn) to prevent
 *   context overload across multi-step tool-call loops.
 * - Uses systemMessage ({ systemMessage: { systemMessage: "..." } }) instead
 *   of deprecated ephemeralMessage.
 */

const fs = require('fs');
const path = require('path');

function main() {
  let inputBuffer = '';

  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    inputBuffer += chunk;
  });

  process.stdin.on('end', () => {
    try {
      const payload = inputBuffer.trim() ? JSON.parse(inputBuffer) : {};
      // Fire once at turn start only; skip follow-up tool-result invocations
      if (typeof payload.invocationNum === 'number' && payload.invocationNum > 0) {
        process.stdout.write(JSON.stringify({ injectSteps: [] }));
        return;
      }

      const graphPath = path.resolve(__dirname, '..', 'graph.json');
      const adrPath = path.resolve(__dirname, '..', '..', 'docs', 'adr');

      const sources = [];
      if (fs.existsSync(graphPath)) sources.push('.antigravity/graph.json');
      if (fs.existsSync(adrPath)) sources.push('docs/adr/');

      if (sources.length === 0) {
        process.stdout.write(JSON.stringify({ injectSteps: [] }));
        return;
      }

      const message = `Knowledge sources active: ${sources.join(', ')}. Inspect real graph nodes before declaring dependencies.`;

      process.stdout.write(JSON.stringify({
        injectSteps: [
          {
            systemMessage: {
              systemMessage: message
            }
          }
        ]
      }));
    } catch {
      process.stdout.write(JSON.stringify({ injectSteps: [] }));
    }
  });
}

main();

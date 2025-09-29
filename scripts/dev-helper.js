#!/usr/bin/env node

/**
 * Development helper script for BookMyTurf Backend
 * Usage: node scripts/dev-helper.js [command]
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const commands = {
    setup: () => {
        console.log('🚀 Setting up development environment...');

        // Check if .env exists
        if (!fs.existsSync('.env')) {
            console.log('📄 Creating .env file from .env.example...');
            fs.copyFileSync('.env.example', '.env');
            console.log('✅ Please update .env with your configuration');
        }

        // Install dependencies
        console.log('📦 Installing dependencies...');
        execSync('npm install', { stdio: 'inherit' });

        console.log('✅ Development environment setup complete!');
        console.log('💡 Run "npm run dev" to start the development server');
    },

    clean: () => {
        console.log('🧹 Cleaning up...');

        // Remove build artifacts
        ['dist', 'coverage', 'node_modules/.cache'].forEach(dir => {
            if (fs.existsSync(dir)) {
                console.log(`🗑️  Removing ${dir}`);
                fs.rmSync(dir, { recursive: true, force: true });
            }
        });

        console.log('✅ Cleanup complete!');
    },

    reset: () => {
        console.log('🔄 Resetting development environment...');
        commands.clean();
        commands.setup();
    },

    help: () => {
        console.log(`
🏟️  BookMyTurf Backend - Development Helper

Available commands:
  setup  - Set up development environment
  clean  - Clean build artifacts and cache
  reset  - Clean and setup environment
  help   - Show this help message

Usage:
  node scripts/dev-helper.js [command]
  npm run dev:help
    `);
    }
};

const command = process.argv[2] || 'help';

if (commands[command]) {
    commands[command]();
} else {
    console.error(`❌ Unknown command: ${command}`);
    commands.help();
    process.exit(1);
}
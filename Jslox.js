import fs from 'node:fs';
import readline from 'node:readline';

console.log("Hello Scanner");

function Lox () {
    this.hadError = false;
}

Lox.prototype.main = function (args) {
    if(args.length > 1) {
        console.log("Usage: jlox [script]");
        process.exit(64);
    } else if (args.length == 1) {
        this.runFile(args[0]);
    } else {
        this.runPrompt();
    }
}

Lox.prototype.runFile = function (path) {
    try {
        const bytes = fs.readFile(path, 'utf-8');
        this.run(bytes);
        if (this.hadError) process.exit(65);
    } catch (error) {
        console.error("Could not read file: ", path);
        process.exit(65);        
    }
}

Lox.prototype.runPrompt = function () {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: '> '
    });

    rl.prompt();

    rl.on('line', (line) => {
        this.run(line);        
        rl.prompt();
    }).on('close', () => {
        process.exit(0);
    });
}

Lox.prototype.run = function (source) {
    const scanner = new Scanner(source);
    const tokens = Scanner.scanTokens();
    console.log("Scanned tokens: ", tokens);
}

Lox.prototype.error = function (line, message) {
    this.report(line, "", message);
    this.report = function (line, where, message) {
        console.error(`[line ${line}] Error${where}: ${message}`);
        this.hadError = true;
    }
}

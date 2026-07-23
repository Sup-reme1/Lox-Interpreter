import Lox from 'jslox';
import Token from 'token';

function Scanner (source) {
    this.source = source;
    this.token = [];

    this.start = 0;
    this.current = 0;
    this.line = 1;    
}

Scanner.prototype.scanTokens = function () {
    while(!this.isAtEnd()) {
        start = current;
        this.scanToken();
    }

    this.token.push(new Token(EOF, "", null, line));
    return this.token;

}

Scanner.prototype.isAtEnd = function () {
    return this.current >= this.source.length;
}

Scanner.prototype.scanToken = function () {
    var c = this.advance();
    switch (c) {
        case '(': this.addToken(LEFT_PAREN); break;
        case ')': this.addToken(RIGHT_PAREN); break;
        case '{': this.addToken(LEFT_BRACE); break;
        case '}': this.addToken(RIGHT_BRACE); break;
        case ',': this.addToken(COMMA); break;
        case '.': this.addToken(DOT); break;
        case '-': this.addToken(MINUS); break;
        case '+': this.addToken(PLUS); break;
        case ';': this.addToken(SEMICOLON); break;
        case '*': this.addToken(STAR); break; 

        // Operators
        case '!':
            this.addToken(match('=') ? BANG_EQUAL : BANG);
            break;
        case '=':
            this.addToken(match('=') ? EQUAL_EQUAL : EQUAL);
            break;
        case '<':
            this.addToken(match('=') ? LESS_EQUAL : LESS);
            break;
        case '>':
            this.addToken(match('=') ? GREATER_EQUAL : GREATER);
            break;

        // Division an Comment
        case '/':
            if (this.match('/')) {
                // A comment goes until the end of the line.
                while (this.peek() != '\n' && !this.isAtEnd()) this.advance();
            } else {
                this.addToken(SLASH);
            }
            break;
        
        // Handling spaces
        case ' ':
        case '\r':
        case '\t':
            // Ignore whitespace.
            break;
        case '\n':
            line++;
            break;
        
        // String literals
        case '"': this.string(); break;


        default:
            Lox.error(this.line, "Unexpected character.");
            break;
    }
}

Scanner.prototype.advance= function () {
    return this.source[this.current++];
}

Scanner.prototype.addToken= function (type, literal) {
    var text = this.source.substring(this.start, this.current);
    this.token.push(new Token(type, text, literal, line));
}

Scanner.prototype.match= function (character) {
    if(this.isAtEnd()) return false
    if(this.source[this.current] != character) return false
    this.current++;
    return true;
}

Scanner.prototype.peek= function () {
    if(this.isAtEnd()) return '\0';
    return this.source[this.current];
}
Scanner.prototype.string= function () {
    while (this.peek() != '"' && !this.isAtEnd()) {
      if (this.peek() == '\n') this.line++;
      this.advance();
    }

    if (this.isAtEnd()) {
      Lox.error(this.line, "Unterminated string.");
      return;
    }

    // The closing ".
    this.advance();

    // Trim the surrounding quotes.
    var value = this.source.substring(this.start + 1, this.current - 1);
    this.addToken(STRING, value);
}

// To contine from no literals
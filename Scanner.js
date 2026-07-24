import Lox from 'jslox';
import Token from 'token';

function Scanner (source) {
    this.source = source;
    this.token = [];

    this.start = 0;
    this.current = 0;
    this.line = 1;    
    this.keywords = new Map();

    this.keywords.put("and",    AND);
    this.keywords.put("class",  CLASS);
    this.keywords.put("else",   ELSE);
    this.keywords.put("false",  FALSE);
    this.keywords.put("for",    FOR);
    this.keywords.put("fun",    FUN);
    this.keywords.put("if",     IF);
    this.keywords.put("nil",    NIL);
    this.keywords.put("or",     OR);
    this.keywords.put("print",  PRINT);
    this.keywords.put("return", RETURN);
    this.keywords.put("super",  SUPER);
    this.keywords.put("this",   THIS);
    this.keywords.put("true",   TRUE);
    this.keywords.put("var",    VAR);
    this.keywords.put("while",  WHILE);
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
        case '(': this.addToken(Token.type.LEFT_PAREN); break;
        case ')': this.addToken(Token.type.RIGHT_PAREN); break;
        case '{': this.addToken(Token.type.LEFT_BRACE); break;
        case '}': this.addToken(Token.type.RIGHT_BRACE); break;
        case ',': this.addToken(Token.type.COMMA); break;
        case '.': this.addToken(Token.type.DOT); break;
        case '-': this.addToken(Token.type.MINUS); break;
        case '+': this.addToken(Token.type.PLUS); break;
        case ';': this.addToken(Token.type.SEMICOLON); break;
        case '*': this.addToken(Token.type.STAR); break; 

        // Operators
        case '!':
            this.addToken(match('=') ? Token.type.BANG_EQUAL : Token.type.BANG);
            break;
        case '=':
            this.addToken(match('=') ? Token.type.EQUAL_EQUAL : Token.type.EQUAL);
            break;
        case '<':
            this.addToken(match('=') ? Token.type.LESS_EQUAL : Token.type.LESS);
            break;
        case '>':
            this.addToken(match('=') ? Token.type.GREATER_EQUAL : Token.type.GREATER);
            break;

        // Division an Comment
        case '/':
            if (this.match('/')) {
                // A comment goes until the end of the line.
                while (this.peek() != '\n' && !this.isAtEnd()) this.advance();
            } else {
                this.addToken(Token.type.SLASH);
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
            if (this.isDigit(c)) {
                this.number();
            } else if (this.isAlpha(c)) {
                this.identifier()
            } else {
                Lox.error(line, "Unexpected character.");
            }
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
Scanner.prototype.peekNext = function () {
    if(this.current + 1 >= this.source.length()) return '\0';
    return this.source[this.current + 1];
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
    this.addToken(Token.type.STRING, value);
}
Scanner.prototype.number= function () {
    while (this.isDigit(this.peek())) this.advance();

    // Look for a fractional part.
    if (this.peek() == '.' && this.isDigit(this.peekNext())) {
      // Consume the "."
      this.advance();

      while (this.isDigit(peek())) this.advance();
    }
    
    var value = this.source.substring(this.start, this.current);
    this.addToken(Token.type.NUMBER, value);
}

Scanner.prototype.identifier = function () {
    while (this.isAlphaNumeric(this.peek())) this.advance();
    var value = this.source.substring(this.start, this.current);
    var type = this.keywords.get(value)
    if (type == null) type = Token.type.IDENTIFIER;
    this.addToken(type);
}
Scanner.prototype.isAlpha = function (c) {
    return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c == '_';
}
Scanner.prototype.isDigit= function () {
    return c >= '0' && c <= '9';
}
Scanner.prototype.isAlphaNumeric = function (c) {
    return this.isAlpha(c) || this.isDigit(c);
}

// Minimal JSON reader for the content tables. Objects keep key order, which the
// sim depends on (the original iterates `Object.entries` of map definitions).
#pragma once

#include <cstdio>
#include <cstdlib>

#include <cmath>
#include <cstdlib>
#include <memory>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

namespace sentinel::json {

struct Value {
	enum Type { NUL, BOOL, NUM, STR, ARR, OBJ } type = NUL;
	bool b = false;
	double n = 0;
	std::string s;
	std::vector<Value> arr;
	std::vector<std::pair<std::string, Value>> obj;

	const Value *get(const std::string &k) const {
		for (const auto &p : obj)
			if (p.first == k) return &p.second;
		return nullptr;
	}
	const Value &operator[](const std::string &k) const {
		static const Value nul;
		const Value *v = get(k);
		return v ? *v : nul;
	}
	bool has(const std::string &k) const { return get(k) != nullptr; }
	bool is_null() const { return type == NUL; }
	// Number or NaN when absent (NaN stands for `undefined` throughout the sim).
	double num(double fallback = NAN) const { return type == NUM ? n : type == BOOL ? (b ? 1 : 0) : fallback; }
	std::string str(const std::string &fallback = "") const { return type == STR ? s : fallback; }
	bool truthy() const {
		switch (type) {
			case BOOL: return b;
			case NUM: return n != 0 && !std::isnan(n);
			case STR: return !s.empty();
			case ARR: case OBJ: return true;
			default: return false;
		}
	}
};

class Parser {
public:
	explicit Parser(const std::string &t) : s(t) {}
	Value parse() {
		Value v = value();
		ws();
		if (i != s.size()) fail("trailing data");
		return v;
	}

private:
	const std::string &s;
	size_t i = 0;

	[[noreturn]] void fail(const char *m) {
#if defined(__cpp_exceptions)
		throw std::runtime_error(std::string("json: ") + m + " at " + std::to_string(i));
#else
		std::fprintf(stderr, "json: %s at %zu\n", m, size_t(i));
		std::abort();
#endif
	}
	void ws() { while (i < s.size() && (s[i] == ' ' || s[i] == '\n' || s[i] == '\r' || s[i] == '\t')) i++; }
	Value value() {
		ws();
		if (i >= s.size()) fail("eof");
		const char c = s[i];
		Value v;
		if (c == '{') {
			v.type = Value::OBJ;
			i++;
			ws();
			if (s[i] == '}') { i++; return v; }
			while (true) {
				ws();
				std::string k = string();
				ws();
				if (s[i++] != ':') fail("expected :");
				v.obj.emplace_back(std::move(k), value());
				ws();
				if (s[i] == ',') { i++; continue; }
				if (s[i] == '}') { i++; return v; }
				fail("expected , or }");
			}
		}
		if (c == '[') {
			v.type = Value::ARR;
			i++;
			ws();
			if (s[i] == ']') { i++; return v; }
			while (true) {
				v.arr.push_back(value());
				ws();
				if (s[i] == ',') { i++; continue; }
				if (s[i] == ']') { i++; return v; }
				fail("expected , or ]");
			}
		}
		if (c == '"') { v.type = Value::STR; v.s = string(); return v; }
		if (s.compare(i, 4, "true") == 0) { i += 4; v.type = Value::BOOL; v.b = true; return v; }
		if (s.compare(i, 5, "false") == 0) { i += 5; v.type = Value::BOOL; return v; }
		if (s.compare(i, 4, "null") == 0) { i += 4; return v; }
		char *end = nullptr;
		v.n = std::strtod(s.c_str() + i, &end);
		if (end == s.c_str() + i) fail("bad value");
		i = size_t(end - s.c_str());
		v.type = Value::NUM;
		return v;
	}
	void utf8(std::string &o, unsigned cp) {
		if (cp < 0x80) o += char(cp);
		else if (cp < 0x800) { o += char(0xC0 | (cp >> 6)); o += char(0x80 | (cp & 63)); }
		else if (cp < 0x10000) { o += char(0xE0 | (cp >> 12)); o += char(0x80 | ((cp >> 6) & 63)); o += char(0x80 | (cp & 63)); }
		else { o += char(0xF0 | (cp >> 18)); o += char(0x80 | ((cp >> 12) & 63)); o += char(0x80 | ((cp >> 6) & 63)); o += char(0x80 | (cp & 63)); }
	}
	std::string string() {
		if (s[i] != '"') fail("expected string");
		i++;
		std::string o;
		while (i < s.size() && s[i] != '"') {
			char c = s[i++];
			if (c != '\\') { o += c; continue; }
			c = s[i++];
			switch (c) {
				case 'n': o += '\n'; break;
				case 't': o += '\t'; break;
				case 'r': o += '\r'; break;
				case 'b': o += '\b'; break;
				case 'f': o += '\f'; break;
				case 'u': {
					unsigned cp = unsigned(std::strtoul(s.substr(i, 4).c_str(), nullptr, 16));
					i += 4;
					if (cp >= 0xD800 && cp < 0xDC00 && s.compare(i, 2, "\\u") == 0) {
						const unsigned lo = unsigned(std::strtoul(s.substr(i + 2, 4).c_str(), nullptr, 16));
						i += 6;
						cp = 0x10000 + ((cp - 0xD800) << 10) + (lo - 0xDC00);
					}
					utf8(o, cp);
					break;
				}
				default: o += c;
			}
		}
		i++;
		return o;
	}
};

inline Value parse(const std::string &text) { return Parser(text).parse(); }

} // namespace sentinel::json

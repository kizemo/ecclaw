"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/.pnpm/boolbase@1.0.0/node_modules/boolbase/index.js
var require_boolbase = __commonJS({
  "node_modules/.pnpm/boolbase@1.0.0/node_modules/boolbase/index.js"(exports2, module2) {
    module2.exports = {
      trueFunc: function trueFunc() {
        return true;
      },
      falseFunc: function falseFunc() {
        return false;
      }
    };
  }
});

// node_modules/.pnpm/css-what@6.2.2/node_modules/css-what/lib/commonjs/types.js
var require_types = __commonJS({
  "node_modules/.pnpm/css-what@6.2.2/node_modules/css-what/lib/commonjs/types.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.AttributeAction = exports2.IgnoreCaseMode = exports2.SelectorType = void 0;
    var SelectorType4;
    (function(SelectorType5) {
      SelectorType5["Attribute"] = "attribute";
      SelectorType5["Pseudo"] = "pseudo";
      SelectorType5["PseudoElement"] = "pseudo-element";
      SelectorType5["Tag"] = "tag";
      SelectorType5["Universal"] = "universal";
      SelectorType5["Adjacent"] = "adjacent";
      SelectorType5["Child"] = "child";
      SelectorType5["Descendant"] = "descendant";
      SelectorType5["Parent"] = "parent";
      SelectorType5["Sibling"] = "sibling";
      SelectorType5["ColumnCombinator"] = "column-combinator";
    })(SelectorType4 = exports2.SelectorType || (exports2.SelectorType = {}));
    exports2.IgnoreCaseMode = {
      Unknown: null,
      QuirksMode: "quirks",
      IgnoreCase: true,
      CaseSensitive: false
    };
    var AttributeAction2;
    (function(AttributeAction3) {
      AttributeAction3["Any"] = "any";
      AttributeAction3["Element"] = "element";
      AttributeAction3["End"] = "end";
      AttributeAction3["Equals"] = "equals";
      AttributeAction3["Exists"] = "exists";
      AttributeAction3["Hyphen"] = "hyphen";
      AttributeAction3["Not"] = "not";
      AttributeAction3["Start"] = "start";
    })(AttributeAction2 = exports2.AttributeAction || (exports2.AttributeAction = {}));
  }
});

// node_modules/.pnpm/css-what@6.2.2/node_modules/css-what/lib/commonjs/parse.js
var require_parse = __commonJS({
  "node_modules/.pnpm/css-what@6.2.2/node_modules/css-what/lib/commonjs/parse.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.parse = exports2.isTraversal = void 0;
    var types_1 = require_types();
    var reName = /^[^\\#]?(?:\\(?:[\da-f]{1,6}\s?|.)|[\w\-\u00b0-\uFFFF])+/;
    var reEscape = /\\([\da-f]{1,6}\s?|(\s)|.)/gi;
    var actionTypes = /* @__PURE__ */ new Map([
      [126, types_1.AttributeAction.Element],
      [94, types_1.AttributeAction.Start],
      [36, types_1.AttributeAction.End],
      [42, types_1.AttributeAction.Any],
      [33, types_1.AttributeAction.Not],
      [124, types_1.AttributeAction.Hyphen]
    ]);
    var unpackPseudos = /* @__PURE__ */ new Set([
      "has",
      "not",
      "matches",
      "is",
      "where",
      "host",
      "host-context"
    ]);
    function isTraversal2(selector) {
      switch (selector.type) {
        case types_1.SelectorType.Adjacent:
        case types_1.SelectorType.Child:
        case types_1.SelectorType.Descendant:
        case types_1.SelectorType.Parent:
        case types_1.SelectorType.Sibling:
        case types_1.SelectorType.ColumnCombinator:
          return true;
        default:
          return false;
      }
    }
    exports2.isTraversal = isTraversal2;
    var stripQuotesFromPseudos = /* @__PURE__ */ new Set(["contains", "icontains"]);
    function funescape(_, escaped, escapedWhitespace) {
      var high = parseInt(escaped, 16) - 65536;
      return high !== high || escapedWhitespace ? escaped : high < 0 ? (
        // BMP codepoint
        String.fromCharCode(high + 65536)
      ) : (
        // Supplemental Plane codepoint (surrogate pair)
        String.fromCharCode(high >> 10 | 55296, high & 1023 | 56320)
      );
    }
    function unescapeCSS(str2) {
      return str2.replace(reEscape, funescape);
    }
    function isQuote(c) {
      return c === 39 || c === 34;
    }
    function isWhitespace2(c) {
      return c === 32 || c === 9 || c === 10 || c === 12 || c === 13;
    }
    function parse6(selector) {
      var subselects2 = [];
      var endIndex = parseSelector(subselects2, "".concat(selector), 0);
      if (endIndex < selector.length) {
        throw new Error("Unmatched selector: ".concat(selector.slice(endIndex)));
      }
      return subselects2;
    }
    exports2.parse = parse6;
    function parseSelector(subselects2, selector, selectorIndex) {
      var tokens = [];
      function getName3(offset) {
        var match = selector.slice(selectorIndex + offset).match(reName);
        if (!match) {
          throw new Error("Expected name, found ".concat(selector.slice(selectorIndex)));
        }
        var name = match[0];
        selectorIndex += offset + name.length;
        return unescapeCSS(name);
      }
      function stripWhitespace(offset) {
        selectorIndex += offset;
        while (selectorIndex < selector.length && isWhitespace2(selector.charCodeAt(selectorIndex))) {
          selectorIndex++;
        }
      }
      function readValueWithParenthesis() {
        selectorIndex += 1;
        var start = selectorIndex;
        var counter = 1;
        for (; counter > 0 && selectorIndex < selector.length; selectorIndex++) {
          if (selector.charCodeAt(selectorIndex) === 40 && !isEscaped(selectorIndex)) {
            counter++;
          } else if (selector.charCodeAt(selectorIndex) === 41 && !isEscaped(selectorIndex)) {
            counter--;
          }
        }
        if (counter) {
          throw new Error("Parenthesis not matched");
        }
        return unescapeCSS(selector.slice(start, selectorIndex - 1));
      }
      function isEscaped(pos) {
        var slashCount = 0;
        while (selector.charCodeAt(--pos) === 92)
          slashCount++;
        return (slashCount & 1) === 1;
      }
      function ensureNotTraversal() {
        if (tokens.length > 0 && isTraversal2(tokens[tokens.length - 1])) {
          throw new Error("Did not expect successive traversals.");
        }
      }
      function addTraversal(type) {
        if (tokens.length > 0 && tokens[tokens.length - 1].type === types_1.SelectorType.Descendant) {
          tokens[tokens.length - 1].type = type;
          return;
        }
        ensureNotTraversal();
        tokens.push({ type });
      }
      function addSpecialAttribute(name, action3) {
        tokens.push({
          type: types_1.SelectorType.Attribute,
          name,
          action: action3,
          value: getName3(1),
          namespace: null,
          ignoreCase: "quirks"
        });
      }
      function finalizeSubselector() {
        if (tokens.length && tokens[tokens.length - 1].type === types_1.SelectorType.Descendant) {
          tokens.pop();
        }
        if (tokens.length === 0) {
          throw new Error("Empty sub-selector");
        }
        subselects2.push(tokens);
      }
      stripWhitespace(0);
      if (selector.length === selectorIndex) {
        return selectorIndex;
      }
      loop: while (selectorIndex < selector.length) {
        var firstChar = selector.charCodeAt(selectorIndex);
        switch (firstChar) {
          case 32:
          case 9:
          case 10:
          case 12:
          case 13: {
            if (tokens.length === 0 || tokens[0].type !== types_1.SelectorType.Descendant) {
              ensureNotTraversal();
              tokens.push({ type: types_1.SelectorType.Descendant });
            }
            stripWhitespace(1);
            break;
          }
          case 62: {
            addTraversal(types_1.SelectorType.Child);
            stripWhitespace(1);
            break;
          }
          case 60: {
            addTraversal(types_1.SelectorType.Parent);
            stripWhitespace(1);
            break;
          }
          case 126: {
            addTraversal(types_1.SelectorType.Sibling);
            stripWhitespace(1);
            break;
          }
          case 43: {
            addTraversal(types_1.SelectorType.Adjacent);
            stripWhitespace(1);
            break;
          }
          case 46: {
            addSpecialAttribute("class", types_1.AttributeAction.Element);
            break;
          }
          case 35: {
            addSpecialAttribute("id", types_1.AttributeAction.Equals);
            break;
          }
          case 91: {
            stripWhitespace(1);
            var name_1 = void 0;
            var namespace = null;
            if (selector.charCodeAt(selectorIndex) === 124) {
              name_1 = getName3(1);
            } else if (selector.startsWith("*|", selectorIndex)) {
              namespace = "*";
              name_1 = getName3(2);
            } else {
              name_1 = getName3(0);
              if (selector.charCodeAt(selectorIndex) === 124 && selector.charCodeAt(selectorIndex + 1) !== 61) {
                namespace = name_1;
                name_1 = getName3(1);
              }
            }
            stripWhitespace(0);
            var action2 = types_1.AttributeAction.Exists;
            var possibleAction = actionTypes.get(selector.charCodeAt(selectorIndex));
            if (possibleAction) {
              action2 = possibleAction;
              if (selector.charCodeAt(selectorIndex + 1) !== 61) {
                throw new Error("Expected `=`");
              }
              stripWhitespace(2);
            } else if (selector.charCodeAt(selectorIndex) === 61) {
              action2 = types_1.AttributeAction.Equals;
              stripWhitespace(1);
            }
            var value = "";
            var ignoreCase2 = null;
            if (action2 !== "exists") {
              if (isQuote(selector.charCodeAt(selectorIndex))) {
                var quote = selector.charCodeAt(selectorIndex);
                var sectionEnd = selectorIndex + 1;
                while (sectionEnd < selector.length && (selector.charCodeAt(sectionEnd) !== quote || isEscaped(sectionEnd))) {
                  sectionEnd += 1;
                }
                if (selector.charCodeAt(sectionEnd) !== quote) {
                  throw new Error("Attribute value didn't end");
                }
                value = unescapeCSS(selector.slice(selectorIndex + 1, sectionEnd));
                selectorIndex = sectionEnd + 1;
              } else {
                var valueStart = selectorIndex;
                while (selectorIndex < selector.length && (!isWhitespace2(selector.charCodeAt(selectorIndex)) && selector.charCodeAt(selectorIndex) !== 93 || isEscaped(selectorIndex))) {
                  selectorIndex += 1;
                }
                value = unescapeCSS(selector.slice(valueStart, selectorIndex));
              }
              stripWhitespace(0);
              var forceIgnore = selector.charCodeAt(selectorIndex) | 32;
              if (forceIgnore === 115) {
                ignoreCase2 = false;
                stripWhitespace(1);
              } else if (forceIgnore === 105) {
                ignoreCase2 = true;
                stripWhitespace(1);
              }
            }
            if (selector.charCodeAt(selectorIndex) !== 93) {
              throw new Error("Attribute selector didn't terminate");
            }
            selectorIndex += 1;
            var attributeSelector = {
              type: types_1.SelectorType.Attribute,
              name: name_1,
              action: action2,
              value,
              namespace,
              ignoreCase: ignoreCase2
            };
            tokens.push(attributeSelector);
            break;
          }
          case 58: {
            if (selector.charCodeAt(selectorIndex + 1) === 58) {
              tokens.push({
                type: types_1.SelectorType.PseudoElement,
                name: getName3(2).toLowerCase(),
                data: selector.charCodeAt(selectorIndex) === 40 ? readValueWithParenthesis() : null
              });
              continue;
            }
            var name_2 = getName3(1).toLowerCase();
            var data = null;
            if (selector.charCodeAt(selectorIndex) === 40) {
              if (unpackPseudos.has(name_2)) {
                if (isQuote(selector.charCodeAt(selectorIndex + 1))) {
                  throw new Error("Pseudo-selector ".concat(name_2, " cannot be quoted"));
                }
                data = [];
                selectorIndex = parseSelector(data, selector, selectorIndex + 1);
                if (selector.charCodeAt(selectorIndex) !== 41) {
                  throw new Error("Missing closing parenthesis in :".concat(name_2, " (").concat(selector, ")"));
                }
                selectorIndex += 1;
              } else {
                data = readValueWithParenthesis();
                if (stripQuotesFromPseudos.has(name_2)) {
                  var quot = data.charCodeAt(0);
                  if (quot === data.charCodeAt(data.length - 1) && isQuote(quot)) {
                    data = data.slice(1, -1);
                  }
                }
                data = unescapeCSS(data);
              }
            }
            tokens.push({ type: types_1.SelectorType.Pseudo, name: name_2, data });
            break;
          }
          case 44: {
            finalizeSubselector();
            tokens = [];
            stripWhitespace(1);
            break;
          }
          default: {
            if (selector.startsWith("/*", selectorIndex)) {
              var endIndex = selector.indexOf("*/", selectorIndex + 2);
              if (endIndex < 0) {
                throw new Error("Comment was not terminated");
              }
              selectorIndex = endIndex + 2;
              if (tokens.length === 0) {
                stripWhitespace(0);
              }
              break;
            }
            var namespace = null;
            var name_3 = void 0;
            if (firstChar === 42) {
              selectorIndex += 1;
              name_3 = "*";
            } else if (firstChar === 124) {
              name_3 = "";
              if (selector.charCodeAt(selectorIndex + 1) === 124) {
                addTraversal(types_1.SelectorType.ColumnCombinator);
                stripWhitespace(2);
                break;
              }
            } else if (reName.test(selector.slice(selectorIndex))) {
              name_3 = getName3(0);
            } else {
              break loop;
            }
            if (selector.charCodeAt(selectorIndex) === 124 && selector.charCodeAt(selectorIndex + 1) !== 124) {
              namespace = name_3;
              if (selector.charCodeAt(selectorIndex + 1) === 42) {
                name_3 = "*";
                selectorIndex += 2;
              } else {
                name_3 = getName3(1);
              }
            }
            tokens.push(name_3 === "*" ? { type: types_1.SelectorType.Universal, namespace } : { type: types_1.SelectorType.Tag, name: name_3, namespace });
          }
        }
      }
      finalizeSubselector();
      return selectorIndex;
    }
  }
});

// node_modules/.pnpm/css-what@6.2.2/node_modules/css-what/lib/commonjs/stringify.js
var require_stringify = __commonJS({
  "node_modules/.pnpm/css-what@6.2.2/node_modules/css-what/lib/commonjs/stringify.js"(exports2) {
    "use strict";
    var __spreadArray = exports2 && exports2.__spreadArray || function(to, from, pack) {
      if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
          if (!ar) ar = Array.prototype.slice.call(from, 0, i);
          ar[i] = from[i];
        }
      }
      return to.concat(ar || Array.prototype.slice.call(from));
    };
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.stringify = void 0;
    var types_1 = require_types();
    var attribValChars = ["\\", '"'];
    var pseudoValChars = __spreadArray(__spreadArray([], attribValChars, true), ["(", ")"], false);
    var charsToEscapeInAttributeValue = new Set(attribValChars.map(function(c) {
      return c.charCodeAt(0);
    }));
    var charsToEscapeInPseudoValue = new Set(pseudoValChars.map(function(c) {
      return c.charCodeAt(0);
    }));
    var charsToEscapeInName = new Set(__spreadArray(__spreadArray([], pseudoValChars, true), [
      "~",
      "^",
      "$",
      "*",
      "+",
      "!",
      "|",
      ":",
      "[",
      "]",
      " ",
      "."
    ], false).map(function(c) {
      return c.charCodeAt(0);
    }));
    function stringify(selector) {
      return selector.map(function(token) {
        return token.map(stringifyToken).join("");
      }).join(", ");
    }
    exports2.stringify = stringify;
    function stringifyToken(token, index, arr) {
      switch (token.type) {
        case types_1.SelectorType.Child:
          return index === 0 ? "> " : " > ";
        case types_1.SelectorType.Parent:
          return index === 0 ? "< " : " < ";
        case types_1.SelectorType.Sibling:
          return index === 0 ? "~ " : " ~ ";
        case types_1.SelectorType.Adjacent:
          return index === 0 ? "+ " : " + ";
        case types_1.SelectorType.Descendant:
          return " ";
        case types_1.SelectorType.ColumnCombinator:
          return index === 0 ? "|| " : " || ";
        case types_1.SelectorType.Universal:
          return token.namespace === "*" && index + 1 < arr.length && "name" in arr[index + 1] ? "" : "".concat(getNamespace(token.namespace), "*");
        case types_1.SelectorType.Tag:
          return getNamespacedName(token);
        case types_1.SelectorType.PseudoElement:
          return "::".concat(escapeName(token.name, charsToEscapeInName)).concat(token.data === null ? "" : "(".concat(escapeName(token.data, charsToEscapeInPseudoValue), ")"));
        case types_1.SelectorType.Pseudo:
          return ":".concat(escapeName(token.name, charsToEscapeInName)).concat(token.data === null ? "" : "(".concat(typeof token.data === "string" ? escapeName(token.data, charsToEscapeInPseudoValue) : stringify(token.data), ")"));
        case types_1.SelectorType.Attribute: {
          if (token.name === "id" && token.action === types_1.AttributeAction.Equals && token.ignoreCase === "quirks" && !token.namespace) {
            return "#".concat(escapeName(token.value, charsToEscapeInName));
          }
          if (token.name === "class" && token.action === types_1.AttributeAction.Element && token.ignoreCase === "quirks" && !token.namespace) {
            return ".".concat(escapeName(token.value, charsToEscapeInName));
          }
          var name_1 = getNamespacedName(token);
          if (token.action === types_1.AttributeAction.Exists) {
            return "[".concat(name_1, "]");
          }
          return "[".concat(name_1).concat(getActionValue(token.action), '="').concat(escapeName(token.value, charsToEscapeInAttributeValue), '"').concat(token.ignoreCase === null ? "" : token.ignoreCase ? " i" : " s", "]");
        }
      }
    }
    function getActionValue(action2) {
      switch (action2) {
        case types_1.AttributeAction.Equals:
          return "";
        case types_1.AttributeAction.Element:
          return "~";
        case types_1.AttributeAction.Start:
          return "^";
        case types_1.AttributeAction.End:
          return "$";
        case types_1.AttributeAction.Any:
          return "*";
        case types_1.AttributeAction.Not:
          return "!";
        case types_1.AttributeAction.Hyphen:
          return "|";
        case types_1.AttributeAction.Exists:
          throw new Error("Shouldn't be here");
      }
    }
    function getNamespacedName(token) {
      return "".concat(getNamespace(token.namespace)).concat(escapeName(token.name, charsToEscapeInName));
    }
    function getNamespace(namespace) {
      return namespace !== null ? "".concat(namespace === "*" ? "*" : escapeName(namespace, charsToEscapeInName), "|") : "";
    }
    function escapeName(str2, charsToEscape) {
      var lastIdx = 0;
      var ret = "";
      for (var i = 0; i < str2.length; i++) {
        if (charsToEscape.has(str2.charCodeAt(i))) {
          ret += "".concat(str2.slice(lastIdx, i), "\\").concat(str2.charAt(i));
          lastIdx = i + 1;
        }
      }
      return ret.length > 0 ? ret + str2.slice(lastIdx) : str2;
    }
  }
});

// node_modules/.pnpm/css-what@6.2.2/node_modules/css-what/lib/commonjs/index.js
var require_commonjs = __commonJS({
  "node_modules/.pnpm/css-what@6.2.2/node_modules/css-what/lib/commonjs/index.js"(exports2) {
    "use strict";
    var __createBinding = exports2 && exports2.__createBinding || (Object.create ? function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    } : function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    });
    var __exportStar = exports2 && exports2.__exportStar || function(m, exports3) {
      for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports3, p)) __createBinding(exports3, m, p);
    };
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.stringify = exports2.parse = exports2.isTraversal = void 0;
    __exportStar(require_types(), exports2);
    var parse_1 = require_parse();
    Object.defineProperty(exports2, "isTraversal", { enumerable: true, get: function() {
      return parse_1.isTraversal;
    } });
    Object.defineProperty(exports2, "parse", { enumerable: true, get: function() {
      return parse_1.parse;
    } });
    var stringify_1 = require_stringify();
    Object.defineProperty(exports2, "stringify", { enumerable: true, get: function() {
      return stringify_1.stringify;
    } });
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/StyleSheet.js
var require_StyleSheet = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/StyleSheet.js"(exports2) {
    var CSSOM = {};
    CSSOM.StyleSheet = function StyleSheet() {
      this.parentStyleSheet = null;
    };
    exports2.StyleSheet = CSSOM.StyleSheet;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSRule.js
var require_CSSRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSRule.js"(exports2) {
    var CSSOM = {};
    CSSOM.CSSRule = function CSSRule() {
      this.parentRule = null;
      this.parentStyleSheet = null;
    };
    CSSOM.CSSRule.UNKNOWN_RULE = 0;
    CSSOM.CSSRule.STYLE_RULE = 1;
    CSSOM.CSSRule.CHARSET_RULE = 2;
    CSSOM.CSSRule.IMPORT_RULE = 3;
    CSSOM.CSSRule.MEDIA_RULE = 4;
    CSSOM.CSSRule.FONT_FACE_RULE = 5;
    CSSOM.CSSRule.PAGE_RULE = 6;
    CSSOM.CSSRule.KEYFRAMES_RULE = 7;
    CSSOM.CSSRule.KEYFRAME_RULE = 8;
    CSSOM.CSSRule.MARGIN_RULE = 9;
    CSSOM.CSSRule.NAMESPACE_RULE = 10;
    CSSOM.CSSRule.COUNTER_STYLE_RULE = 11;
    CSSOM.CSSRule.SUPPORTS_RULE = 12;
    CSSOM.CSSRule.DOCUMENT_RULE = 13;
    CSSOM.CSSRule.FONT_FEATURE_VALUES_RULE = 14;
    CSSOM.CSSRule.VIEWPORT_RULE = 15;
    CSSOM.CSSRule.REGION_STYLE_RULE = 16;
    CSSOM.CSSRule.prototype = {
      constructor: CSSOM.CSSRule
      //FIXME
    };
    exports2.CSSRule = CSSOM.CSSRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSStyleRule.js
var require_CSSStyleRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSStyleRule.js"(exports2) {
    var CSSOM = {
      CSSStyleDeclaration: require_CSSStyleDeclaration().CSSStyleDeclaration,
      CSSRule: require_CSSRule().CSSRule
    };
    CSSOM.CSSStyleRule = function CSSStyleRule() {
      CSSOM.CSSRule.call(this);
      this.selectorText = "";
      this.style = new CSSOM.CSSStyleDeclaration();
      this.style.parentRule = this;
    };
    CSSOM.CSSStyleRule.prototype = new CSSOM.CSSRule();
    CSSOM.CSSStyleRule.prototype.constructor = CSSOM.CSSStyleRule;
    CSSOM.CSSStyleRule.prototype.type = 1;
    Object.defineProperty(CSSOM.CSSStyleRule.prototype, "cssText", {
      get: function() {
        var text3;
        if (this.selectorText) {
          text3 = this.selectorText + " {" + this.style.cssText + "}";
        } else {
          text3 = "";
        }
        return text3;
      },
      set: function(cssText) {
        var rule = CSSOM.CSSStyleRule.parse(cssText);
        this.style = rule.style;
        this.selectorText = rule.selectorText;
      }
    });
    CSSOM.CSSStyleRule.parse = function(ruleText) {
      var i = 0;
      var state = "selector";
      var index;
      var j = i;
      var buffer = "";
      var SIGNIFICANT_WHITESPACE = {
        "selector": true,
        "value": true
      };
      var styleRule = new CSSOM.CSSStyleRule();
      var name, priority = "";
      for (var character; character = ruleText.charAt(i); i++) {
        switch (character) {
          case " ":
          case "	":
          case "\r":
          case "\n":
          case "\f":
            if (SIGNIFICANT_WHITESPACE[state]) {
              switch (ruleText.charAt(i - 1)) {
                case " ":
                case "	":
                case "\r":
                case "\n":
                case "\f":
                  break;
                default:
                  buffer += " ";
                  break;
              }
            }
            break;
          case '"':
            j = i + 1;
            index = ruleText.indexOf('"', j) + 1;
            if (!index) {
              throw '" is missing';
            }
            buffer += ruleText.slice(i, index);
            i = index - 1;
            break;
          case "'":
            j = i + 1;
            index = ruleText.indexOf("'", j) + 1;
            if (!index) {
              throw "' is missing";
            }
            buffer += ruleText.slice(i, index);
            i = index - 1;
            break;
          case "/":
            if (ruleText.charAt(i + 1) === "*") {
              i += 2;
              index = ruleText.indexOf("*/", i);
              if (index === -1) {
                throw new SyntaxError("Missing */");
              } else {
                i = index + 1;
              }
            } else {
              buffer += character;
            }
            break;
          case "{":
            if (state === "selector") {
              styleRule.selectorText = buffer.trim();
              buffer = "";
              state = "name";
            }
            break;
          case ":":
            if (state === "name") {
              name = buffer.trim();
              buffer = "";
              state = "value";
            } else {
              buffer += character;
            }
            break;
          case "!":
            if (state === "value" && ruleText.indexOf("!important", i) === i) {
              priority = "important";
              i += "important".length;
            } else {
              buffer += character;
            }
            break;
          case ";":
            if (state === "value") {
              styleRule.style.setProperty(name, buffer.trim(), priority);
              priority = "";
              buffer = "";
              state = "name";
            } else {
              buffer += character;
            }
            break;
          case "}":
            if (state === "value") {
              styleRule.style.setProperty(name, buffer.trim(), priority);
              priority = "";
              buffer = "";
            } else if (state === "name") {
              break;
            } else {
              buffer += character;
            }
            state = "selector";
            break;
          default:
            buffer += character;
            break;
        }
      }
      return styleRule;
    };
    exports2.CSSStyleRule = CSSOM.CSSStyleRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSStyleSheet.js
var require_CSSStyleSheet = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSStyleSheet.js"(exports2) {
    var CSSOM = {
      StyleSheet: require_StyleSheet().StyleSheet,
      CSSStyleRule: require_CSSStyleRule().CSSStyleRule
    };
    CSSOM.CSSStyleSheet = function CSSStyleSheet() {
      CSSOM.StyleSheet.call(this);
      this.cssRules = [];
    };
    CSSOM.CSSStyleSheet.prototype = new CSSOM.StyleSheet();
    CSSOM.CSSStyleSheet.prototype.constructor = CSSOM.CSSStyleSheet;
    CSSOM.CSSStyleSheet.prototype.insertRule = function(rule, index) {
      if (index < 0 || index > this.cssRules.length) {
        throw new RangeError("INDEX_SIZE_ERR");
      }
      var cssRule = CSSOM.parse(rule).cssRules[0];
      cssRule.parentStyleSheet = this;
      this.cssRules.splice(index, 0, cssRule);
      return index;
    };
    CSSOM.CSSStyleSheet.prototype.deleteRule = function(index) {
      if (index < 0 || index >= this.cssRules.length) {
        throw new RangeError("INDEX_SIZE_ERR");
      }
      this.cssRules.splice(index, 1);
    };
    CSSOM.CSSStyleSheet.prototype.toString = function() {
      var result = "";
      var rules = this.cssRules;
      for (var i = 0; i < rules.length; i++) {
        result += rules[i].cssText + "\n";
      }
      return result;
    };
    exports2.CSSStyleSheet = CSSOM.CSSStyleSheet;
    CSSOM.parse = require_parse2().parse;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/MediaList.js
var require_MediaList = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/MediaList.js"(exports2) {
    var CSSOM = {};
    CSSOM.MediaList = function MediaList() {
      this.length = 0;
    };
    CSSOM.MediaList.prototype = {
      constructor: CSSOM.MediaList,
      /**
       * @return {string}
       */
      get mediaText() {
        return Array.prototype.join.call(this, ", ");
      },
      /**
       * @param {string} value
       */
      set mediaText(value) {
        var values = value.split(",");
        var length = this.length = values.length;
        for (var i = 0; i < length; i++) {
          this[i] = values[i].trim();
        }
      },
      /**
       * @param {string} medium
       */
      appendMedium: function(medium) {
        if (Array.prototype.indexOf.call(this, medium) === -1) {
          this[this.length] = medium;
          this.length++;
        }
      },
      /**
       * @param {string} medium
       */
      deleteMedium: function(medium) {
        var index = Array.prototype.indexOf.call(this, medium);
        if (index !== -1) {
          Array.prototype.splice.call(this, index, 1);
        }
      }
    };
    exports2.MediaList = CSSOM.MediaList;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSImportRule.js
var require_CSSImportRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSImportRule.js"(exports2) {
    var CSSOM = {
      CSSRule: require_CSSRule().CSSRule,
      CSSStyleSheet: require_CSSStyleSheet().CSSStyleSheet,
      MediaList: require_MediaList().MediaList
    };
    CSSOM.CSSImportRule = function CSSImportRule() {
      CSSOM.CSSRule.call(this);
      this.href = "";
      this.media = new CSSOM.MediaList();
      this.styleSheet = new CSSOM.CSSStyleSheet();
    };
    CSSOM.CSSImportRule.prototype = new CSSOM.CSSRule();
    CSSOM.CSSImportRule.prototype.constructor = CSSOM.CSSImportRule;
    CSSOM.CSSImportRule.prototype.type = 3;
    Object.defineProperty(CSSOM.CSSImportRule.prototype, "cssText", {
      get: function() {
        var mediaText = this.media.mediaText;
        return "@import url(" + this.href + ")" + (mediaText ? " " + mediaText : "") + ";";
      },
      set: function(cssText) {
        var i = 0;
        var state = "";
        var buffer = "";
        var index;
        for (var character; character = cssText.charAt(i); i++) {
          switch (character) {
            case " ":
            case "	":
            case "\r":
            case "\n":
            case "\f":
              if (state === "after-import") {
                state = "url";
              } else {
                buffer += character;
              }
              break;
            case "@":
              if (!state && cssText.indexOf("@import", i) === i) {
                state = "after-import";
                i += "import".length;
                buffer = "";
              }
              break;
            case "u":
              if (state === "url" && cssText.indexOf("url(", i) === i) {
                index = cssText.indexOf(")", i + 1);
                if (index === -1) {
                  throw i + ': ")" not found';
                }
                i += "url(".length;
                var url = cssText.slice(i, index);
                if (url[0] === url[url.length - 1]) {
                  if (url[0] === '"' || url[0] === "'") {
                    url = url.slice(1, -1);
                  }
                }
                this.href = url;
                i = index;
                state = "media";
              }
              break;
            case '"':
              if (state === "url") {
                index = cssText.indexOf('"', i + 1);
                if (!index) {
                  throw i + `: '"' not found`;
                }
                this.href = cssText.slice(i + 1, index);
                i = index;
                state = "media";
              }
              break;
            case "'":
              if (state === "url") {
                index = cssText.indexOf("'", i + 1);
                if (!index) {
                  throw i + `: "'" not found`;
                }
                this.href = cssText.slice(i + 1, index);
                i = index;
                state = "media";
              }
              break;
            case ";":
              if (state === "media") {
                if (buffer) {
                  this.media.mediaText = buffer.trim();
                }
              }
              break;
            default:
              if (state === "media") {
                buffer += character;
              }
              break;
          }
        }
      }
    });
    exports2.CSSImportRule = CSSOM.CSSImportRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSGroupingRule.js
var require_CSSGroupingRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSGroupingRule.js"(exports2) {
    var CSSOM = {
      CSSRule: require_CSSRule().CSSRule
    };
    CSSOM.CSSGroupingRule = function CSSGroupingRule() {
      CSSOM.CSSRule.call(this);
      this.cssRules = [];
    };
    CSSOM.CSSGroupingRule.prototype = new CSSOM.CSSRule();
    CSSOM.CSSGroupingRule.prototype.constructor = CSSOM.CSSGroupingRule;
    CSSOM.CSSGroupingRule.prototype.insertRule = function insertRule(rule, index) {
      if (index < 0 || index > this.cssRules.length) {
        throw new RangeError("INDEX_SIZE_ERR");
      }
      var cssRule = CSSOM.parse(rule).cssRules[0];
      cssRule.parentRule = this;
      this.cssRules.splice(index, 0, cssRule);
      return index;
    };
    CSSOM.CSSGroupingRule.prototype.deleteRule = function deleteRule(index) {
      if (index < 0 || index >= this.cssRules.length) {
        throw new RangeError("INDEX_SIZE_ERR");
      }
      this.cssRules.splice(index, 1)[0].parentRule = null;
    };
    exports2.CSSGroupingRule = CSSOM.CSSGroupingRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSConditionRule.js
var require_CSSConditionRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSConditionRule.js"(exports2) {
    var CSSOM = {
      CSSRule: require_CSSRule().CSSRule,
      CSSGroupingRule: require_CSSGroupingRule().CSSGroupingRule
    };
    CSSOM.CSSConditionRule = function CSSConditionRule() {
      CSSOM.CSSGroupingRule.call(this);
      this.cssRules = [];
    };
    CSSOM.CSSConditionRule.prototype = new CSSOM.CSSGroupingRule();
    CSSOM.CSSConditionRule.prototype.constructor = CSSOM.CSSConditionRule;
    CSSOM.CSSConditionRule.prototype.conditionText = "";
    CSSOM.CSSConditionRule.prototype.cssText = "";
    exports2.CSSConditionRule = CSSOM.CSSConditionRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSMediaRule.js
var require_CSSMediaRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSMediaRule.js"(exports2) {
    var CSSOM = {
      CSSRule: require_CSSRule().CSSRule,
      CSSGroupingRule: require_CSSGroupingRule().CSSGroupingRule,
      CSSConditionRule: require_CSSConditionRule().CSSConditionRule,
      MediaList: require_MediaList().MediaList
    };
    CSSOM.CSSMediaRule = function CSSMediaRule() {
      CSSOM.CSSConditionRule.call(this);
      this.media = new CSSOM.MediaList();
    };
    CSSOM.CSSMediaRule.prototype = new CSSOM.CSSConditionRule();
    CSSOM.CSSMediaRule.prototype.constructor = CSSOM.CSSMediaRule;
    CSSOM.CSSMediaRule.prototype.type = 4;
    Object.defineProperties(CSSOM.CSSMediaRule.prototype, {
      "conditionText": {
        get: function() {
          return this.media.mediaText;
        },
        set: function(value) {
          this.media.mediaText = value;
        },
        configurable: true,
        enumerable: true
      },
      "cssText": {
        get: function() {
          var cssTexts = [];
          for (var i = 0, length = this.cssRules.length; i < length; i++) {
            cssTexts.push(this.cssRules[i].cssText);
          }
          return "@media " + this.media.mediaText + " {" + cssTexts.join("") + "}";
        },
        configurable: true,
        enumerable: true
      }
    });
    exports2.CSSMediaRule = CSSOM.CSSMediaRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSSupportsRule.js
var require_CSSSupportsRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSSupportsRule.js"(exports2) {
    var CSSOM = {
      CSSRule: require_CSSRule().CSSRule,
      CSSGroupingRule: require_CSSGroupingRule().CSSGroupingRule,
      CSSConditionRule: require_CSSConditionRule().CSSConditionRule
    };
    CSSOM.CSSSupportsRule = function CSSSupportsRule() {
      CSSOM.CSSConditionRule.call(this);
    };
    CSSOM.CSSSupportsRule.prototype = new CSSOM.CSSConditionRule();
    CSSOM.CSSSupportsRule.prototype.constructor = CSSOM.CSSSupportsRule;
    CSSOM.CSSSupportsRule.prototype.type = 12;
    Object.defineProperty(CSSOM.CSSSupportsRule.prototype, "cssText", {
      get: function() {
        var cssTexts = [];
        for (var i = 0, length = this.cssRules.length; i < length; i++) {
          cssTexts.push(this.cssRules[i].cssText);
        }
        return "@supports " + this.conditionText + " {" + cssTexts.join("") + "}";
      }
    });
    exports2.CSSSupportsRule = CSSOM.CSSSupportsRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSFontFaceRule.js
var require_CSSFontFaceRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSFontFaceRule.js"(exports2) {
    var CSSOM = {
      CSSStyleDeclaration: require_CSSStyleDeclaration().CSSStyleDeclaration,
      CSSRule: require_CSSRule().CSSRule
    };
    CSSOM.CSSFontFaceRule = function CSSFontFaceRule() {
      CSSOM.CSSRule.call(this);
      this.style = new CSSOM.CSSStyleDeclaration();
      this.style.parentRule = this;
    };
    CSSOM.CSSFontFaceRule.prototype = new CSSOM.CSSRule();
    CSSOM.CSSFontFaceRule.prototype.constructor = CSSOM.CSSFontFaceRule;
    CSSOM.CSSFontFaceRule.prototype.type = 5;
    Object.defineProperty(CSSOM.CSSFontFaceRule.prototype, "cssText", {
      get: function() {
        return "@font-face {" + this.style.cssText + "}";
      }
    });
    exports2.CSSFontFaceRule = CSSOM.CSSFontFaceRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSHostRule.js
var require_CSSHostRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSHostRule.js"(exports2) {
    var CSSOM = {
      CSSRule: require_CSSRule().CSSRule
    };
    CSSOM.CSSHostRule = function CSSHostRule() {
      CSSOM.CSSRule.call(this);
      this.cssRules = [];
    };
    CSSOM.CSSHostRule.prototype = new CSSOM.CSSRule();
    CSSOM.CSSHostRule.prototype.constructor = CSSOM.CSSHostRule;
    CSSOM.CSSHostRule.prototype.type = 1001;
    Object.defineProperty(CSSOM.CSSHostRule.prototype, "cssText", {
      get: function() {
        var cssTexts = [];
        for (var i = 0, length = this.cssRules.length; i < length; i++) {
          cssTexts.push(this.cssRules[i].cssText);
        }
        return "@host {" + cssTexts.join("") + "}";
      }
    });
    exports2.CSSHostRule = CSSOM.CSSHostRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSKeyframeRule.js
var require_CSSKeyframeRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSKeyframeRule.js"(exports2) {
    var CSSOM = {
      CSSRule: require_CSSRule().CSSRule,
      CSSStyleDeclaration: require_CSSStyleDeclaration().CSSStyleDeclaration
    };
    CSSOM.CSSKeyframeRule = function CSSKeyframeRule() {
      CSSOM.CSSRule.call(this);
      this.keyText = "";
      this.style = new CSSOM.CSSStyleDeclaration();
      this.style.parentRule = this;
    };
    CSSOM.CSSKeyframeRule.prototype = new CSSOM.CSSRule();
    CSSOM.CSSKeyframeRule.prototype.constructor = CSSOM.CSSKeyframeRule;
    CSSOM.CSSKeyframeRule.prototype.type = 8;
    Object.defineProperty(CSSOM.CSSKeyframeRule.prototype, "cssText", {
      get: function() {
        return this.keyText + " {" + this.style.cssText + "} ";
      }
    });
    exports2.CSSKeyframeRule = CSSOM.CSSKeyframeRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSKeyframesRule.js
var require_CSSKeyframesRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSKeyframesRule.js"(exports2) {
    var CSSOM = {
      CSSRule: require_CSSRule().CSSRule
    };
    CSSOM.CSSKeyframesRule = function CSSKeyframesRule() {
      CSSOM.CSSRule.call(this);
      this.name = "";
      this.cssRules = [];
    };
    CSSOM.CSSKeyframesRule.prototype = new CSSOM.CSSRule();
    CSSOM.CSSKeyframesRule.prototype.constructor = CSSOM.CSSKeyframesRule;
    CSSOM.CSSKeyframesRule.prototype.type = 7;
    Object.defineProperty(CSSOM.CSSKeyframesRule.prototype, "cssText", {
      get: function() {
        var cssTexts = [];
        for (var i = 0, length = this.cssRules.length; i < length; i++) {
          cssTexts.push("  " + this.cssRules[i].cssText);
        }
        return "@" + (this._vendorPrefix || "") + "keyframes " + this.name + " { \n" + cssTexts.join("\n") + "\n}";
      }
    });
    exports2.CSSKeyframesRule = CSSOM.CSSKeyframesRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSValue.js
var require_CSSValue = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSValue.js"(exports2) {
    var CSSOM = {};
    CSSOM.CSSValue = function CSSValue() {
    };
    CSSOM.CSSValue.prototype = {
      constructor: CSSOM.CSSValue,
      // @see: http://www.w3.org/TR/DOM-Level-2-Style/css.html#CSS-CSSValue
      set cssText(text3) {
        var name = this._getConstructorName();
        throw new Error('DOMException: property "cssText" of "' + name + '" is readonly and can not be replaced with "' + text3 + '"!');
      },
      get cssText() {
        var name = this._getConstructorName();
        throw new Error('getter "cssText" of "' + name + '" is not implemented!');
      },
      _getConstructorName: function() {
        var s = this.constructor.toString(), c = s.match(/function\s([^\(]+)/), name = c[1];
        return name;
      }
    };
    exports2.CSSValue = CSSOM.CSSValue;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSValueExpression.js
var require_CSSValueExpression = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSValueExpression.js"(exports2) {
    var CSSOM = {
      CSSValue: require_CSSValue().CSSValue
    };
    CSSOM.CSSValueExpression = function CSSValueExpression(token, idx) {
      this._token = token;
      this._idx = idx;
    };
    CSSOM.CSSValueExpression.prototype = new CSSOM.CSSValue();
    CSSOM.CSSValueExpression.prototype.constructor = CSSOM.CSSValueExpression;
    CSSOM.CSSValueExpression.prototype.parse = function() {
      var token = this._token, idx = this._idx;
      var character = "", expression = "", error = "", info, paren = [];
      for (; ; ++idx) {
        character = token.charAt(idx);
        if (character === "") {
          error = "css expression error: unfinished expression!";
          break;
        }
        switch (character) {
          case "(":
            paren.push(character);
            expression += character;
            break;
          case ")":
            paren.pop(character);
            expression += character;
            break;
          case "/":
            if (info = this._parseJSComment(token, idx)) {
              if (info.error) {
                error = "css expression error: unfinished comment in expression!";
              } else {
                idx = info.idx;
              }
            } else if (info = this._parseJSRexExp(token, idx)) {
              idx = info.idx;
              expression += info.text;
            } else {
              expression += character;
            }
            break;
          case "'":
          case '"':
            info = this._parseJSString(token, idx, character);
            if (info) {
              idx = info.idx;
              expression += info.text;
            } else {
              expression += character;
            }
            break;
          default:
            expression += character;
            break;
        }
        if (error) {
          break;
        }
        if (paren.length === 0) {
          break;
        }
      }
      var ret;
      if (error) {
        ret = {
          error
        };
      } else {
        ret = {
          idx,
          expression
        };
      }
      return ret;
    };
    CSSOM.CSSValueExpression.prototype._parseJSComment = function(token, idx) {
      var nextChar = token.charAt(idx + 1), text3;
      if (nextChar === "/" || nextChar === "*") {
        var startIdx = idx, endIdx, commentEndChar;
        if (nextChar === "/") {
          commentEndChar = "\n";
        } else if (nextChar === "*") {
          commentEndChar = "*/";
        }
        endIdx = token.indexOf(commentEndChar, startIdx + 1 + 1);
        if (endIdx !== -1) {
          endIdx = endIdx + commentEndChar.length - 1;
          text3 = token.substring(idx, endIdx + 1);
          return {
            idx: endIdx,
            text: text3
          };
        } else {
          var error = "css expression error: unfinished comment in expression!";
          return {
            error
          };
        }
      } else {
        return false;
      }
    };
    CSSOM.CSSValueExpression.prototype._parseJSString = function(token, idx, sep) {
      var endIdx = this._findMatchedIdx(token, idx, sep), text3;
      if (endIdx === -1) {
        return false;
      } else {
        text3 = token.substring(idx, endIdx + sep.length);
        return {
          idx: endIdx,
          text: text3
        };
      }
    };
    CSSOM.CSSValueExpression.prototype._parseJSRexExp = function(token, idx) {
      var before2 = token.substring(0, idx).replace(/\s+$/, ""), legalRegx = [
        /^$/,
        /\($/,
        /\[$/,
        /\!$/,
        /\+$/,
        /\-$/,
        /\*$/,
        /\/\s+/,
        /\%$/,
        /\=$/,
        /\>$/,
        /<$/,
        /\&$/,
        /\|$/,
        /\^$/,
        /\~$/,
        /\?$/,
        /\,$/,
        /delete$/,
        /in$/,
        /instanceof$/,
        /new$/,
        /typeof$/,
        /void$/
      ];
      var isLegal = legalRegx.some(function(reg) {
        return reg.test(before2);
      });
      if (!isLegal) {
        return false;
      } else {
        var sep = "/";
        return this._parseJSString(token, idx, sep);
      }
    };
    CSSOM.CSSValueExpression.prototype._findMatchedIdx = function(token, idx, sep) {
      var startIdx = idx, endIdx;
      var NOT_FOUND = -1;
      while (true) {
        endIdx = token.indexOf(sep, startIdx + 1);
        if (endIdx === -1) {
          endIdx = NOT_FOUND;
          break;
        } else {
          var text3 = token.substring(idx + 1, endIdx), matched = text3.match(/\\+$/);
          if (!matched || matched[0] % 2 === 0) {
            break;
          } else {
            startIdx = endIdx;
          }
        }
      }
      var nextNewLineIdx = token.indexOf("\n", idx + 1);
      if (nextNewLineIdx < endIdx) {
        endIdx = NOT_FOUND;
      }
      return endIdx;
    };
    exports2.CSSValueExpression = CSSOM.CSSValueExpression;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/MatcherList.js
var require_MatcherList = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/MatcherList.js"(exports2) {
    var CSSOM = {};
    CSSOM.MatcherList = function MatcherList() {
      this.length = 0;
    };
    CSSOM.MatcherList.prototype = {
      constructor: CSSOM.MatcherList,
      /**
       * @return {string}
       */
      get matcherText() {
        return Array.prototype.join.call(this, ", ");
      },
      /**
       * @param {string} value
       */
      set matcherText(value) {
        var values = value.split(",");
        var length = this.length = values.length;
        for (var i = 0; i < length; i++) {
          this[i] = values[i].trim();
        }
      },
      /**
       * @param {string} matcher
       */
      appendMatcher: function(matcher) {
        if (Array.prototype.indexOf.call(this, matcher) === -1) {
          this[this.length] = matcher;
          this.length++;
        }
      },
      /**
       * @param {string} matcher
       */
      deleteMatcher: function(matcher) {
        var index = Array.prototype.indexOf.call(this, matcher);
        if (index !== -1) {
          Array.prototype.splice.call(this, index, 1);
        }
      }
    };
    exports2.MatcherList = CSSOM.MatcherList;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSDocumentRule.js
var require_CSSDocumentRule = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSDocumentRule.js"(exports2) {
    var CSSOM = {
      CSSRule: require_CSSRule().CSSRule,
      MatcherList: require_MatcherList().MatcherList
    };
    CSSOM.CSSDocumentRule = function CSSDocumentRule() {
      CSSOM.CSSRule.call(this);
      this.matcher = new CSSOM.MatcherList();
      this.cssRules = [];
    };
    CSSOM.CSSDocumentRule.prototype = new CSSOM.CSSRule();
    CSSOM.CSSDocumentRule.prototype.constructor = CSSOM.CSSDocumentRule;
    CSSOM.CSSDocumentRule.prototype.type = 10;
    Object.defineProperty(CSSOM.CSSDocumentRule.prototype, "cssText", {
      get: function() {
        var cssTexts = [];
        for (var i = 0, length = this.cssRules.length; i < length; i++) {
          cssTexts.push(this.cssRules[i].cssText);
        }
        return "@-moz-document " + this.matcher.matcherText + " {" + cssTexts.join("") + "}";
      }
    });
    exports2.CSSDocumentRule = CSSOM.CSSDocumentRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/parse.js
var require_parse2 = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/parse.js"(exports2) {
    var CSSOM = {};
    CSSOM.parse = function parse6(token) {
      var i = 0;
      var state = "before-selector";
      var index;
      var buffer = "";
      var valueParenthesisDepth = 0;
      var SIGNIFICANT_WHITESPACE = {
        "selector": true,
        "value": true,
        "value-parenthesis": true,
        "atRule": true,
        "importRule-begin": true,
        "importRule": true,
        "atBlock": true,
        "conditionBlock": true,
        "documentRule-begin": true
      };
      var styleSheet = new CSSOM.CSSStyleSheet();
      var currentScope = styleSheet;
      var parentRule;
      var ancestorRules = [];
      var hasAncestors = false;
      var prevScope;
      var name, priority = "", styleRule, mediaRule, supportsRule, importRule, fontFaceRule, keyframesRule, documentRule, hostRule;
      var atKeyframesRegExp = /@(-(?:\w+-)+)?keyframes/g;
      var parseError = function(message) {
        var lines = token.substring(0, i).split("\n");
        var lineCount = lines.length;
        var charCount = lines.pop().length + 1;
        var error = new Error(message + " (line " + lineCount + ", char " + charCount + ")");
        error.line = lineCount;
        error["char"] = charCount;
        error.styleSheet = styleSheet;
        throw error;
      };
      for (var character; character = token.charAt(i); i++) {
        switch (character) {
          case " ":
          case "	":
          case "\r":
          case "\n":
          case "\f":
            if (SIGNIFICANT_WHITESPACE[state]) {
              buffer += character;
            }
            break;
          case '"':
            index = i + 1;
            do {
              index = token.indexOf('"', index) + 1;
              if (!index) {
                parseError('Unmatched "');
              }
            } while (token[index - 2] === "\\");
            buffer += token.slice(i, index);
            i = index - 1;
            switch (state) {
              case "before-value":
                state = "value";
                break;
              case "importRule-begin":
                state = "importRule";
                break;
            }
            break;
          case "'":
            index = i + 1;
            do {
              index = token.indexOf("'", index) + 1;
              if (!index) {
                parseError("Unmatched '");
              }
            } while (token[index - 2] === "\\");
            buffer += token.slice(i, index);
            i = index - 1;
            switch (state) {
              case "before-value":
                state = "value";
                break;
              case "importRule-begin":
                state = "importRule";
                break;
            }
            break;
          case "/":
            if (token.charAt(i + 1) === "*") {
              i += 2;
              index = token.indexOf("*/", i);
              if (index === -1) {
                parseError("Missing */");
              } else {
                i = index + 1;
              }
            } else {
              buffer += character;
            }
            if (state === "importRule-begin") {
              buffer += " ";
              state = "importRule";
            }
            break;
          case "@":
            if (token.indexOf("@-moz-document", i) === i) {
              state = "documentRule-begin";
              documentRule = new CSSOM.CSSDocumentRule();
              documentRule.__starts = i;
              i += "-moz-document".length;
              buffer = "";
              break;
            } else if (token.indexOf("@media", i) === i) {
              state = "atBlock";
              mediaRule = new CSSOM.CSSMediaRule();
              mediaRule.__starts = i;
              i += "media".length;
              buffer = "";
              break;
            } else if (token.indexOf("@supports", i) === i) {
              state = "conditionBlock";
              supportsRule = new CSSOM.CSSSupportsRule();
              supportsRule.__starts = i;
              i += "supports".length;
              buffer = "";
              break;
            } else if (token.indexOf("@host", i) === i) {
              state = "hostRule-begin";
              i += "host".length;
              hostRule = new CSSOM.CSSHostRule();
              hostRule.__starts = i;
              buffer = "";
              break;
            } else if (token.indexOf("@import", i) === i) {
              state = "importRule-begin";
              i += "import".length;
              buffer += "@import";
              break;
            } else if (token.indexOf("@font-face", i) === i) {
              state = "fontFaceRule-begin";
              i += "font-face".length;
              fontFaceRule = new CSSOM.CSSFontFaceRule();
              fontFaceRule.__starts = i;
              buffer = "";
              break;
            } else {
              atKeyframesRegExp.lastIndex = i;
              var matchKeyframes = atKeyframesRegExp.exec(token);
              if (matchKeyframes && matchKeyframes.index === i) {
                state = "keyframesRule-begin";
                keyframesRule = new CSSOM.CSSKeyframesRule();
                keyframesRule.__starts = i;
                keyframesRule._vendorPrefix = matchKeyframes[1];
                i += matchKeyframes[0].length - 1;
                buffer = "";
                break;
              } else if (state === "selector") {
                state = "atRule";
              }
            }
            buffer += character;
            break;
          case "{":
            if (state === "selector" || state === "atRule") {
              styleRule.selectorText = buffer.trim();
              styleRule.style.__starts = i;
              buffer = "";
              state = "before-name";
            } else if (state === "atBlock") {
              mediaRule.media.mediaText = buffer.trim();
              if (parentRule) {
                ancestorRules.push(parentRule);
              }
              currentScope = parentRule = mediaRule;
              mediaRule.parentStyleSheet = styleSheet;
              buffer = "";
              state = "before-selector";
            } else if (state === "conditionBlock") {
              supportsRule.conditionText = buffer.trim();
              if (parentRule) {
                ancestorRules.push(parentRule);
              }
              currentScope = parentRule = supportsRule;
              supportsRule.parentStyleSheet = styleSheet;
              buffer = "";
              state = "before-selector";
            } else if (state === "hostRule-begin") {
              if (parentRule) {
                ancestorRules.push(parentRule);
              }
              currentScope = parentRule = hostRule;
              hostRule.parentStyleSheet = styleSheet;
              buffer = "";
              state = "before-selector";
            } else if (state === "fontFaceRule-begin") {
              if (parentRule) {
                fontFaceRule.parentRule = parentRule;
              }
              fontFaceRule.parentStyleSheet = styleSheet;
              styleRule = fontFaceRule;
              buffer = "";
              state = "before-name";
            } else if (state === "keyframesRule-begin") {
              keyframesRule.name = buffer.trim();
              if (parentRule) {
                ancestorRules.push(parentRule);
                keyframesRule.parentRule = parentRule;
              }
              keyframesRule.parentStyleSheet = styleSheet;
              currentScope = parentRule = keyframesRule;
              buffer = "";
              state = "keyframeRule-begin";
            } else if (state === "keyframeRule-begin") {
              styleRule = new CSSOM.CSSKeyframeRule();
              styleRule.keyText = buffer.trim();
              styleRule.__starts = i;
              buffer = "";
              state = "before-name";
            } else if (state === "documentRule-begin") {
              documentRule.matcher.matcherText = buffer.trim();
              if (parentRule) {
                ancestorRules.push(parentRule);
                documentRule.parentRule = parentRule;
              }
              currentScope = parentRule = documentRule;
              documentRule.parentStyleSheet = styleSheet;
              buffer = "";
              state = "before-selector";
            }
            break;
          case ":":
            if (state === "name") {
              name = buffer.trim();
              buffer = "";
              state = "before-value";
            } else {
              buffer += character;
            }
            break;
          case "(":
            if (state === "value") {
              if (buffer.trim() === "expression") {
                var info = new CSSOM.CSSValueExpression(token, i).parse();
                if (info.error) {
                  parseError(info.error);
                } else {
                  buffer += info.expression;
                  i = info.idx;
                }
              } else {
                state = "value-parenthesis";
                valueParenthesisDepth = 1;
                buffer += character;
              }
            } else if (state === "value-parenthesis") {
              valueParenthesisDepth++;
              buffer += character;
            } else {
              buffer += character;
            }
            break;
          case ")":
            if (state === "value-parenthesis") {
              valueParenthesisDepth--;
              if (valueParenthesisDepth === 0) state = "value";
            }
            buffer += character;
            break;
          case "!":
            if (state === "value" && token.indexOf("!important", i) === i) {
              priority = "important";
              i += "important".length;
            } else {
              buffer += character;
            }
            break;
          case ";":
            switch (state) {
              case "value":
                styleRule.style.setProperty(name, buffer.trim(), priority);
                priority = "";
                buffer = "";
                state = "before-name";
                break;
              case "atRule":
                buffer = "";
                state = "before-selector";
                break;
              case "importRule":
                importRule = new CSSOM.CSSImportRule();
                importRule.parentStyleSheet = importRule.styleSheet.parentStyleSheet = styleSheet;
                importRule.cssText = buffer + character;
                styleSheet.cssRules.push(importRule);
                buffer = "";
                state = "before-selector";
                break;
              default:
                buffer += character;
                break;
            }
            break;
          case "}":
            switch (state) {
              case "value":
                styleRule.style.setProperty(name, buffer.trim(), priority);
                priority = "";
              case "before-name":
              case "name":
                styleRule.__ends = i + 1;
                if (parentRule) {
                  styleRule.parentRule = parentRule;
                }
                styleRule.parentStyleSheet = styleSheet;
                currentScope.cssRules.push(styleRule);
                buffer = "";
                if (currentScope.constructor === CSSOM.CSSKeyframesRule) {
                  state = "keyframeRule-begin";
                } else {
                  state = "before-selector";
                }
                break;
              case "keyframeRule-begin":
              case "before-selector":
              case "selector":
                if (!parentRule) {
                  parseError("Unexpected }");
                }
                hasAncestors = ancestorRules.length > 0;
                while (ancestorRules.length > 0) {
                  parentRule = ancestorRules.pop();
                  if (parentRule.constructor.name === "CSSMediaRule" || parentRule.constructor.name === "CSSSupportsRule") {
                    prevScope = currentScope;
                    currentScope = parentRule;
                    currentScope.cssRules.push(prevScope);
                    break;
                  }
                  if (ancestorRules.length === 0) {
                    hasAncestors = false;
                  }
                }
                if (!hasAncestors) {
                  currentScope.__ends = i + 1;
                  styleSheet.cssRules.push(currentScope);
                  currentScope = styleSheet;
                  parentRule = null;
                }
                buffer = "";
                state = "before-selector";
                break;
            }
            break;
          default:
            switch (state) {
              case "before-selector":
                state = "selector";
                styleRule = new CSSOM.CSSStyleRule();
                styleRule.__starts = i;
                break;
              case "before-name":
                state = "name";
                break;
              case "before-value":
                state = "value";
                break;
              case "importRule-begin":
                state = "importRule";
                break;
            }
            buffer += character;
            break;
        }
      }
      return styleSheet;
    };
    exports2.parse = CSSOM.parse;
    CSSOM.CSSStyleSheet = require_CSSStyleSheet().CSSStyleSheet;
    CSSOM.CSSStyleRule = require_CSSStyleRule().CSSStyleRule;
    CSSOM.CSSImportRule = require_CSSImportRule().CSSImportRule;
    CSSOM.CSSGroupingRule = require_CSSGroupingRule().CSSGroupingRule;
    CSSOM.CSSMediaRule = require_CSSMediaRule().CSSMediaRule;
    CSSOM.CSSConditionRule = require_CSSConditionRule().CSSConditionRule;
    CSSOM.CSSSupportsRule = require_CSSSupportsRule().CSSSupportsRule;
    CSSOM.CSSFontFaceRule = require_CSSFontFaceRule().CSSFontFaceRule;
    CSSOM.CSSHostRule = require_CSSHostRule().CSSHostRule;
    CSSOM.CSSStyleDeclaration = require_CSSStyleDeclaration().CSSStyleDeclaration;
    CSSOM.CSSKeyframeRule = require_CSSKeyframeRule().CSSKeyframeRule;
    CSSOM.CSSKeyframesRule = require_CSSKeyframesRule().CSSKeyframesRule;
    CSSOM.CSSValueExpression = require_CSSValueExpression().CSSValueExpression;
    CSSOM.CSSDocumentRule = require_CSSDocumentRule().CSSDocumentRule;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSStyleDeclaration.js
var require_CSSStyleDeclaration = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/CSSStyleDeclaration.js"(exports2) {
    var CSSOM = {};
    CSSOM.CSSStyleDeclaration = function CSSStyleDeclaration2() {
      this.length = 0;
      this.parentRule = null;
      this._importants = {};
    };
    CSSOM.CSSStyleDeclaration.prototype = {
      constructor: CSSOM.CSSStyleDeclaration,
      /**
       *
       * @param {string} name
       * @see http://www.w3.org/TR/DOM-Level-2-Style/css.html#CSS-CSSStyleDeclaration-getPropertyValue
       * @return {string} the value of the property if it has been explicitly set for this declaration block.
       * Returns the empty string if the property has not been set.
       */
      getPropertyValue: function(name) {
        return this[name] || "";
      },
      /**
       *
       * @param {string} name
       * @param {string} value
       * @param {string} [priority=null] "important" or null
       * @see http://www.w3.org/TR/DOM-Level-2-Style/css.html#CSS-CSSStyleDeclaration-setProperty
       */
      setProperty: function(name, value, priority) {
        if (this[name]) {
          var index = Array.prototype.indexOf.call(this, name);
          if (index < 0) {
            this[this.length] = name;
            this.length++;
          }
        } else {
          this[this.length] = name;
          this.length++;
        }
        this[name] = value + "";
        this._importants[name] = priority;
      },
      /**
       *
       * @param {string} name
       * @see http://www.w3.org/TR/DOM-Level-2-Style/css.html#CSS-CSSStyleDeclaration-removeProperty
       * @return {string} the value of the property if it has been explicitly set for this declaration block.
       * Returns the empty string if the property has not been set or the property name does not correspond to a known CSS property.
       */
      removeProperty: function(name) {
        if (!(name in this)) {
          return "";
        }
        var index = Array.prototype.indexOf.call(this, name);
        if (index < 0) {
          return "";
        }
        var prevValue = this[name];
        this[name] = "";
        Array.prototype.splice.call(this, index, 1);
        return prevValue;
      },
      getPropertyCSSValue: function() {
      },
      /**
       *
       * @param {String} name
       */
      getPropertyPriority: function(name) {
        return this._importants[name] || "";
      },
      /**
       *   element.style.overflow = "auto"
       *   element.style.getPropertyShorthand("overflow-x")
       *   -> "overflow"
       */
      getPropertyShorthand: function() {
      },
      isPropertyImplicit: function() {
      },
      // Doesn't work in IE < 9
      get cssText() {
        var properties = [];
        for (var i = 0, length = this.length; i < length; ++i) {
          var name = this[i];
          var value = this.getPropertyValue(name);
          var priority = this.getPropertyPriority(name);
          if (priority) {
            priority = " !" + priority;
          }
          properties[i] = name + ": " + value + priority + ";";
        }
        return properties.join(" ");
      },
      set cssText(text3) {
        var i, name;
        for (i = this.length; i--; ) {
          name = this[i];
          this[name] = "";
        }
        Array.prototype.splice.call(this, 0, this.length);
        this._importants = {};
        var dummyRule = CSSOM.parse("#bogus{" + text3 + "}").cssRules[0].style;
        var length = dummyRule.length;
        for (i = 0; i < length; ++i) {
          name = dummyRule[i];
          this.setProperty(dummyRule[i], dummyRule.getPropertyValue(name), dummyRule.getPropertyPriority(name));
        }
      }
    };
    exports2.CSSStyleDeclaration = CSSOM.CSSStyleDeclaration;
    CSSOM.parse = require_parse2().parse;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/clone.js
var require_clone = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/clone.js"(exports2) {
    var CSSOM = {
      CSSStyleSheet: require_CSSStyleSheet().CSSStyleSheet,
      CSSRule: require_CSSRule().CSSRule,
      CSSStyleRule: require_CSSStyleRule().CSSStyleRule,
      CSSGroupingRule: require_CSSGroupingRule().CSSGroupingRule,
      CSSConditionRule: require_CSSConditionRule().CSSConditionRule,
      CSSMediaRule: require_CSSMediaRule().CSSMediaRule,
      CSSSupportsRule: require_CSSSupportsRule().CSSSupportsRule,
      CSSStyleDeclaration: require_CSSStyleDeclaration().CSSStyleDeclaration,
      CSSKeyframeRule: require_CSSKeyframeRule().CSSKeyframeRule,
      CSSKeyframesRule: require_CSSKeyframesRule().CSSKeyframesRule
    };
    CSSOM.clone = function clone(stylesheet) {
      var cloned = new CSSOM.CSSStyleSheet();
      var rules = stylesheet.cssRules;
      if (!rules) {
        return cloned;
      }
      for (var i = 0, rulesLength = rules.length; i < rulesLength; i++) {
        var rule = rules[i];
        var ruleClone = cloned.cssRules[i] = new rule.constructor();
        var style = rule.style;
        if (style) {
          var styleClone = ruleClone.style = new CSSOM.CSSStyleDeclaration();
          for (var j = 0, styleLength = style.length; j < styleLength; j++) {
            var name = styleClone[j] = style[j];
            styleClone[name] = style[name];
            styleClone._importants[name] = style.getPropertyPriority(name);
          }
          styleClone.length = style.length;
        }
        if (rule.hasOwnProperty("keyText")) {
          ruleClone.keyText = rule.keyText;
        }
        if (rule.hasOwnProperty("selectorText")) {
          ruleClone.selectorText = rule.selectorText;
        }
        if (rule.hasOwnProperty("mediaText")) {
          ruleClone.mediaText = rule.mediaText;
        }
        if (rule.hasOwnProperty("conditionText")) {
          ruleClone.conditionText = rule.conditionText;
        }
        if (rule.hasOwnProperty("cssRules")) {
          ruleClone.cssRules = clone(rule).cssRules;
        }
      }
      return cloned;
    };
    exports2.clone = CSSOM.clone;
  }
});

// node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/index.js
var require_lib = __commonJS({
  "node_modules/.pnpm/cssom@0.5.0/node_modules/cssom/lib/index.js"(exports2) {
    "use strict";
    exports2.CSSStyleDeclaration = require_CSSStyleDeclaration().CSSStyleDeclaration;
    exports2.CSSRule = require_CSSRule().CSSRule;
    exports2.CSSGroupingRule = require_CSSGroupingRule().CSSGroupingRule;
    exports2.CSSConditionRule = require_CSSConditionRule().CSSConditionRule;
    exports2.CSSStyleRule = require_CSSStyleRule().CSSStyleRule;
    exports2.MediaList = require_MediaList().MediaList;
    exports2.CSSMediaRule = require_CSSMediaRule().CSSMediaRule;
    exports2.CSSSupportsRule = require_CSSSupportsRule().CSSSupportsRule;
    exports2.CSSImportRule = require_CSSImportRule().CSSImportRule;
    exports2.CSSFontFaceRule = require_CSSFontFaceRule().CSSFontFaceRule;
    exports2.CSSHostRule = require_CSSHostRule().CSSHostRule;
    exports2.StyleSheet = require_StyleSheet().StyleSheet;
    exports2.CSSStyleSheet = require_CSSStyleSheet().CSSStyleSheet;
    exports2.CSSKeyframesRule = require_CSSKeyframesRule().CSSKeyframesRule;
    exports2.CSSKeyframeRule = require_CSSKeyframeRule().CSSKeyframeRule;
    exports2.MatcherList = require_MatcherList().MatcherList;
    exports2.CSSDocumentRule = require_CSSDocumentRule().CSSDocumentRule;
    exports2.CSSValue = require_CSSValue().CSSValue;
    exports2.CSSValueExpression = require_CSSValueExpression().CSSValueExpression;
    exports2.parse = require_parse2().parse;
    exports2.clone = require_clone().clone;
  }
});

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/commonjs/canvas-shim.cjs
var require_canvas_shim = __commonJS({
  "node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/commonjs/canvas-shim.cjs"(exports2, module2) {
    var Canvas2 = class {
      constructor(width, height) {
        this.width = width;
        this.height = height;
      }
      getContext() {
        return null;
      }
      toDataURL() {
        return "";
      }
    };
    module2.exports = {
      createCanvas: (width, height) => new Canvas2(width, height)
    };
  }
});

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/commonjs/canvas.cjs
var require_canvas = __commonJS({
  "node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/commonjs/canvas.cjs"(exports2, module2) {
    try {
      module2.exports = require("canvas");
    } catch (fallback) {
      module2.exports = require_canvas_shim();
    }
  }
});

// packages/jd/jd/index.ts
var jd_exports = {};
__export(jd_exports, {
  default: () => jd_default,
  jdDetailPage: () => jdDetailPage,
  jdPlatformPackage: () => jdPlatformPackage,
  jdSearchPage: () => jdSearchPage,
  jdShopPage: () => jdShopPage
});
module.exports = __toCommonJS(jd_exports);

// packages/jd/jd/detail/action-handler.ts
var import_plugins5 = require("@dabi/plugins");

// packages/jd/jd/detail/actions.ts
var JD_DETAIL_DOWNLOAD_PRODUCT_INFO_CAPABILITY = "jd.product.downloadInfo";
var JD_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY = "jd.product.downloadMainImages";
var JD_DETAIL_DOWNLOAD_MAIN_VIDEOS_CAPABILITY = "jd.product.downloadMainVideos";
var JD_DETAIL_DOWNLOAD_SKU_IMAGES_CAPABILITY = "jd.product.downloadSkuImages";
var JD_DETAIL_EXPORT_SKU_LIST_CAPABILITY = "jd.product.exportSkuList";
var JD_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY = "jd.product.downloadDetailImages";
var JD_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY = "jd.product.downloadDetailImageFiles";
var JD_DETAIL_COLLECT_REVIEWS_CAPABILITY = "jd.product.collectReviews";
var JD_DETAIL_COLLECT_QA_CAPABILITY = "jd.product.collectQa";
var JD_DETAIL_CANCEL_SOCIAL_COLLECTION_CAPABILITY = "jd.product.cancelSocialCollect";

// packages/jd/jd/detail/collectors/review-browse.ts
var import_plugins2 = require("@dabi/plugins");

// packages/jd/jd/detail/collectors/response-paced-browser.ts
var import_plugins = require("@dabi/plugins");
var JD_TRACKER_KEY = "__dabiJdPagedResponseTrackerV1";
var JD_RESPONSE_TIMEOUT_MS = 18e3;
var JD_SCROLL_RESPONSE_IDLE_MS = 1200;
function record(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function cancelledError() {
  const error = new Error("\u52A8\u4F5C\u5DF2\u53D6\u6D88");
  error.errorCode = "ACTION_CANCELLED";
  return error;
}
function throwIfCancelled(signal) {
  if (signal?.aborted) throw cancelledError();
}
function trackedResponse(result) {
  const tracked = record(result.context.execute_jdApiResponse);
  if (tracked.ok !== true) return null;
  const response = record(tracked.response);
  return Object.keys(response).length ? response : null;
}
function trackedCollectionEnded(result) {
  const tracked = record(result.context.execute_jdApiResponse);
  return tracked.reason === "collection-ended";
}
function cleanupFailure(message, cause) {
  const error = new Error(message);
  error.errorCode = "CANCEL_CLEANUP_FAILED";
  error.cause = cause;
  return error;
}
function buildJdApiTrackerInstallFunction(functionId, ignoreCurrentSkuPreview = false) {
  const key2 = JSON.stringify(JD_TRACKER_KEY);
  const targetFunctionId = JSON.stringify(functionId);
  return `()=>{
    const root=window;
    const key=${key2};
    const functionId=${targetFunctionId};
    const previous=root[key];
    if(previous&&typeof previous.restore==='function')previous.restore();
    const xhrProto=XMLHttpRequest.prototype;
    const originalOpen=xhrProto.open;
    const originalSend=xhrProto.send;
    const originalFetch=typeof root.fetch==='function'?root.fetch:null;
    const requestUrls=new WeakMap();
    const state={functionId,queue:[],received:0,inFlight:0,active:false,stopped:false,restore:null};
    const textOf=(value)=>{
      if(typeof value==='string')return value;
      if(value==null)return '';
      try{return typeof value.toString==='function'?String(value.toString()):''}catch(_){return ''}
    };
    const matches=(url,body)=>{
      const raw=textOf(url)+'&'+textOf(body);
      let decoded=raw;
      try{decoded=decodeURIComponent(raw)}catch(_){}
      const matched=raw.includes('functionId='+functionId)
        ||raw.includes('functionId='+encodeURIComponent(functionId))
        ||decoded.includes('functionId='+functionId)
        ||decoded.includes('"functionId":"'+functionId+'"');
      if(!matched||!${JSON.stringify(ignoreCurrentSkuPreview)})return matched;
      // \u5168\u90E8\u8BC4\u4EF7\u5F39\u5C42\u8FD8\u4F1A\u5E76\u53D1\u8BFB\u53D6\u201C\u5F53\u524D\u89C4\u683C\u201D\u9884\u89C8\uFF0C\u4E0D\u5C06\u8BE5\u54CD\u5E94\u6DF7\u5165\u5168\u90E8\u8BC4\u4EF7\u3002
      const request=parse(new URLSearchParams(textOf(body)).get('body'))||parse(body);
      if(!request)return false;
      return ![true,'true',1,'1'].includes(request.isCurrentSku);
    };
    const parse=(value)=>{
      if(value&&typeof value==='object')return value;
      const text=textOf(value).trim();
      if(!text)return null;
      try{return JSON.parse(text)}catch(_){}
      const match=text.match(/^[^(]*\\(([\\s\\S]*)\\)\\s*;?$/);
      if(match)try{return JSON.parse(match[1])}catch(_){}
      return null;
    };
    const capture=(value)=>{
      if(state.stopped)return;
      const parsed=parse(value);
      if(!parsed||typeof parsed!=='object')return;
      state.queue.push(parsed);
      state.received+=1;
    };
    function wrappedOpen(method,url){
      requestUrls.set(this,textOf(url));
      return originalOpen.apply(this,arguments);
    }
    function wrappedSend(body){
      if(state.active&&matches(requestUrls.get(this)||'',body)){
        state.inFlight+=1;
        this.addEventListener('loadend',()=>{
          try{
            const value=this.responseType&&this.responseType!=='text'?this.response:this.responseText;
            capture(value);
          }catch(_){}finally{state.inFlight=Math.max(0,state.inFlight-1)}
        },{once:true});
      }
      return originalSend.apply(this,arguments);
    }
    xhrProto.open=wrappedOpen;
    xhrProto.send=wrappedSend;
    let wrappedFetch=null;
    if(originalFetch){
      wrappedFetch=function(input,init){
        const url=typeof input==='string'?input:(input&&input.url)||'';
        const matched=state.active&&matches(url,init&&init.body);
        if(matched)state.inFlight+=1;
        const request=originalFetch.apply(this,arguments);
        if(!matched)return request;
        return request.then((response)=>{
          try{
            response.clone().text().then(capture).catch(()=>{}).finally(()=>{
              state.inFlight=Math.max(0,state.inFlight-1);
            });
          }catch(_){state.inFlight=Math.max(0,state.inFlight-1)}
          return response;
        },(error)=>{
          state.inFlight=Math.max(0,state.inFlight-1);
          throw error;
        });
      };
      root.fetch=wrappedFetch;
    }
    state.restore=()=>{
      if(state.stopped)return;
      state.stopped=true;
      state.active=false;
      if(xhrProto.open===wrappedOpen)xhrProto.open=originalOpen;
      if(xhrProto.send===wrappedSend)xhrProto.send=originalSend;
      if(originalFetch&&root.fetch===wrappedFetch)root.fetch=originalFetch;
      state.queue.length=0;
    };
    root[key]=state;
    return true;
  }`;
}
function buildJdApiArmAndOpenFunction(functionId, selector, textIncludes) {
  const key2 = JSON.stringify(JD_TRACKER_KEY);
  const targetFunctionId = JSON.stringify(functionId);
  const targetSelector = JSON.stringify(selector);
  const targetText = JSON.stringify(textIncludes ?? "");
  return `()=>{
    const state=window[${key2}];
    if(!state||state.functionId!==${targetFunctionId})return false;
    const expectedText=${targetText};
    const nodes=document.querySelectorAll(${targetSelector});
    let target=null;
    for(const node of nodes){
      if(!expectedText||String(node.textContent||'').trim().includes(expectedText)){target=node;break}
    }
    if(!target)return false;
    state.queue.length=0;
    state.received=0;
    state.inFlight=0;
    state.active=true;
    target.click();
    return true;
  }`;
}
function buildJdApiTakeResponseFunction(functionId, waitForInitialRequest, endText) {
  const key2 = JSON.stringify(JD_TRACKER_KEY);
  const targetFunctionId = JSON.stringify(functionId);
  const targetEndText = JSON.stringify(endText ?? "");
  const idleWaitMs = waitForInitialRequest ? JD_RESPONSE_TIMEOUT_MS : JD_SCROLL_RESPONSE_IDLE_MS;
  return `async()=>{
    const state=window[${key2}];
    if(!state||state.functionId!==${targetFunctionId})return{ok:false,reason:'tracker-missing'};
    const take=()=>state.queue.length?state.queue.shift():null;
    const endText=${targetEndText};
    const collectionEnded=()=>{
      if(!endText)return false;
      const text=String(document.body?.innerText||document.body?.textContent||'').replace(/\\s+/g,'');
      return text.includes(endText);
    };
    let response=take();
    if(response)return{ok:true,response};
    if(collectionEnded())return{ok:false,reason:'collection-ended'};
    const deadline=Date.now()+${JD_RESPONSE_TIMEOUT_MS};
    const idleDeadline=Date.now()+${idleWaitMs};
    while(Date.now()<deadline){
      response=take();
      if(response)return{ok:true,response};
      if(collectionEnded())return{ok:false,reason:'collection-ended'};
      if(Date.now()>=idleDeadline&&state.inFlight<=0)return{ok:false,reason:'no-response-yet'};
      await new Promise((resolve)=>setTimeout(resolve,50));
    }
    return{ok:false,reason:'response-timeout'};
  }`;
}
function buildJdApiTrackerRestoreFunction() {
  const key2 = JSON.stringify(JD_TRACKER_KEY);
  return `()=>{
    const state=window[${key2}];
    if(state&&typeof state.restore==='function')state.restore();
    try{delete window[${key2}]}catch(_){window[${key2}]=undefined}
    return true;
  }`;
}
async function collectJdResponsePacedPages(options) {
  const responseLimit = Math.max(1, Math.floor(
    options.maxResponses ?? Math.ceil(options.itemLimit / options.itemsPerResponse)
  ));
  const maxScrollAttempts = Math.max(1, Math.floor(options.maxScrollAttempts ?? 40));
  const responses = [];
  let collectedItemCount = 0;
  let primaryError;
  options.onProgress?.({
    step: 0,
    total: 0,
    action: "execute",
    description: options.description,
    sessionKey: options.sessionKey,
    count: 0,
    limitTotal: options.itemLimit,
    progress: 0
  });
  const runScript = async (script, signal) => {
    let step = 0;
    try {
      return await (0, import_plugins.runAutomationScript)(script, {}, {
        signal,
        onProgress: (progress) => {
          step = progress.step ?? step;
        }
      });
    } catch (error) {
      import_plugins.logger.warn("[jd-social] automation failed", {
        scriptId: script.id,
        stepId: script.steps[Math.max(0, step - 1)]?.id,
        collectedItemCount,
        error
      });
      throw error;
    }
  };
  try {
    let result = await runScript(options.openScript, options.signal);
    throwIfCancelled(options.signal);
    if (options.emptyResult && options.continueContextKey && result.context[options.continueContextKey] === false) {
      throw Object.assign(new Error(options.emptyResult.message), { errorCode: options.emptyResult.errorCode });
    }
    let scrollAttempts = 0;
    while (collectedItemCount < options.itemLimit && responses.length < responseLimit) {
      throwIfCancelled(options.signal);
      if (options.continueContextKey && result.context[options.continueContextKey] === false || trackedCollectionEnded(result)) break;
      const response = trackedResponse(result);
      if (response) {
        responses.push(response);
        const itemCount = Math.max(0, Math.floor(
          options.countItems?.(response) ?? options.itemsPerResponse
        ));
        collectedItemCount += itemCount;
        if (itemCount > 0) scrollAttempts = 0;
        else scrollAttempts += 1;
        const count = Math.min(options.itemLimit, collectedItemCount);
        options.onProgress?.({
          step: 0,
          total: 0,
          action: "execute",
          description: options.description,
          sessionKey: options.sessionKey,
          count,
          limitTotal: options.itemLimit,
          progress: Math.round(count / Math.max(1, options.itemLimit) * 100)
        });
        if (collectedItemCount >= options.itemLimit || responses.length >= responseLimit || options.hasMore?.(response) === false || scrollAttempts >= maxScrollAttempts) break;
      } else {
        if (responses.length === 0 || ++scrollAttempts >= maxScrollAttempts) break;
      }
      const nextScript = typeof options.nextScript === "function" ? await options.nextScript() : options.nextScript;
      throwIfCancelled(options.signal);
      result = await runScript(nextScript, options.signal);
    }
    throwIfCancelled(options.signal);
    if (options.emptyResult && collectedItemCount === 0 && (trackedCollectionEnded(result) || options.continueContextKey && result.context[options.continueContextKey] === false || responses.some((response) => options.isEmptyResponse?.(response) === true))) {
      throw Object.assign(new Error(options.emptyResult.message), { errorCode: options.emptyResult.errorCode });
    }
    return responses;
  } catch (error) {
    primaryError = error;
    throw error;
  } finally {
    try {
      const cleanup = await runScript(options.cleanupScript);
      if (cleanup?.context?.execute_jdDrawerDismissal === "offscreen") {
        import_plugins.logger.warn("[jd-social] official drawer dismissal compatibility", { reason: "close-control-offscreen", scriptId: options.cleanupScript.id });
      }
    } catch (cause) {
      if (options.signal?.aborted) throw cleanupFailure(options.cleanupErrorMessage, cause);
      if (!primaryError) throw cause;
    }
  }
}

// packages/jd/jd/detail/collectors/social-extractor.ts
function record2(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function list(value) {
  return Array.isArray(value) ? value : [];
}
function str(value) {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}
function firstString(source, keys2) {
  for (const key2 of keys2) {
    const value = str(source[key2]);
    if (value) return value;
  }
  return "";
}
function finiteNumber(value) {
  const normalized = typeof value === "number" ? value : str(value);
  if (normalized === "") return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}
function firstNumber(source, keys2) {
  for (const key2 of keys2) {
    const value = finiteNumber(source[key2]);
    if (value != null) return value;
  }
  return null;
}
function nested(source, keys2) {
  for (const key2 of keys2) {
    const value = record2(source[key2]);
    if (Object.keys(value).length) return value;
  }
  return {};
}
function mediaUrls(source, keys2, kind) {
  const urls = /* @__PURE__ */ new Set();
  const urlKeys = kind === "image" ? ["url", "imgUrl", "imageUrl", "largeUrl", "bigUrl", "picURL", "largePicURL", "sharePicUrl", "src"] : ["url", "videoUrl", "playUrl", "mainUrl", "videoPlayAddress", "src"];
  const visit = (value, depth) => {
    if (depth > 3 || value == null) return;
    if (typeof value === "string") {
      const url = value.trim().replace(/^\/\//u, "https://");
      if (/^https?:\/\//u.test(url)) urls.add(url);
      return;
    }
    if (Array.isArray(value)) {
      for (const item of value) visit(item, depth + 1);
      return;
    }
    const raw = record2(value);
    for (const key2 of urlKeys) visit(raw[key2], depth + 1);
  };
  for (const key2 of keys2) visit(source[key2], 0);
  return [...urls];
}
function specificationText(raw) {
  const direct = [
    firstString(raw, ["productColor", "color"]),
    firstString(raw, ["productSize", "size"]),
    firstString(raw, ["skuInfo", "productInfo", "referenceName"])
  ].filter(Boolean);
  const skuInfo = list(raw.skuInfoList).map((item) => {
    const value = record2(item);
    const name = firstString(value, ["name", "key", "label"]);
    const text3 = firstString(value, ["value", "text", "name"]);
    return name && text3 && name !== text3 ? `${name}:${text3}` : text3 || name;
  }).filter(Boolean);
  const wareAttributes = list(raw.wareAttribute).flatMap((item) => Object.entries(record2(item)).map(([name, value]) => {
    const text3 = str(value);
    return name && text3 ? `${name}:${text3}` : text3 || name;
  })).filter(Boolean);
  return [.../* @__PURE__ */ new Set([...direct, ...skuInfo, ...wareAttributes])].join("; ");
}
function normalizeJdReview(value, skuId, pageNo = 0) {
  const envelope = record2(value);
  const raw = Object.keys(record2(envelope.commentInfo)).length ? record2(envelope.commentInfo) : envelope;
  const contentInfo = nested(raw, ["commentData", "contentInfo", "comment"]);
  const followUp = nested(raw, ["afterUserComment", "afterComment", "followUpComment", "appendComment"]);
  const content = firstString(raw, [
    "content",
    "commentContent",
    "tagCommentContent",
    "commentData",
    "commentDataText",
    "text"
  ]) || firstString(contentInfo, ["content", "commentContent", "tagCommentContent", "commentData", "text"]);
  const reviewId = firstString(raw, ["commentGuid", "guid", "commentId", "id"]);
  const nickname = firstString(raw, ["userNickName", "nickname", "userName", "nickName"]);
  if (!reviewId && !content) return null;
  return {
    skuId,
    reviewId,
    nickname,
    createdAt: firstString(raw, ["commentDate", "creationTime", "createTime", "commentTime", "referenceTime", "createdAt"]),
    specifications: specificationText(raw),
    score: firstNumber(raw, ["commentScore", "score", "starLevel", "star"]),
    content,
    followUpContent: firstString(followUp, ["content", "commentContent", "tagCommentContent", "commentData", "text"]),
    imageUrls: mediaUrls(raw, ["images", "imageInfoList", "pictureInfoList", "commentImages"], "image"),
    videoUrls: mediaUrls(raw, ["videos", "videoInfoList", "commentVideoInfoList", "pictureInfoList"], "video"),
    usefulVoteCount: firstNumber(raw, ["praiseCnt", "usefulVoteCount", "usefulCount", "helpfulCount", "likeCount"]),
    pageNo
  };
}
function mapCapturedJdReviews(captured, skuId) {
  const rows = [];
  for (const capturedRow of captured) {
    const floors = list(capturedRow.raw).map(record2);
    const items = floors.flatMap((floor) => list(floor.data));
    for (const item of items) {
      const row = normalizeJdReview(item, skuId);
      if (!row) continue;
      rows.push(row);
    }
  }
  return rows;
}
function normalizeAnswer(value) {
  const raw = record2(value);
  const content = firstString(raw, ["answerContent", "content", "answer", "text", "answerText"]);
  if (!content) return null;
  return {
    content,
    user: firstString(raw, ["userName", "userNickName", "nickName", "nickname", "answerUserName", "shopName"]),
    time: firstString(raw, ["createTime", "creationTime", "answerTime", "createdAt"])
  };
}
function normalizeJdQa(value, skuId, pageNo = 0) {
  const envelope = record2(value);
  const clusterQuestion = record2(list(envelope.clusterList)[0]);
  const raw = Object.keys(clusterQuestion).length ? clusterQuestion : Object.keys(record2(envelope.questionInfo)).length ? record2(envelope.questionInfo) : Object.keys(record2(envelope.qaItem)).length ? record2(envelope.qaItem) : envelope;
  const question = firstString(raw, ["questionContent", "content", "question", "questionText", "title"]);
  const questionId = firstString(raw, ["questionId", "id", "questionGuid"]);
  if (!questionId && !question) return null;
  const answers = [
    ...list(raw.answerList),
    ...list(raw.answers),
    ...list(raw.topAnswerList)
  ].map(normalizeAnswer).filter((answer) => answer !== null);
  const first = answers[0];
  return {
    skuId,
    questionId,
    questionTime: firstString(raw, ["createTime", "creationTime", "questionTime", "createdAt"]),
    question,
    answerCount: firstNumber(raw, ["answerCount", "answerNum", "replyCount"]),
    firstAnswer: first?.content ?? "",
    firstAnswerUser: first?.user ?? "",
    firstAnswerTime: first?.time ?? "",
    allAnswers: answers.map((answer) => answer.content),
    pageNo
  };
}
function mapCapturedJdQa(captured, skuId) {
  const rows = [];
  const seen = /* @__PURE__ */ new Set();
  for (const capturedRow of captured) {
    const row = normalizeJdQa(capturedRow.raw, skuId);
    if (!row) continue;
    const key2 = row.questionId || row.question;
    if (!key2 || seen.has(key2)) continue;
    seen.add(key2);
    rows.push(row);
  }
  return rows;
}

// packages/jd/jd/detail/collectors/review-browse.ts
var JD_REVIEW_SESSION_KEY = "jdCommentApi";
var JD_REVIEW_DEFAULT_LIMIT = 200;
var JD_REVIEW_ITEMS_PER_RESPONSE = 10;
var JD_REVIEW_FUNCTION_ID = "getCommentListPage";
var ACTIVATE_REVIEW_TAB = `()=>{const tabs=document.querySelectorAll('div.item');for(const tab of tabs){if(String(tab.textContent||'').trim()==='\u5927\u5BB6\u8BC4'){tab.click();return true}}return false}`;
var REVIEW_CLOSE_SELECTOR = '[class*="rateListBox"] [class*="closeIcon"]';
var REVIEW_SCROLL_SELECTOR = '[class*="rateListContainer"]';
var REVIEW_MIN_SCROLL_DISTANCE = 600;
var REVIEW_FILTERED_END_TEXT = "\u5DF2\u4E3A\u60A8\u8FC7\u6EE4\u4E86\u53C2\u8003\u4EF7\u503C\u4E0D\u5927\u7684\u8BC4\u4EF7";
var CAN_CONTINUE_REVIEW_BROWSING = `()=>{const text=String(document.body?.innerText||document.body?.textContent||'').replace(/\\s+/g,'');return !text.includes(${JSON.stringify(REVIEW_FILTERED_END_TEXT)})}`;
var READ_REVIEW_SCROLL_REMAINING = `(()=>{
  const hit=document.elementFromPoint(window.innerWidth/2,window.innerHeight/2);
  const list=hit?.closest(${JSON.stringify(REVIEW_SCROLL_SELECTOR)});
  if(!list||list.clientHeight<=0)return null;
  return list.scrollHeight-list.clientHeight-list.scrollTop;
})()`;
async function buildJdReviewNextPageScript() {
  const remaining = await import_plugins2.browser.eval(READ_REVIEW_SCROLL_REMAINING, { timeoutMs: 1e3 }).catch(() => null);
  const distance = typeof remaining === "number" && Number.isFinite(remaining) ? Math.max(REVIEW_MIN_SCROLL_DISTANCE, Math.ceil(remaining)) : REVIEW_MIN_SCROLL_DISTANCE;
  return buildJdReviewNextResponseScript(distance);
}
function ended(value) {
  return value === false || value === "false" || value === 0 || value === "0";
}
var WAIT_REVIEW_ENTRY = String.raw`async()=>{
  const sku=location.pathname.match(/^\/(\d+)\.html$/)?.[1];
  const deadline=Date.now()+12000;
  while(Date.now()<deadline){
    if(location.pathname.match(/^\/(\d+)\.html$/)?.[1]!==sku)throw new Error('当前商品已变化');
    const root=document.querySelector('.comment-root');
    if(root?.querySelector('.all-btn'))return true;
    let fiber=root?.[Object.keys(root).find(key=>key.startsWith('__reactFiber'))];
    for(let depth=0;fiber&&depth<8;depth++,fiber=fiber.return){
      const props=fiber.memoizedProps;
      const data=props?.state;
      if(sku&&String(props?.pageConfigVO?.skuid)===sku&&data
        &&Array.isArray(data.commentInfoList)&&Array.isArray(data.questionList)
        &&/^\d+(?:\.\d+)?(?:万|亿)?\+?$/.test(String(data.allCntStr??'').trim())
        &&data.commentInfoList.length===0)return false;
    }
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  throw new Error('未能确认评价内容是否已加载');
}`;
function buildJdReviewBrowseScript(_limitTotal) {
  return {
    id: "__inline:jd-review-browse",
    platform: "jd",
    name: "\u4EAC\u4E1C \xB7 \u8BC4\u4EF7\u6A21\u62DF\u6D4F\u89C8\u91C7\u96C6(\u5185\u8054)",
    steps: [
      {
        id: "installReviewApiTracker",
        description: "\u5F00\u542F\u4EAC\u4E1C\u8BC4\u4EF7\u63A5\u53E3\u9010\u9875\u76D1\u542C",
        action: "execute",
        params: {
          fn: buildJdApiTrackerInstallFunction(JD_REVIEW_FUNCTION_ID, true),
          saveAs: "reviewApiTrackerInstalled"
        }
      },
      {
        id: "activateReviewTab",
        description: "\u5207\u6362\u5230\u5927\u5BB6\u8BC4",
        action: "execute",
        params: { fn: ACTIVATE_REVIEW_TAB, saveAs: "reviewTabActivated" }
      },
      {
        id: "waitReviewEntry",
        description: "\u786E\u8BA4\u8BC4\u4EF7\u5185\u5BB9\u662F\u5426\u5DF2\u52A0\u8F7D",
        action: "execute",
        params: { fn: WAIT_REVIEW_ENTRY, saveAs: "reviewShouldContinue" }
      },
      {
        id: "openReviewDrawer",
        description: "\u5F00\u542F\u76D1\u542C\u5E76\u6253\u5F00\u5168\u90E8\u8BC4\u4EF7",
        action: "execute",
        when: "execute_reviewShouldContinue",
        params: {
          fn: buildJdApiArmAndOpenFunction(JD_REVIEW_FUNCTION_ID, ".all-btn", "\u5168\u90E8\u8BC4\u4EF7"),
          saveAs: "reviewDrawerOpened"
        }
      },
      {
        id: "waitReviewDrawer",
        description: "\u7B49\u5F85\u8BC4\u4EF7\u5F39\u5C42",
        action: "waitForElement",
        when: "execute_reviewDrawerOpened",
        timeout: 15e3,
        timeoutMode: "continue",
        target: { selector: REVIEW_SCROLL_SELECTOR }
      },
      {
        id: "waitFirstReviewResponse",
        description: "\u63A5\u6536\u7B2C\u4E00\u9875\u8BC4\u4EF7\u63A5\u53E3\u54CD\u5E94",
        action: "execute",
        when: "execute_reviewDrawerOpened",
        params: {
          fn: buildJdApiTakeResponseFunction(JD_REVIEW_FUNCTION_ID, true, REVIEW_FILTERED_END_TEXT),
          saveAs: "jdApiResponse"
        }
      }
    ]
  };
}
function buildJdReviewNextResponseScript(distance) {
  const extraPauseMs = Math.random() < 0.25 ? 1300 + Math.round(Math.random() * 300) : 0;
  return {
    id: "__inline:jd-review-next-response",
    platform: "jd",
    name: "\u4EAC\u4E1C \xB7 \u8BC4\u4EF7\u9010\u9875\u91C7\u96C6(\u5185\u8054)",
    steps: [
      {
        id: "detectReviewEnd",
        description: "\u68C0\u67E5\u4EAC\u4E1C\u662F\u5426\u5DF2\u9690\u85CF\u540E\u7EED\u4F4E\u53C2\u8003\u4EF7\u503C\u8BC4\u4EF7",
        action: "execute",
        params: {
          fn: CAN_CONTINUE_REVIEW_BROWSING,
          saveAs: "reviewShouldContinue"
        }
      },
      {
        id: "scrollReviewDrawerOnce",
        description: "\u7528\u865A\u62DF\u9F20\u6807\u6EDA\u52A8\u8BC4\u4EF7\u5F39\u5C42",
        action: "scroll",
        when: "execute_reviewShouldContinue",
        timeoutMode: "continue",
        postWait: [1600 + extraPauseMs, 3600 + extraPauseMs],
        params: { deltaY: distance }
      },
      {
        id: "waitReviewResponseAfterScroll",
        description: "\u7B49\u5F85\u672C\u6B21\u6EDA\u52A8\u89E6\u53D1\u7684\u8BC4\u4EF7\u54CD\u5E94",
        action: "execute",
        when: "execute_reviewShouldContinue",
        params: {
          fn: buildJdApiTakeResponseFunction(
            JD_REVIEW_FUNCTION_ID,
            false,
            REVIEW_FILTERED_END_TEXT
          ),
          saveAs: "jdApiResponse"
        }
      }
    ]
  };
}
function buildJdReviewCloseScript() {
  return {
    id: "__inline:jd-review-close",
    platform: "jd",
    name: "\u4EAC\u4E1C \xB7 \u5173\u95ED\u8BC4\u4EF7\u5F39\u5C42(\u5185\u8054)",
    steps: [
      {
        id: "restoreReviewApiTracker",
        description: "\u5173\u95ED\u4EAC\u4E1C\u8BC4\u4EF7\u63A5\u53E3\u76D1\u542C",
        action: "execute",
        params: { fn: buildJdApiTrackerRestoreFunction() }
      },
      {
        id: "detectReviewDrawer",
        description: "\u68C0\u67E5\u8BC4\u4EF7\u5F39\u5C42\u662F\u5426\u6253\u5F00",
        action: "execute",
        params: {
          fn: `()=>{const el=document.querySelector(${JSON.stringify(REVIEW_CLOSE_SELECTOR)});if(!el)return false;const rect=el.getBoundingClientRect();const style=getComputedStyle(el);return rect.width>0&&rect.height>0&&style.display!=='none'&&style.visibility!=='hidden'&&rect.left>=0&&rect.top>=0&&rect.right<=innerWidth&&rect.bottom<=innerHeight}`,
          saveAs: "reviewDrawerOpen"
        }
      },
      {
        id: "closeReviewDrawer",
        description: "\u5173\u95ED\u8BC4\u4EF7\u5F39\u5C42",
        action: "click",
        when: "execute_reviewDrawerOpen",
        timeout: 12e3,
        target: { selector: REVIEW_CLOSE_SELECTOR }
      },
      {
        id: "closeOffscreenReviewDrawer",
        description: "\u786E\u8BA4\u8BC4\u4EF7\u5F39\u5C42\u5DF2\u5173\u95ED",
        action: "execute",
        params: {
          // 仅对已确认位于视口外的官方关闭控件使用受控兼容分支；正常布局仍由上一步可信点击关闭。
          fn: `async()=>{const selector=${JSON.stringify(REVIEW_CLOSE_SELECTOR)};const visible=()=>{const el=document.querySelector(selector);if(!el)return null;const rect=el.getBoundingClientRect();const style=getComputedStyle(el);return rect.width>0&&rect.height>0&&style.display!=='none'&&style.visibility!=='hidden'?el:null};const close=visible();let mode='trusted';if(close){const rect=close.getBoundingClientRect();if(rect.left<0||rect.top<0||rect.right>innerWidth||rect.bottom>innerHeight){mode='offscreen';close.click()}}const deadline=Date.now()+2000;while(Date.now()<deadline){if(!visible())return mode;await new Promise(resolve=>setTimeout(resolve,50))}throw new Error('\u8BC4\u4EF7\u5F39\u5C42\u672A\u5173\u95ED')}`,
          saveAs: "jdDrawerDismissal"
        }
      }
    ]
  };
}
async function collectJdReviewsByBrowsing(skuId, limitTotal = JD_REVIEW_DEFAULT_LIMIT, onProgress, signal) {
  const responses = await collectJdResponsePacedPages({
    functionId: JD_REVIEW_FUNCTION_ID,
    sessionKey: JD_REVIEW_SESSION_KEY,
    itemLimit: limitTotal,
    itemsPerResponse: JD_REVIEW_ITEMS_PER_RESPONSE,
    openScript: buildJdReviewBrowseScript(limitTotal),
    nextScript: buildJdReviewNextPageScript,
    cleanupScript: buildJdReviewCloseScript(),
    description: "\u6536\u5230\u4E00\u9875\u8BC4\u4EF7\u540E\u518D\u7EE7\u7EED\u6EDA\u52A8",
    cleanupErrorMessage: "\u505C\u6B62\u91C7\u96C6\u540E\u5173\u95ED\u4EAC\u4E1C\u8BC4\u4EF7\u5F39\u5C42\u5931\u8D25",
    maxResponses: Math.ceil(limitTotal / JD_REVIEW_ITEMS_PER_RESPONSE) + 1,
    continueContextKey: "execute_reviewShouldContinue",
    emptyResult: { errorCode: "JD_REVIEW_EMPTY", message: "\u6682\u65E0\u53EF\u91C7\u96C6\u7684\u8BC4\u4EF7" },
    isEmptyResponse: (response) => {
      if (response.code !== 0 && response.code !== "0") return false;
      const result = response.result;
      const pageData = result?.pageInfo?.data;
      return Array.isArray(result?.floors) && ended(pageData?.hasNextPage);
    },
    countItems: (response) => {
      const result = response.result && typeof response.result === "object" ? response.result : {};
      return mapCapturedJdReviews([{ raw: result.floors }], skuId).length;
    },
    hasMore: (response) => {
      const result = response.result && typeof response.result === "object" ? response.result : {};
      const pageInfo = result.pageInfo && typeof result.pageInfo === "object" ? result.pageInfo : {};
      const pageData = pageInfo.data && typeof pageInfo.data === "object" ? pageInfo.data : {};
      return !ended(result.hasMore) && !ended(pageData.hasNextPage);
    },
    onProgress,
    signal
  });
  return mapCapturedJdReviews(
    responses.map((response) => ({ raw: response.result && typeof response.result === "object" ? response.result.floors : void 0 })),
    skuId
  ).slice(0, limitTotal);
}

// packages/jd/jd/detail/collectors/qa-browse.ts
var JD_QA_SESSION_KEY = "jdQaApi";
var JD_QA_DEFAULT_LIMIT = 100;
var JD_QA_ITEMS_PER_RESPONSE = 10;
var JD_QA_FUNCTION_ID = "getQAList";
var ACTIVATE_REVIEW_TAB2 = `()=>{const tabs=document.querySelectorAll('div.item');for(const tab of tabs){if(String(tab.textContent||'').trim()==='\u5927\u5BB6\u8BC4'){tab.click();return true}}return false}`;
var QA_DRAWER_SELECTOR = '#qaList [class*="qaListBox"]';
var QA_CLOSE_SELECTOR = '[class*="qaListBox"] [class*="closeIcon"]';
var QA_EMPTY_TEXT = "\u5546\u54C1\u597D\u4E0D\u597D\uFF0C\u53D1\u4E2A\u95EE\u9898\u95EE\u95EE\u4E70\u8FC7\u7684\u4EBA\u5427";
var WAIT_QA_ENTRY = `async()=>{
  const sku=location.pathname.match(/^\\/(\\d+)\\.html$/)?.[1];
  const deadline=Date.now()+12000;
  while(Date.now()<deadline){
    const root=document.querySelector('.answers-root');
    if(root?.querySelector('.all-btn'))return true;
    let fiber=root?.[Object.keys(root).find(key=>key.startsWith('__reactFiber'))];
    let currentEmpty=false;
    let loadedEmpty=false;
    for(let depth=0;fiber&&depth<12;depth++,fiber=fiber.return){
      const props=fiber.memoizedProps;
      if(sku&&String(props?.pageConfigVO?.skuid)===sku&&Array.isArray(props.list)&&props.list.length===0)currentEmpty=true;
      let hook=fiber.memoizedState;
      for(let index=0;hook&&index<30;index++,hook=hook.next){
        const data=hook.memoizedState;
        if(data&&Array.isArray(data.questionList)&&Array.isArray(data.commentInfoList)
          &&String(data.allCntStr??'').trim()&&data.questionList.length===0)loadedEmpty=true;
      }
    }
    if(currentEmpty&&loadedEmpty)return false;
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  throw new Error('\u672A\u80FD\u786E\u8BA4\u95EE\u5927\u5BB6\u5185\u5BB9\u662F\u5426\u5DF2\u52A0\u8F7D');
}`;
function capturedJdQa(response) {
  const result = response.result && typeof response.result === "object" ? response.result : {};
  return Array.isArray(result.questionList) ? result.questionList.map((raw) => ({ raw })) : [];
}
function buildJdQaBrowseScript(_limitTotal) {
  return {
    id: "__inline:jd-qa-browse",
    platform: "jd",
    name: "\u4EAC\u4E1C \xB7 \u95EE\u5927\u5BB6\u6A21\u62DF\u6D4F\u89C8\u91C7\u96C6(\u5185\u8054)",
    steps: [
      {
        id: "installQaApiTracker",
        description: "\u5F00\u542F\u4EAC\u4E1C\u95EE\u7B54\u63A5\u53E3\u9010\u9875\u76D1\u542C",
        action: "execute",
        params: {
          fn: buildJdApiTrackerInstallFunction(JD_QA_FUNCTION_ID),
          saveAs: "qaApiTrackerInstalled"
        }
      },
      {
        id: "activateReviewTab",
        description: "\u5207\u6362\u5230\u5927\u5BB6\u8BC4",
        action: "execute",
        params: { fn: ACTIVATE_REVIEW_TAB2, saveAs: "reviewTabActivated" }
      },
      {
        id: "waitQaEntry",
        description: "\u7B49\u5F85\u95EE\u5927\u5BB6\u5185\u5BB9\u5E76\u786E\u8BA4\u662F\u5426\u4E3A\u7A7A",
        action: "execute",
        params: { fn: WAIT_QA_ENTRY, saveAs: "qaShouldContinue" }
      },
      {
        id: "openQaDrawer",
        description: "\u5F00\u542F\u76D1\u542C\u5E76\u6253\u5F00\u5168\u90E8\u95EE\u7B54",
        action: "execute",
        when: "execute_qaShouldContinue",
        params: {
          fn: buildJdApiArmAndOpenFunction(JD_QA_FUNCTION_ID, ".answers-root .all-btn"),
          saveAs: "qaDrawerOpened"
        }
      },
      {
        id: "waitQaDrawer",
        description: "\u7B49\u5F85\u95EE\u7B54\u5F39\u5C42",
        action: "waitForElement",
        when: "execute_qaDrawerOpened",
        timeout: 15e3,
        timeoutMode: "continue",
        target: { selector: QA_DRAWER_SELECTOR }
      },
      {
        id: "detectEmptyQaDrawer",
        description: "\u786E\u8BA4\u95EE\u5927\u5BB6\u5F39\u5C42\u662F\u5426\u6709\u53EF\u89C1\u6570\u636E",
        action: "execute",
        when: "execute_qaDrawerOpened",
        params: {
          fn: `async()=>{const deadline=Date.now()+2000;let drawerFound=false;while(Date.now()<deadline){const drawer=document.querySelector(${JSON.stringify(QA_DRAWER_SELECTOR)});if(drawer){drawerFound=true;const text=String(drawer.innerText||drawer.textContent||'').replace(/\\s+/g,'');if(text.includes(${JSON.stringify(QA_EMPTY_TEXT)}))return false}await new Promise((resolve)=>setTimeout(resolve,100))}return drawerFound}`,
          saveAs: "qaShouldContinue"
        }
      },
      {
        id: "waitFirstQaResponse",
        description: "\u63A5\u6536\u7B2C\u4E00\u9875\u95EE\u5927\u5BB6\u63A5\u53E3\u54CD\u5E94",
        action: "execute",
        when: "execute_qaShouldContinue",
        params: {
          fn: buildJdApiTakeResponseFunction(JD_QA_FUNCTION_ID, true),
          saveAs: "jdApiResponse"
        }
      }
    ]
  };
}
function buildJdQaNextResponseScript() {
  return {
    id: "__inline:jd-qa-next-response",
    platform: "jd",
    name: "\u4EAC\u4E1C \xB7 \u95EE\u5927\u5BB6\u9010\u9875\u91C7\u96C6(\u5185\u8054)",
    steps: [
      {
        id: "scrollQaDrawerOnce",
        description: "\u7528\u865A\u62DF\u9F20\u6807\u6EDA\u52A8\u95EE\u5927\u5BB6\u5F39\u5C42",
        action: "scroll",
        params: { deltaY: 600 }
      },
      {
        id: "waitQaResponseAfterScroll",
        description: "\u7B49\u5F85\u672C\u6B21\u6EDA\u52A8\u89E6\u53D1\u7684\u95EE\u5927\u5BB6\u54CD\u5E94",
        action: "execute",
        params: {
          fn: buildJdApiTakeResponseFunction(JD_QA_FUNCTION_ID, false),
          saveAs: "jdApiResponse"
        }
      }
    ]
  };
}
function buildJdQaCloseScript() {
  return {
    id: "__inline:jd-qa-close",
    platform: "jd",
    name: "\u4EAC\u4E1C \xB7 \u5173\u95ED\u95EE\u7B54\u5F39\u5C42(\u5185\u8054)",
    steps: [
      {
        id: "restoreQaApiTracker",
        description: "\u5173\u95ED\u4EAC\u4E1C\u95EE\u7B54\u63A5\u53E3\u76D1\u542C",
        action: "execute",
        params: { fn: buildJdApiTrackerRestoreFunction() }
      },
      {
        id: "detectQaDrawer",
        description: "\u68C0\u67E5\u95EE\u7B54\u5F39\u5C42\u662F\u5426\u6253\u5F00",
        action: "execute",
        params: {
          fn: `()=>{const el=document.querySelector(${JSON.stringify(QA_CLOSE_SELECTOR)});if(!el)return false;const rect=el.getBoundingClientRect();const style=getComputedStyle(el);return rect.width>0&&rect.height>0&&style.display!=='none'&&style.visibility!=='hidden'}`,
          saveAs: "qaDrawerOpen"
        }
      },
      {
        id: "closeQaDrawer",
        description: "\u5173\u95ED\u95EE\u7B54\u5F39\u5C42",
        action: "execute",
        when: "execute_qaDrawerOpen",
        params: {
          fn: `async()=>{const selector=${JSON.stringify(QA_CLOSE_SELECTOR)};const visible=()=>{const el=document.querySelector(selector);if(!el)return null;const rect=el.getBoundingClientRect();const style=getComputedStyle(el);return rect.width>0&&rect.height>0&&style.display!=='none'&&style.visibility!=='hidden'?el:null};const close=visible();if(!close)return true;close.click();const deadline=Date.now()+2000;while(Date.now()<deadline){if(!visible())return true;await new Promise(resolve=>setTimeout(resolve,50))}throw new Error('\u95EE\u7B54\u5F39\u5C42\u672A\u5173\u95ED')}`
        }
      }
    ]
  };
}
async function collectJdQaByBrowsing(skuId, limitTotal = JD_QA_DEFAULT_LIMIT, onProgress, signal) {
  const countedQuestions = /* @__PURE__ */ new Set();
  const responses = await collectJdResponsePacedPages({
    functionId: JD_QA_FUNCTION_ID,
    sessionKey: JD_QA_SESSION_KEY,
    itemLimit: limitTotal,
    itemsPerResponse: JD_QA_ITEMS_PER_RESPONSE,
    openScript: buildJdQaBrowseScript(limitTotal),
    nextScript: buildJdQaNextResponseScript(),
    cleanupScript: buildJdQaCloseScript(),
    description: "\u6536\u5230\u4E00\u9875\u95EE\u5927\u5BB6\u540E\u518D\u7EE7\u7EED\u6EDA\u52A8",
    cleanupErrorMessage: "\u505C\u6B62\u91C7\u96C6\u540E\u5173\u95ED\u4EAC\u4E1C\u95EE\u7B54\u5F39\u5C42\u5931\u8D25",
    maxResponses: Math.max(1, limitTotal * 2),
    continueContextKey: "execute_qaShouldContinue",
    countItems: (response) => {
      let added = 0;
      for (const row of mapCapturedJdQa(capturedJdQa(response), skuId)) {
        const key2 = row.questionId || row.question;
        if (!key2 || countedQuestions.has(key2)) continue;
        countedQuestions.add(key2);
        added += 1;
      }
      return added;
    },
    hasMore: (response) => {
      if (mapCapturedJdQa(capturedJdQa(response), skuId).length === 0) return false;
      const result = response.result && typeof response.result === "object" ? response.result : {};
      return result.hasMore !== false && result.hasMore !== "false" && result.hasMore !== 0 && result.hasMore !== "0";
    },
    onProgress,
    signal
  });
  return mapCapturedJdQa(
    responses.flatMap(capturedJdQa),
    skuId
  ).slice(0, limitTotal);
}

// packages/jd/jd/detail/match.ts
var import_plugins3 = require("@dabi/plugins");

// packages/jd/jd/detail/match.json
var match_default = {
  includeHosts: ["item.jd.com", "npcitem.jd.hk"],
  includePathPatterns: ["^/\\d+\\.html$"],
  priority: 90
};

// packages/jd/jd/detail/match.ts
function isJdDetailUrl(value) {
  return (0, import_plugins3.matchURL)(value, match_default).matched;
}
function jdDetailSkuIdFromUrl(value) {
  try {
    return new URL(value).pathname.match(/^\/(\d+)\.html$/u)?.[1] ?? "";
  } catch {
    return "";
  }
}
function matchJdDetail(context) {
  return isJdDetailUrl(context.url);
}

// packages/jd/jd/detail/passive-observation.ts
var import_node_buffer = require("node:buffer");

// packages/jd/jd/detail/normalize.ts
function record3(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function records(value) {
  return Array.isArray(value) ? value.map(record3).filter((item) => item !== null) : [];
}
function cleanString(value, max = 4096) {
  return value == null ? "" : String(value).trim().slice(0, max);
}
function cleanId(value) {
  const id = cleanString(value, 64);
  return /^\d+$/u.test(id) ? id : "";
}
function cleanNumber(value) {
  if (value == null) return null;
  if (typeof value === "string" && !value.trim()) return null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
function unique(items) {
  return Array.from(new Set(items));
}
function normalizeJdDetailImageUrl(value) {
  const raw = cleanString(value, 2048);
  if (!raw || raw.startsWith("data:")) return void 0;
  const normalized = raw.startsWith("//") ? `https:${raw}` : /^https?:\/\//iu.test(raw) ? raw : `https://img10.360buyimg.com/n1/${raw.replace(/^\/+/, "")}`;
  try {
    const url = new URL(normalized);
    if (url.protocol !== "http:" && url.protocol !== "https:") return void 0;
    return url.href;
  } catch {
    return void 0;
  }
}
function normalizeSiteUrl(value) {
  const raw = cleanString(value, 4096);
  if (!raw) return void 0;
  const normalized = raw.startsWith("//") ? `https:${raw}` : raw;
  try {
    const url = new URL(normalized);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : void 0;
  } catch {
    return void 0;
  }
}
function videoKind(url) {
  const pathname = (() => {
    try {
      return new URL(url).pathname.toLowerCase();
    } catch {
      return url.toLowerCase();
    }
  })();
  if (pathname.endsWith(".m3u8")) return "hls";
  if (pathname.endsWith(".webm")) return "webm";
  if (pathname.endsWith(".flv")) return "flv";
  if (pathname.includes(".mp4")) return "mp4";
  return "unknown-video";
}
function payloadRecord(value) {
  const direct = record3(value);
  if (!direct) return null;
  const candidates = [
    direct,
    record3(direct.data),
    record3(direct.result),
    record3(record3(direct.data)?.data),
    record3(record3(direct.result)?.data)
  ];
  return candidates.find((candidate) => record3(candidate?.pageConfigVO) && (record3(candidate?.wareInfoReadMap) || record3(candidate?.pageConfigVO)?.isOver === true && record3(candidate?.itemOverVO))) ?? null;
}
function normalizePrice(raw) {
  const legacy = record3(raw.price);
  const finalPrice = record3(legacy?.finalPrice);
  const gather = record3(raw.warePriceGatherVO);
  const items = records(gather?.priceItemList);
  const gatheredFinal = items.find((item) => cleanString(item.priceType) === "finalPrice");
  const gatheredJd = items.find((item) => cleanString(item.priceType) === "jdPrice");
  const label = records(gatheredFinal?.priceLabelList).map((item) => cleanString(item.labelTxt, 64)).find(Boolean) ?? cleanString(finalPrice?.priceContent, 64);
  return {
    current: cleanNumber(finalPrice?.price ?? gatheredFinal?.price ?? legacy?.p),
    jd: cleanNumber(gatheredJd?.price ?? legacy?.p),
    original: cleanNumber(legacy?.op ?? legacy?.m),
    ...label ? { label } : {}
  };
}
function stripHtml(value) {
  return cleanString(value).replace(/<[^>]*>/gu, "").replace(/&nbsp;/giu, " ").replace(/\s+/gu, " ").trim();
}
function normalizeStock(raw, skuId) {
  const stockVO = record3(raw.stockVO);
  const stockInfo = record3(raw.stockInfo);
  const detail = record3(stockInfo?.stockInfo);
  const colorSize = record3(raw.colorSizeVO);
  const skuStock = record3(record3(colorSize?.stockInfo)?.[skuId]);
  const addCart = record3(raw.addCartVO);
  const stateCode = cleanString(
    stockInfo?.stockState ?? stockInfo?.realStockState ?? skuStock?.stockState ?? detail?.stockState,
    32
  );
  const nestedState = cleanString(detail?.stockState, 32).toUpperCase();
  const explicitlyUnavailable = raw.isNoGoods === true || stockVO?.noGoods === true || stockInfo?.isStock === false || stateCode === "34" || nestedState === "DISABLE";
  const explicitlyAvailable = stockVO?.noGoods === false || stockInfo?.isStock === true || stateCode === "33" || nestedState === "AVAILABLE" || addCart?.canAddCart === true;
  return {
    available: explicitlyUnavailable ? false : explicitlyAvailable ? true : null,
    ...stateCode ? { stateCode } : {},
    quantity: cleanNumber(detail?.availableNum),
    ...stripHtml(stockInfo?.stockDesc ?? stockVO?.promiseInfoText) ? { description: stripHtml(stockInfo?.stockDesc ?? stockVO?.promiseInfoText) } : {}
  };
}
function jdDetailStockLabel(stateCode) {
  if (stateCode === "33") return "\u6709\u8D27";
  if (stateCode === "34") return "\u65E0\u8D27";
  if (stateCode === "36") return "\u53EF\u9884\u8BA2/\u5F85\u8865\u8D27";
  if (stateCode === "40") return "\u53EF\u914D\u8D27";
  return stateCode ? `\u72B6\u6001 ${stateCode}` : void 0;
}
function normalizeAttributes(raw) {
  const productAttribute = record3(raw.productAttributeVO);
  const seen = /* @__PURE__ */ new Set();
  return records(productAttribute?.attributes).map((item) => {
    const name = cleanString(item.labelName, 128);
    const value = cleanString(item.labelValue, 2048);
    if (!name || !value) return null;
    const key2 = `${name}\0${value}`;
    if (seen.has(key2)) return null;
    seen.add(key2);
    return { name, value };
  }).filter((item) => item !== null);
}
function normalizeMainMedia(raw) {
  const main = record3(raw.mainImageVO);
  const images = [];
  const videos = [];
  for (const item of records(main?.carouselArea)) {
    const image = normalizeJdDetailImageUrl(item.imageUrl);
    if (image) images.push(image);
    for (const video of records(item.videos)) {
      const url = normalizeSiteUrl(video.playUrl);
      if (!url) continue;
      const cover = normalizeJdDetailImageUrl(video.cover) ?? normalizeSiteUrl(video.cover);
      videos.push({
        url,
        kind: videoKind(url),
        title: `\u4E3B\u56FE\u89C6\u9891 ${videos.length + 1}`,
        ...cover ? { cover } : {},
        filename: `${cleanId(record3(raw.pageConfigVO)?.skuid) || "\u5546\u54C1"}_\u4E3B\u56FE\u89C6\u9891_${videos.length + 1}.mp4`
      });
    }
  }
  const areaImage = normalizeJdDetailImageUrl(record3(main?.mainImageArea)?.imageUrl);
  if (areaImage) images.unshift(areaImage);
  return {
    images: unique(images),
    videos: Array.from(new Map(videos.map((item) => [item.url, item])).values()).map((item, index) => ({ ...item, title: `\u4E3B\u56FE\u89C6\u9891 ${index + 1}` }))
  };
}
function normalizeDimensions(raw) {
  const colorSize = record3(raw.colorSizeVO);
  return records(colorSize?.colorSizeList).map((item) => {
    const title = cleanString(item.title, 128);
    if (!title) return null;
    const buttons = records(item.buttons).map((button) => {
      const text3 = cleanString(button.text, 512);
      const skuIds = unique((Array.isArray(button.skuList) ? button.skuList : []).map(cleanId).filter(Boolean));
      const image = normalizeJdDetailImageUrl(button.fullImageUrl);
      return text3 && skuIds.length ? { text: text3, skuIds, ...image ? { image } : {} } : null;
    }).filter((button) => button !== null);
    return buttons.length ? { title, buttons } : null;
  }).filter((item) => item !== null);
}
function normalizeSkus(raw, skuId, dimensions) {
  const colorSize = record3(raw.colorSizeVO);
  const stockMap = record3(colorSize?.stockInfo);
  const skuIds = unique(dimensions.flatMap((dimension) => dimension.buttons.flatMap((button) => button.skuIds)));
  if (skuId && !skuIds.includes(skuId)) skuIds.unshift(skuId);
  return skuIds.map((id) => {
    const specifications = {};
    let image;
    for (const dimension of dimensions) {
      const option = dimension.buttons.find((button) => button.skuIds.includes(id));
      if (!option) continue;
      specifications[dimension.title] = option.text;
      image ??= option.image;
    }
    const stateCode = cleanString(record3(stockMap?.[id])?.stockState, 32);
    return {
      skuId: id,
      selected: id === skuId,
      name: Object.values(specifications).join(" / "),
      specifications,
      ...image ? { image } : {},
      ...stateCode ? { stockStateCode: stateCode } : {},
      ...jdDetailStockLabel(stateCode) ? { stockLabel: jdDetailStockLabel(stateCode) } : {}
    };
  });
}
function normalizeJdDetailResponse(value, area) {
  const raw = payloadRecord(value);
  if (!raw) return null;
  const pageConfig = record3(raw.pageConfigVO);
  const ware = record3(raw.wareInfoReadMap) ?? {};
  if (!pageConfig) return null;
  const skuId = cleanId(pageConfig.skuid);
  const spuId = cleanId(ware.realSpuId);
  const isDelisted = pageConfig.isOver === true && Boolean(cleanString(record3(raw.itemOverVO)?.itemOverTip));
  if (!skuId || !spuId && !isDelisted) return null;
  const title = cleanString(record3(raw.skuHeadVO)?.skuTitle ?? ware.sku_name ?? ware.product_name);
  if (!spuId && !title) return null;
  const shopId = cleanId(pageConfig.shopId ?? ware.shop_id);
  const venderId = cleanId(pageConfig.venderId ?? ware.vender_id);
  const seriesId = cleanId(ware.seriesId);
  const mainMedia = normalizeMainMedia(raw);
  const dimensions = normalizeDimensions(raw);
  const skus = !spuId && !dimensions.length ? [] : normalizeSkus(raw, skuId, dimensions);
  const selectedSku = skus.find((sku) => sku.selected);
  const colorSize = record3(raw.colorSizeVO);
  const skuImages = Array.from(new Map(
    dimensions.flatMap((dimension) => dimension.buttons).filter((button) => button.image).map((button) => [button.image, button])
  ).values()).map((button, index) => ({
    url: button.image,
    kind: "image",
    title: `SKU\u56FE ${index + 1} ${button.text}`.trim(),
    filename: `${skuId}_SKU\u56FE_${index + 1}`
  }));
  return {
    skuId,
    ...spuId ? { spuId } : {},
    ...isDelisted ? { isDelisted: true } : {},
    ...seriesId ? { seriesId } : {},
    ...shopId ? { shopId } : {},
    ...venderId ? { venderId } : {},
    ...cleanString(ware.shop_name, 256) ? { shopName: cleanString(ware.shop_name, 256) } : {},
    isSelfOperated: pageConfig.isSelf === true,
    title,
    ...cleanString(ware.cn_brand, 256) ? { brand: cleanString(ware.cn_brand, 256) } : {},
    categoryPath: Array.isArray(pageConfig.catName) ? pageConfig.catName.map((item) => cleanString(item, 256)).filter(Boolean) : [],
    price: normalizePrice(raw),
    stock: normalizeStock(raw, skuId),
    selectedSpecifications: selectedSku?.specifications ?? {},
    attributes: normalizeAttributes(raw),
    mainImages: mainMedia.images,
    mainVideos: mainMedia.videos,
    skuImages,
    skus,
    seriesProducts: records(colorSize?.spuInfo).map((item) => ({
      skuId: cleanId(item.skuId),
      name: cleanString(item.spuName, 512),
      selected: item.selected === true
    })).filter((item) => item.skuId && item.name),
    ...cleanString(area, 128) ? { area: cleanString(area, 128) } : {}
  };
}

// packages/jd/jd/detail/viewmodel.ts
var JD_DETAIL_MAIN_IMAGE_PROMPT = [
  "\u8BF7\u9010\u5F20\u5206\u6790\u8FD9\u4E2A\u4EAC\u4E1C\u5546\u54C1\u4E3B\u56FE\u7684\u70B9\u51FB\u8F6C\u5316\u80FD\u529B\uFF0C\u5305\u62EC\uFF1A",
  "1) \u6BCF\u5F20\u4E3B\u56FE\u7684\u89C6\u89C9\u7126\u70B9\u3001\u6784\u56FE\u548C\u6587\u6848\u5185\u5BB9\uFF1B",
  "2) \u6838\u5FC3\u5356\u70B9\u662F\u5426\u6E05\u6670\u7A81\u51FA\uFF1B",
  "3) \u4EBA\u7FA4\u3001\u573A\u666F\u3001\u89C4\u683C\u3001\u4EF7\u683C\u7B49\u5173\u952E\u4FE1\u606F\u662F\u5426\u8868\u8FBE\u5145\u5206\uFF1B",
  "4) \u4E3B\u56FE\u987A\u5E8F\u662F\u5426\u80FD\u9010\u6B65\u5EFA\u7ACB\u8D2D\u4E70\u5174\u8DA3\uFF1B",
  "5) \u53EF\u4F18\u5316\u7684\u4E3B\u56FE\u987A\u5E8F\u548C\u6539\u56FE\u5EFA\u8BAE\u3002",
  "\u8BF7\u8BE6\u7EC6\u63CF\u8FF0\u3002 @\u4E3B\u56FE"
].join("\n");
var JD_DETAIL_MAIN_VIDEO_PROMPT = [
  "\u8BF7\u5206\u6790\u8FD9\u4E2A\u4EAC\u4E1C\u5546\u54C1\u4E3B\u56FE\u89C6\u9891\u7684\u5185\u5BB9\u7ED3\u6784\u548C\u8F6C\u5316\u903B\u8F91\uFF0C\u5305\u62EC\uFF1A",
  "1) \u5F00\u59343\u79D2\u662F\u5426\u6293\u4F4F\u6CE8\u610F\u529B\uFF1B",
  "2) \u5C55\u793A\u4E86\u54EA\u4E9B\u4F7F\u7528\u573A\u666F\u3001\u529F\u80FD\u5356\u70B9\u548C\u4FE1\u4EFB\u8BC1\u636E\uFF1B",
  "3) \u955C\u5934\u8282\u594F\u3001\u5B57\u5E55\u548C\u6587\u6848\u8868\u8FBE\u662F\u5426\u6E05\u6670\uFF1B",
  "4) \u7528\u6237\u8D2D\u4E70\u987E\u8651\u662F\u5426\u88AB\u89E3\u51B3\uFF1B",
  "5) \u53EF\u590D\u7528\u7684\u89C6\u9891\u811A\u672C\u7ED3\u6784\u548C\u4F18\u5316\u5EFA\u8BAE\u3002",
  "\u8BF7\u8BE6\u7EC6\u63CF\u8FF0\u3002 @\u4E3B\u56FE\u89C6\u9891"
].join("\n");
var JD_DETAIL_PAGE_PROMPT = [
  "\u8BF7\u5206\u6790\u8FD9\u4E2A\u4EAC\u4E1C\u5546\u54C1\u8BE6\u60C5\u9875\u957F\u56FE\uFF0C\u5305\u62EC\uFF1A",
  "1) \u5356\u70B9\u7ED3\u6784\u548C\u4FE1\u606F\u5C42\u7EA7\uFF1B",
  "2) \u573A\u666F\u3001\u529F\u80FD\u3001\u53C2\u6570\u3001\u4FE1\u4EFB\u548C\u4FC3\u9500\u5185\u5BB9\u662F\u5426\u5B8C\u6574\uFF1B",
  "3) \u9996\u5C4F\u5230\u7ED3\u5C3E\u7684\u8BF4\u670D\u987A\u5E8F\u662F\u5426\u5408\u7406\uFF1B",
  "4) \u9875\u9762\u4E2D\u5F71\u54CD\u9605\u8BFB\u548C\u8F6C\u5316\u7684\u95EE\u9898\uFF1B",
  "5) \u53EF\u6267\u884C\u7684\u8BE6\u60C5\u9875\u91CD\u6784\u5EFA\u8BAE\u3002",
  "\u8BF7\u8BE6\u7EC6\u63CF\u8FF0\u3002 @\u8BE6\u60C5\u9875\u957F\u56FE"
].join("\n");
var JD_DETAIL_SOCIAL_PROMPT = [
  "\u8BF7\u7ED3\u5408\u4EAC\u4E1C\u8BC4\u4EF7\u548C\u95EE\u5927\u5BB6\u6570\u636E\u5206\u6790\u8FD9\u4E2A\u5546\u54C1\uFF0C\u5305\u62EC\uFF1A",
  "1) \u7528\u6237\u6700\u8BA4\u53EF\u548C\u6700\u4E0D\u6EE1\u610F\u7684\u65B9\u9762\uFF1B",
  "2) \u9AD8\u9891\u4F7F\u7528\u573A\u666F\u3001\u4EBA\u7FA4\u548C\u89C4\u683C\u504F\u597D\uFF1B",
  "3) \u8D2D\u4E70\u524D\u6700\u5E38\u89C1\u7684\u7591\u95EE\u4E0E\u987E\u8651\uFF1B",
  "4) \u8BC4\u4EF7\u4E0E\u95EE\u7B54\u4E4B\u95F4\u662F\u5426\u5B58\u5728\u77DB\u76FE\u6216\u4FE1\u606F\u7F3A\u53E3\uFF1B",
  "5) \u53EF\u7528\u4E8E\u5546\u54C1\u4F18\u5316\u3001\u5BA2\u670D\u8BDD\u672F\u548C\u8425\u9500\u5185\u5BB9\u7684\u5EFA\u8BAE\u3002",
  "\u8BF7\u8BE6\u7EC6\u63CF\u8FF0\u3002 @\u8BC4\u4EF7 @\u95EE\u5927\u5BB6"
].join("\n");
function money(value) {
  return value == null ? "" : `\xA5${value.toFixed(2)}`;
}
function buildJdProductWelcome(data, resourceData) {
  const lines = ["\u5DF2\u7ECF\u5E2E\u4F60\u770B\u4E86\u8FD9\u4E2A\u5546\u54C1 \u{1F447}"];
  if (data.title) lines.push(`\u5546\u54C1\uFF1A**${data.title}**`);
  if (data.isDelisted) lines.push("\u5546\u54C1\u5DF2\u4E0B\u67B6\uFF0C\u4ECD\u53EF\u67E5\u770B\u5DF2\u6709\u8D44\u6599");
  if (money(data.price.current)) lines.push(`\u{1F4B0} \u4EF7\u683C ${money(data.price.current)}`);
  if (resourceData.skus.length) lines.push(`\u{1F3A8} \u4E00\u5171\u6709 ${resourceData.skus.length} \u4E2A SKU`);
  if (resourceData.reviewCount) lines.push(`\u2B50 \u5171\u6709 ${resourceData.reviewCount} \u6761\u8BC4\u4EF7`);
  lines.push("");
  lines.push("\u5728\u5BF9\u8BDD\u4E2D\u53EF\u4EE5\u901A\u8FC7 **`@`** \u6765\u5F15\u7528\u9875\u9762\u4E0A\u7684\u8D44\u6E90/\u6570\u636E\uFF0C\u6BD4\u5982 **`@\u4E3B\u56FE`** \u53EF\u4EE5\u628A\u4E3B\u56FE\u53D1\u7ED9AI\u8FDB\u884C\u5206\u6790\uFF0C**`@\u8BE6\u60C5\u9875\u957F\u56FE`** \u53EF\u4EE5\u53D1\u9001\u8BE6\u60C5\u9875\u957F\u56FE");
  return lines.join("\n");
}
function visibleTitle(label, count, showSingle = false) {
  return !showSingle && count === 1 ? label : `${label} x ${count}`;
}
function action(input) {
  const payload = input.payload;
  const goodsId = payload.skuId ?? payload.data?.skuId;
  const runningVerb = input.type === "export" ? "\u5BFC\u51FA" : input.type === "collect" ? "\u91C7\u96C6" : "\u4E0B\u8F7D";
  return {
    id: input.id,
    type: input.type,
    label: input.label,
    capability: input.capability,
    tooltip: input.tooltip,
    payload: input.payload,
    ...goodsId ? { metaInfo: { goodsId } } : {},
    metadata: {
      cacheResourceKind: input.cacheKind,
      cacheSourceIdentity: input.cacheIdentity,
      cacheLabel: input.cacheLabel,
      readyTooltip: input.tooltip,
      runningLabel: `${runningVerb}\u4E2D`,
      runningMessage: `\u6B63\u5728${runningVerb}${input.cacheLabel}...`,
      doneLabel: "\u9884\u89C8",
      doneTooltip: `${input.cacheLabel}\u5DF2\u751F\u6210\uFF0C\u70B9\u51FB\u9884\u89C8`,
      errorLabel: "\u91CD\u8BD5",
      errorTooltip: `\u70B9\u51FB\u91CD\u8BD5${input.label}${input.cacheLabel}`,
      initialProgress: 8,
      ...input.type === "collect" ? {
        blockInteraction: true,
        cancelCapability: JD_DETAIL_CANCEL_SOCIAL_COLLECTION_CAPABILITY,
        cancelActionId: "cancel-social-collection",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
      } : {}
    }
  };
}
function resource(id, title, type, descriptor, referenceToken) {
  return {
    id,
    title,
    type,
    ...referenceToken ? { referenceToken } : {},
    previewable: true,
    actions: [descriptor],
    metadata: { cardActionId: descriptor.id, doneAction: "preview" }
  };
}
function jdDetailConversationKey(data) {
  return data.spuId ? `jd:spu:${data.spuId}` : `jd:sku:${data.skuId}`;
}
function actionIdentity(data) {
  return {
    skuId: data.skuId,
    ...data.spuId ? { spuId: data.spuId } : {},
    ...data.isDelisted ? { isDelisted: true } : {}
  };
}
function buildJdDetailResult(input) {
  const { data } = input;
  const resourceData = input.resourceSnapshot?.data ?? data;
  const entityKey = jdDetailConversationKey(data);
  const entityDatasetPrefix = data.spuId ? `spu:${data.spuId}` : `sku:${data.skuId}`;
  const cacheIdentity = data.spuId ?? `sku:${data.skuId}`;
  const resourceCacheIdentity = resourceData.spuId ?? `sku:${resourceData.skuId}`;
  const mainImagesResourceId = `jd:main-images:${data.skuId}`;
  const mainImageItems = data.mainImages.map((url, index) => ({
    url,
    kind: "image",
    title: `\u4E3B\u56FE ${index + 1}`,
    filename: `${data.skuId}_\u4E3B\u56FE_${index + 1}`
  }));
  const detailImageItems = (input.resourceSnapshot?.detailImages ?? input.detailImages ?? []).map((url, index) => ({
    url,
    kind: "image",
    title: `\u8BE6\u60C5\u9875 ${index + 1}`,
    filename: `${resourceData.skuId}_\u8BE6\u60C5\u9875_${index + 1}`
  }));
  const infoAction = action({
    id: "download-product-info",
    type: "download",
    label: "\u4E0B\u8F7D",
    capability: JD_DETAIL_DOWNLOAD_PRODUCT_INFO_CAPABILITY,
    tooltip: "\u4E0B\u8F7D\u5F53\u524D\u5546\u54C1\u4FE1\u606F\u548C\u53C2\u6570",
    payload: { data: resourceData },
    cacheKind: "jd.product-info.txt",
    cacheIdentity,
    cacheLabel: "\u5546\u54C1\u4FE1\u606F"
  });
  const resources = [
    resource("jd:product-info", "\u5546\u54C1\u4FE1\u606F", "document", infoAction, "@\u5546\u54C1\u4FE1\u606F")
  ];
  if (mainImageItems.length) {
    resources.push(resource(
      mainImagesResourceId,
      visibleTitle("\u4E3B\u56FE", mainImageItems.length),
      "image-set",
      action({
        id: "download-main-images",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: JD_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY,
        tooltip: "\u4E0B\u8F7D\u5F53\u524D SKU \u7684\u5168\u90E8\u4E3B\u56FE",
        payload: { ...actionIdentity(data), items: mainImageItems },
        cacheKind: "jd.main-images",
        cacheIdentity: data.skuId,
        cacheLabel: "\u4E3B\u56FE"
      }),
      "@\u4E3B\u56FE"
    ));
  }
  if (resourceData.mainVideos.length) {
    resources.push(resource(
      "jd:main-videos",
      visibleTitle("\u4E3B\u56FE\u89C6\u9891", resourceData.mainVideos.length, true),
      "video-set",
      action({
        id: "download-main-videos",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: JD_DETAIL_DOWNLOAD_MAIN_VIDEOS_CAPABILITY,
        tooltip: "\u4E0B\u8F7D\u5F53\u524D\u5546\u54C1\u4E3B\u4F53\u7684\u4E3B\u56FE\u89C6\u9891",
        payload: { ...actionIdentity(resourceData), items: resourceData.mainVideos },
        cacheKind: "jd.main-videos",
        cacheIdentity: resourceCacheIdentity,
        cacheLabel: "\u4E3B\u56FE\u89C6\u9891"
      }),
      "@\u4E3B\u56FE\u89C6\u9891"
    ));
  }
  resources.push(
    resource(
      "jd:detail-images",
      detailImageItems.length ? visibleTitle("\u8BE6\u60C5\u9875\u957F\u56FE", detailImageItems.length, true) : "\u8BE6\u60C5\u9875\u957F\u56FE",
      "image-set",
      action({
        id: "download-detail-images",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: JD_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY,
        tooltip: "\u4E0B\u8F7D\u5F53\u524D\u5546\u54C1\u4E3B\u4F53\u7684\u8BE6\u60C5\u9875\u957F\u56FE",
        payload: { ...actionIdentity(resourceData), items: detailImageItems },
        cacheKind: "jd.detail-images.vertical",
        cacheIdentity: resourceCacheIdentity,
        cacheLabel: "\u8BE6\u60C5\u9875\u957F\u56FE"
      }),
      "@\u8BE6\u60C5\u9875\u957F\u56FE"
    ),
    resource(
      "jd:detail-image-files",
      detailImageItems.length ? visibleTitle("\u8BE6\u60C5\u9875\u591A\u56FE", detailImageItems.length, true) : "\u8BE6\u60C5\u9875\u591A\u56FE",
      "image-set",
      action({
        id: "download-detail-image-files",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: JD_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY,
        tooltip: "\u4E0B\u8F7D\u5F53\u524D\u5546\u54C1\u4E3B\u4F53\u7684\u5168\u90E8\u8BE6\u60C5\u56FE",
        payload: { ...actionIdentity(resourceData), items: detailImageItems },
        cacheKind: "jd.detail-images.files",
        cacheIdentity: resourceCacheIdentity,
        cacheLabel: "\u8BE6\u60C5\u9875\u591A\u56FE"
      }),
      "@\u8BE6\u60C5\u9875\u591A\u56FE"
    )
  );
  if (resourceData.skuImages.length) {
    resources.push(resource(
      "jd:sku-images",
      visibleTitle("SKU\u56FE", resourceData.skuImages.length),
      "image-set",
      action({
        id: "download-sku-images",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: JD_DETAIL_DOWNLOAD_SKU_IMAGES_CAPABILITY,
        tooltip: "\u4E0B\u8F7D\u5F53\u524D\u5546\u54C1\u7684\u5168\u90E8 SKU \u89C4\u683C\u56FE",
        payload: { ...actionIdentity(resourceData), items: resourceData.skuImages },
        cacheKind: "jd.sku-images",
        cacheIdentity: resourceCacheIdentity,
        cacheLabel: "SKU\u56FE"
      }),
      "@SKU\u56FE"
    ));
  }
  if (resourceData.skus.length) {
    resources.push(resource(
      "jd:sku-list",
      visibleTitle("SKU\u5217\u8868", resourceData.skus.length),
      "data-table",
      action({
        id: "export-sku-list",
        type: "export",
        label: "\u5BFC\u51FA",
        capability: JD_DETAIL_EXPORT_SKU_LIST_CAPABILITY,
        tooltip: `\u5BFC\u51FA\u5F53\u524D\u5546\u54C1\u7684 ${resourceData.skus.length} \u4E2A SKU`,
        payload: {
          ...actionIdentity(resourceData),
          title: resourceData.title,
          skus: resourceData.skus
        },
        cacheKind: "jd.sku-list.csv",
        cacheIdentity: resourceCacheIdentity,
        cacheLabel: "SKU\u5217\u8868"
      }),
      "@SKU\u5217\u8868"
    ));
  }
  resources.push(
    resource(
      "jd:reviews",
      resourceData.reviewCount ? `\u8BC4\u4EF7 x ${resourceData.reviewCount}` : "\u8BC4\u4EF7",
      "data-table",
      action({
        id: "collect-reviews",
        type: "collect",
        label: "\u91C7\u96C6",
        capability: JD_DETAIL_COLLECT_REVIEWS_CAPABILITY,
        tooltip: "\u70B9\u51FB\u5BFC\u51FA\u8BC4\u4EF7",
        payload: { ...actionIdentity(resourceData), maxItems: 200 },
        cacheKind: "jd.reviews.csv",
        cacheIdentity: resourceCacheIdentity,
        cacheLabel: "\u8BC4\u4EF7"
      }),
      "@\u8BC4\u4EF7"
    ),
    resource(
      "jd:qa",
      "\u95EE\u5927\u5BB6",
      "data-table",
      action({
        id: "collect-qa",
        type: "collect",
        label: "\u91C7\u96C6",
        capability: JD_DETAIL_COLLECT_QA_CAPABILITY,
        tooltip: "\u70B9\u51FB\u5BFC\u51FA\u95EE\u5927\u5BB6",
        payload: { ...actionIdentity(resourceData), maxItems: 100 },
        cacheKind: "jd.qa.csv",
        cacheIdentity: resourceCacheIdentity,
        cacheLabel: "\u95EE\u5927\u5BB6"
      }),
      "@\u95EE\u5927\u5BB6"
    )
  );
  const references = [
    { token: "@\u5546\u54C1\u4FE1\u606F", label: "\u5546\u54C1\u4FE1\u606F", resourceId: "jd:product-info" },
    ...mainImageItems.length ? [{ token: "@\u4E3B\u56FE", label: "\u4E3B\u56FE", resourceId: mainImagesResourceId, aliases: ["@\u5546\u54C1\u4E3B\u56FE"] }] : [],
    ...resourceData.mainVideos.length ? [{ token: "@\u4E3B\u56FE\u89C6\u9891", label: "\u4E3B\u56FE\u89C6\u9891", resourceId: "jd:main-videos" }] : [],
    { token: "@\u8BE6\u60C5\u9875\u957F\u56FE", label: "\u8BE6\u60C5\u9875\u957F\u56FE", resourceId: "jd:detail-images", aliases: ["@\u8BE6\u60C5\u9875"] },
    { token: "@\u8BE6\u60C5\u9875\u591A\u56FE", label: "\u8BE6\u60C5\u9875\u591A\u56FE", resourceId: "jd:detail-image-files" },
    ...resourceData.skuImages.length ? [{ token: "@SKU\u56FE", label: "SKU\u56FE", resourceId: "jd:sku-images" }] : [],
    ...resourceData.skus.length ? [{ token: "@SKU\u5217\u8868", label: "SKU\u5217\u8868", resourceId: "jd:sku-list" }] : [],
    { token: "@\u8BC4\u4EF7", label: "\u8BC4\u4EF7", resourceId: "jd:reviews" },
    { token: "@\u95EE\u5927\u5BB6", label: "\u95EE\u5927\u5BB6", resourceId: "jd:qa" }
  ];
  const suggestions = [
    ...mainImageItems.length ? [{
      id: "jd-detail-main-image",
      label: "\u5206\u6790\u4E3B\u56FE",
      prompt: JD_DETAIL_MAIN_IMAGE_PROMPT,
      requiredResources: [{ resourceId: mainImagesResourceId }]
    }] : [],
    ...resourceData.mainVideos.length ? [{
      id: "jd-detail-main-video",
      label: "\u5206\u6790\u4E3B\u56FE\u89C6\u9891",
      prompt: JD_DETAIL_MAIN_VIDEO_PROMPT,
      requiredResources: [{ resourceId: "jd:main-videos" }]
    }] : [],
    {
      id: "jd-detail-page",
      label: "\u5206\u6790\u8BE6\u60C5\u9875",
      prompt: JD_DETAIL_PAGE_PROMPT,
      requiredResources: [{ resourceId: "jd:detail-images", actionId: "download-detail-images" }]
    },
    {
      id: "jd-detail-social",
      label: "\u5206\u6790\u8BC4\u4EF7\u4E0E\u95EE\u7B54",
      prompt: JD_DETAIL_SOCIAL_PROMPT,
      requiredResources: [
        { resourceId: "jd:reviews", actionId: "collect-reviews" },
        { resourceId: "jd:qa", actionId: "collect-qa" }
      ]
    }
  ];
  const category = data.categoryPath.join(" > ");
  const goodsMeta = [
    { id: "item-id", label: "\u5546\u54C1ID", value: data.skuId, copyable: true },
    ...category ? [{ id: "category", label: "\u7C7B\u76EE", value: category, copyable: true }] : []
  ];
  const viewModel = {
    schemaVersion: 1,
    site: "jd",
    platform: "jd",
    module: "jd.detail",
    metaInfo: { goodsId: data.skuId, ...data.shopName ? { shopName: data.shopName } : {} },
    pageType: "product",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: data.skuId,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "product",
      entityId: data.spuId ?? data.skuId
    },
    scope: {
      entityKey,
      datasetKey: entityDatasetPrefix,
      cacheKey: `jd:detail:${cacheIdentity}`
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "ignore",
      pageChange: "ignore",
      urlChange: "ignore",
      contentChange: "refresh"
    },
    resources,
    card: {
      title: "\u5546\u54C1\u4FE1\u606F",
      info: {
        goods: {
          name: data.title,
          ...data.mainImages[0] ? { image: { url: data.mainImages[0], alt: data.title } } : {},
          meta: goodsMeta
        }
      },
      sections: [{ kind: "resources", id: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: resources.map((item) => item.id) }]
    },
    suggestions,
    references,
    message: buildJdProductWelcome(data, resourceData)
  };
  return { data, viewModel };
}

// packages/jd/jd/detail/probe.ts
var JD_DETAIL_LOADED_REVIEW_COUNT_JS = `(()=>{
  const url=location.href;
  const skuId=location.pathname.match(/^\\/(\\d+)\\.html$/)?.[1];
  const root=document.querySelector('.comment-root');
  const key=root&&Object.keys(root).find(key=>key.startsWith('__reactFiber'));
  let fiber=key&&root[key];
  for(let depth=0;fiber&&depth<12;depth++,fiber=fiber.return){
    const props=fiber.memoizedProps;
    const state=props?.state;
    if(skuId&&String(props?.pageConfigVO?.skuid)===skuId&&Array.isArray(state?.commentInfoList)){
      return {url,skuId,reviewCount:state.allCntStr};
    }
  }
  return {url};
})()`;
function jdImageSource(value) {
  try {
    const url = new URL(value);
    if (!/^https?:$/u.test(url.protocol) || !/(^|\.)360buyimg\.com$/u.test(url.hostname)) return null;
    const path = url.pathname.match(/^(.*[/_])(jfs\/.+?\.(?:jpe?g|png|webp|gif|avif))(?:\.(?:avif|webp))?$/iu);
    return path ? { rendition: path[1], asset: path[2], url: url.href } : null;
  } catch {
    return null;
  }
}
function readLoadedMainImages(skuId, expected, observed, imageSource) {
  if (!["item.jd.com", "npcitem.jd.hk"].includes(location.hostname) || location.pathname !== `/${skuId}.html`) {
    return { pageChanged: true };
  }
  if (expected.some((source) => !source.asset)) return null;
  const assets = new Set(expected.map((source) => source.asset));
  const nativeCovers = new Map(expected.filter((source) => /^\/live\/s\d+x\d+_$/u.test(source.rendition)).map((source) => [source.asset, source.rendition]));
  const displayed = Array.from(document.querySelectorAll(".image-area img.zoom-img")).filter((image) => image.complete && image.naturalWidth > 0).map((image) => imageSource(image.currentSrc || image.src)).find((source) => source && assets.has(source.asset));
  if (!displayed) return null;
  const timed = performance.getEntriesByType("resource").filter((entry) => entry.initiatorType === "img" && !(entry.responseStatus >= 400)).map((entry) => entry.name);
  const loaded = /* @__PURE__ */ new Map();
  for (const url of [...observed, ...timed]) {
    const source = imageSource(url);
    if (source && assets.has(source.asset) && (source.rendition === displayed.rendition || source.rendition === nativeCovers.get(source.asset))) {
      loaded.set(source.asset, source.url);
    }
  }
  loaded.set(displayed.asset, displayed.url);
  return expected.every((source) => loaded.has(source.asset)) ? { images: expected.map((source) => loaded.get(source.asset)) } : null;
}
function buildJdMainImagesProbe(skuId, sources, observed) {
  const expected = sources.map((source) => {
    const parsed = jdImageSource(source);
    return { asset: parsed?.asset ?? "", rendition: parsed?.rendition ?? "" };
  });
  const assets = new Set(expected.map((source) => source.asset));
  const matching = observed.filter((url) => {
    const source = jdImageSource(url);
    return source && assets.has(source.asset);
  });
  const args = [skuId, expected, matching].map((value) => JSON.stringify(value));
  return `(${readLoadedMainImages.toString()})(${args.join(", ")}, ${jdImageSource.toString()})`;
}
var JD_DETAIL_IMAGE_DOM_PRELOAD_JS = `(async function(){
  var scrollX = window.scrollX;
  var scrollY = window.scrollY;
  try {
    var tabs = document.querySelectorAll('div.item');
    for (var i = 0; i < tabs.length; i++) {
      if (String(tabs[i].textContent || '').trim() === '\u5546\u54C1\u8BE6\u60C5') {
        tabs[i].click();
        break;
      }
    }
    var collectImages = function(){
      var root = document.getElementById('detail-main');
      if (!root) return [];
      var nodes = root.querySelectorAll('img, .ssd-module');
      var images = [];
      var seen = {};
      for (var j = 0; j < nodes.length; j++) {
        var node = nodes[j];
        var candidates = [];
        if (String(node.tagName || '').toUpperCase() === 'IMG') {
          var imageWidth = Number(node.naturalWidth || node.getAttribute('width') || 0);
          if (!(imageWidth > 0 && imageWidth < 300)) {
            candidates.push(node.getAttribute('data-src') || node.getAttribute('data-lazy-img') || node.currentSrc || node.getAttribute('src') || '');
          }
        }
        if (node.classList && node.classList.contains('ssd-module')) {
          var moduleWidth = Number(node.getBoundingClientRect().width || node.offsetWidth || 0);
          if (!(moduleWidth > 0 && moduleWidth < 300)) {
            var background = '';
            try { background = String(window.getComputedStyle(node).backgroundImage || ''); } catch (e) {}
            var backgroundPattern = /url\\((?:"([^"]*)"|'([^']*)'|([^)]*))\\)/giu;
            var backgroundMatch;
            while ((backgroundMatch = backgroundPattern.exec(background))) {
              candidates.push(backgroundMatch[1] || backgroundMatch[2] || backgroundMatch[3] || '');
            }
          }
        }
        for (var k = 0; k < candidates.length; k++) {
          var raw = String(candidates[k] || '').trim();
          if (!raw || raw.indexOf('data:') === 0 || raw.indexOf('blob:') === 0) continue;
          var url = raw.indexOf('//') === 0 ? 'https:' + raw : raw;
          if (url.indexOf('https://') !== 0 && url.indexOf('http://') !== 0) continue;
          if (seen[url]) continue;
          seen[url] = true;
          images.push(url);
        }
      }
      return images;
    };
    var deadline = Date.now() + 4000;
    var images = [];
    var previousSignature = '';
    var stableReads = 0;
    while (Date.now() < deadline) {
      images = collectImages();
      var signature = images.join('\\n');
      stableReads = images.length && signature === previousSignature ? stableReads + 1 : 0;
      previousSignature = signature;
      if (stableReads >= 3) break;
      await new Promise(function(resolve){ setTimeout(resolve, 200); });
    }
    return { images: images };
  } catch (e) {
    return { images: [] };
  } finally {
    try { window.scrollTo(scrollX, scrollY); } catch (e) {}
  }
})()`;
var JD_DETAIL_IMAGE_DOM_EXTRACT_JS = `(async function(){
  try {
    var tabs = document.querySelectorAll('div.item');
    for (var i = 0; i < tabs.length; i++) {
      if (String(tabs[i].textContent || '').trim() === '\u5546\u54C1\u8BE6\u60C5') {
        tabs[i].click();
        break;
      }
    }
    var collectImages = function(){
      var root = document.getElementById('detail-main');
      if (!root) return [];
      var nodes = root.querySelectorAll('img, .ssd-module');
      var images = [];
      var seen = {};
      for (var j = 0; j < nodes.length; j++) {
        var node = nodes[j];
        var candidates = [];
        if (String(node.tagName || '').toUpperCase() === 'IMG') {
          var imageWidth = Number(node.naturalWidth || node.getAttribute('width') || 0);
          if (!(imageWidth > 0 && imageWidth < 300)) {
            candidates.push(node.getAttribute('data-src') || node.getAttribute('data-lazy-img') || node.currentSrc || node.getAttribute('src') || '');
          }
        }
        if (node.classList && node.classList.contains('ssd-module')) {
          var moduleWidth = Number(node.getBoundingClientRect().width || node.offsetWidth || 0);
          if (!(moduleWidth > 0 && moduleWidth < 300)) {
            var background = '';
            try { background = String(window.getComputedStyle(node).backgroundImage || ''); } catch (e) {}
            var backgroundPattern = /url\\((?:"([^"]*)"|'([^']*)'|([^)]*))\\)/giu;
            var backgroundMatch;
            while ((backgroundMatch = backgroundPattern.exec(background))) {
              candidates.push(backgroundMatch[1] || backgroundMatch[2] || backgroundMatch[3] || '');
            }
          }
        }
        for (var k = 0; k < candidates.length; k++) {
          var raw = String(candidates[k] || '').trim();
          if (!raw || raw.indexOf('data:') === 0 || raw.indexOf('blob:') === 0) continue;
          var url = raw.indexOf('//') === 0 ? 'https:' + raw : raw;
          if (url.indexOf('https://') !== 0 && url.indexOf('http://') !== 0) continue;
          if (seen[url]) continue;
          seen[url] = true;
          images.push(url);
        }
      }
      return images;
    };
    var deadline = Date.now() + 4000;
    var images = [];
    var previousSignature = '';
    var stableReads = 0;
    while (Date.now() < deadline) {
      images = collectImages();
      var signature = images.join('\\n');
      stableReads = images.length && signature === previousSignature ? stableReads + 1 : 0;
      previousSignature = signature;
      if (stableReads >= 3) break;
      await new Promise(function(resolve){ setTimeout(resolve, 200); });
    }
    return { images: images };
  } catch (e) {
    return { images: [] };
  }
})()`;
function record4(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function narrowJdDetailImages(value) {
  const images = record4(value)?.images;
  if (!Array.isArray(images)) return [];
  const seen = /* @__PURE__ */ new Set();
  return images.flatMap((item) => {
    if (typeof item !== "string") return [];
    const url = item.trim().replace(/^\/\//u, "https://");
    if (!/^https?:\/\//u.test(url) || seen.has(url)) return [];
    seen.add(url);
    return [url];
  });
}

// packages/jd/jd/detail/passive-observation.ts
var JD_DETAIL_WARE_BUSINESS_OBSERVATION = {
  id: "jd-detail-ware-business",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: ["functionId=pc_detailpage_wareBusiness"],
    method: "GET"
  },
  captureBody: true
};
var JD_DETAIL_COMMENT_SUMMARY_OBSERVATION = {
  id: "jd-detail-comment-summary",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: ["functionId=getLegoWareDetailComment"],
    method: "GET"
  },
  captureBody: true
};
var JD_DETAIL_COMMENT_SUMMARY_FOLLOW_UP = {
  id: "jd-detail-comment-summary-follow-up",
  mode: "poll",
  lifecycle: "sidepanel",
  intervalMs: 1e3
};
var JD_DETAIL_GRAPHIC_OBSERVATION = {
  id: "jd-detail-graphic",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: ["functionId=pc_item_getWareGraphic"],
    method: "GET"
  },
  captureBody: true
};
var JD_DETAIL_MAIN_IMAGE_OBSERVATION = {
  id: "jd-detail-main-image",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlRegex: "^https?://(?:[a-z0-9-]+\\.)*360buyimg\\.com/(?:(?:pcpubliccms|live)/s\\d+x\\d+_jfs|img/jfs)/",
    method: "GET",
    resourceType: "Image"
  }
};
var JD_DETAIL_GRAPHIC_TRIGGER_OBSERVATION = {
  id: "jd-detail-graphic-trigger",
  mode: "poll",
  intervalMs: 3e3,
  runImmediately: true
};
var observedByTab = /* @__PURE__ */ new Map();
var commentSummaryByTab = /* @__PURE__ */ new Map();
var pendingReviewCountsByTab = /* @__PURE__ */ new Map();
var resourceSnapshotByTab = /* @__PURE__ */ new Map();
var mainImageUrlsByTab = /* @__PURE__ */ new Map();
var detailImageLoadRequestedByPage = /* @__PURE__ */ new Set();
var CACHE_LIMIT = 80;
var SKU_CACHE_LIMIT = 60;
var DETAIL_IMAGE_PROBE_CACHE_LIMIT = 240;
var MAIN_IMAGE_PER_TAB_LIMIT = 240;
var REVIEW_COUNT_FOLLOW_UP_MS = 12e3;
function getObservedJdMainImages(tabId) {
  return tabId == null ? [] : Array.from(mainImageUrlsByTab.get(tabId) ?? []);
}
function rememberMainImage(tabId, url) {
  const images = mainImageUrlsByTab.get(tabId) ?? /* @__PURE__ */ new Set();
  images.delete(url);
  images.add(url);
  if (images.size > MAIN_IMAGE_PER_TAB_LIMIT) images.delete(images.values().next().value);
  mainImageUrlsByTab.delete(tabId);
  mainImageUrlsByTab.set(tabId, images);
  if (mainImageUrlsByTab.size > CACHE_LIMIT) mainImageUrlsByTab.delete(mainImageUrlsByTab.keys().next().value);
}
function record5(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function parseJson(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
function normalizeReviewCount(value) {
  const count = typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
  return /^\d+(?:\.\d+)?(?:万|亿)?\+?$/u.test(count) ? count : null;
}
function observationKey(context) {
  return context.tabId == null ? context.pageIdentitySeed ?? context.pageIdentity ?? context.url : `tab:${context.tabId}`;
}
function remember(context, data) {
  const key2 = observationKey(context);
  const bySku = observedByTab.get(key2) ?? /* @__PURE__ */ new Map();
  bySku.delete(data.skuId);
  bySku.set(data.skuId, data);
  while (bySku.size > SKU_CACHE_LIMIT) {
    const oldestSku = bySku.keys().next().value;
    if (oldestSku == null) break;
    bySku.delete(oldestSku);
  }
  observedByTab.delete(key2);
  observedByTab.set(key2, bySku);
  while (observedByTab.size > CACHE_LIMIT) {
    const oldest = observedByTab.keys().next().value;
    if (oldest == null) break;
    observedByTab.delete(oldest);
  }
  rememberResourceData(context, data);
}
function rememberResourceData(context, data) {
  const key2 = observationKey(context);
  const byProduct = resourceSnapshotByTab.get(key2) ?? /* @__PURE__ */ new Map();
  const current = byProduct.get(jdDetailConversationKey(data));
  if (!current) {
    byProduct.set(jdDetailConversationKey(data), { data, detailImages: [] });
  } else if (current.data.skuId === data.skuId && !current.data.reviewCount && data.reviewCount) {
    byProduct.set(jdDetailConversationKey(data), {
      ...current,
      data: { ...current.data, reviewCount: data.reviewCount }
    });
  }
  while (byProduct.size > SKU_CACHE_LIMIT) {
    const oldestProduct = byProduct.keys().next().value;
    if (oldestProduct == null) break;
    byProduct.delete(oldestProduct);
  }
  resourceSnapshotByTab.delete(key2);
  resourceSnapshotByTab.set(key2, byProduct);
  while (resourceSnapshotByTab.size > CACHE_LIMIT) {
    const oldest = resourceSnapshotByTab.keys().next().value;
    if (oldest == null) break;
    resourceSnapshotByTab.delete(oldest);
  }
}
function rememberResourceDetailImages(context, data, images) {
  if (!images.length) return false;
  const key2 = observationKey(context);
  const byProduct = resourceSnapshotByTab.get(key2);
  const snapshot = byProduct?.get(jdDetailConversationKey(data));
  if (!byProduct || !snapshot || snapshot.data.skuId !== data.skuId) return false;
  if (snapshot.detailImages.length) return false;
  byProduct.set(jdDetailConversationKey(data), { ...snapshot, detailImages: [...images] });
  return true;
}
function rememberCommentSummary(context, skuId, reviewCount) {
  const key2 = observationKey(context);
  const bySku = commentSummaryByTab.get(key2) ?? /* @__PURE__ */ new Map();
  bySku.delete(skuId);
  bySku.set(skuId, reviewCount);
  while (bySku.size > SKU_CACHE_LIMIT) {
    const oldestSku = bySku.keys().next().value;
    if (oldestSku == null) break;
    bySku.delete(oldestSku);
  }
  commentSummaryByTab.delete(key2);
  commentSummaryByTab.set(key2, bySku);
  while (commentSummaryByTab.size > CACHE_LIMIT) {
    const oldest = commentSummaryByTab.keys().next().value;
    if (oldest == null) break;
    commentSummaryByTab.delete(oldest);
  }
}
function getObservedJdDetail(context, expectedSkuId) {
  return observedByTab.get(observationKey(context))?.get(expectedSkuId) ?? null;
}
function rememberJdDetailPageData(context, data) {
  if (jdDetailSkuIdFromUrl(context.url) === data.skuId) remember(context, data);
}
function needsReviewCount(context, data) {
  const snapshot = resourceSnapshotByTab.get(observationKey(context))?.get(jdDetailConversationKey(data));
  return snapshot?.data.skuId === data.skuId && !snapshot.data.reviewCount;
}
async function readLoadedReviewCount(context, data) {
  if (!needsReviewCount(context, data)) return data;
  const loaded = record5(await context.eval(JD_DETAIL_LOADED_REVIEW_COUNT_JS).catch(() => null));
  if (typeof loaded?.url === "string" && loaded.url !== context.url) return null;
  const current = getObservedJdDetail(context, data.skuId) ?? data;
  const reviewCount = loaded?.skuId === data.skuId ? normalizeReviewCount(loaded.reviewCount) : null;
  if (!reviewCount || !needsReviewCount(context, current)) return current;
  const updated = { ...current, reviewCount };
  rememberCommentSummary(context, updated.skuId, reviewCount);
  remember(context, updated);
  return updated;
}
async function extractObservedJdDetail(context, data) {
  const current = await readLoadedReviewCount(context, data);
  if (!current) return null;
  const key2 = observationKey(context);
  pendingReviewCountsByTab.delete(key2);
  if (needsReviewCount(context, current)) {
    pendingReviewCountsByTab.set(key2, { url: context.url, deadline: Date.now() + REVIEW_COUNT_FOLLOW_UP_MS });
    if (pendingReviewCountsByTab.size > CACHE_LIMIT) {
      pendingReviewCountsByTab.delete(pendingReviewCountsByTab.keys().next().value);
    }
  }
  return buildObservedJdDetailResult({ context, data: current, url: context.url, title: context.title });
}
async function followUpReviewCount(context) {
  const key2 = observationKey(context);
  const pending = pendingReviewCountsByTab.get(key2);
  if (!pending) return null;
  if (pending.url !== context.url || pending.deadline <= Date.now()) {
    pendingReviewCountsByTab.delete(key2);
    return null;
  }
  const skuId = jdDetailSkuIdFromUrl(context.url);
  const data = skuId ? getObservedJdDetail(context, skuId) : null;
  if (!data) return null;
  const current = await readLoadedReviewCount(context, data);
  if (!current || pendingReviewCountsByTab.get(key2) !== pending || needsReviewCount(context, current)) return null;
  pendingReviewCountsByTab.delete(key2);
  return buildObservedJdDetailResult({ context, data: current, url: context.url, title: context.title });
}
function buildObservedJdDetailResult(input) {
  const key2 = observationKey(input.context);
  const resourceSnapshot = resourceSnapshotByTab.get(key2)?.get(jdDetailConversationKey(input.data));
  return buildJdDetailResult({
    data: input.data,
    ...resourceSnapshot ? { resourceSnapshot } : {},
    url: input.url,
    title: input.title
  });
}
async function triggerJdDetailGraphicRequest(context) {
  const liveUrl = await context.eval("location.href").catch(() => context.url);
  const skuId = jdDetailSkuIdFromUrl(liveUrl);
  if (!skuId) return null;
  const data = getObservedJdDetail(context, skuId);
  if (!data) return null;
  const snapshot = resourceSnapshotByTab.get(observationKey(context))?.get(jdDetailConversationKey(data));
  if (!snapshot || snapshot.data.skuId !== skuId || snapshot.detailImages.length) return null;
  const probeKey = `${observationKey(context)}:${context.pageIdentity}:${skuId}`;
  if (detailImageLoadRequestedByPage.has(probeKey)) return null;
  detailImageLoadRequestedByPage.add(probeKey);
  while (detailImageLoadRequestedByPage.size > DETAIL_IMAGE_PROBE_CACHE_LIMIT) {
    const oldestProbe = detailImageLoadRequestedByPage.values().next().value;
    if (oldestProbe == null) break;
    detailImageLoadRequestedByPage.delete(oldestProbe);
  }
  const images = narrowJdDetailImages(
    await context.eval(JD_DETAIL_IMAGE_DOM_PRELOAD_JS).catch(() => null)
  );
  if (!images.length) return null;
  const currentUrl = await context.eval("location.href").catch(() => context.url);
  if (jdDetailSkuIdFromUrl(currentUrl) !== skuId) return null;
  if (!rememberResourceDetailImages(context, data, images)) return null;
  return buildObservedJdDetailResult({
    context,
    data,
    url: currentUrl,
    title: context.title
  });
}
function htmlAttributeValue(value) {
  return value.replace(/&amp;/giu, "&").replace(/&quot;/giu, '"').replace(/&#39;|&apos;/giu, "'").replace(/&lt;/giu, "<").replace(/&gt;/giu, ">");
}
function extractJdDetailGraphicResponse(input) {
  let url;
  try {
    url = new URL(input.requestUrl);
  } catch {
    return null;
  }
  if (url.searchParams.get("functionId") !== "pc_item_getWareGraphic") return null;
  const requestBody = record5(parseJson(url.searchParams.get("body") ?? ""));
  const requestedSkuId = requestBody?.skuId == null ? "" : String(requestBody.skuId).trim();
  if (!/^\d+$/u.test(requestedSkuId)) return null;
  const responseText = input.base64Encoded ? import_node_buffer.Buffer.from(input.bodyText ?? "", "base64").toString("utf8") : input.bodyText ?? "";
  const response = record5(parseJson(responseText));
  const data = record5(response?.data);
  const skuId = data?.skuId == null ? "" : String(data.skuId).trim();
  const graphicContent = typeof data?.graphicContent === "string" ? data.graphicContent : "";
  if (skuId !== requestedSkuId || !graphicContent) return null;
  const images = [];
  const seen = /* @__PURE__ */ new Set();
  for (const match of graphicContent.matchAll(
    /<img\b[^>]*>|\burl\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)]+))\s*\)/giu
  )) {
    const token = match[0];
    const attribute2 = token.toLowerCase().startsWith("<img") ? /\b(?:data-lazyload|data-lazy-img|data-src|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/iu.exec(token) : null;
    const raw = attribute2 ? attribute2[1] ?? attribute2[2] ?? attribute2[3] ?? "" : match[1] ?? match[2] ?? match[3] ?? "";
    const image = normalizeJdDetailImageUrl(htmlAttributeValue(raw));
    if (!image || seen.has(image)) continue;
    seen.add(image);
    images.push(image);
  }
  return images.length ? { skuId, images } : null;
}
function extractJdDetailObservedResponse(input) {
  let url;
  try {
    url = new URL(input.requestUrl);
  } catch {
    return null;
  }
  if (url.searchParams.get("functionId") !== "pc_detailpage_wareBusiness") return null;
  const requestBody = record5(parseJson(url.searchParams.get("body") ?? ""));
  const requestedSkuId = requestBody?.skuId == null ? "" : String(requestBody.skuId).trim();
  if (!/^\d+$/u.test(requestedSkuId)) return null;
  const responseText = input.base64Encoded ? import_node_buffer.Buffer.from(input.bodyText ?? "", "base64").toString("utf8") : input.bodyText ?? "";
  const data = normalizeJdDetailResponse(parseJson(responseText), String(requestBody?.area ?? ""));
  return data?.skuId === requestedSkuId ? data : null;
}
function extractJdDetailCommentSummaryResponse(input) {
  let url;
  try {
    url = new URL(input.requestUrl);
  } catch {
    return null;
  }
  if (url.searchParams.get("functionId") !== "getLegoWareDetailComment") return null;
  const requestBody = record5(parseJson(url.searchParams.get("body") ?? ""));
  const skuId = requestBody?.sku == null ? "" : String(requestBody.sku).trim();
  if (!/^\d+$/u.test(skuId)) return null;
  const responseText = input.base64Encoded ? import_node_buffer.Buffer.from(input.bodyText ?? "", "base64").toString("utf8") : input.bodyText ?? "";
  const response = record5(parseJson(responseText));
  const reviewCount = normalizeReviewCount(response?.allCntStr);
  if (!reviewCount) return null;
  return { skuId, reviewCount };
}
async function observeJdDetail(context) {
  if (context.event.mode === "poll") {
    if (context.observation.id === JD_DETAIL_COMMENT_SUMMARY_FOLLOW_UP.id) return followUpReviewCount(context);
    return context.observation.id === JD_DETAIL_GRAPHIC_TRIGGER_OBSERVATION.id ? triggerJdDetailGraphicRequest(context) : null;
  }
  if (context.event.mode !== "network-response") return null;
  if (context.observation.id === JD_DETAIL_MAIN_IMAGE_OBSERVATION.id) {
    const { response, request } = context.event;
    const status = response?.status;
    if (context.tabId != null && status != null && (status >= 200 && status < 300 || status === 304)) {
      rememberMainImage(context.tabId, request.url);
    }
    return null;
  }
  const observedResponse = {
    requestUrl: context.event.request.url,
    bodyText: context.event.bodyText,
    base64Encoded: context.event.base64Encoded
  };
  const graphic = extractJdDetailGraphicResponse(observedResponse);
  if (graphic) {
    const data2 = getObservedJdDetail(context, graphic.skuId);
    if (!data2) return null;
    const liveUrl2 = await context.eval("location.href").catch(() => context.url);
    if (jdDetailSkuIdFromUrl(liveUrl2) !== graphic.skuId) return null;
    if (!rememberResourceDetailImages(context, data2, graphic.images)) return null;
    return buildObservedJdDetailResult({
      context,
      data: data2,
      url: liveUrl2,
      title: context.title
    });
  }
  const commentSummary = extractJdDetailCommentSummaryResponse(observedResponse);
  if (commentSummary) {
    rememberCommentSummary(context, commentSummary.skuId, commentSummary.reviewCount);
    const cached = getObservedJdDetail(context, commentSummary.skuId);
    if (!cached || cached.reviewCount === commentSummary.reviewCount) return null;
    const data2 = { ...cached, reviewCount: commentSummary.reviewCount };
    remember(context, data2);
    const liveUrl2 = await context.eval("location.href").catch(() => context.url);
    if (jdDetailSkuIdFromUrl(liveUrl2) !== data2.skuId) return null;
    return buildObservedJdDetailResult({
      context,
      data: data2,
      url: liveUrl2,
      title: context.title
    });
  }
  const rawData = extractJdDetailObservedResponse(observedResponse);
  const reviewCount = rawData == null ? void 0 : commentSummaryByTab.get(observationKey(context))?.get(rawData.skuId);
  const data = rawData && reviewCount ? { ...rawData, reviewCount } : rawData;
  if (!data) return null;
  remember(context, data);
  const liveUrl = await context.eval("location.href").catch(() => context.url);
  if (jdDetailSkuIdFromUrl(liveUrl) !== data.skuId) return null;
  return buildObservedJdDetailResult({
    context,
    data,
    url: liveUrl,
    title: context.title
  });
}

// packages/jd/jd/detail/image-png.ts
var import_plugins4 = require("@dabi/plugins");
async function encodePng(url) {
  const response = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(15e3) });
  if (!response.ok) throw new Error("IMAGE_UNAVAILABLE");
  const bitmap = await createImageBitmap(await response.blob());
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 64e6) throw new Error("IMAGE_TOO_LARGE");
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("IMAGE_CANVAS_UNAVAILABLE");
    context.drawImage(bitmap, 0, 0);
    const dataUrl = canvas.toDataURL("image/png");
    return { dataUrl, width: canvas.width, height: canvas.height };
  } finally {
    bitmap.close();
  }
}
function buildJdPngEncodeScript(url) {
  return `(${encodePng.toString()})(${JSON.stringify(url)})`;
}
async function saveJdImageFiles(path, items, signal) {
  const prepared = [];
  for (const item of items) {
    signal?.throwIfAborted();
    if (!/\.avif$/iu.test(new URL(item.url).pathname)) {
      prepared.push(item);
      continue;
    }
    const raw = await (0, import_plugins4.evalPage)(buildJdPngEncodeScript(item.url), { timeoutMs: 2e4 }).catch(() => null);
    signal?.throwIfAborted();
    const value = raw && typeof raw === "object" ? raw : null;
    const dataUrl = typeof value?.dataUrl === "string" ? value.dataUrl : "";
    if (!/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]*$/u.test(dataUrl) || !(Number(value?.width) > 0 && Number(value?.height) > 0)) {
      return { ok: false, saved: [], failed: [], message: "\u56FE\u7247\u8F6C\u6362\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA" };
    }
    const name = item.fileName || item.title || "\u5546\u54C1\u56FE\u7247";
    prepared.push({
      base64: dataUrl.slice("data:image/png;base64,".length),
      mimeType: "image/png",
      title: item.title,
      fileName: `${name.replace(/\.(?:avif|png|jpe?g|webp|gif)$/iu, "")}.png`
    });
  }
  signal?.throwIfAborted();
  return (0, import_plugins4.saveImages)({ mode: "files", path, items: prepared });
}

// packages/jd/jd/detail/action-handler.ts
var activeSocialCollections = /* @__PURE__ */ new Map();
function socialKindForResourceId(resourceId) {
  if (resourceId === "jd:reviews") return "review";
  if (resourceId === "jd:qa") return "qa";
  return null;
}
function socialErrorCode(error) {
  return cleanString2(record6(error)?.errorCode, 128);
}
function record6(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString2(value, max = 4096) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function workspaceDownloadDate(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function detailOutputPath(spuId) {
  return ["\u4EAC\u4E1C", "\u5546\u54C1", spuId, workspaceDownloadDate()].join("/");
}
function detailData(value) {
  const raw = record6(value);
  const skuId = cleanString2(raw?.skuId, 64);
  const spuId = cleanString2(raw?.spuId, 64);
  if (!/^\d+$/u.test(skuId) || !/^\d+$/u.test(spuId) && !(raw?.isDelisted === true && !spuId)) return null;
  return raw;
}
function money2(value) {
  return value == null || !Number.isFinite(value) ? "\u2014" : `\xA5${value.toFixed(2)}`;
}
function optional(value) {
  return value?.trim() || "\u2014";
}
function buildJdDetailProductInfoText(data) {
  const lines = [
    "\u4EAC\u4E1C\u5546\u54C1\u4FE1\u606F",
    "============",
    "",
    `\u5546\u54C1\u540D\u79F0\uFF1A${optional(data.title)}`,
    `SKU ID\uFF1A${data.skuId}`,
    ...data.spuId ? [`\u771F\u5B9E SPU ID\uFF1A${data.spuId}`] : [],
    ...data.isDelisted ? ["\u9500\u552E\u72B6\u6001\uFF1A\u5546\u54C1\u5DF2\u4E0B\u67B6"] : [],
    `\u7CFB\u5217 ID\uFF1A${optional(data.seriesId)}`,
    `\u5E97\u94FA\uFF1A${optional(data.shopName)}`,
    `\u5E97\u94FA ID\uFF1A${optional(data.shopId)}`,
    `\u7ECF\u8425\u7C7B\u578B\uFF1A${data.isSelfOperated ? "\u4EAC\u4E1C\u81EA\u8425" : "\u7B2C\u4E09\u65B9\u5E97\u94FA"}`,
    `\u54C1\u724C\uFF1A${optional(data.brand)}`,
    `\u7C7B\u76EE\uFF1A${data.categoryPath.join(" > ") || "\u2014"}`,
    `\u5F53\u524D\u4EF7\u683C\uFF1A${money2(data.price.current)}${data.price.label ? `\uFF08${data.price.label}\uFF09` : ""}`,
    `\u4EAC\u4E1C\u4EF7\uFF1A${money2(data.price.jd)}`,
    `\u539F\u4EF7\uFF1A${money2(data.price.original)}`,
    `\u5E93\u5B58\uFF1A${data.stock.available === false ? "\u65E0\u8D27" : data.stock.available === true ? "\u6709\u8D27" : "\u672A\u77E5"}`,
    `\u53EF\u7528\u6570\u91CF\uFF1A${data.stock.quantity == null || data.stock.quantity < 0 ? "\u2014" : data.stock.quantity}`,
    `\u5E93\u5B58\u8BF4\u660E\uFF1A${optional(data.stock.description)}`
  ];
  const specifications = Object.entries(data.selectedSpecifications);
  if (specifications.length) {
    lines.push("", "\u3010\u5F53\u524D\u89C4\u683C\u3011", "");
    for (const [name, value] of specifications) lines.push(`${name}\uFF1A${value}`);
  }
  if (data.attributes.length) {
    lines.push("", "\u3010\u5546\u54C1\u53C2\u6570\u3011", "");
    for (const attribute2 of data.attributes) lines.push(`${attribute2.name}\uFF1A${attribute2.value}`);
  }
  return `${lines.join("\n")}
`;
}
function mediaItems(value) {
  return Array.isArray(value) ? value.map((item) => {
    const raw = record6(item);
    const url = cleanString2(raw?.url);
    if (!url) return null;
    const kind = ["image", "mp4", "hls", "webm", "flv", "unknown-video"].includes(cleanString2(raw?.kind)) ? cleanString2(raw?.kind) : "image";
    return {
      url,
      kind,
      ...cleanString2(raw?.title) ? { title: cleanString2(raw?.title) } : {},
      ...cleanString2(raw?.cover) ? { cover: cleanString2(raw?.cover) } : {},
      ...cleanString2(raw?.filename, 256) ? { filename: cleanString2(raw?.filename, 256) } : {}
    };
  }).filter((item) => item !== null) : [];
}
function skuItems(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const raw = record6(item);
    const skuId = cleanString2(raw?.skuId, 64);
    if (!/^\d+$/u.test(skuId)) return null;
    const specifications = record6(raw?.specifications) ?? {};
    return {
      skuId,
      selected: raw?.selected === true,
      name: cleanString2(raw?.name, 1024),
      specifications: Object.fromEntries(
        Object.entries(specifications).map(([name, value2]) => [cleanString2(name, 128), cleanString2(value2, 512)]).filter(([name, value2]) => name && value2)
      ),
      ...cleanString2(raw?.image) ? { image: cleanString2(raw?.image) } : {},
      ...cleanString2(raw?.stockStateCode, 32) ? { stockStateCode: cleanString2(raw?.stockStateCode, 32) } : {},
      ...cleanString2(raw?.stockLabel, 64) ? { stockLabel: cleanString2(raw?.stockLabel, 64) } : {}
    };
  }).filter((item) => item !== null);
}
function skuTable(title, spuId, skus, skuId) {
  const dimensionNames = Array.from(new Set(skus.flatMap((sku) => Object.keys(sku.specifications))));
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "skuId", header: "SKU ID", format: "text" },
    { key: "spuId", header: "SPU ID", format: "text" },
    { key: "selected", header: "\u5F53\u524D\u9009\u62E9", format: "text" },
    { key: "name", header: "SKU\u540D\u79F0", format: "text" },
    ...dimensionNames.map((name, index) => ({
      key: `specification${index + 1}`,
      header: name,
      format: "text"
    })),
    { key: "stockLabel", header: "\u5E93\u5B58\u72B6\u6001", format: "text" },
    { key: "stockStateCode", header: "\u5E93\u5B58\u72B6\u6001\u7801", format: "text" },
    { key: "image", header: "SKU\u56FE\u7247", format: "text" }
  ];
  return {
    fileName: `SKU\u5217\u8868_${spuId || skuId}`,
    columns,
    rows: skus.map((sku, index) => ({
      sequence: index + 1,
      skuId: sku.skuId,
      spuId,
      selected: sku.selected ? "\u662F" : "",
      name: sku.name,
      ...Object.fromEntries(dimensionNames.map((name, dimensionIndex) => [`specification${dimensionIndex + 1}`, sku.specifications[name] ?? ""])),
      stockLabel: sku.stockLabel ?? "",
      stockStateCode: sku.stockStateCode ?? "",
      image: sku.image ?? "",
      productTitle: title
    }))
  };
}
function reviewTable(skuId, rows) {
  return {
    fileName: `\u8BC4\u4EF7_${skuId}`,
    columns: [
      { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
      { key: "reviewId", header: "\u8BC4\u4EF7ID", format: "text" },
      { key: "nickname", header: "\u6635\u79F0", format: "text" },
      { key: "createdAt", header: "\u8BC4\u4EF7\u65F6\u95F4", format: "text" },
      { key: "specifications", header: "\u8D2D\u4E70\u89C4\u683C", format: "text" },
      { key: "score", header: "\u8BC4\u5206", format: "number" },
      { key: "content", header: "\u521D\u8BC4\u5185\u5BB9", format: "text" },
      { key: "followUpContent", header: "\u8FFD\u8BC4\u5185\u5BB9", format: "text" },
      { key: "imageUrls", header: "\u8BC4\u4EF7\u56FE\u7247", format: "text" },
      { key: "videoUrls", header: "\u8BC4\u4EF7\u89C6\u9891", format: "text" },
      { key: "usefulVoteCount", header: "\u6709\u7528\u6570", format: "integer" },
      { key: "skuId", header: "SKU ID", format: "text" }
    ],
    rows: rows.map((row, index) => ({
      ...row,
      sequence: index + 1,
      imageUrls: row.imageUrls.join(" | "),
      videoUrls: row.videoUrls.join(" | ")
    }))
  };
}
function qaTable(skuId, rows) {
  return {
    fileName: `\u95EE\u5927\u5BB6_${skuId}`,
    columns: [
      { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
      { key: "questionId", header: "\u95EE\u9898ID", format: "text" },
      { key: "questionTime", header: "\u63D0\u95EE\u65F6\u95F4", format: "text" },
      { key: "question", header: "\u95EE\u9898", format: "text" },
      { key: "answerCount", header: "\u56DE\u7B54\u6570", format: "integer" },
      { key: "firstAnswer", header: "\u7B2C\u4E00\u6761\u56DE\u7B54", format: "text" },
      { key: "firstAnswerUser", header: "\u56DE\u7B54\u4EBA", format: "text" },
      { key: "firstAnswerTime", header: "\u56DE\u7B54\u65F6\u95F4", format: "text" },
      { key: "allAnswers", header: "\u5168\u90E8\u5DF2\u52A0\u8F7D\u56DE\u7B54", format: "text" },
      { key: "skuId", header: "SKU ID", format: "text" }
    ],
    rows: rows.map((row, index) => ({
      ...row,
      sequence: index + 1,
      allAnswers: row.allAnswers.join(" | ")
    }))
  };
}
function collectionLimit(value, fallback, max) {
  const normalized = typeof value === "number" ? value : cleanString2(value, 16);
  if (normalized === "") return fallback;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? Math.max(10, Math.min(max, Math.floor(parsed))) : fallback;
}
async function readJdDetailImageItems(skuId) {
  const raw = await (0, import_plugins5.evalPage)(JD_DETAIL_IMAGE_DOM_EXTRACT_JS).catch(() => null);
  return narrowJdDetailImages(raw).map((url, index) => ({
    url,
    kind: "image",
    title: `\u8BE6\u60C5\u9875 ${index + 1}`,
    filename: `${skuId}_\u8BE6\u60C5\u9875_${index + 1}`
  }));
}
function doneResult(runId, result, count) {
  return {
    status: "done",
    runId,
    count,
    outputFiles: result.saved.map((file) => file.path),
    fileIds: result.saved.map((file) => file.fileId).filter((id) => Boolean(id)),
    dataDir: result.dataDir,
    message: "\u5DF2\u5B8C\u6210"
  };
}
var runJdDetailAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === JD_DETAIL_CANCEL_SOCIAL_COLLECTION_CAPABILITY) {
    const kind = socialKindForResourceId(context.resourceId);
    if (!kind) {
      return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u505C\u6B62\u8FD9\u4E2A\u4EAC\u4E1C\u91C7\u96C6\u52A8\u4F5C" };
    }
    if (!context.tabId) {
      return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u91C7\u96C6\u7684\u4EAC\u4E1C\u5546\u54C1\u9875" };
    }
    const active = activeSocialCollections.get(context.tabId);
    if (!active || active.kind !== kind) {
      return { status: "error", runId, errorCode: "ACTION_NOT_RUNNING", message: "\u5F53\u524D\u91C7\u96C6\u4EFB\u52A1\u5DF2\u7ECF\u7ED3\u675F" };
    }
    active.controller.abort();
    await active.finished;
    if (active.cancelError) {
      return {
        status: "error",
        runId,
        errorCode: active.cancelError.errorCode,
        message: active.cancelError.message
      };
    }
    return { status: "done", runId };
  }
  const payload = record6(context.payload);
  const skuId = cleanString2(payload?.skuId ?? record6(payload?.data)?.skuId, 64);
  const spuId = cleanString2(payload?.spuId ?? record6(payload?.data)?.spuId, 64);
  const isDelisted = (payload?.isDelisted ?? record6(payload?.data)?.isDelisted) === true;
  if (!/^\d+$/u.test(skuId) || !/^\d+$/u.test(spuId) && !(isDelisted && !spuId)) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u6709\u6548\u7684\u4EAC\u4E1C\u5546\u54C1\u4FE1\u606F" };
  }
  if (!spuId && jdDetailSkuIdFromUrl(context.url) !== skuId) {
    return { status: "error", runId, errorCode: "PAGE_CHANGED", message: "\u5F53\u524D\u5546\u54C1\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5207\u56DE\u5BF9\u5E94\u5546\u54C1\u540E\u91CD\u8BD5" };
  }
  const path = spuId ? detailOutputPath(spuId) : ["\u4EAC\u4E1C", "\u5546\u54C1", "SKU", skuId, workspaceDownloadDate()].join("/");
  if (context.capability === JD_DETAIL_COLLECT_REVIEWS_CAPABILITY || context.capability === JD_DETAIL_COLLECT_QA_CAPABILITY) {
    if (jdDetailSkuIdFromUrl(context.url) !== skuId) {
      return {
        status: "error",
        runId,
        errorCode: "PAGE_CHANGED",
        message: "\u5F53\u524D\u4EAC\u4E1C\u9875\u9762\u5DF2\u5207\u6362\u5230\u5176\u4ED6 SKU\uFF0C\u8BF7\u5207\u56DE\u5BF9\u5E94\u5546\u54C1\u89C4\u683C\u540E\u91CD\u8BD5"
      };
    }
    const isReview = context.capability === JD_DETAIL_COLLECT_REVIEWS_CAPABILITY;
    const kind = isReview ? "review" : "qa";
    const tabId = context.tabId;
    if (!tabId) {
      return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u8981\u91C7\u96C6\u7684\u4EAC\u4E1C\u5546\u54C1\u9875" };
    }
    if (activeSocialCollections.has(tabId)) {
      return { status: "error", runId, errorCode: "ACTION_ALREADY_RUNNING", message: "\u5F53\u524D\u4EAC\u4E1C\u5546\u54C1\u9875\u5DF2\u6709\u91C7\u96C6\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C" };
    }
    const controller = new AbortController();
    let finishCollection;
    const finished = new Promise((resolve) => {
      finishCollection = resolve;
    });
    const activeCollection = { kind, controller, finished };
    activeSocialCollections.set(tabId, activeCollection);
    try {
      const limitTotal = collectionLimit(
        payload?.maxItems,
        isReview ? JD_REVIEW_DEFAULT_LIMIT : JD_QA_DEFAULT_LIMIT,
        isReview ? 300 : 200
      );
      const label = isReview ? "\u8BC4\u4EF7" : "\u95EE\u5927\u5BB6";
      (0, import_plugins5.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u6253\u5F00\u4EAC\u4E1C${label}...`, progress: 12 });
      const onProgress = (progress) => {
        const count = Math.max(0, Math.floor(progress.count ?? 0));
        const target = Math.max(1, Math.floor(progress.limitTotal ?? limitTotal));
        (0, import_plugins5.updateActionStatus)({
          phase: "running",
          message: `\u5DF2\u91C7\u96C6 ${count}/${target} \u6761${label}`,
          progress: Math.min(92, Math.max(18, Math.round(18 + count / target * 74)))
        });
      };
      let rows;
      try {
        rows = isReview ? await collectJdReviewsByBrowsing(skuId, limitTotal, onProgress, controller.signal) : await collectJdQaByBrowsing(skuId, limitTotal, onProgress, controller.signal);
      } catch (error) {
        const errorCode = socialErrorCode(error);
        if (controller.signal.aborted || errorCode === "ACTION_CANCELLED" || errorCode === "CANCEL_CLEANUP_FAILED") {
          const cancellationErrorCode = errorCode === "CANCEL_CLEANUP_FAILED" ? errorCode : "ACTION_CANCELLED";
          const message = error instanceof Error && error.message ? error.message : cancellationErrorCode === "ACTION_CANCELLED" ? "\u52A8\u4F5C\u5DF2\u53D6\u6D88" : "\u505C\u6B62\u91C7\u96C6\u540E\u7684\u9875\u9762\u6E05\u7406\u5931\u8D25";
          if (cancellationErrorCode === "CANCEL_CLEANUP_FAILED") {
            activeCollection.cancelError = { errorCode: cancellationErrorCode, message };
          }
          return { status: "error", runId, errorCode: cancellationErrorCode, message };
        }
        if (isReview && errorCode === "JD_REVIEW_EMPTY") {
          return { status: "error", runId, errorCode, message: "\u6682\u65E0\u53EF\u91C7\u96C6\u7684\u8BC4\u4EF7" };
        }
        return {
          status: "error",
          runId,
          errorCode: isReview ? "JD_REVIEW_COLLECT_FAILED" : "JD_QA_COLLECT_FAILED",
          message: `\u4EAC\u4E1C${label}\u91C7\u96C6\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5`
        };
      }
      if (controller.signal.aborted) {
        return { status: "error", runId, errorCode: "ACTION_CANCELLED", message: "\u52A8\u4F5C\u5DF2\u53D6\u6D88" };
      }
      if (!rows.length) {
        return {
          status: "error",
          runId,
          errorCode: isReview ? "JD_REVIEW_EMPTY" : "JD_QA_EMPTY",
          message: isReview ? "\u672A\u8BFB\u53D6\u5230\u8BC4\u4EF7\u6570\u636E\uFF0C\u8BF7\u5237\u65B0\u5546\u54C1\u9875\u540E\u91CD\u8BD5" : "\u6682\u65E0\u95EE\u5927\u5BB6\u6570\u636E"
        };
      }
      (0, import_plugins5.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u4FDD\u5B58\u4EAC\u4E1C${label}...`, progress: 95 });
      const saved = await (0, import_plugins5.saveCSV)({
        path,
        tables: [isReview ? reviewTable(skuId, rows) : qaTable(skuId, rows)],
        resourceCacheMetadata: { skuId, kind: isReview ? "review" : "qa", collectedCount: rows.length }
      });
      return saved.ok ? doneResult(runId, saved, rows.length) : { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || `${label}\u4FDD\u5B58\u5931\u8D25` };
    } finally {
      const active = activeSocialCollections.get(tabId);
      if (active?.controller === controller) activeSocialCollections.delete(tabId);
      finishCollection();
    }
  }
  if (context.capability === JD_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY || context.capability === JD_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY) {
    (0, import_plugins5.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u8BFB\u53D6\u4EAC\u4E1C\u8BE6\u60C5\u9875\u56FE\u7247...", progress: 24 });
    const observedItems = mediaItems(payload?.items);
    if (!observedItems.length && jdDetailSkuIdFromUrl(context.url) !== skuId) {
      return {
        status: "error",
        runId,
        errorCode: "PAGE_CHANGED",
        message: "\u5F53\u524D\u4EAC\u4E1C\u9875\u9762\u5DF2\u5207\u6362\u5230\u5176\u4ED6 SKU\uFF0C\u65E0\u6CD5\u8BFB\u53D6\u539F\u5546\u54C1\u7684\u8BE6\u60C5\u56FE"
      };
    }
    const items2 = observedItems.length ? observedItems : await readJdDetailImageItems(skuId);
    if (!items2.length) {
      return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u5546\u54C1\u8BE6\u60C5\u533A\u57DF\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u56FE\u7247" };
    }
    const vertical = context.capability === JD_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY;
    (0, import_plugins5.updateActionStatus)({
      phase: "running",
      message: vertical ? "\u6B63\u5728\u751F\u6210\u4EAC\u4E1C\u8BE6\u60C5\u9875\u957F\u56FE..." : "\u6B63\u5728\u4E0B\u8F7D\u4EAC\u4E1C\u8BE6\u60C5\u9875\u56FE\u7247...",
      progress: 36
    });
    const saved = await (0, import_plugins5.saveImages)({
      mode: vertical ? "vertical" : "files",
      path,
      ...vertical ? { fileName: `\u8BE6\u60C5\u9875\u957F\u56FE_${skuId}.png` } : {},
      items: items2.map((item) => ({
        url: item.url,
        title: item.title,
        fileName: item.filename,
        referer: `${new URL(context.url).origin}/`
      }))
    });
    return saved.ok ? doneResult(runId, saved, saved.saved.length || items2.length) : { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: saved.message || "\u8BE6\u60C5\u9875\u56FE\u7247\u4E0B\u8F7D\u5931\u8D25" };
  }
  if (context.capability === JD_DETAIL_DOWNLOAD_PRODUCT_INFO_CAPABILITY) {
    const data = detailData(payload?.data);
    if (!data) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1\u4FE1\u606F" };
    (0, import_plugins5.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210\u4EAC\u4E1C\u5546\u54C1\u4FE1\u606F...", progress: 64 });
    const saved = await (0, import_plugins5.saveText)({
      path,
      fileName: `\u5546\u54C1\u4FE1\u606F_${skuId}`,
      text: buildJdDetailProductInfoText(data),
      resourceCacheMetadata: { skuId, spuId: data.spuId ?? null, seriesId: data.seriesId ?? null }
    });
    return saved.ok ? doneResult(runId, saved, 1) : { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u5546\u54C1\u4FE1\u606F\u4FDD\u5B58\u5931\u8D25" };
  }
  if (context.capability === JD_DETAIL_EXPORT_SKU_LIST_CAPABILITY) {
    const skus = skuItems(payload?.skus);
    if (!skus.length) {
      return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11 SKU \u5217\u8868" };
    }
    (0, import_plugins5.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u5BFC\u51FA\u4EAC\u4E1C SKU \u5217\u8868...", progress: 64 });
    const saved = await (0, import_plugins5.saveCSV)({
      path,
      tables: [skuTable(cleanString2(payload?.title), spuId, skus, skuId)],
      resourceCacheMetadata: { skuId, spuId: spuId || null, skuCount: skus.length }
    });
    return saved.ok ? doneResult(runId, saved, skus.length) : { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "SKU \u5217\u8868\u4FDD\u5B58\u5931\u8D25" };
  }
  const items = mediaItems(payload?.items);
  if (!items.length) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5A92\u4F53\u8D44\u6E90" };
  }
  if (context.capability === JD_DETAIL_DOWNLOAD_MAIN_VIDEOS_CAPABILITY) {
    (0, import_plugins5.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u4E0B\u8F7D\u4EAC\u4E1C\u4E3B\u56FE\u89C6\u9891...", progress: 36 });
    const saved = await (0, import_plugins5.saveVideos)({ items, path });
    return saved.queued ? doneResult(runId, saved, saved.saved.length || items.length) : { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: saved.message || "\u4E3B\u56FE\u89C6\u9891\u4E0B\u8F7D\u5931\u8D25" };
  }
  if (context.capability === JD_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY || context.capability === JD_DETAIL_DOWNLOAD_SKU_IMAGES_CAPABILITY) {
    const isMainImage = context.capability === JD_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY;
    const label = isMainImage ? "\u4E3B\u56FE" : "SKU\u56FE";
    let imageUrls = items.map((item) => item.url);
    if (isMainImage) {
      if (jdDetailSkuIdFromUrl(context.url) !== skuId) {
        return { status: "error", runId, errorCode: "PAGE_CHANGED", message: "\u5F53\u524D\u5546\u54C1\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5207\u56DE\u5BF9\u5E94\u5546\u54C1\u540E\u91CD\u8BD5" };
      }
      (0, import_plugins5.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u8BFB\u53D6\u5546\u54C1\u4E3B\u56FE...", progress: 8 });
      const source = buildJdMainImagesProbe(skuId, imageUrls, getObservedJdMainImages(context.tabId));
      const observed = record6(await (0, import_plugins5.evalPage)(source).catch(() => null));
      if (observed?.pageChanged === true) {
        return { status: "error", runId, errorCode: "PAGE_CHANGED", message: "\u5F53\u524D\u5546\u54C1\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5207\u56DE\u5BF9\u5E94\u5546\u54C1\u540E\u91CD\u8BD5" };
      }
      const loaded = observed?.images;
      if (!Array.isArray(loaded) || loaded.length !== items.length || !loaded.every((url) => typeof url === "string" && /^https?:\/\//u.test(url))) {
        return {
          status: "error",
          runId,
          errorCode: "JD_MAIN_IMAGES_UNAVAILABLE",
          message: "\u672A\u8BFB\u5230\u5B8C\u6574\u7684\u5546\u54C1\u4E3B\u56FE\uFF0C\u8BF7\u5237\u65B0\u5546\u54C1\u9875\u540E\u91CD\u8BD5"
        };
      }
      imageUrls = loaded;
    }
    (0, import_plugins5.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u4E0B\u8F7D\u4EAC\u4E1C${label}...`, progress: 36 });
    const saved = await saveJdImageFiles(path, items.map((item, index) => ({
      url: imageUrls[index],
      title: item.title,
      fileName: item.filename,
      referer: `${new URL(context.url).origin}/`
    })), context.signal);
    return saved.ok ? doneResult(runId, saved, saved.saved.length || items.length) : { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: saved.message || `${label}\u4E0B\u8F7D\u5931\u8D25` };
  }
  return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u4EAC\u4E1C\u8BE6\u60C5\u52A8\u4F5C" };
};

// packages/jd/jd/automation.ts
function jdAutomationError(message, errorCode = "BAD_PAYLOAD") {
  throw Object.assign(new Error(message), { errorCode });
}
async function waitForJdAutomationData(context, options) {
  const deadline = Date.now() + 6e4;
  const probe = `(() => ({ url: location.href, complete: document.readyState === 'complete', data: document.readyState === 'complete' ? (${options.extract ?? "null"}) : null }))()`;
  while (true) {
    const state = await context.eval(probe);
    if (state?.complete && typeof state.url === "string") {
      const data = options.select(state.data, state.url);
      if (data) return data;
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) jdAutomationError(options.message, "JD_PAGE_NOT_READY");
    await context.sleep(Math.min(1e3, remaining));
  }
}
function jdResourceInvocation(result, capability, override) {
  const { viewModel } = result;
  const resource4 = viewModel.resources.find((item) => item.actions.some((action3) => action3.capability === capability));
  const action2 = resource4?.actions.find((item) => item.capability === capability && item.id === resource4.metadata?.cardActionId);
  if (!resource4 || !action2) jdAutomationError("\u5F53\u524D\u9875\u9762\u6682\u4E0D\u652F\u6301\u83B7\u53D6\u8FD9\u9879\u8D44\u6599", "RESOURCE_UNAVAILABLE");
  const metadata2 = action2.metadata ?? {};
  const date = /* @__PURE__ */ new Date();
  const bucketDate = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  return {
    resourceId: resource4.id,
    actionId: action2.id,
    payload: override ? { ...action2.payload, ...override } : action2.payload,
    cache: { resourceCache: {
      targetKey: viewModel.scope?.cacheKey ?? viewModel.identity.key,
      bucketDate,
      resourceKind: String(metadata2.cacheResourceKind),
      sourceIdentity: String(metadata2.cacheSourceIdentity)
    } }
  };
}

// packages/jd/jd/detail/automation.ts
var JD_DETAIL_AUTOMATION_DATA_JS = String.raw`(() => {
  const skuId = location.pathname.match(/^\/(\d+)\.html$/)?.[1];
  if (!skuId || !['item.jd.com', 'npcitem.jd.hk'].includes(location.hostname)) return null;
  const root = document.querySelector('.image-area');
  if (!root) return null;
  const key = Object.keys(root).find(key => key.startsWith('__reactFiber$'));
  let fiber = key ? root[key] : null;
  const pick = (value, keys) => Object.fromEntries(keys.filter(key => value?.[key] !== undefined).map(key => [key, value[key]]));
  const read = value => {
    if (!value || String(value.pageConfigVO?.skuid) !== skuId || !value.mainImageVO) return null;
    if (!value.wareInfoReadMap && !(value.pageConfigVO.isOver === true && value.itemOverVO)) return null;
    return {
      ...pick(value, ['skuHeadVO', 'price', 'warePriceGatherVO', 'stockVO', 'stockInfo', 'colorSizeVO',
        'addCartVO', 'isNoGoods', 'productAttributeVO', 'mainImageVO', 'itemOverVO']),
      pageConfigVO: pick(value.pageConfigVO, ['skuid', 'shopId', 'venderId', 'isSelf', 'catName', 'isOver']),
      ...(value.wareInfoReadMap ? {wareInfoReadMap: pick(value.wareInfoReadMap,
        ['realSpuId', 'seriesId', 'shop_id', 'vender_id', 'shop_name', 'cn_brand', 'sku_name', 'product_name'])} : {}),
    };
  };
  for (let depth = 0; fiber && depth < 12; depth++, fiber = fiber.return) {
    const props = read(fiber.memoizedProps);
    if (props) return props;
    let hook = fiber.memoizedState;
    for (let index = 0; hook && index < 80; index++, hook = hook.next) {
      const current = read(hook.memoizedState?.current);
      if (current) return current;
    }
  }
  return null;
})()`;
function prepareJdDetailAutomation(capability) {
  return async (context) => {
    const skuId = jdDetailSkuIdFromUrl(context.url);
    if (!skuId) jdAutomationError("\u8BF7\u63D0\u4F9B\u4EAC\u4E1C\u5546\u54C1\u8BE6\u60C5\u9875\u94FE\u63A5");
    const isReview = capability === JD_DETAIL_COLLECT_REVIEWS_CAPABILITY;
    const isSocial = isReview || capability === JD_DETAIL_COLLECT_QA_CAPABILITY;
    const input = context.input;
    if (input !== void 0 && (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).some((key2) => !isSocial || key2 !== "limit"))) {
      jdAutomationError("\u5F53\u524D\u8D44\u6599\u7684\u91C7\u96C6\u53C2\u6570\u65E0\u6548");
    }
    const raw = input ?? {};
    const limit = raw.limit === void 0 ? isReview ? 200 : 100 : raw.limit;
    const maximum = isReview ? 300 : 200;
    if (isSocial && (typeof limit !== "number" || !Number.isSafeInteger(limit) || limit < 1 || limit > maximum)) {
      jdAutomationError(`\u91C7\u96C6\u6570\u91CF\u987B\u4E3A1\uFF5E${maximum}\u7684\u6574\u6570`);
    }
    const data = await waitForJdAutomationData(context, {
      extract: JD_DETAIL_AUTOMATION_DATA_JS,
      select: (raw2, url) => {
        if (jdDetailSkuIdFromUrl(url) !== skuId) jdAutomationError("\u5F53\u524D\u5546\u54C1\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6", "JD_PRODUCT_CHANGED");
        const loaded = normalizeJdDetailResponse(raw2);
        if (loaded?.skuId === skuId && loaded.title) {
          rememberJdDetailPageData(context, loaded);
          return loaded;
        }
        return getObservedJdDetail(context, skuId);
      },
      message: "\u5546\u54C1\u8D44\u6599\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u786E\u8BA4\u767B\u5F55\u53CA\u9A8C\u8BC1\u72B6\u6001\u540E\u91CD\u8BD5"
    });
    return jdResourceInvocation(
      buildObservedJdDetailResult({ context, data, url: context.url }),
      capability,
      isSocial ? { maxItems: limit } : void 0
    );
  };
}

// packages/jd/jd/detail/index.ts
var jdDetailPage = {
  id: "builtin:jd-detail",
  match: matchJdDetail,
  automationActions: Object.fromEntries([
    JD_DETAIL_DOWNLOAD_PRODUCT_INFO_CAPABILITY,
    JD_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY,
    JD_DETAIL_DOWNLOAD_MAIN_VIDEOS_CAPABILITY,
    JD_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY,
    JD_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY,
    JD_DETAIL_DOWNLOAD_SKU_IMAGES_CAPABILITY,
    JD_DETAIL_EXPORT_SKU_LIST_CAPABILITY,
    JD_DETAIL_COLLECT_REVIEWS_CAPABILITY,
    JD_DETAIL_COLLECT_QA_CAPABILITY
  ].map((capability) => [capability, prepareJdDetailAutomation(capability)])),
  actions: {
    [JD_DETAIL_CANCEL_SOCIAL_COLLECTION_CAPABILITY]: runJdDetailAction,
    [JD_DETAIL_DOWNLOAD_PRODUCT_INFO_CAPABILITY]: runJdDetailAction,
    [JD_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY]: runJdDetailAction,
    [JD_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY]: runJdDetailAction,
    [JD_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY]: runJdDetailAction,
    [JD_DETAIL_DOWNLOAD_MAIN_VIDEOS_CAPABILITY]: runJdDetailAction,
    [JD_DETAIL_DOWNLOAD_SKU_IMAGES_CAPABILITY]: runJdDetailAction,
    [JD_DETAIL_EXPORT_SKU_LIST_CAPABILITY]: runJdDetailAction,
    [JD_DETAIL_COLLECT_REVIEWS_CAPABILITY]: runJdDetailAction,
    [JD_DETAIL_COLLECT_QA_CAPABILITY]: runJdDetailAction
  },
  shouldRebindObservations({ previousUrl, url }) {
    const previousSkuId = jdDetailSkuIdFromUrl(previousUrl);
    const skuId = jdDetailSkuIdFromUrl(url);
    return !previousSkuId || !skuId || previousSkuId === skuId;
  },
  observations: () => [
    JD_DETAIL_WARE_BUSINESS_OBSERVATION,
    JD_DETAIL_COMMENT_SUMMARY_OBSERVATION,
    JD_DETAIL_COMMENT_SUMMARY_FOLLOW_UP,
    JD_DETAIL_GRAPHIC_OBSERVATION,
    JD_DETAIL_GRAPHIC_TRIGGER_OBSERVATION,
    JD_DETAIL_MAIN_IMAGE_OBSERVATION
  ],
  observe: observeJdDetail,
  async extract(context) {
    const skuId = jdDetailSkuIdFromUrl(context.url);
    if (!skuId) return null;
    let data = getObservedJdDetail(context, skuId);
    while (!data) {
      await context.sleep(200);
      const liveUrl = await context.eval("location.href").catch(() => null);
      if (liveUrl !== context.url) return null;
      data = getObservedJdDetail(context, skuId);
    }
    return extractObservedJdDetail(context, data);
  }
};

// packages/jd/jd/manifest.ts
var jdPlatformManifest = {
  schemaVersion: 1,
  packageId: "jd",
  displayName: "\u4EAC\u4E1C",
  version: "0.0.23",
  clientVersion: {
    stable: "3.0.2",
    preview: "2.1.5-beta.17"
  },
  platform: "jd",
  sites: ["jd"],
  pages: [
    {
      id: "builtin:jd-search",
      path: "search",
      type: "search",
      docs: "docs/jd/jd/search-results.md"
    },
    {
      id: "builtin:jd-detail",
      path: "detail",
      type: "product",
      docs: "docs/jd/jd/product-detail.md"
    },
    {
      id: "builtin:jd-shop",
      path: "shop",
      type: "shop",
      docs: "docs/jd/jd/shop.md"
    }
  ]
};

// packages/jd/jd/search/match.ts
var import_plugins6 = require("@dabi/plugins");

// packages/jd/jd/search/match.json
var match_default2 = {
  includeHosts: ["search.jd.com"],
  includePaths: ["/Search", "/Search/"],
  priority: 80
};

// packages/jd/jd/search/match.ts
function normalizeJdSearchCategory(value) {
  const category = typeof value === "string" ? value.trim() : "";
  return /^\d{1,12}(?:,\d{1,12}){0,3}$/u.test(category) ? category : "";
}
function jdSearchCategoryFromUrl(value) {
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.hostname !== "list.jd.com" || url.pathname !== "/list.html") return "";
    return normalizeJdSearchCategory(url.searchParams.get("cat"));
  } catch {
    return "";
  }
}
function isJdSearchUrl(value) {
  return Boolean(jdSearchCategoryFromUrl(value)) || (0, import_plugins6.matchURL)(value, match_default2).matched;
}
function jdSearchKeywordFromUrl(value) {
  try {
    const url = new URL(value);
    return (url.searchParams.get("keyword") || url.searchParams.get("q") || "").trim();
  } catch {
    return "";
  }
}
function matchJdSearch(context) {
  return isJdSearchUrl(context.url);
}

// packages/jd/jd/shop/match.ts
var import_plugins7 = require("@dabi/plugins");

// packages/jd/jd/shop/match.json
var match_default3 = {
  includeHosts: ["mall.jd.com", "*.jd.com", "mall.jd.hk", "*.jd.hk"],
  includePathPatterns: ["^/(?:index-[0-9]+|view_search-[0-9-]+|advance_search-[0-9]+(?:-[0-9]+){8})\\.html$"],
  priority: 70
};

// packages/jd/jd/shop/route.ts
function parseJdShopListRoute(pathname) {
  const match = pathname.match(/^\/(view_search|advance_search)-([0-9]+(?:-[0-9]+)*)\.html$/u);
  if (!match) return null;
  const prefix = match[1];
  const parts = match[2].split("-");
  const advance = prefix === "advance_search";
  const short = !advance && parts.length === 6;
  if (advance ? parts.length !== 9 : !short && parts.length < 10) return null;
  return {
    prefix,
    parts,
    short,
    advance,
    appId: parts[0],
    shopId: short ? "" : parts[2],
    categoryId: advance ? "0" : short ? parts[1] : parts[3],
    orderBy: parts[advance ? 3 : short ? 2 : 4],
    direction: parts[advance ? 6 : short ? 3 : 7],
    minPrice: short ? "" : parts[advance ? 4 : 5],
    maxPrice: short ? "" : parts[advance ? 5 : 6],
    pageIndex: advance ? 7 : short ? 5 : 8,
    page: parts[advance ? 7 : short ? 5 : 8],
    pageSize: parts[advance ? 8 : short ? 4 : 9]
  };
}

// packages/jd/jd/shop/match.ts
function isJdShopUrl(value) {
  return (0, import_plugins7.matchURL)(value, match_default3).matched;
}
function jdShopIdFromUrl(value) {
  try {
    const pathname = new URL(value).pathname;
    const home = pathname.match(/^\/index-(\d+)\.html$/u);
    if (home) return home[1];
    return parseJdShopListRoute(pathname)?.shopId ?? "";
  } catch {
    return "";
  }
}
function jdShopAppIdFromUrl(value) {
  try {
    const pathname = new URL(value).pathname;
    return parseJdShopListRoute(pathname)?.appId ?? "";
  } catch {
    return "";
  }
}
function matchJdShop(context) {
  return isJdShopUrl(context.url);
}

// packages/jd/jd/navigation.ts
function resolveJdSidePanelNavigation(previousUrl, url) {
  const nextIsDetail = isJdDetailUrl(url);
  const nextIsSearch = isJdSearchUrl(url);
  const nextIsShop = isJdShopUrl(url);
  if (!nextIsDetail && !nextIsSearch && !nextIsShop) return { openable: false };
  if (previousUrl === url) return { openable: true, action: "keep" };
  const previousIsDetail = isJdDetailUrl(previousUrl);
  const previousIsSearch = isJdSearchUrl(previousUrl);
  const previousIsShop = isJdShopUrl(previousUrl);
  if (nextIsShop) {
    const previousShopId = jdShopIdFromUrl(previousUrl);
    const nextShopId = jdShopIdFromUrl(url);
    const previousAppId = jdShopAppIdFromUrl(previousUrl);
    const nextAppId = jdShopAppIdFromUrl(url);
    const sameShopRoute = previousShopId && nextShopId ? previousShopId === nextShopId : Boolean(previousAppId && previousAppId === nextAppId);
    return {
      openable: true,
      action: previousIsShop && sameShopRoute ? "update" : "reload"
    };
  }
  if (nextIsDetail) {
    return {
      openable: true,
      // 地址栏只能看到 SKU，无法判断真实 SPU。先保留旧侧栏并后台更新，
      // 新详情响应回来后再由 ViewModel 的 SPU 主体决定恢复或替换会话。
      action: previousIsDetail ? "update" : "reload"
    };
  }
  if (!previousIsSearch || previousIsDetail || previousIsShop) return { openable: true, action: "reload" };
  return {
    openable: true,
    action: jdSearchCategoryFromUrl(previousUrl) === jdSearchCategoryFromUrl(url) && jdSearchKeywordFromUrl(previousUrl) === jdSearchKeywordFromUrl(url) ? "update" : "reload"
  };
}

// packages/jd/jd/search/action-handler.ts
var import_plugins10 = require("@dabi/plugins");

// packages/jd/jd/shared/collection-export/exporter.ts
var import_plugins8 = require("@dabi/plugins");

// packages/jd/jd/shared/collection-core/store.ts
var DEFAULT_MAX_SCOPES = 80;
var DEFAULT_MAX_SNAPSHOTS_PER_SCOPE = 1e3;
function positiveInteger(value, fallback, name) {
  const resolved = value ?? fallback;
  if (!Number.isInteger(resolved) || resolved <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return resolved;
}
function nonNegativeNumber(value, fallback, name) {
  const resolved = value ?? fallback;
  if (!Number.isFinite(resolved) || resolved < 0) {
    throw new Error(`${name} must be a non-negative finite number`);
  }
  return resolved;
}
function assertCollectionKey(value, name) {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${name} must not be empty`);
  return value;
}
function collectionScopeToken(scope) {
  return JSON.stringify([
    assertCollectionKey(scope.identityKey, "identityKey"),
    assertCollectionKey(scope.scopeKey, "scopeKey")
  ]);
}
var CollectionStore = class {
  scopes = /* @__PURE__ */ new Map();
  maxScopes;
  maxSnapshotsPerScope;
  ttlMs;
  now;
  mergeSnapshot;
  constructor(options = {}) {
    this.maxScopes = positiveInteger(options.maxScopes, DEFAULT_MAX_SCOPES, "maxScopes");
    this.maxSnapshotsPerScope = positiveInteger(
      options.maxSnapshotsPerScope,
      DEFAULT_MAX_SNAPSHOTS_PER_SCOPE,
      "maxSnapshotsPerScope"
    );
    this.ttlMs = nonNegativeNumber(options.ttlMs, 0, "ttlMs");
    this.now = options.now ?? Date.now;
    this.mergeSnapshot = options.mergeSnapshot;
  }
  get size() {
    this.sweepExpired();
    return this.scopes.size;
  }
  read(scope) {
    const key2 = collectionScopeToken(scope);
    this.sweepExpired();
    const entry = this.scopes.get(key2);
    if (!entry) return this.emptySnapshot(scope);
    this.touchScope(key2, entry);
    return this.toSnapshot(entry);
  }
  readSnapshot(scope, snapshotKey) {
    const key2 = collectionScopeToken(scope);
    assertCollectionKey(snapshotKey, "snapshotKey");
    this.sweepExpired();
    const entry = this.scopes.get(key2);
    if (!entry) return void 0;
    this.touchScope(key2, entry);
    if (!entry.snapshots.has(snapshotKey)) return void 0;
    const snapshot = entry.snapshots.get(snapshotKey);
    entry.snapshots.delete(snapshotKey);
    entry.snapshots.set(snapshotKey, snapshot);
    return snapshot;
  }
  writeState(scope, state) {
    const { key: key2, entry } = this.ensureScope(scope);
    if (!entry.hasState || !Object.is(entry.state, state)) {
      entry.hasState = true;
      entry.state = state;
      this.markChanged(entry);
    }
    this.touchScope(key2, entry);
    return this.toSnapshot(entry);
  }
  updateState(scope, update2) {
    const current = this.read(scope);
    return this.writeState(scope, update2(current.state, current.hasState));
  }
  writeSnapshot(scope, snapshotKey, incoming) {
    assertCollectionKey(snapshotKey, "snapshotKey");
    const { key: key2, entry } = this.ensureScope(scope);
    const current = entry.snapshots.get(snapshotKey);
    const next = this.mergeSnapshot ? this.mergeSnapshot(current, incoming, { scope: { ...scope }, snapshotKey }) : incoming;
    if (!entry.snapshots.has(snapshotKey) || !Object.is(current, next)) {
      entry.snapshots.delete(snapshotKey);
      entry.snapshots.set(snapshotKey, next);
      this.trimSnapshots(entry);
      this.markChanged(entry);
    } else {
      if (entry.snapshots.has(snapshotKey)) {
        const existing = entry.snapshots.get(snapshotKey);
        entry.snapshots.delete(snapshotKey);
        entry.snapshots.set(snapshotKey, existing);
      }
    }
    this.touchScope(key2, entry);
    return this.toSnapshot(entry);
  }
  removeSnapshot(scope, snapshotKey) {
    const key2 = collectionScopeToken(scope);
    assertCollectionKey(snapshotKey, "snapshotKey");
    this.sweepExpired();
    const entry = this.scopes.get(key2);
    if (!entry) return this.emptySnapshot(scope);
    if (entry.snapshots.delete(snapshotKey)) this.markChanged(entry);
    this.touchScope(key2, entry);
    return this.toSnapshot(entry);
  }
  clearSnapshots(scope) {
    const key2 = collectionScopeToken(scope);
    this.sweepExpired();
    const entry = this.scopes.get(key2);
    if (!entry) return this.emptySnapshot(scope);
    if (entry.snapshots.size) {
      entry.snapshots.clear();
      this.markChanged(entry);
    }
    this.touchScope(key2, entry);
    return this.toSnapshot(entry);
  }
  clearScope(scope) {
    return this.scopes.delete(collectionScopeToken(scope));
  }
  clearIdentity(identityKey2) {
    assertCollectionKey(identityKey2, "identityKey");
    let removed = 0;
    for (const [key2, entry] of this.scopes) {
      if (entry.scope.identityKey !== identityKey2) continue;
      this.scopes.delete(key2);
      removed += 1;
    }
    return removed;
  }
  clear() {
    this.scopes.clear();
  }
  sweepExpired() {
    if (!this.ttlMs) return 0;
    const expiresBefore = this.now() - this.ttlMs;
    let removed = 0;
    for (const [key2, entry] of this.scopes) {
      if (entry.lastAccessedAt > expiresBefore) continue;
      this.scopes.delete(key2);
      removed += 1;
    }
    return removed;
  }
  ensureScope(scope) {
    const key2 = collectionScopeToken(scope);
    this.sweepExpired();
    const current = this.scopes.get(key2);
    if (current) {
      this.touchScope(key2, current);
      return { key: key2, entry: current };
    }
    const now = this.now();
    const entry = {
      scope: { ...scope },
      hasState: false,
      state: void 0,
      snapshots: /* @__PURE__ */ new Map(),
      revision: 0,
      updatedAt: now,
      lastAccessedAt: now
    };
    this.scopes.set(key2, entry);
    this.trimScopes();
    return { key: key2, entry };
  }
  touchScope(key2, entry) {
    entry.lastAccessedAt = this.now();
    this.scopes.delete(key2);
    this.scopes.set(key2, entry);
  }
  markChanged(entry) {
    entry.revision += 1;
    entry.updatedAt = this.now();
  }
  trimScopes() {
    while (this.scopes.size > this.maxScopes) {
      const oldest = this.scopes.keys().next().value;
      if (typeof oldest !== "string") return;
      this.scopes.delete(oldest);
    }
  }
  trimSnapshots(entry) {
    while (entry.snapshots.size > this.maxSnapshotsPerScope) {
      const oldest = entry.snapshots.keys().next().value;
      if (typeof oldest !== "string") return;
      entry.snapshots.delete(oldest);
    }
  }
  toSnapshot(entry) {
    return {
      scope: { ...entry.scope },
      hasState: entry.hasState,
      state: entry.state,
      snapshots: new Map(entry.snapshots),
      revision: entry.revision,
      updatedAt: entry.updatedAt
    };
  }
  emptySnapshot(scope) {
    return {
      scope: { ...scope },
      hasState: false,
      state: void 0,
      snapshots: /* @__PURE__ */ new Map(),
      revision: 0,
      updatedAt: 0
    };
  }
};

// packages/jd/jd/shared/collection-core/feature.ts
var CollectionCancelledError = class extends Error {
  constructor(message = "Collection was cancelled") {
    super(message);
    this.name = "CollectionCancelledError";
  }
};
function finiteNonNegative(value, name) {
  if (!Number.isFinite(value) || value < 0) throw new Error(`${name} must be a non-negative finite number`);
  return value;
}
function normalizeProgress(progress) {
  const current = finiteNonNegative(progress.current, "progress.current");
  const total = progress.total === void 0 ? void 0 : finiteNonNegative(progress.total, "progress.total");
  const message = typeof progress.message === "string" && progress.message.trim() ? progress.message.trim() : void 0;
  return {
    current,
    ...total === void 0 ? {} : { total },
    ...message === void 0 ? {} : { message }
  };
}
function positiveInteger2(value, fallback, name) {
  const resolved = value ?? fallback;
  if (!Number.isInteger(resolved) || resolved <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return resolved;
}
var CollectionFeature = class {
  constructor(config) {
    this.config = config;
    this.namespace = assertCollectionKey(config.namespace, "namespace");
    this.version = assertCollectionKey(String(config.version), "version");
    this.reuseCompleted = config.reuseCompleted !== false;
    this.maxCompletedRuns = positiveInteger2(config.maxCompletedRuns, 160, "maxCompletedRuns");
    this.maxSessions = positiveInteger2(config.maxSessions, 160, "maxSessions");
    this.now = config.now ?? Date.now;
    this.store = new CollectionStore({
      ...config.store,
      now: config.store?.now ?? this.now
    });
  }
  store;
  inFlight = /* @__PURE__ */ new Map();
  completed = /* @__PURE__ */ new Map();
  sessions = /* @__PURE__ */ new Map();
  listeners = /* @__PURE__ */ new Set();
  discardedRuns = /* @__PURE__ */ new Set();
  namespace;
  version;
  reuseCompleted;
  maxCompletedRuns;
  maxSessions;
  now;
  restore(context) {
    const scope = this.scope(context);
    let restored = this.store.read(scope);
    if (!restored.hasState) {
      this.invalidateCompleted(scope);
      restored = this.store.writeState(scope, this.config.initialState(context));
    }
    return {
      scope: restored.scope,
      state: restored.state,
      snapshots: restored.snapshots,
      revision: restored.revision,
      updatedAt: restored.updatedAt
    };
  }
  executionIdentity(context, target) {
    return {
      scope: this.scope(context),
      targetKey: this.resolveTargetKey(target, context)
    };
  }
  dispatch(context, event) {
    const scope = this.scope(context);
    if (this.applyMutation(scope, event)) {
      this.invalidateRunning(scope);
      this.invalidateCompleted(scope);
    }
    return this.restore(context);
  }
  updateState(context, update2) {
    const restored = this.restore(context);
    const next = update2(restored.state);
    return Object.is(next, restored.state) ? restored : this.dispatch(context, { type: "state", value: next });
  }
  run(input) {
    const restored = this.restore(input.context);
    const targetKey = this.resolveTargetKey(input.target, input.context);
    const executionKey = this.executionKey(restored.scope, targetKey);
    const existing = this.inFlight.get(executionKey);
    if (existing) return existing.promise;
    if (!input.force && this.reuseCompleted) {
      const completed = this.completed.get(executionKey);
      if (completed && completed.revision === restored.revision) {
        this.touchCompleted(executionKey, completed);
        return Promise.resolve(completed.result);
      }
    }
    const controller = new AbortController();
    const runId = Symbol(executionKey);
    this.setSession(executionKey, {
      key: executionKey,
      scope: { ...restored.scope },
      targetKey,
      status: "running",
      revision: restored.revision,
      startedAt: this.now()
    });
    let run;
    let promise;
    promise = Promise.resolve().then(() => {
      const snapshots = new Map(restored.snapshots);
      const checkpointSnapshot = (key2, value) => {
        assertCollectionKey(key2, "snapshotKey");
        if (Object.is(snapshots.get(key2), value)) return value;
        snapshots.set(key2, value);
        this.emit(executionKey, restored.scope, controller.signal, {
          type: "snapshot",
          key: key2,
          value
        });
        return value;
      };
      return this.config.collect({
        context: input.context,
        target: input.target,
        scope: { ...restored.scope },
        state: restored.state,
        snapshots,
        signal: controller.signal,
        checkpointSnapshot,
        resolveSnapshot: async (key2, collect) => {
          const value = await collect(snapshots.get(key2), (incoming) => checkpointSnapshot(key2, incoming));
          return checkpointSnapshot(key2, value);
        },
        emit: (event) => this.emit(executionKey, restored.scope, controller.signal, event)
      });
    }).then((result) => {
      if (this.discardedRuns.has(runId)) throw new CollectionCancelledError();
      this.throwIfAborted(controller.signal);
      const revision = this.store.read(restored.scope).revision;
      if (!run.externallyInvalidated) {
        const completed = { scope: { ...restored.scope }, result, revision };
        this.completed.set(executionKey, completed);
        this.touchCompleted(executionKey, completed);
        this.trimCompleted();
      }
      const current = this.sessions.get(executionKey);
      this.setSession(executionKey, {
        ...current ?? {
          key: executionKey,
          scope: { ...restored.scope },
          targetKey,
          startedAt: this.now()
        },
        status: "done",
        revision,
        finishedAt: this.now()
      });
      return result;
    }).catch((error) => {
      const cancelled = controller.signal.aborted || error instanceof CollectionCancelledError;
      const current = this.sessions.get(executionKey);
      if (!this.discardedRuns.has(runId)) {
        this.setSession(executionKey, {
          ...current ?? {
            key: executionKey,
            scope: { ...restored.scope },
            targetKey,
            startedAt: this.now()
          },
          status: cancelled ? "cancelled" : "error",
          revision: this.store.read(restored.scope).revision,
          error,
          finishedAt: this.now()
        });
      }
      throw error;
    }).finally(() => {
      if (this.inFlight.get(executionKey)?.promise === promise) this.inFlight.delete(executionKey);
      this.discardedRuns.delete(runId);
    });
    run = {
      id: runId,
      promise,
      controller,
      scope: { ...restored.scope },
      externallyInvalidated: false
    };
    this.inFlight.set(executionKey, run);
    return promise;
  }
  session(context, target) {
    const scope = this.scope(context);
    const key2 = this.executionKey(scope, this.resolveTargetKey(target, context));
    const session = this.sessions.get(key2);
    if (!session) return void 0;
    this.sessions.delete(key2);
    this.sessions.set(key2, session);
    return this.cloneSession(session);
  }
  cancel(context, target, reason) {
    const scope = this.scope(context);
    const key2 = this.executionKey(scope, this.resolveTargetKey(target, context));
    const run = this.inFlight.get(key2);
    if (!run) return false;
    run.controller.abort(new CollectionCancelledError(reason));
    return true;
  }
  cancelScope(context, reason) {
    const scopeToken = collectionScopeToken(this.scope(context));
    let cancelled = 0;
    for (const run of this.inFlight.values()) {
      if (collectionScopeToken(run.scope) !== scopeToken) continue;
      run.controller.abort(new CollectionCancelledError(reason));
      cancelled += 1;
    }
    return cancelled;
  }
  clearScope(context) {
    const scope = this.scope(context);
    this.cancelScope(context);
    this.removeExecutionEntries((entry) => collectionScopeToken(entry.scope) === collectionScopeToken(scope));
    return this.store.clearScope(scope);
  }
  clearIdentity(identityKey2) {
    assertCollectionKey(identityKey2, "identityKey");
    for (const run of this.inFlight.values()) {
      if (run.scope.identityKey === identityKey2) run.controller.abort(new CollectionCancelledError());
    }
    this.removeExecutionEntries((entry) => entry.scope.identityKey === identityKey2);
    return this.store.clearIdentity(identityKey2);
  }
  clear() {
    for (const run of this.inFlight.values()) {
      this.discardedRuns.add(run.id);
      run.controller.abort(new CollectionCancelledError());
    }
    this.inFlight.clear();
    this.completed.clear();
    this.sessions.clear();
    this.store.clear();
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  emit(executionKey, scope, signal, event) {
    this.throwIfAborted(signal);
    if (event.type !== "progress") {
      if (this.applyMutation(scope, event)) this.invalidateCompleted(scope);
      return;
    }
    const current = this.sessions.get(executionKey);
    if (!current || current.status !== "running") return;
    this.setSession(executionKey, {
      ...current,
      revision: this.store.read(scope).revision,
      progress: normalizeProgress(event.value)
    });
  }
  applyMutation(scope, event) {
    const previousRevision = this.store.read(scope).revision;
    const next = event.type === "state" ? this.store.writeState(scope, event.value) : event.type === "snapshot" ? this.store.writeSnapshot(scope, event.key, event.value) : event.type === "remove-snapshot" ? this.store.removeSnapshot(scope, event.key) : this.store.clearSnapshots(scope);
    return next.revision !== previousRevision;
  }
  invalidateCompleted(scope) {
    const token = collectionScopeToken(scope);
    for (const [key2, completed] of this.completed) {
      if (collectionScopeToken(completed.scope) === token) this.completed.delete(key2);
    }
  }
  invalidateRunning(scope) {
    const token = collectionScopeToken(scope);
    for (const run of this.inFlight.values()) {
      if (collectionScopeToken(run.scope) === token) run.externallyInvalidated = true;
    }
  }
  removeExecutionEntries(matches2) {
    for (const [key2, run] of this.inFlight) {
      if (!matches2(run)) continue;
      this.discardedRuns.add(run.id);
      this.inFlight.delete(key2);
    }
    for (const [key2, session] of this.sessions) {
      if (matches2(session)) this.sessions.delete(key2);
    }
    for (const [key2, completed] of this.completed) {
      if (matches2(completed)) this.completed.delete(key2);
    }
  }
  scope(context) {
    const scope = this.config.identify(context);
    collectionScopeToken(scope);
    return { ...scope };
  }
  resolveTargetKey(target, context) {
    return assertCollectionKey(this.config.targetKey(target, context), "targetKey");
  }
  executionKey(scope, targetKey) {
    return JSON.stringify([
      this.namespace,
      this.version,
      scope.identityKey,
      scope.scopeKey,
      targetKey
    ]);
  }
  throwIfAborted(signal) {
    if (!signal.aborted) return;
    if (signal.reason instanceof Error) throw signal.reason;
    throw new CollectionCancelledError();
  }
  setSession(key2, session) {
    this.sessions.delete(key2);
    this.sessions.set(key2, session);
    this.trimSessions();
    const snapshot = this.cloneSession(session);
    for (const listener of this.listeners) {
      try {
        listener(snapshot);
      } catch {
      }
    }
  }
  touchCompleted(key2, completed) {
    this.completed.delete(key2);
    this.completed.set(key2, completed);
  }
  trimCompleted() {
    while (this.completed.size > this.maxCompletedRuns) {
      const oldest = this.completed.keys().next().value;
      if (typeof oldest !== "string") return;
      this.completed.delete(oldest);
    }
  }
  trimSessions() {
    if (this.sessions.size <= this.maxSessions) return;
    for (const [key2, session] of this.sessions) {
      if (session.status === "running") continue;
      this.sessions.delete(key2);
      if (this.sessions.size <= this.maxSessions) return;
    }
  }
  cloneSession(session) {
    return {
      ...session,
      scope: { ...session.scope },
      ...session.progress ? { progress: { ...session.progress } } : {}
    };
  }
};
function createCollectionFeature(config) {
  return new CollectionFeature(config);
}

// packages/jd/jd/shared/collection-export/exporter.ts
function normalizeSaveResult(result) {
  return {
    ok: result.ok,
    saved: result.saved.map((file) => ({ path: file.path, fileId: file.fileId })),
    ...result.dataDir ? { dataDir: result.dataDir } : {},
    ...result.message ? { message: result.message } : {}
  };
}
function artifactKey(value, resourceId, context) {
  return assertCollectionKey(
    typeof value === "function" ? value(context) : value ?? resourceId,
    "artifactKey"
  );
}
function metadata(current, input) {
  return {
    ...current,
    collectionExport: { ...input }
  };
}
function csvSaveInput(built, input) {
  return {
    ...built,
    resourceCacheMetadata: metadata(built.resourceCacheMetadata, input)
  };
}
function xlsxSaveInput(built, input) {
  return {
    ...built,
    resourceCacheMetadata: metadata(built.resourceCacheMetadata, input)
  };
}
function createCollectionExport(config) {
  const resourceId = assertCollectionKey(config.resourceId, "resourceId");
  const format = config.format ?? "csv";
  if (format !== "csv" && format !== "xlsx") throw new Error(`Unsupported collection export format: ${format}`);
  const inFlight = /* @__PURE__ */ new Map();
  const exporter = {
    resourceId,
    format,
    artifactIdentity(context) {
      return `${artifactKey(config.artifactKey, resourceId, context)}:${format}`;
    },
    run(input) {
      const execution = config.source.executionIdentity(input.context, input.target);
      assertCollectionKey(execution.scope.identityKey, "execution.scope.identityKey");
      assertCollectionKey(execution.scope.scopeKey, "execution.scope.scopeKey");
      assertCollectionKey(execution.targetKey, "execution.targetKey");
      const artifactIdentity = exporter.artifactIdentity(input.context);
      const executionKey = JSON.stringify([
        execution.scope.identityKey,
        execution.scope.scopeKey,
        execution.targetKey,
        artifactIdentity
      ]);
      const existing = inFlight.get(executionKey);
      if (existing) return existing;
      let promise;
      promise = config.source.run({
        context: input.context,
        target: input.target,
        ...input.forceCollection ? { force: true } : {}
      }).then(async (dataset) => {
        const buildInput = {
          context: input.context,
          target: input.target,
          dataset,
          resourceId,
          format,
          artifactIdentity
        };
        const saved = format === "xlsx" ? await (0, import_plugins8.saveXLSX)(xlsxSaveInput(
          config.build(buildInput),
          { resourceId, format, artifactIdentity }
        )) : await (0, import_plugins8.saveCSV)(csvSaveInput(
          config.build(buildInput),
          { resourceId, format, artifactIdentity }
        ));
        return {
          resourceId,
          format,
          artifactIdentity,
          dataset,
          ...normalizeSaveResult(saved)
        };
      }).finally(() => {
        if (inFlight.get(executionKey) === promise) inFlight.delete(executionKey);
      });
      inFlight.set(executionKey, promise);
      return promise;
    }
  };
  return exporter;
}

// packages/jd/jd/search/actions.ts
var JD_SEARCH_EXPORT_PRODUCTS_CAPABILITY = "jd.search.exportProducts";
var JD_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY = "jd.search.downloadMainImages";
var JD_SEARCH_DOWNLOAD_PROMOTED_IMAGES_CAPABILITY = "jd.search.downloadPromotedImages";

// packages/jd/jd/search/api.ts
var import_plugins9 = require("@dabi/plugins");

// packages/jd/jd/search/image.ts
var JD_SEARCH_PLACEHOLDER_IMAGE_PATHS = /* @__PURE__ */ new Set([
  "/imagetools/jfs/t1/226592/32/17689/4667/66bdf193fcee28db7/3e660482f3f8b421.png"
]);
function normalizeJdSearchImageUrl(value) {
  const raw = value == null ? "" : String(value).trim().slice(0, 2048);
  if (!raw || raw.startsWith("data:")) return void 0;
  const normalized = raw.startsWith("//") ? `https:${raw}` : raw;
  if (!/^https?:\/\//iu.test(normalized)) return void 0;
  try {
    const url = new URL(normalized);
    const hostname = url.hostname.toLowerCase();
    const isJdImageHost = hostname === "360buyimg.com" || hostname.endsWith(".360buyimg.com");
    if (isJdImageHost && JD_SEARCH_PLACEHOLDER_IMAGE_PATHS.has(url.pathname.toLowerCase())) {
      return void 0;
    }
  } catch {
    return void 0;
  }
  return normalized;
}

// packages/jd/jd/search/model.ts
var JD_SEARCH_SORT_LABELS = {
  "0": "\u7EFC\u5408\u6392\u5E8F",
  "1": "\u4EF7\u683C\u964D\u5E8F\u6392\u5E8F",
  "2": "\u4EF7\u683C\u5347\u5E8F\u6392\u5E8F",
  "3": "\u9500\u91CF\u6392\u5E8F",
  "4": "\u8BC4\u8BBA\u603B\u6570\u5012\u5E8F",
  "5": "\u4E0A\u65B0\u65F6\u95F4\u5012\u5E8F"
};
var JD_SEARCH_MODE_LABELS = {
  "": "\u5168\u90E8\u5546\u54C1",
  new: "\u65B0\u54C1",
  shop: "\u5E97\u94FA",
  enterprise_is_enterprise_buy: "\u4F01\u4E1A\u91C7\u8D2D",
  industrial_purchase: "\u5DE5\u4E1A\u54C1"
};
var JD_SEARCH_STABLE_FILTER_QUERY_KEYS = [
  "cid1",
  "cid2",
  "cid3",
  "ev",
  "cat"
];
function stableHash(input) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}
function jdSearchFilterKey(values) {
  return JSON.stringify(Object.fromEntries(
    JD_SEARCH_STABLE_FILTER_QUERY_KEYS.map((key2) => [key2, values[key2] == null ? "" : String(values[key2]).trim()]).filter(([, value]) => value)
  ));
}
function filterKeyFromUrl(url) {
  try {
    const params = new URL(url).searchParams;
    return jdSearchFilterKey(Object.fromEntries(
      JD_SEARCH_STABLE_FILTER_QUERY_KEYS.map((key2) => [key2, params.get(key2)])
    ));
  } catch {
    return "{}";
  }
}
function normalizeJdSearchSort(value) {
  const normalized = value == null ? "" : String(value).trim();
  return normalized || "0";
}
function normalizeJdSearchMode(value) {
  return value == null ? "" : String(value).trim().slice(0, 128);
}
function normalizeJdSearchArea(value) {
  const normalized = value == null ? "" : String(value).trim();
  const area = normalized.split(".", 1)[0] ?? "";
  return area.replace(/[-,]+/gu, "_").replace(/[_.]+$/gu, "");
}
function jdSearchSortLabel(value) {
  const sort = normalizeJdSearchSort(value);
  return JD_SEARCH_SORT_LABELS[sort] ?? `\u672A\u77E5\u6392\u5E8F\uFF08psort=${sort}\uFF09`;
}
function jdSearchModeLabel(value) {
  const mode = normalizeJdSearchMode(value);
  return JD_SEARCH_MODE_LABELS[mode] ?? `\u672A\u77E5\u5546\u54C1\u8303\u56F4\uFF08mode=${mode}\uFF09`;
}
function jdSearchScopeKey(data, url) {
  return JSON.stringify({
    keyword: data.keyword.trim(),
    ...data.category ? { category: data.category } : {},
    mode: normalizeJdSearchMode(data.mode),
    sort: normalizeJdSearchSort(data.sort),
    area: normalizeJdSearchArea(data.area),
    filterKey: data.filterKey?.trim() || filterKeyFromUrl(url)
  });
}
function jdSearchCacheKey(data, url) {
  return `jd:search:${stableHash(jdSearchScopeKey(data, url))}`;
}
function positiveInt(value, fallback) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number > 0 ? number : fallback;
}
function mergePriceRanges(incoming, previous) {
  if (!incoming?.length) return previous;
  if (previous?.length === incoming.length && incoming.every((range, index) => previous[index]?.min === range.min && previous[index]?.max === range.max)) {
    return incoming.map((range, index) => {
      const percent = previous[index]?.percent ?? range.percent;
      return percent == null ? range : { ...range, percent };
    });
  }
  return incoming;
}
function flattenSearchItems(apiPages, previewPages) {
  const items = [];
  const indexBySku = /* @__PURE__ */ new Map();
  const append3 = (item) => {
    const mainImage = normalizeJdSearchImageUrl(item.mainImage);
    const { mainImage: _discardedMainImage, ...itemWithoutImage } = item;
    const normalizedItem = mainImage ? { ...itemWithoutImage, mainImage } : itemWithoutImage;
    const existingIndex = indexBySku.get(normalizedItem.skuId);
    if (existingIndex == null) {
      indexBySku.set(normalizedItem.skuId, items.length);
      items.push(normalizedItem);
      return;
    }
    const existing = items[existingIndex];
    if (existing && !existing.mainImage && normalizedItem.mainImage) {
      items[existingIndex] = { ...existing, mainImage: normalizedItem.mainImage };
    }
  };
  for (const [, snapshot] of Array.from(apiPages.entries()).sort(([a], [b]) => a - b)) {
    for (const item of snapshot.items) append3(item);
  }
  for (const [, pageItems] of Array.from(previewPages.entries()).sort(([a], [b]) => a - b)) {
    for (const item of pageItems) append3(item);
  }
  return items;
}
function mergeJdSearchForSidePanel(input) {
  const scopeKey = jdSearchScopeKey(input.data, input.url);
  const previous = input.previous;
  const sameScope = previous?.scopeKey === scopeKey;
  const apiPages = sameScope && previous ? new Map(previous.apiPages) : /* @__PURE__ */ new Map();
  const previewPages = sameScope && previous ? new Map(previous.previewPages) : /* @__PURE__ */ new Map();
  const visitedPages = sameScope && previous ? new Set(previous.visitedPages) : /* @__PURE__ */ new Set();
  const incomingPage = positiveInt(input.data.currentPage, 1);
  visitedPages.add(incomingPage);
  if (input.source === "network" && input.apiPageSnapshot) {
    apiPages.set(input.apiPageSnapshot.page, input.apiPageSnapshot);
  } else if (input.source === "dom" && input.data.items.length) {
    previewPages.set(incomingPage, input.data.items);
  }
  const items = flattenSearchItems(apiPages, previewPages);
  const collectedPages = Array.from(visitedPages).sort((a, b) => a - b);
  const previousCoverImage = normalizeJdSearchImageUrl(previous?.lastData.coverImage);
  const incomingCoverImage = normalizeJdSearchImageUrl(input.data.coverImage);
  const coverImage = sameScope ? previousCoverImage ?? incomingCoverImage : incomingCoverImage;
  const incomingPriceRanges = input.data.priceRanges;
  const authoritativePriceRanges = input.source === "network" && incomingPriceRanges?.length ? incomingPriceRanges.map((range) => ({ ...range })) : sameScope ? previous?.authoritativePriceRanges : void 0;
  const previousPriceRanges = sameScope ? previous?.lastData.priceRanges : void 0;
  const priceRanges = authoritativePriceRanges?.length ? authoritativePriceRanges : sameScope ? mergePriceRanges(incomingPriceRanges, previousPriceRanges) : incomingPriceRanges;
  const {
    coverImage: _discardedCoverImage,
    priceRanges: _discardedPriceRanges,
    ...inputData
  } = input.data;
  const data = {
    ...inputData,
    ...coverImage ? { coverImage } : {},
    ...priceRanges?.length ? { priceRanges } : {},
    currentPage: incomingPage,
    collectedPages,
    apiPages: Array.from(apiPages.values()).sort((a, b) => a.page - b.page),
    visibleCount: items.length || input.data.visibleCount,
    items: items.length ? items : input.data.items
  };
  return {
    data,
    accumulator: {
      scopeKey,
      apiPages,
      previewPages,
      visitedPages,
      ...authoritativePriceRanges?.length ? { authoritativePriceRanges } : {},
      lastData: data
    }
  };
}

// packages/jd/jd/search/api.ts
var JD_SEARCH_API_TIMEOUT_MS = 2e4;
var JD_SEARCH_API_PAGE_SIZE = 30;
var JD_SEARCH_REQUEST_DELAY_MIN_MS = 5e3;
var JD_SEARCH_REQUEST_DELAY_MAX_MS = 1e4;
var JD_SEARCH_DEFAULT_EXPORT_PAGES = 4;
function record7(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString3(value, max = 2048) {
  return value == null ? "" : String(value).trim().slice(0, max);
}
function numberOrNull(value) {
  if (value == null || value === "") return null;
  if (typeof value !== "number" && typeof value !== "string") return null;
  const normalized = String(value).replace(/[^\d.-]/gu, "");
  if (!normalized || !/\d/u.test(normalized)) return null;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}
function jsonRecord(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    return record7(JSON.parse(value));
  } catch {
    return null;
  }
}
function nonNegativeInt(value) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number >= 0 ? number : 0;
}
function positiveInt2(value, fallback) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number > 0 ? number : fallback;
}
function htmlText(value) {
  return cleanString3(value, 4096).replace(/<[^>]*>/gu, "").replace(/&nbsp;|&#160;/giu, " ").replace(/&amp;/giu, "&").replace(/&lt;/giu, "<").replace(/&gt;/giu, ">").replace(/&quot;/giu, '"').replace(/&#39;|&apos;/giu, "'").replace(/\s+/gu, " ").trim().slice(0, 512);
}
function imageUrl(value) {
  const raw = cleanString3(value);
  if (!raw) return void 0;
  return normalizeJdSearchImageUrl(
    raw.startsWith("jfs/") ? `https://img14.360buyimg.com/n7/${raw}` : raw
  );
}
function flag(value) {
  if (value === true) return true;
  if (typeof value === "number") return value > 0;
  if (typeof value !== "string") return false;
  const normalized = value.trim().toLowerCase();
  return normalized !== "" && normalized !== "0" && normalized !== "false" && normalized !== "null";
}
function normalizeApiPriceRanges(value) {
  if (!Array.isArray(value)) return [];
  const ranges = [];
  for (const item of value) {
    const raw = record7(item);
    const range = record7(raw?.value) ?? raw;
    const min = numberOrNull(range?.min);
    const max = numberOrNull(range?.max);
    if (min == null || max == null || min < 0 || max <= min) continue;
    const percent = numberOrNull(raw?.tips);
    ranges.push(
      percent != null && percent >= 0 && percent <= 100 ? { min, max, percent } : { min, max }
    );
    if (ranges.length >= 8) break;
  }
  return ranges;
}
function normalizeWare(value, sourcePage, apiPage, index) {
  const raw = record7(value);
  const skuId = cleanString3(raw?.wareId ?? raw?.skuId, 64);
  if (!raw || !skuId) return null;
  const buried = record7(raw.wareBuried);
  const jdPrice = numberOrNull(raw.jdPrice);
  const finalPrice = record7(raw.finalPrice) ?? jsonRecord(raw.finalPriceJson);
  const estimatedFinalPrice = flag(finalPrice?.isFinal) ? numberOrNull(finalPrice?.estimatedPrice) : null;
  const price2 = estimatedFinalPrice ?? numberOrNull(raw.realPrice) ?? numberOrNull(raw.finalPrice) ?? jdPrice;
  const isAd = flag(buried?.adStatus) || flag(raw.isAdv) || Boolean(cleanString3(raw.advShowType)) || Boolean(cleanString3(raw.advClientClickUrl));
  return {
    skuId,
    title: htmlText(raw.wareName ?? raw.title),
    mainImage: [raw.imageurl, raw.imageUrl, raw.mainImage].map(imageUrl).find(Boolean),
    price: price2,
    jdPrice,
    originalPrice: numberOrNull(raw.oriPrice ?? raw.originalPrice),
    salesText: cleanString3(raw.commentFuzzy ?? raw.commentCount, 128) || void 0,
    goodRate: cleanString3(raw.good, 64) || void 0,
    shopName: cleanString3(raw.shopName, 256) || void 0,
    shopId: cleanString3(raw.shopId, 64) || void 0,
    venderId: cleanString3(raw.venderId, 64) || void 0,
    itemUrl: `https://item.jd.com/${encodeURIComponent(skuId)}.html`,
    selfSupport: flag(raw.selfSupport),
    stock: cleanString3(raw.stock, 128) || void 0,
    deliveryable: cleanString3(raw.deliveryable, 128) || void 0,
    isAd,
    sourcePage,
    apiPage,
    position: index + 1
  };
}
function normalizeJdSearchApiPage(value, keyword, sourcePage) {
  const root = record7(value);
  const code = Number(root?.code ?? 0);
  if (!root || !Number.isFinite(code) || code !== 0) {
    const message = cleanString3(root?.message ?? root?.msg, 256);
    throw new Error(message || `\u4EAC\u4E1C\u641C\u7D22\u63A5\u53E3\u8FD4\u56DE\u5F02\u5E38\uFF08code=${String(root?.code ?? "unknown")}\uFF09`);
  }
  const data = record7(root.data);
  if (!data) throw new Error("\u4EAC\u4E1C\u641C\u7D22\u63A5\u53E3\u6CA1\u6709\u8FD4\u56DE data");
  const pageInfo = record7(data.pageInfo);
  const page = positiveInt2(data.page ?? pageInfo?.page, 1);
  const visiblePage = positiveInt2(sourcePage, Math.floor((page + 1) / 2));
  const items = (Array.isArray(data.wareList) ? data.wareList : []).map((item, index) => normalizeWare(item, visiblePage, page, index)).filter((item) => Boolean(item));
  return {
    keyword,
    page,
    pageCount: positiveInt2(data.pageCount ?? pageInfo?.pageCount, page),
    resultCount: nonNegativeInt(data.resultCount ?? pageInfo?.resultCount),
    advCount: nonNegativeInt(data.advCount),
    repeatCount: nonNegativeInt(data.repeatCount),
    priceRanges: normalizeApiPriceRanges(data.intervalPrice ?? data.price),
    items
  };
}
function jdSearchNextStartFromSnapshot(snapshot) {
  return Math.max(
    1,
    positiveInt2(snapshot.requestStart, 1) + JD_SEARCH_API_PAGE_SIZE - nonNegativeInt(snapshot.advCount) + nonNegativeInt(snapshot.repeatCount)
  );
}
function jdSearchRequestDelayMs(random = Math.random) {
  const unit = Number(random());
  const normalized = Number.isFinite(unit) ? Math.max(0, unit) : 0;
  return Math.min(
    JD_SEARCH_REQUEST_DELAY_MAX_MS,
    JD_SEARCH_REQUEST_DELAY_MIN_MS + Math.floor(normalized * (JD_SEARCH_REQUEST_DELAY_MAX_MS - JD_SEARCH_REQUEST_DELAY_MIN_MS + 1))
  );
}
function buildJdSearchApiRequestSource(input) {
  const safeInput = {
    keyword: cleanString3(input.keyword, 128),
    ...normalizeJdSearchCategory(input.category) ? { category: normalizeJdSearchCategory(input.category) } : {},
    page: positiveInt2(input.page, 1),
    start: positiveInt2(input.start, 1),
    mode: normalizeJdSearchMode(input.mode),
    sort: normalizeJdSearchSort(input.sort),
    delayMs: Math.min(JD_SEARCH_REQUEST_DELAY_MAX_MS, nonNegativeInt(input.delayMs))
  };
  return `(async function () {
    const input = ${JSON.stringify(safeInput)};
    const fail = (code, message) => {
      const error = new Error(message);
      error.code = code;
      throw error;
    };
    if (!window.PSign || typeof window.PSign.sign !== 'function' || typeof window.SHA256 !== 'function') {
      fail('JD_SEARCH_SIGN_UNAVAILABLE', '\u4EAC\u4E1C\u641C\u7D22\u7B7E\u540D\u7EC4\u4EF6\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5');
    }
    if (typeof window.getJsToken !== 'function') {
      fail('JD_SEARCH_TOKEN_UNAVAILABLE', '\u4EAC\u4E1C\u641C\u7D22 token \u7EC4\u4EF6\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5');
    }
    const cookie = (name) => {
      const prefix = name + '=';
      const part = document.cookie.split(';').map((item) => item.trim()).find((item) => item.startsWith(prefix));
      return part ? decodeURIComponent(part.slice(prefix.length)) : '';
    };
    const url = new URL(location.href);
    const keyword = input.keyword || url.searchParams.get('keyword') || url.searchParams.get('q') || '';
    const category = input.category || '';
    if (category && (url.hostname !== 'list.jd.com' || url.pathname !== '/list.html' || url.searchParams.get('cat') !== category)) {
      fail('JD_SEARCH_CATEGORY_CHANGED', '\u5F53\u524D\u5546\u54C1\u5206\u7C7B\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u91C7\u96C6');
    }
    if (!keyword && !category) fail('JD_SEARCH_KEYWORD_MISSING', '\u5F53\u524D\u4EAC\u4E1C\u9875\u9762\u7F3A\u5C11\u641C\u7D22\u8BCD\u6216\u5546\u54C1\u5206\u7C7B');
    const areaCookie = cookie('ipLoc-djd');
    const area = areaCookie ? areaCookie.split('.', 1)[0].replace(/[-,]+/g, '_').replace(/[_.]+$/g, '') : '1_72_55653_0';
    const body = {
      ...(category ? { cat: category, pageSize: 30 } : {
        enc: url.searchParams.get('enc') || 'utf-8',
        pvid: url.searchParams.get('pvid') || '',
        from: url.searchParams.get('from') || 'pc'
      }),
      area,
      page: input.page,
      mode: input.mode,
      concise: false,
      hoverPictures: true,
      newAdvRepeat: true,
      mixerParam: true,
      new_interval: true,
      s: input.start,
      psort: input.sort
    };
    for (const key of ['qrst', 'rt', 'stop', 'vt', 'wq', 'cid1', 'cid2', 'cid3', 'click']) {
      const value = url.searchParams.get(key);
      if (value != null && value !== '') body[key] = value;
    }
    if (input.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, input.delayMs));
    }
    const timestamp = Date.now();
    const signInput = {
      appid: 'search-pc-java',
      functionId: 'pc_search_searchWare',
      client: 'pc',
      clientVersion: '1.0.0',
      t: timestamp,
      body: window.SHA256(JSON.stringify(body))
    };
    const signed = await window.PSign.sign(signInput);
    if (!signed || !signed.h5st) fail('JD_SEARCH_SIGN_FAILED', '\u4EAC\u4E1C\u641C\u7D22\u63A5\u53E3\u7B7E\u540D\u5931\u8D25');
    const token = await new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(Object.assign(new Error('\u83B7\u53D6\u4EAC\u4E1C\u641C\u7D22 token \u8D85\u65F6'), { code: 'JD_SEARCH_TOKEN_TIMEOUT' }));
        }
      }, 3000);
      try {
        window.getJsToken((value) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(value || '');
        }, 200);
      } catch (error) {
        clearTimeout(timer);
        reject(error);
      }
    });
    const jda = cookie('__jda').split('.');
    const query = new URLSearchParams({
      appid: 'search-pc-java',
      functionId: 'pc_search_searchWare',
      client: 'pc',
      clientVersion: '1.0.0',
      t: String(timestamp),
      cthr: '1',
      uuid: jda[1] || '',
      loginType: '3',
      ...(keyword ? { keyword } : {}),
      body: JSON.stringify(body),
      'x-api-eid-token': String(token || ''),
      h5st: String(signed.h5st)
    });
    const ev = url.searchParams.get('ev');
    if (ev) query.set('ev', ev);
    const response = await fetch('https://api.m.jd.com/api?' + query.toString(), {
      method: 'GET',
      credentials: 'include'
    });
    if (!response.ok) fail('JD_SEARCH_HTTP_ERROR', '\u4EAC\u4E1C\u641C\u7D22\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25\uFF08HTTP ' + response.status + '\uFF09');
    return response.json();
  })()`;
}
async function defaultEvaluate(source) {
  return (0, import_plugins9.evalPage)(source, { timeoutMs: JD_SEARCH_API_TIMEOUT_MS });
}
function throwIfAborted(signal) {
  if (!signal?.aborted) return;
  throw signal.reason instanceof Error ? signal.reason : new Error("\u4EAC\u4E1C\u641C\u7D22\u5546\u54C1\u91C7\u96C6\u5DF2\u53D6\u6D88");
}
async function collectJdSearchApiPages(options) {
  const keyword = cleanString3(options.keyword, 128);
  const category = normalizeJdSearchCategory(options.category);
  if (!keyword && !category) throw new Error("\u7F3A\u5C11\u4EAC\u4E1C\u641C\u7D22\u8BCD\u6216\u5546\u54C1\u5206\u7C7B");
  const mode = normalizeJdSearchMode(options.mode);
  const sort = normalizeJdSearchSort(options.sort);
  const requestedPages = Math.min(50, positiveInt2(options.maxPages, JD_SEARCH_DEFAULT_EXPORT_PAGES));
  const evaluate = options.evaluate ?? defaultEvaluate;
  const cachedPages = /* @__PURE__ */ new Map();
  for (const snapshot of options.cachedPages ?? []) {
    const page = positiveInt2(snapshot?.page, 0);
    const requestStart = positiveInt2(snapshot?.requestStart, 0);
    if (!page || !requestStart || !Array.isArray(snapshot?.items)) continue;
    cachedPages.set(page, snapshot);
  }
  const items = [];
  const apiPages = [];
  const seen = /* @__PURE__ */ new Set();
  let start = 1;
  const maxApiPages = requestedPages * 2;
  let pageCount = maxApiPages;
  let resultCount = 0;
  let collectedPages = 0;
  let requestCount = 0;
  for (let apiPage = 1; apiPage <= maxApiPages; apiPage += 1) {
    throwIfAborted(options.signal);
    if (apiPage > pageCount) break;
    const sourcePage = Math.ceil(apiPage / 2);
    const requestedStart = start;
    const cached = cachedPages.get(apiPage);
    const reused = Boolean(cached);
    const delayMs = cached || requestCount === 0 ? 0 : jdSearchRequestDelayMs();
    if (!cached) requestCount += 1;
    const result = cached ? cached : {
      ...normalizeJdSearchApiPage(await evaluate(buildJdSearchApiRequestSource({
        keyword,
        ...category ? { category } : {},
        page: apiPage,
        start: requestedStart,
        mode,
        sort,
        delayMs
      })), keyword, sourcePage),
      requestStart: requestedStart
    };
    throwIfAborted(options.signal);
    if (!cached) options.onSnapshot?.(result);
    apiPages.push(result);
    collectedPages = Math.max(collectedPages, sourcePage);
    pageCount = result.pageCount;
    resultCount = result.resultCount;
    start = jdSearchNextStartFromSnapshot(result);
    for (const item of result.items) {
      if (seen.has(item.skuId)) continue;
      seen.add(item.skuId);
      items.push(item);
    }
    options.onProgress?.({
      apiPage,
      totalApiPages: Math.min(maxApiPages, pageCount),
      sourcePage,
      itemCount: items.length,
      reused,
      requestStart: requestedStart,
      ...cached ? { cachedRequestStart: cached.requestStart } : {},
      cacheStatus: cached ? cached.requestStart === requestedStart ? "hit" : "checkpoint" : "miss",
      delayMs,
      advCount: result.advCount,
      repeatCount: result.repeatCount
    });
  }
  return {
    keyword,
    ...category ? { category } : {},
    mode,
    sort,
    requestedPages,
    collectedPages,
    pageCount,
    resultCount,
    apiPages,
    items
  };
}

// packages/jd/jd/search/passive-observation.ts
var import_node_buffer2 = require("node:buffer");

// packages/jd/jd/search/collection.ts
function positivePage(value, fallback = 1) {
  const page = Math.floor(Number(value));
  return Number.isFinite(page) && page > 0 ? page : fallback;
}
function jdSearchCollectionIdentityKey(context, keyword) {
  const tabKey = context.tabId == null ? context.pageIdentitySeed ?? context.pageIdentity ?? context.url : `tab:${context.tabId}`;
  const category = jdSearchCategoryFromUrl(context.url);
  return [tabKey, "builtin:jd-search", category ? `category=${category};keyword=${keyword}` : keyword].join("|");
}
function createJdSearchCollectionContext(pageContext, data, runtime = {}) {
  return {
    identityKey: jdSearchCollectionIdentityKey(pageContext, data.keyword),
    scopeKey: jdSearchScopeKey(data, pageContext.url),
    keyword: data.keyword,
    ...data.category ? { category: data.category } : {},
    mode: data.mode ?? "",
    sort: data.sort,
    ...data.area ? { area: data.area } : {},
    ...data.filterKey ? { filterKey: data.filterKey } : {},
    ...runtime
  };
}
function jdSearchApiSnapshotKey(page) {
  return `api-page:${positivePage(page)}`;
}
var jdSearchCollection = createCollectionFeature({
  namespace: "jd-search-products",
  version: 1,
  identify: (context) => ({
    identityKey: context.identityKey,
    scopeKey: context.scopeKey
  }),
  initialState: () => null,
  targetKey: (target) => `logical-pages:1-${target}`,
  store: {
    maxScopes: 80,
    maxSnapshotsPerScope: 100,
    ttlMs: 30 * 60 * 1e3
  },
  async collect({ context, target, snapshots, signal, checkpointSnapshot, emit }) {
    return collectJdSearchApiPages({
      keyword: context.keyword,
      ...context.category ? { category: context.category } : {},
      mode: context.mode,
      sort: context.sort,
      maxPages: target,
      cachedPages: Array.from(snapshots.values()),
      signal,
      ...context.evaluate ? { evaluate: context.evaluate } : {},
      onSnapshot: (snapshot) => checkpointSnapshot(jdSearchApiSnapshotKey(snapshot.page), snapshot),
      onProgress: (progress) => {
        context.onProgress?.(progress);
        emit({
          type: "progress",
          value: {
            current: progress.sourcePage,
            total: target,
            message: `\u5DF2\u8BFB\u53D6\u7B2C ${progress.sourcePage}/${target} \u9875`
          }
        });
      }
    });
  }
});
function jdSearchCollectionRunInput(pageContext, data, onProgress) {
  return {
    context: createJdSearchCollectionContext(pageContext, data, { onProgress }),
    target: Math.min(50, positivePage(data.maxPages, JD_SEARCH_DEFAULT_EXPORT_PAGES))
  };
}

// packages/jd/jd/search/normalize.ts
function text(value, max = 2048) {
  return value == null ? "" : String(value).trim().slice(0, max);
}
function positiveInt3(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : fallback;
}
function price(value) {
  if (value == null || value === "") return null;
  const number = typeof value === "number" ? value : Number(String(value).replace(/[^0-9.]/g, ""));
  return Number.isFinite(number) ? number : null;
}
function httpUrl(value) {
  const raw = text(value);
  if (!raw) return void 0;
  if (raw.startsWith("//")) return `https:${raw}`;
  return /^https?:\/\//i.test(raw) ? raw : void 0;
}
function normalizeItem(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value;
  const skuId = text(raw.skuId, 64);
  if (!skuId) return null;
  return {
    skuId,
    title: text(raw.title, 512),
    mainImage: normalizeJdSearchImageUrl(raw.mainImage),
    price: price(raw.price),
    salesText: text(raw.salesText, 128) || void 0,
    shopName: text(raw.shopName, 256) || void 0,
    itemUrl: httpUrl(raw.itemUrl) ?? `https://item.jd.com/${encodeURIComponent(skuId)}.html`,
    isAd: raw.isAd === true
  };
}
function normalizePriceRange(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value;
  const min = Number(raw.min);
  const max = Number(raw.max);
  const hasPercent = raw.percent != null && raw.percent !== "";
  const percent = hasPercent ? Number(raw.percent) : null;
  if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || max <= min || percent != null && (!Number.isFinite(percent) || percent < 0 || percent > 100)) return null;
  return percent == null ? { min, max } : { min, max, percent };
}
function normalizeJdSearchPriceRanges(value) {
  return (Array.isArray(value) ? value : []).map(normalizePriceRange).filter((range) => range != null).slice(0, 8);
}
function normalizeJdSearchData(value) {
  const raw = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  for (const value2 of Array.isArray(raw.items) ? raw.items : []) {
    const item = normalizeItem(value2);
    if (!item || seen.has(item.skuId)) continue;
    seen.add(item.skuId);
    items.push(item);
    if (items.length >= 80) break;
  }
  const area = text(raw.area, 64);
  const mode = normalizeJdSearchMode(raw.mode);
  const filterKey = text(raw.filterKey, 2048);
  const coverImage = normalizeJdSearchImageUrl(raw.coverImage);
  const priceRanges = normalizeJdSearchPriceRanges(raw.priceRanges);
  const category = normalizeJdSearchCategory(raw.category);
  const collectedPages = Array.from(new Set(
    (Array.isArray(raw.collectedPages) ? raw.collectedPages : []).map((value2) => positiveInt3(value2, 0)).filter((value2) => value2 > 0)
  )).sort((a, b) => a - b);
  return {
    keyword: text(raw.keyword, 128) || (category ? "" : "\u4EAC\u4E1C\u641C\u7D22"),
    ...category ? { category } : {},
    currentPage: positiveInt3(raw.currentPage, 1),
    sort: normalizeJdSearchSort(raw.sort),
    ...mode ? { mode } : {},
    ...coverImage ? { coverImage } : {},
    ...area ? { area } : {},
    ...filterKey ? { filterKey } : {},
    ...collectedPages.length ? { collectedPages } : {},
    ...priceRanges.length ? { priceRanges } : {},
    visibleCount: items.length,
    items
  };
}

// packages/jd/jd/search/probe.ts
var JD_SEARCH_PRICE_RANGES_PROBE_JS = String.raw`(() => {
  const clean = (value) => value == null ? '' : String(value).trim();
  const priceRangeTrigger = Array.from(document.querySelectorAll('span, button, div'))
    .find((element) => element.childElementCount === 0 && clean(element.textContent) === '价格区间');
  const priceRanges = [];
  const priceRangeKeys = new Set();
  const collectPriceRanges = (node, depth = 0) => {
    if (!node || depth > 12 || priceRanges.length >= 8) return;
    if (Array.isArray(node)) {
      for (const child of node) collectPriceRanges(child, depth + 1);
      return;
    }
    if (typeof node !== 'object') return;
    const props = node.props;
    if (!props || typeof props !== 'object') return;
    const min = Number(props.min);
    const max = Number(props.max);
    const rawPercent = clean(props.rate);
    const percent = rawPercent ? Number(rawPercent) : null;
    if (
      Number.isFinite(min)
      && Number.isFinite(max)
      && min >= 0
      && max > min
      && (
        percent == null
        || (Number.isFinite(percent) && percent >= 0 && percent <= 100)
      )
    ) {
      const key = min + ':' + max + ':' + (percent == null ? '' : percent);
      if (!priceRangeKeys.has(key)) {
        priceRangeKeys.add(key);
        priceRanges.push(percent == null ? { min, max } : { min, max, percent });
      }
    }
    collectPriceRanges(props.children, depth + 1);
  };
  if (priceRangeTrigger) {
    const fiberKey = Object.keys(priceRangeTrigger).find((key) => key.startsWith('__reactFiber$'));
    let fiber = fiberKey ? priceRangeTrigger[fiberKey] : null;
    for (let depth = 0; fiber && depth < 10 && priceRanges.length === 0; depth += 1) {
      collectPriceRanges(fiber.memoizedProps?.content);
      fiber = fiber.return;
    }
  }
  const rangesWithPercent = priceRanges.filter((range) => range.percent != null);
  const validPercents = rangesWithPercent.length === 0
    || (
      rangesWithPercent.length === priceRanges.length
      && Math.abs(rangesWithPercent.reduce((sum, range) => sum + range.percent, 0) - 100) <= 1
    );
  const officialPriceRanges = priceRanges.length >= 2 && validPercents ? priceRanges : [];
  return officialPriceRanges;
})()`;
var JD_SEARCH_PROBE_JS = String.raw`(() => {
  const clean = (value) => value == null ? '' : String(value).trim();
  const numberOrNull = (value) => {
    const normalized = clean(value).replace(/[^0-9.]/g, '');
    if (!normalized) return null;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  };
  const absoluteUrl = (value) => {
    const raw = clean(value);
    if (!raw || raw === 'done' || raw.startsWith('data:')) return '';
    if (raw.startsWith('//')) return 'https:' + raw;
    try { return new URL(raw, location.href).href; } catch (_) { return ''; }
  };
  const imageUrl = (image) => {
    if (!image) return '';
    return [
      image.getAttribute('data-lazy-img'),
      image.getAttribute('data-img'),
      image.getAttribute('data-url'),
      image.currentSrc,
      image.getAttribute('src'),
    ].map(absoluteUrl).find(Boolean) || '';
  };
  const url = new URL(location.href);
  const category = url.hostname === 'list.jd.com' && url.pathname === '/list.html'
    && /^\d{1,12}(?:,\d{1,12}){0,3}$/.test(url.searchParams.get('cat') || '')
    ? url.searchParams.get('cat') : '';
  const cookie = (name) => {
    const prefix = name + '=';
    const part = document.cookie.split(';').map((item) => item.trim()).find((item) => item.startsWith(prefix));
    return part ? decodeURIComponent(part.slice(prefix.length)) : '';
  };
  const area = cookie('ipLoc-djd').split('.', 1)[0].replace(/[-,]+/g, '_').replace(/[_.]+$/g, '') || '1_72_55653_0';
  const filterKey = JSON.stringify(Object.fromEntries(
    ['cid1', 'cid2', 'cid3', 'ev', ...(category ? ['cat'] : [])]
      .map((key) => [key, clean(url.searchParams.get(key))])
      .filter((entry) => entry[1])
  ));
  const keywordInput = document.querySelector('#key, input[name="keyword"], input[name="q"]');
  const keyword = clean(url.searchParams.get('keyword'))
    || clean(url.searchParams.get('q'))
    || (category ? '' : clean(keywordInput && (keywordInput.value || keywordInput.getAttribute('value'))));
  const modeByTabLabel = {
    '全部商品': '',
    '新品': 'new',
    '店铺': 'shop',
    '企业采购': 'enterprise_is_enterprise_buy',
    '工业品': 'industrial_purchase',
  };
  const hasClassTokenPrefix = (element, prefix) => Array.from(element.classList || [])
    .some((className) => className.startsWith(prefix));
  const activeProductTab = Array.from(document.querySelectorAll('div[class*="_top-bar-left-tab-item"]'))
    .find((element) => hasClassTokenPrefix(element, '_top-bar-left-tab-active_'));
  const activeTabLabel = clean(activeProductTab?.textContent);
  const mode = Object.prototype.hasOwnProperty.call(modeByTabLabel, activeTabLabel)
    ? modeByTabLabel[activeTabLabel]
    : clean(url.searchParams.get('mode'));
  const currentPageText = clean(document.querySelector(
    '[class*="_pagiContainer"] [class*="_pagination_item"][class*="_active"], .p-num .curr, .p-num a.curr, [aria-current="page"]'
  )?.textContent);
  const currentPage = Number(currentPageText) || 1;
  const officialPriceRanges = (${JD_SEARCH_PRICE_RANGES_PROBE_JS});
  const cards = Array.from(document.querySelectorAll(
    '.plugin_goodsCardWrapper[data-sku]'
  ));
  const seen = new Set();
  const items = [];
  for (const card of cards) {
    const skuId = clean(card.getAttribute('data-sku') || card.dataset?.sku || card.dataset?.skuId);
    if (!skuId || seen.has(skuId)) continue;
    seen.add(skuId);
    let info = null;
    if (category) {
      const fiberKey = Object.keys(card).find(key => key.startsWith('__reactFiber'));
      for (let fiber = card[fiberKey], depth = 0; fiber && depth < 8; fiber = fiber.return, depth++) {
        const candidate = fiber.memoizedProps?.info;
        if (candidate && String(candidate.wareId) === skuId) { info = candidate; break; }
      }
    }
    const titleElement = card.querySelector('.p-name em, .p-name a, [class*="product-name"], [class*="goods-name"]');
    const link = card.querySelector('.p-name a, .p-img a, a[href*="item.jd.com/"]');
    const image = card.querySelector('.p-img img, img[data-lazy-img], img[data-img], img');
    const priceElement = card.querySelector('.p-price i, .p-price strong, [class*="price"]');
    const salesElement = card.querySelector('.p-commit a, [class*="comment"], [class*="sales"]');
    const shopElement = card.querySelector('.p-shop a, .p-shop span, [class*="shop"]');
    const title = clean(info?.wareName || titleElement?.innerText || titleElement?.textContent || link?.getAttribute('title')).replace(/<[^>]*>/g, '');
    const itemUrl = absoluteUrl(link?.getAttribute('href') || link?.href);
    const isAd = info?.wareBuried?.adStatus === '1' || info?.wareBuried?.adStatus === 1 || info?.isAdv === true
      || card.matches('[data-ad="1"], [data-is-ad="1"]')
      || Boolean(card.querySelector('[data-ad="1"], [data-is-ad="1"], .p-promo-flag, [class*="ad-mark"]'));
    items.push({
      skuId,
      title,
      mainImage: imageUrl(image),
      price: numberOrNull(priceElement?.innerText || priceElement?.textContent),
      salesText: clean(info?.commentFuzzy || salesElement?.innerText || salesElement?.textContent),
      shopName: clean(info?.shopName || shopElement?.innerText || shopElement?.textContent || shopElement?.getAttribute('title')),
      itemUrl: itemUrl || ('https://item.jd.com/' + encodeURIComponent(skuId) + '.html'),
      isAd,
    });
    if (items.length >= 80) break;
  }
  const coverImage = items.find((item) => item.mainImage)?.mainImage
    || imageUrl(document.querySelector(
      '.plugin_goodsCardWrapper[data-sku] img'
    ));
  return {
    keyword,
    ...(category ? { category } : {}),
    currentPage: Number.isFinite(currentPage) && currentPage > 0 ? Math.floor(currentPage) : 1,
    sort: clean(url.searchParams.get('psort')) || '0',
    mode,
    coverImage,
    area,
    filterKey,
    collectedPages: [Number.isFinite(currentPage) && currentPage > 0 ? Math.floor(currentPage) : 1],
    priceRanges: officialPriceRanges,
    visibleCount: items.length,
    items,
  };
})()`;

// packages/jd/jd/search/viewmodel.ts
var JD_SEARCH_PRICE_SALES_ANALYSIS_PROMPT = [
  "\u8BF7\u57FA\u4E8E\u5F53\u524D\u4EAC\u4E1C\u641C\u7D22\u7ED3\u679C\uFF0C\u5206\u6790\u4EF7\u683C\u5E26\u548C\u9500\u91CF\u5206\u5E03\uFF0C\u91CD\u70B9\u56DE\u7B54\uFF1A",
  "1) \u5546\u54C1\u4E3B\u8981\u96C6\u4E2D\u5728\u54EA\u4E9B\u4EF7\u683C\u5E26\uFF0C\u6BCF\u4E2A\u4EF7\u683C\u5E26\u7684\u4F9B\u7ED9\u5BC6\u5EA6\u548C\u9500\u91CF\u8868\u73B0\u5982\u4F55\uFF1B",
  "2) \u54EA\u4E9B\u4EF7\u683C\u5E26\u7ADE\u4E89\u6700\u6FC0\u70C8\uFF0C\u54EA\u4E9B\u4EF7\u683C\u5E26\u8FD8\u6709\u7A7A\u4F4D\u6216\u5DEE\u5F02\u5316\u673A\u4F1A\uFF1B",
  "3) \u9AD8\u9500\u91CF\u5546\u54C1\u901A\u5E38\u843D\u5728\u54EA\u4E9B\u4EF7\u683C\u6BB5\uFF0C\u5B83\u4EEC\u5171\u540C\u7684\u6807\u9898\u3001\u5356\u70B9\u6216\u5E97\u94FA\u7279\u5F81\u662F\u4EC0\u4E48\uFF1B",
  "4) \u5982\u679C\u8981\u505A\u65B0\u54C1\u6216\u91CD\u505A\u94FE\u63A5\uFF0C\u5EFA\u8BAE\u4E3B\u653B\u54EA\u4E2A\u4EF7\u683C\u5E26\uFF0C\u5E94\u907F\u5F00\u54EA\u4E9B\u4EF7\u683C\u6BB5\u3002",
  "\u8BF7\u8F93\u51FA\u7ED3\u6784\u5316\u7ED3\u8BBA\uFF1A\u4EF7\u683C\u5E26\u6982\u89C8\u3001\u7ADE\u4E89\u5F3A\u5EA6\u5224\u65AD\u3001\u5B9A\u4EF7\u673A\u4F1A\u3001\u5EFA\u8BAE\u4E3B\u63A8\u4EF7\u683C\u5E26\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var JD_SEARCH_TITLE_TERMS_ANALYSIS_PROMPT = [
  "\u8BF7\u57FA\u4E8E\u5F53\u524D\u4EAC\u4E1C\u641C\u7D22\u7ED3\u679C\uFF0C\u62C6\u89E3\u5546\u54C1\u6807\u9898\u91CC\u7684\u9AD8\u9891\u8BCD\u548C\u8BCD\u6839\uFF0C\u91CD\u70B9\u56DE\u7B54\uFF1A",
  "1) \u9AD8\u9891\u529F\u80FD\u8BCD\u3001\u6750\u8D28\u8BCD\u3001\u4EBA\u7FA4\u8BCD\u3001\u573A\u666F\u8BCD\u3001\u6B3E\u5F0F/\u89C4\u683C\u8BCD\u5206\u522B\u6709\u54EA\u4E9B\uFF1B",
  "2) \u54EA\u4E9B\u8BCD\u548C\u9AD8\u9500\u91CF\u3001\u9AD8\u4EF7\u6216\u4F4E\u4EF7\u5546\u54C1\u66F4\u76F8\u5173\uFF1B",
  "3) \u54EA\u4E9B\u8BCD\u5C5E\u4E8E\u57FA\u7840\u5FC5\u5907\u8BCD\uFF0C\u54EA\u4E9B\u8BCD\u53EF\u80FD\u662F\u5DEE\u5F02\u5316\u673A\u4F1A\u8BCD\uFF1B",
  "4) \u7ED9\u51FA\u53EF\u7528\u4E8E\u6807\u9898\u3001\u4E3B\u56FE\u6587\u6848\u548C\u641C\u7D22\u6295\u653E\u7684\u8BCD\u7EC4\u5EFA\u8BAE\u3002",
  "\u8BF7\u6309\u201C\u8BCD\u6839\u5206\u7C7B / \u4EE3\u8868\u5546\u54C1 / \u4F7F\u7528\u5EFA\u8BAE\u201D\u8F93\u51FA\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var JD_SEARCH_FIND_COMPETITORS_PROMPT = [
  "\u8BF7\u4ECE\u5F53\u524D\u4EAC\u4E1C\u641C\u7D22\u7ED3\u679C\u4E2D\u7B5B\u9009\u503C\u5F97\u91CD\u70B9\u89C2\u5BDF\u7684\u9AD8\u9500\u91CF\u4F4E\u4EF7\u7ADE\u54C1\uFF0C\u91CD\u70B9\u56DE\u7B54\uFF1A",
  "1) \u5148\u8BF4\u660E\u7B5B\u9009\u53E3\u5F84\uFF1A\u4F4E\u4EF7\u76F8\u5BF9\u5F53\u524D\u7ED3\u679C\u4EF7\u683C\u5206\u5E03\uFF0C\u9AD8\u9500\u91CF\u76F8\u5BF9\u5F53\u524D\u7ED3\u679C\u9500\u91CF\u5206\u5E03\uFF1B",
  "2) \u5217\u51FA 5-10 \u4E2A\u5019\u9009\u7ADE\u54C1\uFF0C\u5305\u542B\u6807\u9898\u3001\u4EF7\u683C\u3001\u9500\u91CF/\u8BC4\u4EF7\u3001\u5E97\u94FA\u548C\u63A8\u5E7F/\u81EA\u7136\u4F4D\uFF1B",
  "3) \u5206\u6790\u5B83\u4EEC\u4F4E\u4EF7\u8FD8\u80FD\u5356\u52A8\u7684\u539F\u56E0\uFF1A\u5356\u70B9\u3001\u89C4\u683C\u3001\u6807\u9898\u8BCD\u3001\u56FE\u7247\u8868\u8FBE\u6216\u5E97\u94FA\u4FE1\u4EFB\uFF1B",
  "4) \u6807\u51FA\u4E0D\u5EFA\u8BAE\u5BF9\u6807\u7684\u5F02\u5E38\u4F4E\u4EF7\u6216\u7591\u4F3C\u5F15\u6D41\u6B3E\uFF1B",
  "5) \u7ED9\u51FA\u53EF\u501F\u9274\u7684\u5B9A\u4EF7\u3001\u4E3B\u56FE\u548C\u6807\u9898\u7B56\u7565\u3002",
  "\u8BF7\u7528\u8868\u683C\u52A0\u7B80\u77ED\u7ED3\u8BBA\u8F93\u51FA\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var JD_SEARCH_MARKET_OPPORTUNITY_MAX_PAGES = 1;
var JD_SEARCH_MARKET_OPPORTUNITY_LIMIT = 40;
var JD_SEARCH_MARKET_OPPORTUNITY_GRID = { columns: 8, cellSize: 400 };
var JD_SEARCH_MARKET_OPPORTUNITY_PRODUCTS_ACTION_ID = "prepare-market-opportunity-products";
var JD_SEARCH_MARKET_OPPORTUNITY_MAIN_IMAGES_ACTION_ID = "prepare-market-opportunity-main-images";
var JD_SEARCH_SHOP_DISABLED_REASON = "\u5E97\u94FA\u641C\u7D22\u7ED3\u679C\u6682\u4E0D\u652F\u6301\u5206\u6790\u6216\u5BFC\u51FA\u3002";
var JD_SEARCH_RESOURCE_CACHE_SOURCE_IDENTITY = {
  products: "products",
  "main-images": "main-images",
  "promoted-images": "promoted-images"
};
var JD_SEARCH_REFERENCE_CACHE_METADATA = {
  cacheResourceKind: null,
  cacheSourceIdentity: null
};
function jdSearchMarketOpportunityPrompt(keyword, modeLabel, category = false) {
  const scope = modeLabel === "\u5168\u90E8\u5546\u54C1" ? "\u5546\u54C1" : modeLabel;
  if (category) return `\u6211\u662F\u5356\u300C${keyword}\u300D\u7684\u5356\u5BB6\uFF0C\u6839\u636E\u5F53\u524D\u4EAC\u4E1C\u5206\u7C7B${scope}\u5217\u8868\u548C\u5546\u54C1\u4E3B\u56FE\uFF0C\u5E2E\u6211\u5206\u6790\u8FD9\u4E2A\u5206\u7C7B\u7684\u4EBA\u7FA4\u9700\u6C42\u548C\u9690\u6027\u9700\u6C42\uFF0C\u627E\u51FA\u5E02\u573A\u673A\u4F1A\uFF0C\u5E76\u7ED9\u51FA\u5546\u54C1\u5F00\u53D1\u5EFA\u8BAE\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C @\u5546\u54C1\u4E3B\u56FE`;
  return `\u6211\u662F\u5356\u300C${keyword}\u300D\u7684\u5356\u5BB6\uFF0C\u6839\u636E\u4EAC\u4E1C${scope}\u641C\u7D22\u7ED3\u679C\u548C\u5546\u54C1\u4E3B\u56FE\uFF0C\u5E2E\u6211\u627E\u51FA\u8FD9\u4E2A\u5173\u952E\u8BCD\u5E02\u573A\u7684\u4EBA\u7FA4\u9700\u6C42\u548C\u9690\u6027\u9700\u6C42\uFF0C\u5206\u6790\u5E02\u573A\u673A\u4F1A\u5728\u54EA\u91CC\uFF0C\u7ED9\u6211\u4E00\u4E2A\u5546\u54C1\u5F00\u53D1\u5EFA\u8BAE\u62A5\u544A\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C @\u5546\u54C1\u4E3B\u56FE`;
}
function positivePage2(value) {
  const page = Math.floor(Number(value));
  return Number.isFinite(page) && page > 0 ? page : 0;
}
function jdSearchCachedMaxVisiblePage(data) {
  return Math.max(
    0,
    ...(data.apiPages ?? []).map((snapshot) => Math.ceil(positivePage2(snapshot.page) / 2))
  );
}
function jdSearchObservedMaxVisiblePage(data) {
  return Math.max(
    positivePage2(data.currentPage),
    ...(data.collectedPages ?? []).map(positivePage2),
    jdSearchCachedMaxVisiblePage(data)
  );
}
function jdSearchPageScopeLabel(data) {
  const maxPage = Math.max(1, jdSearchObservedMaxVisiblePage(data));
  return maxPage === 1 ? "\u7B2C 1 \u9875" : `\u524D ${maxPage} \u9875`;
}
function jdSearchPageMetaLabel(data) {
  const scope = jdSearchPageScopeLabel(data);
  return scope === "\u7B2C 1 \u9875" ? `\u5F53\u524D${scope}` : scope;
}
function jdSearchExportMaxPages(data) {
  const observedMaxPage = jdSearchObservedMaxVisiblePage(data);
  return Math.min(50, Math.max(JD_SEARCH_DEFAULT_EXPORT_PAGES, observedMaxPage));
}
function jdSearchPriceRangeMessage(data) {
  if (!data.priceRanges?.length) return "";
  const ranges = data.priceRanges.map(({ min, max, percent }) => percent == null ? `${min}-${max}\u5143` : `${min}-${max}\u5143\uFF08${percent}%\u7684\u9009\u62E9\uFF09`);
  return `\u{1F4B0}\u4EF7\u683C\u6BB5\uFF1A${ranges.join(" / ")}`;
}
function searchActionPayload(data, maxPages) {
  return {
    keyword: data.keyword,
    ...data.category ? { category: data.category } : {},
    mode: normalizeJdSearchMode(data.mode),
    sort: data.sort,
    maxPages,
    ...data.area ? { area: data.area } : {},
    ...data.filterKey ? { filterKey: data.filterKey } : {}
  };
}
function productAction(data, maxPages) {
  const modeLabel = jdSearchModeLabel(data.mode);
  const modeScope = normalizeJdSearchMode(data.mode) ? modeLabel : "";
  const modePrefix = normalizeJdSearchMode(data.mode) ? `${modeLabel}\xB7` : "";
  const sortLabel = jdSearchSortLabel(data.sort);
  return {
    id: "export-products",
    type: "export",
    label: "\u4E0B\u8F7D",
    capability: JD_SEARCH_EXPORT_PRODUCTS_CAPABILITY,
    tooltip: `\u5BFC\u51FA${modeScope}\u524D ${maxPages} \u9875\u5546\u54C1\u4FE1\u606F`,
    payload: searchActionPayload(data, maxPages),
    metadata: {
      cacheResourceKind: "jd-search.products.csv",
      cacheSourceIdentity: JD_SEARCH_RESOURCE_CACHE_SOURCE_IDENTITY.products,
      cacheLabel: `${modePrefix}${sortLabel} \u524D ${maxPages} \u9875\u5546\u54C1\u4FE1\u606F`,
      maxPages,
      readyTooltip: `\u70B9\u51FB\u4E0B\u8F7D${modePrefix}${sortLabel}\u524D ${maxPages} \u9875\u5546\u54C1\u4FE1\u606F`,
      runningLabel: "\u4E0B\u8F7D\u4E2D",
      runningMessage: `\u6B63\u5728\u6309${modePrefix}${sortLabel}\u6574\u7406\u524D ${maxPages} \u9875\u5E76\u4FDD\u5B58\u5546\u54C1\u4FE1\u606F`,
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u5DF2\u4E0B\u8F7D {count} \u6761\u5546\u54C1\u4FE1\u606F\uFF0C\u70B9\u51FB\u9884\u89C8",
      errorLabel: "\u91CD\u8BD5",
      errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u4E0B\u8F7D\u5546\u54C1\u4FE1\u606F",
      initialProgress: 8
    }
  };
}
function imageAction(data, maxPages, kind) {
  const mainImages = kind === "main-images";
  const id = mainImages ? "download-main-images" : "download-promoted-images";
  const capability = mainImages ? JD_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY : JD_SEARCH_DOWNLOAD_PROMOTED_IMAGES_CAPABILITY;
  const label = mainImages ? "\u5546\u54C1\u4E3B\u56FE" : "\u63A8\u5E7F\u8F66\u56FE";
  const modeLabel = jdSearchModeLabel(data.mode);
  const modeScope = normalizeJdSearchMode(data.mode) ? modeLabel : "";
  const modePrefix = normalizeJdSearchMode(data.mode) ? `${modeLabel}\xB7` : "";
  return {
    id,
    type: "download",
    label: "\u4E0B\u8F7D",
    capability,
    tooltip: `\u4E0B\u8F7D${modeScope}\u524D ${maxPages} \u9875${label}`,
    payload: searchActionPayload(data, maxPages),
    metadata: {
      cacheResourceKind: mainImages ? "jd-search.main-images" : "jd-search.promoted-images",
      cacheSourceIdentity: JD_SEARCH_RESOURCE_CACHE_SOURCE_IDENTITY[kind],
      cacheLabel: `${modePrefix}${label} \u524D ${maxPages} \u9875`,
      maxPages,
      readyTooltip: `\u70B9\u51FB\u4E0B\u8F7D${modeScope}\u524D ${maxPages} \u9875${label}`,
      runningLabel: "\u4E0B\u8F7D\u4E2D",
      runningMessage: `\u6B63\u5728\u8865\u9F50${modeScope}\u524D ${maxPages} \u9875\u5E76\u4E0B\u8F7D${label}`,
      doneLabel: "\u9884\u89C8",
      doneTooltip: `\u5DF2\u4E0B\u8F7D {count} \u5F20${label}\uFF0C\u70B9\u51FB\u9884\u89C8`,
      errorLabel: "\u91CD\u8BD5",
      errorTooltip: `\u70B9\u51FB\u91CD\u8BD5\u4E0B\u8F7D${label}`,
      initialProgress: 8
    }
  };
}
function referenceAction(action2, id) {
  return {
    ...action2,
    id,
    type: "reference",
    label: "\u5F15\u7528",
    tooltip: void 0,
    metadata: JD_SEARCH_REFERENCE_CACHE_METADATA,
    defaultState: "hidden"
  };
}
function resource2(id, title, type, actionDescriptor, doneAction, referenceActions = []) {
  return {
    id,
    title,
    type,
    previewable: true,
    actions: [actionDescriptor, ...referenceActions],
    metadata: {
      cardActionId: actionDescriptor.id,
      ...doneAction ? { doneAction } : {}
    }
  };
}
function buildJdSearchResult(input) {
  const { data } = input;
  const displayName = data.category ? input.title?.split("\u3010")[0]?.trim() || "\u5206\u7C7B\u5546\u54C1" : data.keyword;
  const normalizedMode = normalizeJdSearchMode(data.mode);
  const shopSearch = normalizedMode === "shop";
  const maxPages = jdSearchExportMaxPages(data);
  const pageScopeLabel = jdSearchPageScopeLabel(data);
  const pageMetaLabel = jdSearchPageMetaLabel(data);
  const sortLabel = jdSearchSortLabel(data.sort);
  const modeLabel = jdSearchModeLabel(data.mode);
  const modePrefix = normalizedMode ? `${modeLabel}\xB7` : "";
  const cardTitle = shopSearch ? "\u5E97\u94FA\u4FE1\u606F" : normalizedMode ? `\u5546\u54C1\u4FE1\u606F - ${modeLabel}` : "\u5546\u54C1\u4FE1\u606F";
  const productsAction = productAction(data, maxPages);
  const mainImagesAction = imageAction(data, maxPages, "main-images");
  const promotedImagesAction = imageAction(data, maxPages, "promoted-images");
  const resources = shopSearch ? [] : [
    resource2(
      "jd-search:products",
      `${sortLabel} x ${pageScopeLabel}`,
      "data-table",
      productsAction,
      "preview",
      [referenceAction(productsAction, JD_SEARCH_MARKET_OPPORTUNITY_PRODUCTS_ACTION_ID)]
    ),
    resource2(
      "jd-search:main-images",
      `\u5546\u54C1\u4E3B\u56FE x ${pageScopeLabel}`,
      "image-set",
      mainImagesAction,
      "preview",
      [referenceAction(mainImagesAction, JD_SEARCH_MARKET_OPPORTUNITY_MAIN_IMAGES_ACTION_ID)]
    ),
    resource2("jd-search:promoted-images", `\u63A8\u5E7F\u8F66\u56FE x ${pageScopeLabel}`, "image-set", promotedImagesAction, "preview")
  ];
  const identityKey2 = data.category ? `jd:category:${data.category}:keyword=${data.keyword}:mode=${normalizedMode || "all"}` : `jd:search:${data.keyword}:mode=${normalizedMode || "all"}`;
  const datasetKey = jdSearchScopeKey(data, input.url);
  const firstImage = data.items.find((item) => normalizeJdSearchImageUrl(item.mainImage));
  const coverImage = normalizeJdSearchImageUrl(data.coverImage) ?? normalizeJdSearchImageUrl(firstImage?.mainImage);
  const viewModel = {
    schemaVersion: 1,
    site: "jd",
    platform: "jd",
    module: "jd.search",
    pageType: "search",
    identity: {
      key: identityKey2,
      stableKey: identityKey2,
      displayKey: displayName,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "search",
      entityId: data.category ? `${data.category};keyword=${data.keyword}` : data.keyword
    },
    scope: {
      entityKey: identityKey2,
      datasetKey,
      pageKey: `page=${data.currentPage};mode=${normalizedMode};sort=${data.sort}`,
      cacheKey: jdSearchCacheKey(data, input.url)
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "append-resources",
      urlChange: "append",
      contentChange: "refresh"
    },
    interaction: shopSearch ? { composerEnabled: false, composerDisabledReason: JD_SEARCH_SHOP_DISABLED_REASON } : { composerEnabled: true },
    resources,
    card: {
      title: cardTitle,
      info: {
        goodsSearch: {
          title: data.category ? `\u5546\u54C1\u5206\u7C7B\uFF1A${displayName}` : normalizedMode ? `\u641C\u7D22\u5173\u952E\u8BCD ${data.keyword} \u7684${modeLabel}` : `\u641C\u7D22\u5173\u952E\u8BCD ${data.keyword} \u7684\u5546\u54C1`,
          keyword: displayName,
          image: coverImage ? { url: coverImage, alt: firstImage?.title || displayName } : void 0,
          tags: shopSearch ? ["\u5E97\u94FA\u7ED3\u679C\uFF0C\u6682\u4E0D\u652F\u6301\u5BFC\u51FA"] : [`${modePrefix}${pageMetaLabel}\uFF0C${sortLabel}`]
        }
      },
      sections: shopSearch ? [] : [{
        kind: "resources",
        id: "jd-search-resources",
        title: "\u8D44\u6E90/\u6570\u636E",
        resourceIds: resources.map((item) => item.id)
      }]
    },
    suggestions: shopSearch ? [] : [
      {
        id: "jd-search-market-opportunity",
        label: "\u5BFB\u627E\u5E02\u573A\u673A\u4F1A",
        prompt: jdSearchMarketOpportunityPrompt(displayName, modeLabel, Boolean(data.category)),
        requiredResources: [
          {
            resourceId: "jd-search:products",
            actionId: JD_SEARCH_MARKET_OPPORTUNITY_PRODUCTS_ACTION_ID,
            payloadOverride: {
              maxPages: JD_SEARCH_MARKET_OPPORTUNITY_MAX_PAGES,
              productLimit: JD_SEARCH_MARKET_OPPORTUNITY_LIMIT
            },
            metadataOverride: {
              ...JD_SEARCH_REFERENCE_CACHE_METADATA,
              runningMessage: "\u6B63\u5728\u51C6\u5907\u7B2C 1 \u9875\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
            }
          },
          {
            resourceId: "jd-search:main-images",
            actionId: JD_SEARCH_MARKET_OPPORTUNITY_MAIN_IMAGES_ACTION_ID,
            payloadOverride: {
              maxPages: JD_SEARCH_MARKET_OPPORTUNITY_MAX_PAGES,
              productLimit: JD_SEARCH_MARKET_OPPORTUNITY_LIMIT,
              mainImageLimit: JD_SEARCH_MARKET_OPPORTUNITY_LIMIT,
              mainImageMode: "grid",
              grid: JD_SEARCH_MARKET_OPPORTUNITY_GRID,
              preserveProductOrder: true
            },
            metadataOverride: {
              ...JD_SEARCH_REFERENCE_CACHE_METADATA,
              runningMessage: "\u6B63\u5728\u51C6\u5907\u7B2C 1 \u9875\u5546\u54C1\u4E3B\u56FE\u62FC\u56FE"
            }
          }
        ]
      },
      {
        id: "jd-search-price-sales",
        label: "\u5206\u6790\u4EF7\u683C\u5E26\u548C\u9500\u91CF\u5206\u5E03",
        prompt: data.category ? JD_SEARCH_PRICE_SALES_ANALYSIS_PROMPT.replace("\u5F53\u524D\u4EAC\u4E1C\u641C\u7D22\u7ED3\u679C", "\u5F53\u524D\u4EAC\u4E1C\u5206\u7C7B\u5546\u54C1") : JD_SEARCH_PRICE_SALES_ANALYSIS_PROMPT,
        requiredResources: [{ resourceId: "jd-search:products" }]
      },
      {
        id: "jd-search-title-terms",
        label: "\u603B\u7ED3\u6807\u9898\u9AD8\u9891\u8BCD",
        prompt: data.category ? JD_SEARCH_TITLE_TERMS_ANALYSIS_PROMPT.replace("\u5F53\u524D\u4EAC\u4E1C\u641C\u7D22\u7ED3\u679C", "\u5F53\u524D\u4EAC\u4E1C\u5206\u7C7B\u5546\u54C1") : JD_SEARCH_TITLE_TERMS_ANALYSIS_PROMPT,
        requiredResources: [{ resourceId: "jd-search:products" }]
      },
      {
        id: "jd-search-find-competitors",
        label: "\u627E\u51FA\u9AD8\u9500\u91CF\u4F4E\u4EF7\u7ADE\u54C1",
        prompt: data.category ? JD_SEARCH_FIND_COMPETITORS_PROMPT.replace("\u5F53\u524D\u4EAC\u4E1C\u641C\u7D22\u7ED3\u679C", "\u5F53\u524D\u4EAC\u4E1C\u5206\u7C7B\u5546\u54C1") : JD_SEARCH_FIND_COMPETITORS_PROMPT,
        requiredResources: [{ resourceId: "jd-search:products" }]
      }
    ],
    references: shopSearch ? [] : [
      { token: "@\u5546\u54C1\u641C\u7D22\u7ED3\u679C", label: "\u5546\u54C1\u641C\u7D22\u7ED3\u679C", resourceId: "jd-search:products" },
      { token: "@\u5546\u54C1\u4E3B\u56FE", label: "\u5546\u54C1\u4E3B\u56FE", resourceId: "jd-search:main-images" },
      { token: "@\u63A8\u5E7F\u8F66\u56FE", label: "\u63A8\u5E7F\u8F66\u56FE", resourceId: "jd-search:promoted-images" }
    ],
    message: shopSearch ? `\u5DF2\u8BC6\u522B\u5173\u952E\u8BCD\u300C${data.keyword}\u300D\u7684\u5E97\u94FA\u7ED3\u679C\uFF0C\u5F53\u524D\u6682\u4E0D\u652F\u6301\u5546\u54C1\u6216\u56FE\u7247\u5BFC\u51FA\u3002` : [
      data.category ? `\u5DF2\u8BC6\u522B\u5546\u54C1\u5206\u7C7B\u300C${displayName}\u300D\uFF0C\u5DF2\u8BFB\u53D6${pageScopeLabel}\u3001${sortLabel}\u3002` : normalizedMode ? `\u5DF2\u8BC6\u522B\u5173\u952E\u8BCD\u300C${data.keyword}\u300D\u7684${modeLabel}\uFF0C\u5DF2\u8BFB\u53D6${pageScopeLabel}\u3001${sortLabel}\u3002` : `\u5DF2\u8BC6\u522B\u5173\u952E\u8BCD\u300C${data.keyword}\u300D\uFF0C\u5DF2\u8BFB\u53D6${pageScopeLabel}\u3001${sortLabel}\u3002`,
      jdSearchPriceRangeMessage(data)
    ].filter(Boolean).join("\n\n")
  };
  return { data, viewModel };
}

// packages/jd/jd/search/passive-observation.ts
var JD_SEARCH_RESULTS_OBSERVATION = {
  id: "jd-search-results",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: ["functionId=pc_search_searchWare"]
  },
  captureBody: true
};
var JD_SEARCH_ACTION_STATE_OBSERVATION = {
  id: "jd-search-action-state",
  mode: "poll",
  lifecycle: "sidepanel",
  intervalMs: 1e3,
  runImmediately: true
};
var jdSearchObservations = [
  JD_SEARCH_RESULTS_OBSERVATION,
  JD_SEARCH_ACTION_STATE_OBSERVATION
];
var jdSearchScopeIndex = /* @__PURE__ */ new Map();
var jdSearchPendingActionRefresh = /* @__PURE__ */ new Set();
var jdSearchPriceRangePollAttempts = /* @__PURE__ */ new Map();
var JD_SEARCH_OBSERVATION_CACHE_LIMIT = 80;
var JD_SEARCH_PRICE_RANGE_POLL_LIMIT = 8;
function record8(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function positiveInt4(value, fallback) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number > 0 ? number : fallback;
}
function cleanString4(value, max = 128) {
  return value == null ? "" : String(value).trim().slice(0, max);
}
function parseJson2(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
function responseJson(bodyText, base64Encoded) {
  const text3 = base64Encoded ? import_node_buffer2.Buffer.from(bodyText ?? "", "base64").toString("utf8") : bodyText ?? "";
  return parseJson2(text3);
}
function observationScopeStorageKey(identityKey2, scopeKey) {
  return `${identityKey2}\0${scopeKey}`;
}
function latestAccumulator(identityKey2) {
  const entries2 = Array.from(jdSearchScopeIndex.values());
  for (let index = entries2.length - 1; index >= 0; index -= 1) {
    const entry = entries2[index];
    if (entry?.identityKey === identityKey2) return entry.accumulator;
  }
  return null;
}
function latestAccumulatorForMode(identityKey2, mode) {
  const normalizedMode = normalizeJdSearchMode(mode);
  const latest = latestAccumulator(identityKey2);
  if (latest && normalizeJdSearchMode(latest.lastData.mode) === normalizedMode) return latest;
  const entries2 = Array.from(jdSearchScopeIndex.values());
  for (let index = entries2.length - 1; index >= 0; index -= 1) {
    const entry = entries2[index];
    if (entry?.identityKey === identityKey2 && entry.mode === normalizedMode) return entry.accumulator;
  }
  return null;
}
function accumulatorForScope(identityKey2, scopeKey) {
  return jdSearchScopeIndex.get(observationScopeStorageKey(identityKey2, scopeKey))?.accumulator ?? null;
}
function remember2(identityKey2, accumulator) {
  const storageKey = observationScopeStorageKey(identityKey2, accumulator.scopeKey);
  jdSearchScopeIndex.delete(storageKey);
  jdSearchScopeIndex.set(storageKey, {
    identityKey: identityKey2,
    mode: normalizeJdSearchMode(accumulator.lastData.mode),
    accumulator
  });
  while (jdSearchScopeIndex.size > JD_SEARCH_OBSERVATION_CACHE_LIMIT) {
    const oldestStorageKey = jdSearchScopeIndex.keys().next().value;
    if (oldestStorageKey == null) break;
    const oldest = jdSearchScopeIndex.get(oldestStorageKey);
    jdSearchScopeIndex.delete(oldestStorageKey);
    jdSearchPriceRangePollAttempts.delete(oldestStorageKey);
    if (!oldest) continue;
    if (!Array.from(jdSearchScopeIndex.values()).some((entry) => entry.identityKey === oldest.identityKey)) {
      jdSearchPendingActionRefresh.delete(oldest.identityKey);
    }
  }
}
function samePriceRanges(left, right) {
  if ((left?.length ?? 0) !== right.length) return false;
  return right.every((range, index) => {
    const current = left?.[index];
    return current?.min === range.min && current.max === range.max && current.percent === range.percent;
  });
}
function extractJdSearchObservedResponse(input) {
  let url;
  try {
    url = new URL(input.requestUrl);
  } catch {
    return null;
  }
  if (url.searchParams.get("functionId") !== "pc_search_searchWare") return null;
  const body = record8(parseJson2(url.searchParams.get("body") ?? ""));
  const keyword = (url.searchParams.get("keyword") ?? "").trim();
  const category = normalizeJdSearchCategory(body?.cat);
  if (!body || !keyword && !category) return null;
  const apiPage = positiveInt4(body.page, 1);
  const requestStart = positiveInt4(body.s, 1);
  const sourcePage = Math.ceil(apiPage / 2);
  const mode = normalizeJdSearchMode(body.mode);
  const sort = normalizeJdSearchSort(body.psort);
  const area = normalizeJdSearchArea(cleanString4(body.area, 64));
  const filterKey = jdSearchFilterKey({
    ...body,
    ev: url.searchParams.get("ev")
  });
  try {
    const result = normalizeJdSearchApiPage(
      responseJson(input.bodyText, input.base64Encoded),
      keyword,
      sourcePage
    );
    const snapshot = {
      ...result,
      requestStart
    };
    return {
      apiPage,
      snapshot,
      data: {
        keyword,
        ...category ? { category } : {},
        currentPage: sourcePage,
        sort,
        mode,
        ...area ? { area } : {},
        filterKey,
        collectedPages: [sourcePage],
        ...result.priceRanges.length ? { priceRanges: result.priceRanges } : {},
        visibleCount: result.items.length,
        items: result.items
      }
    };
  } catch {
    return null;
  }
}
function seedJdSearchObservationData(context, data) {
  const identityKey2 = jdSearchCollectionIdentityKey(context, data.keyword);
  const observedAccumulator = latestAccumulatorForMode(identityKey2, data.mode);
  const previous = observedAccumulator?.lastData;
  const observed = data.category && previous?.filterKey !== data.filterKey ? void 0 : previous;
  const area = observed?.area ?? data.area;
  const filterKey = observed?.filterKey ?? data.filterKey;
  const priceRanges = observed?.priceRanges ?? data.priceRanges;
  const incoming = {
    ...data,
    sort: observed?.sort ?? data.sort,
    ...area ? { area } : {},
    ...filterKey ? { filterKey } : {},
    ...priceRanges?.length ? { priceRanges } : {}
  };
  const collectionContext = createJdSearchCollectionContext(context, incoming);
  const previousAccumulator = accumulatorForScope(identityKey2, collectionContext.scopeKey);
  const merged = mergeJdSearchForSidePanel({
    data: incoming,
    source: "dom",
    url: context.url,
    previous: previousAccumulator
  });
  const seededData = {
    ...merged.data,
    currentPage: data.currentPage
  };
  const accumulator = { ...merged.accumulator, lastData: seededData };
  remember2(identityKey2, accumulator);
  jdSearchPriceRangePollAttempts.set(
    observationScopeStorageKey(identityKey2, collectionContext.scopeKey),
    accumulator.authoritativePriceRanges?.length ? JD_SEARCH_PRICE_RANGE_POLL_LIMIT : 0
  );
  return seededData;
}
function recordJdSearchActionCollection(input) {
  const identityKey2 = jdSearchCollectionIdentityKey(input.context, input.keyword);
  const mode = normalizeJdSearchMode(input.mode);
  const observedAccumulator = latestAccumulatorForMode(identityKey2, mode);
  const area = normalizeJdSearchArea(input.area ?? observedAccumulator?.lastData.area);
  const filterKey = input.filterKey?.trim() || observedAccumulator?.lastData.filterKey;
  const collectionContext = createJdSearchCollectionContext(input.context, {
    keyword: input.keyword,
    ...input.category ? { category: input.category } : {},
    mode,
    sort: input.sort,
    area,
    filterKey
  });
  const previous = accumulatorForScope(identityKey2, collectionContext.scopeKey);
  let accumulator = previous;
  for (const snapshot of [...input.apiPages].sort((left, right) => left.page - right.page)) {
    const merged = mergeJdSearchForSidePanel({
      data: {
        keyword: input.keyword,
        ...input.category ? { category: input.category } : {},
        currentPage: Math.ceil(snapshot.page / 2),
        mode,
        sort: input.sort,
        ...area ? { area } : {},
        ...filterKey ? { filterKey } : {},
        collectedPages: [Math.ceil(snapshot.page / 2)],
        ...snapshot.priceRanges?.length ? { priceRanges: snapshot.priceRanges } : {},
        visibleCount: snapshot.items.length,
        items: snapshot.items
      },
      source: "network",
      apiPageSnapshot: snapshot,
      url: input.context.url,
      previous: accumulator
    });
    accumulator = merged.accumulator;
  }
  if (!accumulator) return;
  const visitedPages = new Set(accumulator.visitedPages);
  for (let page = 1; page <= input.collectedPages; page += 1) visitedPages.add(page);
  const collectedPages = Array.from(visitedPages).sort((left, right) => left - right);
  const lastData = {
    ...accumulator.lastData,
    currentPage: previous?.lastData.currentPage ?? accumulator.lastData.currentPage,
    collectedPages,
    apiPages: Array.from(accumulator.apiPages.values()).sort((left, right) => left.page - right.page)
  };
  remember2(identityKey2, {
    ...accumulator,
    visitedPages,
    lastData
  });
  jdSearchPendingActionRefresh.add(identityKey2);
}
async function observeJdSearch(context) {
  if (context.event.mode === "poll") {
    if (context.observation.id !== JD_SEARCH_ACTION_STATE_OBSERVATION.id) return null;
    const keyword = jdSearchKeywordFromUrl(context.url);
    if (!keyword && !jdSearchCategoryFromUrl(context.url)) return null;
    const identityKey3 = jdSearchCollectionIdentityKey(context, keyword);
    let shouldPublish = jdSearchPendingActionRefresh.delete(identityKey3);
    let accumulator = latestAccumulator(identityKey3);
    if (!accumulator) return null;
    const storageKey2 = observationScopeStorageKey(identityKey3, accumulator.scopeKey);
    const storedAttempts = jdSearchPriceRangePollAttempts.get(storageKey2);
    const attempts = storedAttempts ?? (accumulator.lastData.priceRanges?.length ? JD_SEARCH_PRICE_RANGE_POLL_LIMIT : 0);
    const authoritative = accumulator.authoritativePriceRanges;
    if (!authoritative?.length && attempts < JD_SEARCH_PRICE_RANGE_POLL_LIMIT) {
      const nextAttempts = attempts + 1;
      jdSearchPriceRangePollAttempts.set(storageKey2, nextAttempts);
      const nextPriceRanges = normalizeJdSearchPriceRanges(
        await context.eval(JD_SEARCH_PRICE_RANGES_PROBE_JS, true).catch(() => null)
      );
      if (nextPriceRanges.length && !samePriceRanges(accumulator.lastData.priceRanges, nextPriceRanges)) {
        const lastData = {
          ...accumulator.lastData,
          priceRanges: nextPriceRanges
        };
        accumulator = { ...accumulator, lastData };
        remember2(identityKey3, accumulator);
        shouldPublish = true;
      }
    }
    if (!shouldPublish) return null;
    return buildJdSearchResult({
      data: accumulator.lastData,
      url: context.url,
      title: context.title
    });
  }
  if (context.event.mode !== "network-response") return null;
  const parsed = extractJdSearchObservedResponse({
    requestUrl: context.event.request.url,
    bodyText: context.event.bodyText,
    base64Encoded: context.event.base64Encoded
  });
  if (!parsed) return null;
  const pageKeyword = jdSearchKeywordFromUrl(context.url);
  const pageCategory = jdSearchCategoryFromUrl(context.url);
  if (pageCategory !== (parsed.data.category ?? "") || pageKeyword && pageKeyword !== parsed.data.keyword) return null;
  const identityKey2 = jdSearchCollectionIdentityKey(context, parsed.data.keyword);
  const activePrevious = latestAccumulator(identityKey2);
  const collectionContext = createJdSearchCollectionContext(context, parsed.data);
  const previous = accumulatorForScope(identityKey2, collectionContext.scopeKey);
  const merged = mergeJdSearchForSidePanel({
    data: parsed.data,
    source: "network",
    apiPageSnapshot: parsed.snapshot,
    url: context.url,
    previous
  });
  jdSearchCollection.dispatch(collectionContext, {
    type: "snapshot",
    key: jdSearchApiSnapshotKey(parsed.snapshot.page),
    value: parsed.snapshot
  });
  const storageKey = observationScopeStorageKey(identityKey2, collectionContext.scopeKey);
  if (parsed.data.priceRanges?.length) {
    jdSearchPriceRangePollAttempts.set(storageKey, JD_SEARCH_PRICE_RANGE_POLL_LIMIT);
  } else if (!previous) {
    jdSearchPriceRangePollAttempts.set(storageKey, 0);
  }
  remember2(identityKey2, merged.accumulator);
  logJdSearchObservationMerge(context, parsed, activePrevious, previous, merged.accumulator);
  return buildJdSearchResult({
    data: merged.data,
    url: context.url,
    title: context.title
  });
}
function pageList(values) {
  return Array.from(values).sort((left, right) => left - right).join(",") || "-";
}
function logJdSearchObservationMerge(context, parsed, activePrevious, previous, next) {
  const message = [
    "[jd-search cache]",
    "layer=plugin",
    `tab=${context.tabId ?? "-"}`,
    `apiPage=${parsed.apiPage}`,
    `mode=${normalizeJdSearchMode(parsed.data.mode) || "all"}`,
    `requestStart=${parsed.snapshot.requestStart}`,
    `adv=${parsed.snapshot.advCount}`,
    `repeat=${parsed.snapshot.repeatCount}`,
    `scope=${previous ? activePrevious?.scopeKey === next.scopeKey ? "reuse" : "restore" : "new"}`,
    `previousApiPages=${pageList(previous?.apiPages.keys() ?? [])}`,
    `nextApiPages=${pageList(next.apiPages.keys())}`,
    `visiblePages=${pageList(next.visitedPages)}`,
    `currentPage=${next.lastData.currentPage}`
  ].join(" ");
  console.log(message);
  void context.eval(`console.log(${JSON.stringify(message)})`, true).catch(() => void 0);
}

// packages/jd/jd/search/action-handler.ts
function record9(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString5(value) {
  return typeof value === "string" ? value.trim() : "";
}
function searchReadErrorMessage(error) {
  console.warn("[jd-search] collection failed", { error });
  if (error && typeof error === "object" && "code" in error && error.code === "JD_SEARCH_CATEGORY_CHANGED") {
    return "\u5F53\u524D\u5546\u54C1\u5206\u7C7B\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u91C7\u96C6";
  }
  return "\u4EAC\u4E1C\u5546\u54C1\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5";
}
function positiveLimit(value, max) {
  const limit = Math.floor(Number(value));
  return Number.isFinite(limit) && limit > 0 ? Math.min(limit, max) : null;
}
function keywordFromUrl(value) {
  try {
    const url = new URL(value);
    return cleanString5(url.searchParams.get("keyword") ?? url.searchParams.get("q"));
  } catch {
    return "";
  }
}
function safeWorkspaceSegment(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/gu, "").replace(/[\s.]+$/gu, "").replace(/^[\s.]+/gu, "").slice(0, 120);
  return cleaned || fallback;
}
function workspaceDownloadDate2(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function workspaceStamp(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${workspaceDownloadDate2(date)}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}
function searchOutputBaseName(result) {
  return safeWorkspaceSegment(
    [
      ...result.category ? [`\u5206\u7C7B_${result.category.replace(/,/gu, "_")}`] : [],
      result.keyword.trim(),
      normalizeJdSearchMode(result.mode) ? jdSearchModeLabel(result.mode) : "",
      jdSearchSortLabel(result.sort)
    ].filter(Boolean).join("_"),
    `\u4EAC\u4E1C\u641C\u7D22_${workspaceStamp()}`
  );
}
function searchOutputGroup(result) {
  return [
    "\u4EAC\u4E1C",
    result.category ? "\u5206\u7C7B" : "\u641C\u7D22",
    [
      ...result.category ? [result.category.replace(/,/gu, "_")] : [],
      result.keyword.trim(),
      normalizeJdSearchMode(result.mode) ? jdSearchModeLabel(result.mode) : "",
      jdSearchSortLabel(result.sort)
    ].filter(Boolean).join("-"),
    workspaceDownloadDate2()
  ].join("/");
}
function searchModeSortLabel(mode, sort) {
  return [
    normalizeJdSearchMode(mode) ? jdSearchModeLabel(mode) : "",
    jdSearchSortLabel(sort)
  ].filter(Boolean).join("\xB7");
}
function exportOptions(context) {
  const payload = record9(context.payload);
  const keyword = cleanString5(payload?.keyword) || keywordFromUrl(context.url);
  const category = jdSearchCategoryFromUrl(context.url);
  if (!keyword && !category || payload?.category && payload.category !== category) return null;
  const requestedPages = Math.floor(Number(payload?.maxPages));
  const maxPages = Number.isFinite(requestedPages) && requestedPages > 0 ? Math.min(requestedPages, 50) : JD_SEARCH_DEFAULT_EXPORT_PAGES;
  const pages = payload?.pages;
  if (pages !== void 0 && (!Array.isArray(pages) || pages.length === 0 || pages.length > 8 || pages.some((page) => typeof page !== "number" || !Number.isSafeInteger(page) || page < 1 || page > maxPages))) return null;
  const rawGrid = record9(payload?.grid);
  const gridColumns = positiveLimit(rawGrid?.columns, 20);
  const gridCellSize = positiveLimit(rawGrid?.cellSize, 600);
  const options = {
    keyword,
    ...category ? { category } : {},
    maxPages,
    ...Array.isArray(pages) ? { pages } : {},
    mode: normalizeJdSearchMode(payload?.mode),
    sort: normalizeJdSearchSort(payload?.sort),
    ...cleanString5(payload?.area) ? { area: cleanString5(payload?.area) } : {},
    ...cleanString5(payload?.filterKey) ? { filterKey: cleanString5(payload?.filterKey) } : {},
    productLimit: positiveLimit(payload?.productLimit, 200),
    mainImageLimit: positiveLimit(payload?.mainImageLimit, 200),
    mainImageMode: payload?.mainImageMode === "grid" ? "grid" : "files",
    ...rawGrid ? {
      grid: {
        ...gridColumns != null ? { columns: gridColumns } : {},
        ...gridCellSize != null ? { cellSize: gridCellSize } : {}
      }
    } : {},
    preserveProductOrder: payload?.preserveProductOrder === true
  };
  return options;
}
function imageKindForCapability(capability) {
  if (capability === JD_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY) return "main-images";
  if (capability === JD_SEARCH_DOWNLOAD_PROMOTED_IMAGES_CAPABILITY) return "promoted-images";
  return null;
}
function imageKindLabel(kind) {
  return kind === "promoted-images" ? "\u63A8\u5E7F\u8F66\u56FE" : "\u5546\u54C1\u4E3B\u56FE";
}
function imageKindSubdir(kind) {
  return kind === "promoted-images" ? "\u8F66\u56FE" : "\u4E3B\u56FE";
}
function productsTable(result, items = result.items) {
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "skuId", header: "SKU", format: "text" },
    { key: "title", header: "\u5546\u54C1\u6807\u9898", format: "text" },
    { key: "price", header: "\u5230\u624B\u4EF7", format: "number", decimals: 2 },
    { key: "jdPrice", header: "\u4EAC\u4E1C\u4EF7", format: "number", decimals: 2 },
    { key: "originalPrice", header: "\u539F\u4EF7", format: "number", decimals: 2 },
    { key: "salesText", header: "\u8BC4\u4EF7/\u9500\u91CF", format: "text" },
    { key: "goodRate", header: "\u597D\u8BC4\u7387", format: "text" },
    { key: "shopName", header: "\u5E97\u94FA\u540D\u79F0", format: "text" },
    { key: "shopId", header: "\u5E97\u94FAID", format: "text" },
    { key: "venderId", header: "\u5546\u5BB6ID", format: "text" },
    { key: "selfSupport", header: "\u4EAC\u4E1C\u81EA\u8425", format: "text" },
    { key: "isAd", header: "\u5E7F\u544A\u4F4D", format: "text" },
    { key: "sourcePage", header: "\u9875\u7801", format: "integer" },
    { key: "mainImage", header: "\u5546\u54C1\u4E3B\u56FE", format: "text" },
    { key: "itemUrl", header: "\u5546\u54C1\u94FE\u63A5", format: "text" },
    ...result.category ? [{ key: "category", header: "\u5546\u54C1\u5206\u7C7B", format: "text" }] : [],
    { key: "keyword", header: "\u641C\u7D22\u5173\u952E\u8BCD", format: "text" },
    { key: "modeLabel", header: "\u5546\u54C1\u8303\u56F4", format: "text" }
  ];
  return {
    fileName: `${searchOutputBaseName(result)}.csv`,
    columns,
    rows: items.map((item, index) => ({
      sequence: index + 1,
      skuId: item.skuId,
      title: item.title,
      price: item.price,
      jdPrice: item.jdPrice,
      originalPrice: item.originalPrice,
      salesText: item.salesText,
      goodRate: item.goodRate,
      shopName: item.shopName,
      shopId: item.shopId,
      venderId: item.venderId,
      selfSupport: item.selfSupport ? "\u662F" : "\u5426",
      isAd: item.isAd ? "\u662F" : "\u5426",
      sourcePage: item.sourcePage,
      mainImage: item.mainImage,
      itemUrl: item.itemUrl,
      keyword: result.keyword,
      ...result.category ? { category: result.category } : {},
      modeLabel: jdSearchModeLabel(result.mode)
    }))
  };
}
var JdSearchProductsEmptyError = class extends Error {
};
function selectedSearchItems(result, pages) {
  if (!pages) return result.items;
  const seen = /* @__PURE__ */ new Set();
  return result.apiPages.filter((page) => pages.includes(Math.ceil(page.page / 2))).flatMap((page) => page.items).filter((item) => {
    if (seen.has(item.skuId)) return false;
    seen.add(item.skuId);
    return true;
  });
}
function selectedPageNumbers(result, pages) {
  return pages ? pages.filter((page) => result.apiPages.some((snapshot) => Math.ceil(snapshot.page / 2) === page)) : Array.from({ length: result.collectedPages }, (_, index) => index + 1);
}
var jdSearchProductsCsv = createCollectionExport({
  source: jdSearchCollection,
  resourceId: "jd-search:products",
  artifactKey: (context) => [
    context.scopeKey,
    context.exportVariant === "market-opportunity" ? "market-opportunity-products" : "products",
    ...context.pages ? [`pages:${context.pages.join(",")}`] : []
  ].join(":"),
  build: ({ context, dataset }) => {
    const items = selectedSearchItems(dataset, context.pages);
    if (items.length === 0) throw new JdSearchProductsEmptyError();
    const outputItems = context.productLimit ? items.slice(0, context.productLimit) : items;
    context.onBeforeSave(outputItems.length);
    return {
      path: searchOutputGroup(dataset),
      tables: [productsTable(dataset, outputItems)],
      resourceCacheMetadata: {
        keyword: dataset.keyword,
        ...dataset.category ? { category: dataset.category } : {},
        ...dataset.mode ? { mode: dataset.mode, modeLabel: jdSearchModeLabel(dataset.mode) } : {},
        sort: dataset.sort,
        sortLabel: jdSearchSortLabel(dataset.sort),
        maxPages: dataset.requestedPages,
        pages: selectedPageNumbers(dataset, context.pages).join(","),
        ...context.productLimit ? { productLimit: context.productLimit } : {},
        count: outputItems.length
      }
    };
  }
});
function jdSearchProgressTrace(progress) {
  return [
    `page=${progress.apiPage}`,
    `cache=${progress.cacheStatus}`,
    `expected=${progress.requestStart}`,
    `cached=${progress.cachedRequestStart ?? "-"}`,
    `delay=${progress.delayMs}`,
    `adv=${progress.advCount}`,
    `repeat=${progress.repeatCount}`
  ].join(":");
}
async function exportProducts(context) {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  const options = exportOptions(context);
  if (!options) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u8BF7\u91CD\u65B0\u6253\u5F00\u8981\u91C7\u96C6\u7684\u4EAC\u4E1C\u5546\u54C1\u5217\u8868" };
  }
  const cacheTrace = [];
  const runInput = jdSearchCollectionRunInput(context, options, (progress) => {
    const { apiPage, totalApiPages, sourcePage, itemCount } = progress;
    cacheTrace.push(jdSearchProgressTrace(progress));
    const percent = 12 + Math.round(apiPage / Math.max(1, totalApiPages) * 70);
    (0, import_plugins10.updateActionStatus)({
      phase: "running",
      progress: percent,
      message: `\u6B63\u5728\u6574\u7406\u7B2C ${sourcePage}/${runInput.target} \u9875\uFF0C\u5DF2\u53D6\u5F97 ${itemCount} \u4E2A\u53BB\u91CD\u5546\u54C1`
    });
  });
  const targetPages = runInput.target;
  (0, import_plugins10.updateActionStatus)({
    phase: "running",
    progress: 12,
    message: `\u6B63\u5728\u6309${searchModeSortLabel(options.mode, options.sort)}\u6574\u7406\u524D ${targetPages} \u9875\u5546\u54C1`
  });
  const logCacheTrace = (outcome) => {
    console.log([
      "[jd-search export cache]",
      `tab=${context.tabId ?? "-"}`,
      `mode=${options.mode || "all"}`,
      `outcome=${outcome}`,
      `visiblePages=${targetPages}`,
      `trace=${cacheTrace.join("|") || "-"}`
    ].join(" "));
  };
  let exported;
  try {
    exported = await jdSearchProductsCsv.run({
      context: {
        ...runInput.context,
        productLimit: options.productLimit,
        ...options.pages ? { pages: options.pages } : {},
        exportVariant: context.actionId === "prepare-market-opportunity-products" ? "market-opportunity" : "default",
        onBeforeSave: (itemCount) => (0, import_plugins10.updateActionStatus)({
          phase: "running",
          progress: 90,
          message: `\u5DF2\u53D6\u5F97 ${itemCount} \u4E2A\u5546\u54C1\uFF0C\u6B63\u5728\u4FDD\u5B58 CSV`
        })
      },
      target: runInput.target
    });
  } catch (error) {
    logCacheTrace("error");
    if (error instanceof JdSearchProductsEmptyError) {
      return { status: "error", runId, errorCode: "NO_RESULTS", message: "\u5F53\u524D\u8303\u56F4\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u5546\u54C1" };
    }
    return {
      status: "error",
      runId,
      errorCode: "JD_SEARCH_API_FAILED",
      message: searchReadErrorMessage(error)
    };
  }
  logCacheTrace("done");
  const result = exported.dataset;
  const items = selectedSearchItems(result, options.pages);
  const outputItems = options.productLimit ? items.slice(0, options.productLimit) : items;
  if (!exported.ok || exported.saved.length === 0) {
    return {
      status: "error",
      runId,
      errorCode: "CSV_SAVE_FAILED",
      message: exported.message || "\u4EAC\u4E1C\u5546\u54C1 CSV \u4FDD\u5B58\u5931\u8D25"
    };
  }
  recordJdSearchActionCollection({
    context,
    keyword: result.keyword,
    ...result.category ? { category: result.category } : {},
    mode: result.mode,
    sort: result.sort,
    area: options.area,
    filterKey: options.filterKey,
    collectedPages: result.collectedPages,
    apiPages: result.apiPages
  });
  return {
    status: "done",
    runId,
    progress: 100,
    count: outputItems.length,
    collectedCount: outputItems.length,
    outputFiles: exported.saved.map((item) => item.path),
    fileIds: exported.saved.map((item) => item.fileId),
    dataDir: exported.dataDir,
    message: `\u5DF2\u6309${searchModeSortLabel(result.mode, result.sort)}\u8BFB\u53D6 ${selectedPageNumbers(result, options.pages).length} \u9875\uFF0C\u5BFC\u51FA ${outputItems.length} \u4E2A\u53BB\u91CD\u5546\u54C1`,
    context: {
      keyword: result.keyword,
      ...result.category ? { category: result.category } : {},
      mode: result.mode,
      modeLabel: jdSearchModeLabel(result.mode),
      sort: result.sort,
      sortLabel: jdSearchSortLabel(result.sort),
      collectedPages: result.collectedPages,
      ...options.pages ? { selectedPages: selectedPageNumbers(result, options.pages) } : {},
      pageCount: result.pageCount,
      resultCount: result.resultCount
    }
  };
}
async function downloadImages(context, kind) {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  const options = exportOptions(context);
  if (!options) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u8BF7\u91CD\u65B0\u6253\u5F00\u8981\u91C7\u96C6\u7684\u4EAC\u4E1C\u5546\u54C1\u5217\u8868" };
  }
  const label = imageKindLabel(kind);
  const runInput = jdSearchCollectionRunInput(
    context,
    options,
    ({ apiPage, totalApiPages, sourcePage, itemCount }) => {
      (0, import_plugins10.updateActionStatus)({
        phase: "running",
        progress: 12 + Math.round(apiPage / Math.max(1, totalApiPages) * 68),
        message: `\u6B63\u5728\u51C6\u5907\u7B2C ${sourcePage}/${runInput.target} \u9875\uFF0C\u5DF2\u53D6\u5F97 ${itemCount} \u4E2A\u53BB\u91CD\u5546\u54C1`
      });
    }
  );
  (0, import_plugins10.updateActionStatus)({
    phase: "running",
    progress: 12,
    message: `\u6B63\u5728\u6309${searchModeSortLabel(options.mode, options.sort)}\u6574\u7406\u524D ${runInput.target} \u9875${label}`
  });
  let result;
  try {
    result = await jdSearchCollection.run(runInput);
  } catch (error) {
    return {
      status: "error",
      runId,
      errorCode: "JD_SEARCH_API_FAILED",
      message: searchReadErrorMessage(error)
    };
  }
  recordJdSearchActionCollection({
    context,
    keyword: result.keyword,
    ...result.category ? { category: result.category } : {},
    mode: result.mode,
    sort: result.sort,
    area: options.area,
    filterKey: options.filterKey,
    collectedPages: result.collectedPages,
    apiPages: result.apiPages
  });
  const candidates = selectedSearchItems(result, options.pages).filter((item) => kind !== "promoted-images" || item.isAd).map((item) => ({ item, url: normalizeJdSearchImageUrl(item.mainImage) })).filter((entry) => Boolean(entry.url)).slice(0, kind === "main-images" && options.mainImageLimit ? options.mainImageLimit : void 0);
  if (candidates.length === 0) {
    return {
      status: "error",
      runId,
      errorCode: "JD_SEARCH_IMAGES_EMPTY",
      message: kind === "promoted-images" ? "\u5F53\u524D\u8303\u56F4\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u63A8\u5E7F\u8F66\u56FE" : "\u5F53\u524D\u8303\u56F4\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u5546\u54C1\u4E3B\u56FE"
    };
  }
  (0, import_plugins10.updateActionStatus)({
    phase: "running",
    progress: 86,
    message: `\u5DF2\u53D6\u5F97 ${candidates.length} \u5F20${label}\uFF0C\u6B63\u5728\u4E0B\u8F7D\u4FDD\u5B58`
  });
  const imageItems = candidates.map(({ item, url }, index) => ({
    url,
    fileName: safeWorkspaceSegment(item.skuId, `${label}_${index + 1}`),
    title: item.title,
    referer: result.category ? "https://list.jd.com/" : "https://search.jd.com/"
  }));
  const resourceCacheMetadata = {
    keyword: result.keyword,
    ...result.category ? { category: result.category } : {},
    ...result.mode ? { mode: result.mode, modeLabel: jdSearchModeLabel(result.mode) } : {},
    sort: result.sort,
    sortLabel: jdSearchSortLabel(result.sort),
    kind,
    maxPages: result.requestedPages,
    pages: selectedPageNumbers(result, options.pages).join(","),
    ...options.productLimit ? { productLimit: options.productLimit } : {},
    ...options.mainImageLimit ? { mainImageLimit: options.mainImageLimit } : {},
    ...options.mainImageMode === "grid" ? {
      mainImageMode: options.mainImageMode,
      gridColumns: options.grid?.columns ?? null,
      gridCellSize: options.grid?.cellSize ?? null,
      preserveProductOrder: options.preserveProductOrder
    } : {},
    count: candidates.length
  };
  const saved = kind === "main-images" && options.mainImageMode === "grid" ? await (0, import_plugins10.saveImages)({
    mode: "grid",
    path: `${searchOutputGroup(result)}/${imageKindSubdir(kind)}`,
    fileName: `${searchOutputBaseName(result)}_\u5546\u54C1\u4E3B\u56FE\u62FC\u56FE.jpg`,
    grid: options.grid,
    items: imageItems,
    resourceCacheMetadata
  }) : await (0, import_plugins10.saveImages)({
    mode: "files",
    path: `${searchOutputGroup(result)}/${imageKindSubdir(kind)}`,
    items: imageItems,
    resourceCacheMetadata
  });
  if (!saved.ok || saved.saved.length === 0) {
    return {
      status: "error",
      runId,
      errorCode: "JD_SEARCH_IMAGE_DOWNLOAD_EMPTY",
      message: saved.message || `${label}\u4E0B\u8F7D\u5931\u8D25`,
      context: {
        keyword: result.keyword,
        ...result.category ? { category: result.category } : {},
        mode: result.mode,
        sort: result.sort,
        kind,
        failed: saved.failed.length
      }
    };
  }
  const outputCount = kind === "main-images" && options.mainImageMode === "grid" ? Math.max(0, candidates.length - saved.failed.length) : saved.saved.length;
  return {
    status: "done",
    runId,
    progress: 100,
    count: outputCount,
    collectedCount: outputCount,
    outputFiles: saved.saved.map((item) => item.path),
    fileIds: saved.saved.map((item) => item.fileId).filter((fileId) => Boolean(fileId)),
    dataDir: saved.dataDir,
    message: kind === "main-images" && options.mainImageMode === "grid" ? `\u5DF2\u6309${searchModeSortLabel(result.mode, result.sort)}\u8BFB\u53D6 ${result.collectedPages} \u9875\uFF0C\u5408\u6210\u5305\u542B ${outputCount} \u4E2A\u5546\u54C1\u7684\u4E3B\u56FE\u62FC\u56FE` : `\u5DF2\u6309${searchModeSortLabel(result.mode, result.sort)}\u8BFB\u53D6 ${selectedPageNumbers(result, options.pages).length} \u9875\uFF0C\u4E0B\u8F7D ${outputCount} \u5F20${label}`,
    context: {
      keyword: result.keyword,
      ...result.category ? { category: result.category } : {},
      mode: result.mode,
      modeLabel: jdSearchModeLabel(result.mode),
      sort: result.sort,
      sortLabel: jdSearchSortLabel(result.sort),
      kind,
      collectedPages: result.collectedPages,
      ...options.pages ? { selectedPages: selectedPageNumbers(result, options.pages) } : {},
      failed: saved.failed.length
    }
  };
}
var runJdSearchAction = async (context) => {
  if (context.capability === JD_SEARCH_EXPORT_PRODUCTS_CAPABILITY) {
    const result = await exportProducts(context);
    const message = cleanString5(record9(context.payload)?.selectionMessage);
    return message ? { ...result, message: `${message}${result.message ?? ""}` } : result;
  }
  const imageKind = imageKindForCapability(context.capability);
  if (imageKind) {
    const result = await downloadImages(context, imageKind);
    const message = cleanString5(record9(context.payload)?.selectionMessage);
    return message ? { ...result, message: `${message}${result.message ?? ""}` } : result;
  }
  return {
    status: "error",
    runId: `jd-search-unsupported:${context.capability}:${Date.now()}`,
    errorCode: "ACTION_NOT_SUPPORTED",
    message: "\u4E0D\u652F\u6301\u7684\u4EAC\u4E1C\u641C\u7D22\u52A8\u4F5C"
  };
};

// packages/jd/jd/search/automation.ts
function jdSearchAutomationPages(input) {
  if (input !== void 0 && (!input || typeof input !== "object" || Array.isArray(input))) jdAutomationError("\u641C\u7D22\u53C2\u6570\u5FC5\u987B\u662F\u5BF9\u8C61");
  const raw = input ?? {};
  if (Object.keys(raw).some((key2) => !["startPage", "endPage", "pages"].includes(key2))) jdAutomationError("\u641C\u7D22\u53C2\u6570\u65E0\u6548");
  const integer = (value, fallback) => {
    if (value === void 0) return fallback;
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) jdAutomationError("\u9875\u7801\u548C\u9875\u6570\u5FC5\u987B\u662F\u6B63\u6574\u6570");
    return value;
  };
  const start = integer(raw.startPage, 1);
  if (raw.endPage !== void 0 && raw.pages !== void 0) jdAutomationError("\u7ED3\u675F\u9875\u548C\u9875\u6570\u4E0D\u80FD\u540C\u65F6\u6307\u5B9A");
  const all = raw.pages === "all";
  const count = all ? 4 : integer(raw.pages, 1);
  const end = integer(raw.endPage, start + count - 1);
  if (!Number.isSafeInteger(end) || end < start) jdAutomationError("\u7ED3\u675F\u9875\u5FC5\u987B\u4E0D\u5C0F\u4E8E\u5F00\u59CB\u9875");
  const length = Math.min(8, end - start + 1);
  if (start + length - 1 > 50) jdAutomationError("\u4EAC\u4E1C\u641C\u7D22\u5F53\u524D\u6700\u591A\u652F\u6301\u5230\u7B2C50\u9875");
  return {
    pages: Array.from({ length }, (_, index) => start + index),
    message: all ? "\u4E0D\u63D0\u4F9B\u5168\u90E8\u641C\u7D22\u7ED3\u679C\uFF0C\u672C\u6B21\u63094\u9875\u83B7\u53D6\u3002" : end - start + 1 > 8 ? "\u5355\u6B21\u6700\u591A\u83B7\u53D68\u9875\uFF0C\u672C\u6B21\u5DF2\u63098\u9875\u5904\u7406\u3002" : void 0
  };
}
function prepareJdSearchAutomation(capability) {
  return async (context) => {
    if (!matchJdSearch(context)) jdAutomationError("\u8BF7\u63D0\u4F9B\u4EAC\u4E1C\u5546\u54C1\u641C\u7D22\u9875\u94FE\u63A5");
    const selection = jdSearchAutomationPages(context.input);
    const category = jdSearchCategoryFromUrl(context.url);
    const keyword = jdSearchKeywordFromUrl(context.url);
    if (!category && !keyword) jdAutomationError("\u8BF7\u63D0\u4F9B\u641C\u7D22\u5173\u952E\u8BCD\u6216\u6709\u6548\u5206\u7C7B\u94FE\u63A5");
    const data = await waitForJdAutomationData(context, {
      extract: JD_SEARCH_PROBE_JS,
      select: (raw, url) => {
        if (!isJdSearchUrl(url) || jdSearchCategoryFromUrl(url) !== category || jdSearchKeywordFromUrl(url) !== keyword) {
          jdAutomationError("\u5F53\u524D\u641C\u7D22\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6", "JD_SEARCH_CHANGED");
        }
        const current = normalizeJdSearchData(raw);
        if (current.mode === "shop") jdAutomationError("\u5E97\u94FA\u641C\u7D22\u7ED3\u679C\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u5546\u54C1", "RESOURCE_UNAVAILABLE");
        if ((current.category ?? "") !== category || !category && current.keyword !== keyword || !current.items.length) return null;
        return seedJdSearchObservationData(context, current);
      },
      message: "\u5546\u54C1\u5217\u8868\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u786E\u8BA4\u641C\u7D22\u7ED3\u679C\u3001\u767B\u5F55\u53CA\u9A8C\u8BC1\u72B6\u6001\u540E\u91CD\u8BD5"
    });
    const invocation = jdResourceInvocation(buildJdSearchResult({ data, url: context.url }), capability, {
      pages: selection.pages,
      maxPages: Math.max(...selection.pages),
      selectionMessage: selection.message
    });
    if (selection.pages.join(",") !== "1,2,3,4") {
      const cache = invocation.cache.resourceCache;
      cache.sourceIdentity = `pages:${selection.pages.join(",")}:${cache.sourceIdentity}`;
    }
    return invocation;
  };
}

// packages/jd/jd/search/index.ts
var jdSearchPage = {
  id: "builtin:jd-search",
  match: matchJdSearch,
  automationActions: Object.fromEntries([
    JD_SEARCH_EXPORT_PRODUCTS_CAPABILITY,
    JD_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY,
    JD_SEARCH_DOWNLOAD_PROMOTED_IMAGES_CAPABILITY
  ].map((capability) => [capability, prepareJdSearchAutomation(capability)])),
  actions: {
    [JD_SEARCH_EXPORT_PRODUCTS_CAPABILITY]: runJdSearchAction,
    [JD_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY]: runJdSearchAction,
    [JD_SEARCH_DOWNLOAD_PROMOTED_IMAGES_CAPABILITY]: runJdSearchAction
  },
  observations: () => jdSearchObservations,
  observe: observeJdSearch,
  async extract(context) {
    let data = normalizeJdSearchData(await context.eval(JD_SEARCH_PROBE_JS));
    if (data.items.length === 0 || !data.coverImage || !data.priceRanges?.length) {
      await context.sleep(600);
      const stillCurrent = await context.eval("location.href").catch(() => "");
      if (stillCurrent !== context.url) return null;
      data = normalizeJdSearchData(await context.eval(JD_SEARCH_PROBE_JS));
    }
    data = seedJdSearchObservationData(context, data);
    return buildJdSearchResult({
      data,
      url: context.url,
      title: context.title
    });
  }
};

// packages/jd/jd/shop/actions.ts
var JD_SHOP_EXPORT_PROFILE_CAPABILITY = "jd.shop.exportProfile";
var JD_SHOP_EXPORT_PRODUCTS_CAPABILITY = "jd.shop.exportProducts";
var JD_SHOP_CANCEL_PRODUCTS_CAPABILITY = "jd.shop.cancelProducts";

// packages/jd/jd/shop/action-handler.ts
var import_plugins12 = require("@dabi/plugins");

// packages/jd/jd/shop/normalize.ts
function record10(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text2(value, max = 2048) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function absoluteUrl(value, baseUrl) {
  const raw = text2(value, 16384);
  if (!raw) return "";
  try {
    const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw, baseUrl);
    return /^https?:$/u.test(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
function numberOrNull2(value) {
  if (value == null || value === "") return null;
  const normalized = String(value).replace(/[^\d.-]/gu, "");
  if (!normalized || !/\d/u.test(normalized)) return null;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}
function loadedProducts(value, pageSize, pageUrl) {
  if (!Array.isArray(value)) return [];
  const result = [];
  const seen = /* @__PURE__ */ new Set();
  for (const [index, entry] of value.entries()) {
    const item = record10(entry);
    const skuId = text2(item?.skuId ?? item?.wareId, 128);
    const title = text2(item?.title ?? item?.wname ?? item?.name, 1024);
    if (!/^\d{5,}$/u.test(skuId) || !title || seen.has(skuId)) continue;
    seen.add(skuId);
    const sourcePageValue = Math.floor(Number(item?.sourcePage ?? item?.pageIdx));
    const sourcePage = Number.isFinite(sourcePageValue) && sourcePageValue > 0 ? sourcePageValue : Math.floor(index / Math.max(1, pageSize)) + 1;
    const itemUrl = absoluteUrl(
      item?.itemUrl ?? item?.storeWareDetailUrl ?? `https://item.jd.com/${skuId}.html`,
      pageUrl
    ) || `https://item.jd.com/${skuId}.html`;
    const mainImage = absoluteUrl(
      item?.mainImage ?? item?.squareImageUrl ?? item?.imageurl ?? item?.imageUrl,
      pageUrl
    );
    result.push({
      skuId,
      ...text2(item?.priceToken, 256) ? { priceToken: text2(item?.priceToken, 256) } : {},
      title,
      ...mainImage ? { mainImage } : {},
      price: numberOrNull2(item?.price),
      jdPrice: numberOrNull2(item?.jdPrice),
      originalPrice: numberOrNull2(item?.originalPrice),
      itemUrl,
      sourcePage
    });
  }
  return result;
}
function filters(value) {
  if (!Array.isArray(value)) return [];
  const result = [];
  const seen = /* @__PURE__ */ new Set();
  for (const entry of value) {
    const item = record10(entry);
    const key2 = text2(item?.key, 256);
    const label = text2(item?.label, 128).replace(/[：:]$/u, "");
    const filterValue = text2(item?.value, 512);
    if (!key2 || !label || !filterValue || seen.has(key2)) continue;
    seen.add(key2);
    result.push({ key: key2, label, value: filterValue });
  }
  return result.slice(0, 32);
}
function normalizedTitle(value) {
  return text2(value, 500).replace(/^店内搜索/u, "").replace(/^首页[-_—|]*/u, "").replace(/\s*[-_—|]\s*京东.*$/u, "").trim();
}
function jdShopSortLabel(orderByValue, directionValue, fallbackValue) {
  const orderBy = text2(orderByValue, 32) || "0";
  const direction = text2(directionValue, 8) === "0" ? "0" : "1";
  const baseLabels = {
    "0": "\u7EFC\u5408\u6392\u5E8F",
    "1": "\u65B0\u54C1",
    "2": "\u8BC4\u8BBA\u6570",
    "4": "\u4EF7\u683C",
    "5": "\u9500\u91CF"
  };
  const fallbackLabel = text2(fallbackValue, 128).replace(/[升降]序$/u, "");
  const baseLabel = fallbackLabel || baseLabels[orderBy] || `\u672A\u77E5\u6392\u5E8F\uFF08orderBy=${orderBy}\uFF09`;
  return orderBy === "0" ? baseLabel : `${baseLabel}${direction === "0" ? "\u5347\u5E8F" : "\u964D\u5E8F"}`;
}
function normalizeJdShopData(value, fallback) {
  const raw = record10(value);
  if (!raw) return null;
  const shopId = text2(raw.shopId, 128);
  const shopName = normalizedTitle(raw.shopName) || normalizedTitle(fallback.title);
  const shopUrl = absoluteUrl(raw.shopUrl || fallback.url, fallback.url);
  if (!shopId || !shopName || !shopUrl || shopName === "\u4EAC\u4E1C") return null;
  const currentPage = Math.floor(Number(raw.currentPage));
  const pageSize = Math.floor(Number(raw.pageSize));
  const pageCount = Math.floor(Number(raw.pageCount));
  const totalProducts = raw.totalProducts == null ? null : Math.floor(Number(raw.totalProducts));
  const normalizedFilters = filters(raw.filters);
  const collectionMode = raw.collectionMode === "whx-scroll-page" ? "whx-scroll-page" : "module-html-page";
  const normalizedPageSize = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : collectionMode === "whx-scroll-page" ? 30 : 60;
  const normalizedLoadedProducts = loadedProducts(raw.loadedProducts, normalizedPageSize, shopUrl);
  const orderBy = text2(raw.orderBy, 32) || "0";
  const direction = text2(raw.direction, 8) === "0" ? "0" : "1";
  const categoryId = text2(raw.categoryId, 128);
  const productScopeKey = text2(raw.productScopeKey, 4096) || JSON.stringify({
    shopId,
    categoryId: categoryId || "0",
    pageSize: normalizedPageSize,
    ...collectionMode === "whx-scroll-page" ? { collectionMode } : {},
    orderBy,
    direction,
    filters: normalizedFilters.map((filter2) => [filter2.key, filter2.value])
  });
  return {
    shopId,
    ...text2(raw.venderId, 128) ? { venderId: text2(raw.venderId, 128) } : {},
    shopName,
    shopUrl,
    selfSupport: raw.selfSupport === true || /京东自营/u.test(shopName),
    pageType: raw.pageType === "products" || collectionMode === "whx-scroll-page" ? "products" : "home",
    collectionMode,
    currentPage: Number.isFinite(currentPage) && currentPage > 0 ? currentPage : 1,
    pageSize: normalizedPageSize,
    pageCount: Number.isFinite(pageCount) && pageCount > 0 ? pageCount : 1,
    totalProducts: totalProducts != null && Number.isFinite(totalProducts) && totalProducts >= 0 ? totalProducts : null,
    ...raw.hasNext === true || raw.hasNext === false ? { hasNext: raw.hasNext } : {},
    loadedProducts: normalizedLoadedProducts,
    ...categoryId ? { categoryId } : {},
    ...text2(raw.categoryName, 256) ? { categoryName: text2(raw.categoryName, 256) } : {},
    orderBy,
    direction,
    sortLabel: jdShopSortLabel(orderBy, direction, raw.sortLabel),
    filters: normalizedFilters,
    productScopeKey
  };
}

// packages/jd/jd/shop/passive-observation.ts
var import_node_buffer3 = require("node:buffer");

// packages/jd/jd/shop/probe.ts
var JD_SHOP_SCROLL_SNAPSHOT_FACTORY_JS = String.raw`() => {
  const clean = (value) => value == null ? '' : String(value).replace(/\s+/g, ' ').trim();
  const root = typeof window === 'undefined' ? globalThis : window;
  const absoluteUrl = (value) => {
    const raw = clean(value);
    if (!raw || raw.startsWith('javascript:') || raw.startsWith('data:')) return '';
    if (raw.startsWith('//')) return 'https:' + raw;
    try { return new URL(raw, location.href).href; } catch (_) { return ''; }
  };
  const object = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  const numberOrNull = (value) => {
    if (value == null || value === '') return null;
    const normalized = String(value).replace(/[^\d.-]/g, '');
    if (!normalized || !/\d/.test(normalized)) return null;
    const number = Number(normalized);
    return Number.isFinite(number) ? number : null;
  };
  const pageConfigCandidates = [
    root.params,
    root.nodePageData,
    root.PAGE_DATA,
    root.PAGE_DATA && root.PAGE_DATA.businessData,
  ].filter(Boolean);
  let forceToCategoryPage = '';
  let pagePrototypeId = '';
  for (const candidate of pageConfigCandidates) {
    forceToCategoryPage = forceToCategoryPage || clean(candidate.forceToCategoryPage);
    pagePrototypeId = pagePrototypeId || clean(candidate.pagePrototypeId);
  }
  if (!forceToCategoryPage) {
    for (const script of Array.from(document.scripts || document.querySelectorAll('script'))) {
      const source = String(script.textContent || '');
      if (!source.includes('forceToCategoryPage')) continue;
      const forceMatch = source.match(/["']?forceToCategoryPage["']?\s*:\s*["']?(\d+)/);
      const prototypeMatch = source.match(/["']?pagePrototypeId["']?\s*:\s*["']?(\d+)/);
      forceToCategoryPage = forceMatch ? forceMatch[1] : '';
      pagePrototypeId = pagePrototypeId || (prototypeMatch ? prototypeMatch[1] : '');
      if (forceToCategoryPage) break;
    }
  }
  const resourceNames = (performance.getEntriesByType?.('resource') || [])
    .map((entry) => clean(entry && entry.name));
  const classifyRuntimeLoaded = resourceNames.some((name) => name.includes('shop-react-pc-classify1'));
  const productRoot = document.querySelector('.J_ProductWrapper, [class~="J_ProductWrapper"]');
  const cardNodes = Array.from(document.querySelectorAll('[data-skuid]'))
    .filter((node) => /^\d{5,}$/.test(clean(node.getAttribute('data-skuid'))));
  const indexPath = /^\/index-\d+\.html$/.test(location.pathname);
  const detected = indexPath
    && forceToCategoryPage === '1'
    && Boolean(productRoot || cardNodes.length || classifyRuntimeLoaded);

  const findWareData = (node) => {
    const keys = Object.keys(node || {});
    const fiberKey = keys.find((key) => key.startsWith('__reactFiber$'));
    let fiber = fiberKey ? node[fiberKey] : null;
    for (let depth = 0; fiber && depth < 18; depth += 1, fiber = fiber.return) {
      const props = object(fiber.memoizedProps) || object(fiber.pendingProps);
      const candidates = [props && props.data, props && props.item, props && props.wareInfo, props];
      for (const candidateValue of candidates) {
        const candidate = object(candidateValue);
        const skuId = clean(candidate && (candidate.wareId ?? candidate.skuId));
        if (/^\d{5,}$/.test(skuId)) return candidate;
      }
    }
    return null;
  };
  const fallbackTitle = (node) => {
    const titled = Array.from(node.querySelectorAll('[title],img[alt]'))
      .map((item) => clean(item.getAttribute('title') || item.getAttribute('alt')))
      .find((value) => value.length >= 4 && value.length <= 256);
    if (titled) return titled;
    const lines = String(node.innerText || node.textContent || '').split(/[\n\r]+/)
      .map(clean)
      .filter((value) => value.length >= 4 && value.length <= 256)
      .filter((value) => !/^(?:[¥￥]?\s*[\d,.]+|已售|销量|评价|好评|加入购物车)/.test(value));
    return lines.sort((left, right) => right.length - left.length)[0] || '';
  };
  const items = [];
  const seen = new Set();
  for (const [index, node] of cardNodes.entries()) {
    const data = findWareData(node) || {};
    const skuId = clean(data.wareId ?? data.skuId ?? node.getAttribute('data-skuid'));
    if (!/^\d{5,}$/.test(skuId) || seen.has(skuId)) continue;
    const priceInfo = object(object(data.skVersionInfo)?.priceInfo) || object(data.priceInfo) || {};
    const title = clean(data.wname ?? data.title ?? data.name ?? data.productName ?? fallbackTitle(node));
    if (!title) continue;
    seen.add(skuId);
    const image = node.querySelector('img');
    const mainImage = absoluteUrl(
      data.squareImageUrl ?? data.imageurl ?? data.imageUrl
      ?? image?.getAttribute('src') ?? image?.getAttribute('data-src'),
    );
    const textPriceMatch = String(node.innerText || node.textContent || '').match(/[¥￥]\s*([\d,.]+)/);
    const jdPrice = numberOrNull(priceInfo.jdPrice ?? data.jdPrice ?? (textPriceMatch && textPriceMatch[1]));
    const finalPrice = numberOrNull(priceInfo.finalPrice ?? priceInfo.price ?? data.price);
    const originalPrice = numberOrNull(
      priceInfo.originalPrice ?? priceInfo.originPrice ?? priceInfo.marketPrice ?? data.originalPrice,
    );
    const sourcePageValue = Math.floor(Number(data.pageIdx));
    items.push({
      skuId,
      title,
      mainImage,
      price: finalPrice == null ? jdPrice : finalPrice,
      jdPrice,
      originalPrice,
      itemUrl: absoluteUrl(data.storeWareDetailUrl) || 'https://item.jd.com/' + skuId + '.html',
      sourcePage: Number.isFinite(sourcePageValue) && sourcePageValue > 0
        ? sourcePageValue
        : Math.floor(index / 30) + 1,
    });
  }
  const compactBodyText = clean(document.body?.innerText || document.body?.textContent).replace(/\s+/g, '');
  const pageSize = 30;
  const currentPage = Math.max(1, ...items.map((item) => item.sourcePage || 1), Math.ceil(items.length / pageSize));
  const explicitEnd = /(?:已经浏览完了|没有更多商品|暂无更多商品|全部加载完成)/.test(compactBodyText);
  const scrollingElement = document.scrollingElement || document.documentElement || document.body;
  const scrollTop = Number(scrollingElement?.scrollTop || root.scrollY || 0);
  const scrollHeight = Number(scrollingElement?.scrollHeight || document.body?.scrollHeight || 0);
  const viewportHeight = Number(root.innerHeight || document.documentElement?.clientHeight || 0);
  const remainingScroll = Math.max(0, scrollHeight - scrollTop - viewportHeight);
  return {
    detected,
    forceToCategoryPage,
    pagePrototypeId,
    loadedProducts: items,
    currentPage,
    pageSize,
    pageCount: currentPage,
    totalProducts: null,
    explicitEnd,
    hasNext: explicitEnd ? false : items.length > 0 ? true : undefined,
    scrollTop,
    scrollHeight,
    viewportHeight,
    remainingScroll,
  };
}`;
var JD_SHOP_SCROLL_SNAPSHOT_JS = `(${JD_SHOP_SCROLL_SNAPSHOT_FACTORY_JS})()`;
var JD_SHOP_PROBE_JS = String.raw`(() => {
  const clean = (value) => value == null ? '' : String(value).replace(/\s+/g, ' ').trim();
  const absoluteUrl = (value) => {
    const raw = clean(value);
    if (!raw || raw.startsWith('javascript:') || raw.startsWith('data:')) return '';
    if (raw.startsWith('//')) return 'https:' + raw;
    try { return new URL(raw, location.href).href; } catch (_) { return ''; }
  };
  const decodeRepeated = (value) => {
    let current = clean(value);
    for (let index = 0; index < 3; index += 1) {
      try {
        const decoded = decodeURIComponent(current.replace(/\+/g, ' '));
        if (decoded === current) break;
        current = decoded;
      } catch (_) { break; }
    }
    return clean(current);
  };
  const url = new URL(location.href);
  const path = url.pathname;
  const scrollSnapshot = (${JD_SHOP_SCROLL_SNAPSHOT_FACTORY_JS})();
  const scrollTemplate = scrollSnapshot.detected === true;
  const parseListRoute = (${parseJdShopListRoute.toString()});
  const listRoute = parseListRoute(path);
  const shortSearchPath = listRoute?.short === true;
  const pathShopId = listRoute?.shopId || (path.match(/^\/index-(\d+)\.html$/) || [])[1] || '';
  const shopId = clean(document.querySelector('#shop_id')?.value) || pathShopId;
  const venderId = clean(document.querySelector('#vender_id')?.value);
  const shopAnchors = Array.from(document.querySelectorAll('a[href*="/index-"]'))
    .map((anchor) => ({ anchor, text: clean(anchor.textContent || anchor.getAttribute('title')) }))
    .filter((item) => item.text && item.text.length <= 256 && !/^(?:京东首页|首页)$/.test(item.text));
  const shopAnchor = shopAnchors.find((item) => /(?:店|旗舰|专卖|专营)/.test(item.text)) || shopAnchors[0];
  const titleShopName = clean(document.title)
    .replace(/^店内搜索/, '')
    .replace(/^首页[-_—|]*/, '')
    .replace(/\s*[-_—|]\s*京东.*$/, '')
    .trim();
  const shopName = shopAnchor?.text || titleShopName;
  const moduleRequestUrls = performance.getEntriesByType('resource')
    .map((entry) => clean(entry && entry.name))
    .filter((name) => name.includes('functionId=moduleHtmlColor'));
  let moduleBody = {};
  try {
    const requestUrl = new URL(moduleRequestUrls[moduleRequestUrls.length - 1]);
    moduleBody = JSON.parse(requestUrl.searchParams.get('body') || '{}');
  } catch (_) {}
  const currentPageFromPath = Number(listRoute?.page) || 0;
  const currentPage = scrollTemplate
    ? Number(scrollSnapshot.currentPage) || 1
    : Number(moduleBody.pageNo) || currentPageFromPath || 1;
  const pageSize = scrollTemplate
    ? Number(scrollSnapshot.pageSize) || 30
    : Number(moduleBody.pageSize)
    || Number(listRoute?.pageSize)
    || 60;
  // 短格式分类页的 moduleHtmlColor 偶尔仍携带 categoryId=0，URL 第 2 段
  // 才是用户当前选择的真实分类；不能让陈旧接口参数覆盖页面分类。
  const pathCategoryId = clean(listRoute?.categoryId);
  const currentCategoryId = scrollTemplate
    ? clean(url.searchParams.get('cid')) || '0'
    : shortSearchPath
      ? pathCategoryId
      : clean(moduleBody.categoryId) || pathCategoryId;
  const categoryIdFromHref = (value) => {
    try {
      const candidate = new URL(value, location.href);
      return clean(parseListRoute(candidate.pathname)?.categoryId);
    } catch (_) {}
    return '';
  };
  const categoryAnchor = currentCategoryId && currentCategoryId !== '0'
    ? Array.from(document.querySelectorAll('a[href*="view_search-"]')).find((anchor) => (
        categoryIdFromHref(anchor.getAttribute('href')) === currentCategoryId
        && clean(anchor.textContent)
      ))
    : null;
  const titleCategoryName = shortSearchPath
    ? clean(document.title).replace(/\s*[-_—|]\s*.*$/, '').split(',')[0]
    : '';
  const categoryName = currentCategoryId && currentCategoryId !== '0'
    ? clean(categoryAnchor?.textContent) || titleCategoryName
    : '';
  const bodyText = clean(document.body?.innerText || document.body?.textContent);
  const totalMatch = bodyText.match(/共\s*([\d,]+)\s*(?:件商品|条记录)/);
  const totalProducts = scrollTemplate
    ? scrollSnapshot.totalProducts
    : totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : null;
  const pageLinks = Array.from(document.querySelectorAll('.jPage a[href]'))
    .map((anchor) => Number(clean(anchor.textContent)))
    .filter((value) => Number.isFinite(value) && value > 0);
  const pageCount = scrollTemplate
    ? Math.max(1, Number(scrollSnapshot.pageCount) || currentPage)
    : Math.max(
        currentPage,
        ...pageLinks,
        totalProducts != null && pageSize > 0 ? Math.ceil(totalProducts / pageSize) : 1,
      );
  const orderBy = clean(moduleBody.orderBy)
    || clean(listRoute?.orderBy)
    || '0';
  const direction = (
    clean(moduleBody.direction)
    || clean(listRoute?.direction)
  ) === '0' ? '0' : '1';
  const sortLabels = shortSearchPath
    ? { '0': '相关度', '1': '上架时间', '2': '好评度', '4': '价格', '5': '销量' }
    : { '0': '综合排序', '1': '新品', '2': '评论数', '4': '价格', '5': '销量' };
  const sortBaseLabel = sortLabels[orderBy]
    || clean(document.querySelector('.jTab a.current')?.textContent)
    || '综合排序';
  const sortLabel = orderBy === '0' ? sortBaseLabel : sortBaseLabel + (direction === '0' ? '升序' : '降序');
  const filters = [];
  const filterKeys = new Set();
  const addFilter = (key, label, value) => {
    const normalizedKey = clean(key);
    const normalizedLabel = clean(label).replace(/[：:]$/, '');
    const normalizedValue = clean(value);
    if (!normalizedKey || !normalizedLabel || !normalizedValue || filterKeys.has(normalizedKey)) return;
    filterKeys.add(normalizedKey);
    filters.push({ key: normalizedKey, label: normalizedLabel, value: normalizedValue });
  };
  const minPrice = Number(moduleBody.minPrice ?? listRoute?.minPrice);
  const maxPrice = Number(moduleBody.maxPrice ?? listRoute?.maxPrice);
  if ((Number.isFinite(minPrice) && minPrice > 0) || (Number.isFinite(maxPrice) && maxPrice > 0)) {
    addFilter('price', '价格', maxPrice > 0 ? String(Math.max(0, minPrice)) + '-' + String(maxPrice) : String(minPrice) + '以上');
  }
  const brand = decodeRepeated(url.searchParams.get('exp_brand'));
  if (brand) addFilter('brand', '品牌', brand);
  const activeAttrs = url.searchParams.getAll('ext_attr').map(decodeRepeated).filter(Boolean);
  for (const attr of activeAttrs) {
    let matched = null;
    for (const row of document.querySelectorAll('.jDimensionSelec dl')) {
      const label = clean(row.querySelector('dt')?.textContent).replace(/[：:]$/, '');
      for (const anchor of row.querySelectorAll('a[href]')) {
        try {
          const candidate = new URL(anchor.getAttribute('href'), location.href).searchParams.get('ext_attr');
          if (decodeRepeated(candidate) === attr) {
            matched = { label, value: clean(anchor.textContent) };
            break;
          }
        } catch (_) {}
      }
      if (matched) break;
    }
    addFilter('attr:' + attr, matched?.label || '属性', matched?.value || attr);
  }
  if (url.searchParams.get('isRedisstore') === '1') addFilter('stock', '库存', '仅显示有货');
  const keyword = listRoute?.advance
    ? decodeRepeated(url.searchParams.get('keyword'))
    : clean(document.querySelector('#newKeyword')?.value) || decodeRepeated(url.searchParams.get('keyword'));
  if (keyword && keyword !== '想要什么就输什么') addFilter('keyword', '关键词', keyword);
  const productScopeKey = JSON.stringify({
    shopId,
    categoryId: currentCategoryId || '0',
    pageSize: Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : 60,
    ...(scrollTemplate ? { collectionMode: 'whx-scroll-page' } : {}),
    orderBy,
    direction,
    filters: filters.map((item) => [item.key, item.value]),
  });
  return {
    shopId,
    venderId,
    shopName,
    shopUrl: location.href,
    selfSupport: /京东自营/.test(shopName),
    pageType: listRoute || scrollTemplate ? 'products' : 'home',
    collectionMode: scrollTemplate ? 'whx-scroll-page' : 'module-html-page',
    currentPage: Number.isFinite(currentPage) && currentPage > 0 ? Math.floor(currentPage) : 1,
    pageSize: Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : 60,
    pageCount: Number.isFinite(pageCount) && pageCount > 0 ? Math.floor(pageCount) : 1,
    totalProducts: Number.isFinite(totalProducts) && totalProducts >= 0 ? Math.floor(totalProducts) : null,
    ...(scrollTemplate && (scrollSnapshot.hasNext === true || scrollSnapshot.hasNext === false)
      ? { hasNext: scrollSnapshot.hasNext }
      : {}),
    loadedProducts: scrollTemplate && Array.isArray(scrollSnapshot.loadedProducts)
      ? scrollSnapshot.loadedProducts
      : [],
    categoryId: currentCategoryId || '0',
    categoryName,
    orderBy,
    direction,
    sortLabel,
    filters,
    productScopeKey,
  };
})()`;

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/symbols.js
var CHANGED = Symbol("changed");
var CLASS_LIST = Symbol("classList");
var CUSTOM_ELEMENTS = Symbol("CustomElements");
var CONTENT = Symbol("content");
var DATASET = Symbol("dataset");
var DOCTYPE = Symbol("doctype");
var DOM_PARSER = Symbol("DOMParser");
var END = Symbol("end");
var EVENT_TARGET = Symbol("EventTarget");
var GLOBALS = Symbol("globals");
var IMAGE = Symbol("image");
var MIME = Symbol("mime");
var MUTATION_OBSERVER = Symbol("MutationObserver");
var NEXT = Symbol("next");
var OWNER_ELEMENT = Symbol("ownerElement");
var PREV = Symbol("prev");
var PRIVATE = Symbol("private");
var SHEET = Symbol("sheet");
var START = Symbol("start");
var STYLE = Symbol("style");
var UPGRADE = Symbol("upgrade");
var VALUE = Symbol("value");

// node_modules/.pnpm/htmlparser2@10.1.0/node_modules/htmlparser2/dist/esm/index.js
var esm_exports3 = {};
__export(esm_exports3, {
  DefaultHandler: () => DomHandler,
  DomHandler: () => DomHandler,
  DomUtils: () => esm_exports2,
  ElementType: () => esm_exports,
  Parser: () => Parser,
  QuoteType: () => QuoteType,
  Tokenizer: () => Tokenizer,
  createDocumentStream: () => createDocumentStream,
  createDomStream: () => createDomStream,
  getFeed: () => getFeed,
  parseDOM: () => parseDOM,
  parseDocument: () => parseDocument,
  parseFeed: () => parseFeed
});

// node_modules/.pnpm/entities@7.0.1/node_modules/entities/dist/esm/decode-codepoint.js
var _a;
var decodeMap = /* @__PURE__ */ new Map([
  [0, 65533],
  // C1 Unicode control character reference replacements
  [128, 8364],
  [130, 8218],
  [131, 402],
  [132, 8222],
  [133, 8230],
  [134, 8224],
  [135, 8225],
  [136, 710],
  [137, 8240],
  [138, 352],
  [139, 8249],
  [140, 338],
  [142, 381],
  [145, 8216],
  [146, 8217],
  [147, 8220],
  [148, 8221],
  [149, 8226],
  [150, 8211],
  [151, 8212],
  [152, 732],
  [153, 8482],
  [154, 353],
  [155, 8250],
  [156, 339],
  [158, 382],
  [159, 376]
]);
var fromCodePoint = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, n/no-unsupported-features/es-builtins
  (_a = String.fromCodePoint) !== null && _a !== void 0 ? _a : (codePoint) => {
    let output = "";
    if (codePoint > 65535) {
      codePoint -= 65536;
      output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296);
      codePoint = 56320 | codePoint & 1023;
    }
    output += String.fromCharCode(codePoint);
    return output;
  }
);
function replaceCodePoint(codePoint) {
  var _a3;
  if (codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111) {
    return 65533;
  }
  return (_a3 = decodeMap.get(codePoint)) !== null && _a3 !== void 0 ? _a3 : codePoint;
}

// node_modules/.pnpm/entities@7.0.1/node_modules/entities/dist/esm/internal/decode-shared.js
function decodeBase64(input) {
  const binary = (
    // eslint-disable-next-line n/no-unsupported-features/node-builtins
    typeof atob === "function" ? (
      // Browser (and Node >=16)
      // eslint-disable-next-line n/no-unsupported-features/node-builtins
      atob(input)
    ) : (
      // Older Node versions (<16)
      // eslint-disable-next-line n/no-unsupported-features/node-builtins
      typeof Buffer.from === "function" ? (
        // eslint-disable-next-line n/no-unsupported-features/node-builtins
        Buffer.from(input, "base64").toString("binary")
      ) : (
        // eslint-disable-next-line unicorn/no-new-buffer, n/no-deprecated-api
        new Buffer(input, "base64").toString("binary")
      )
    )
  );
  const evenLength = binary.length & ~1;
  const out = new Uint16Array(evenLength / 2);
  for (let index = 0, outIndex = 0; index < evenLength; index += 2) {
    const lo = binary.charCodeAt(index);
    const hi = binary.charCodeAt(index + 1);
    out[outIndex++] = lo | hi << 8;
  }
  return out;
}

// node_modules/.pnpm/entities@7.0.1/node_modules/entities/dist/esm/generated/decode-data-html.js
var htmlDecodeTree = /* @__PURE__ */ decodeBase64("QR08ALkAAgH6AYsDNQR2BO0EPgXZBQEGLAbdBxMISQrvCmQLfQurDKQNLw4fD4YPpA+6D/IPAAAAAAAAAAAAAAAAKhBMEY8TmxUWF2EYLBkxGuAa3RsJHDscWR8YIC8jSCSIJcMl6ie3Ku8rEC0CLjoupS7kLgAIRU1hYmNmZ2xtbm9wcnN0dVQAWgBeAGUAaQBzAHcAfgCBAIQAhwCSAJoAoACsALMAbABpAGcAO4DGAMZAUAA7gCYAJkBjAHUAdABlADuAwQDBQHIiZXZlAAJhAAFpeW0AcgByAGMAO4DCAMJAEGRyAADgNdgE3XIAYQB2AGUAO4DAAMBA8CFoYZFj4SFjcgBhZAAAoFMqAAFncIsAjgBvAG4ABGFmAADgNdg43fAlbHlGdW5jdGlvbgCgYSBpAG4AZwA7gMUAxUAAAWNzpACoAHIAAOA12Jzc6SFnbgCgVCJpAGwAZABlADuAwwDDQG0AbAA7gMQAxEAABGFjZWZvcnN1xQDYANoA7QDxAPYA+QD8AAABY3LJAM8AayNzbGFzaAAAoBYidgHTANUAAKDnKmUAZAAAoAYjeQARZIABY3J0AOAA5QDrAGEidXNlAACgNSLuI291bGxpcwCgLCFhAJJjcgAA4DXYBd1wAGYAAOA12Dnd5SF2ZdhiYwDyAOoAbSJwZXEAAKBOIgAHSE9hY2RlZmhpbG9yc3UXARoBHwE6AVIBVQFiAWQBZgGCAakB6QHtAfIBYwB5ACdkUABZADuAqQCpQIABY3B5ACUBKAE1AfUhdGUGYWmg0iJ0KGFsRGlmZmVyZW50aWFsRAAAoEUhbCJleXMAAKAtIQACYWVpb0EBRAFKAU0B8iFvbgxhZABpAGwAO4DHAMdAcgBjAAhhbiJpbnQAAKAwIm8AdAAKYQABZG5ZAV0BaSJsbGEAuGB0I2VyRG90ALdg8gA5AWkAp2NyImNsZQAAAkRNUFRwAXQBeQF9AW8AdAAAoJkiaSJudXMAAKCWIuwhdXMAoJUiaSJtZXMAAKCXIm8AAAFjc4cBlAFrKndpc2VDb250b3VySW50ZWdyYWwAAKAyImUjQ3VybHkAAAFEUZwBpAFvJXVibGVRdW90ZQAAoB0gdSJvdGUAAKAZIAACbG5wdbABtgHNAdgBbwBuAGWgNyIAoHQqgAFnaXQAvAHBAcUB8iJ1ZW50AKBhIm4AdAAAoC8i7yV1ckludGVncmFsAKAuIgABZnLRAdMBAKACIe8iZHVjdACgECJuLnRlckNsb2Nrd2lzZUNvbnRvdXJJbnRlZ3JhbAAAoDMi7yFzcwCgLypjAHIAAOA12J7ccABDoNMiYQBwAACgTSKABURKU1phY2VmaW9zAAsCEgIVAhgCGwIsAjQCOQI9AnMCfwNvoEUh9CJyYWhkAKARKWMAeQACZGMAeQAFZGMAeQAPZIABZ3JzACECJQIoAuchZXIAoCEgcgAAoKEhaAB2AACg5CoAAWF5MAIzAvIhb24OYRRkbAB0oAciYQCUY3IAAOA12AfdAAFhZkECawIAAWNtRQJnAvIjaXRpY2FsAAJBREdUUAJUAl8CYwJjInV0ZQC0YG8AdAFZAloC2WJiJGxlQWN1dGUA3WJyImF2ZQBgYGkibGRlANxi7yFuZACgxCJmJWVyZW50aWFsRAAAoEYhcAR9AgAAAAAAAIECjgIAABoDZgAA4DXYO91EoagAhQKJAm8AdAAAoNwgcSJ1YWwAAKBQIuIhbGUAA0NETFJVVpkCqAK1Au8C/wIRA28AbgB0AG8AdQByAEkAbgB0AGUAZwByAGEA7ADEAW8AdAKvAgAAAACwAqhgbiNBcnJvdwAAoNMhAAFlb7kC0AJmAHQAgAFBUlQAwQLGAs0CciJyb3cAAKDQIekkZ2h0QXJyb3cAoNQhZQDlACsCbgBnAAABTFLWAugC5SFmdAABQVLcAuECciJyb3cAAKD4J+kkZ2h0QXJyb3cAoPon6SRnaHRBcnJvdwCg+SdpImdodAAAAUFU9gL7AnIicm93AACg0iFlAGUAAKCoInAAQQIGAwAAAAALA3Iicm93AACg0SFvJHduQXJyb3cAAKDVIWUlcnRpY2FsQmFyAACgJSJuAAADQUJMUlRhJAM2AzoDWgNxA3oDciJyb3cAAKGTIUJVLAMwA2EAcgAAoBMpcCNBcnJvdwAAoPUhciJldmUAEWPlIWZ00gJDAwAASwMAAFIDaSVnaHRWZWN0b3IAAKBQKWUkZVZlY3RvcgAAoF4p5SJjdG9yQqC9IWEAcgAAoFYpaSJnaHQA1AFiAwAAaQNlJGVWZWN0b3IAAKBfKeUiY3RvckKgwSFhAHIAAKBXKWUAZQBBoKQiciJyb3cAAKCnIXIAcgBvAPcAtAIAAWN0gwOHA3IAAOA12J/c8iFvaxBhAAhOVGFjZGZnbG1vcHFzdHV4owOlA6kDsAO/A8IDxgPNA9ID8gP9AwEEFAQeBCAEJQRHAEphSAA7gNAA0EBjAHUAdABlADuAyQDJQIABYWl5ALYDuQO+A/Ihb24aYXIAYwA7gMoAykAtZG8AdAAWYXIAAOA12AjdcgBhAHYAZQA7gMgAyEDlIm1lbnQAoAgiAAFhcNYD2QNjAHIAEmF0AHkAUwLhAwAAAADpA20lYWxsU3F1YXJlAACg+yVlJ3J5U21hbGxTcXVhcmUAAKCrJQABZ3D2A/kDbwBuABhhZgAA4DXYPN3zImlsb26VY3UAAAFhaQYEDgRsAFSgdSppImxkZQAAoEIi7CNpYnJpdW0AoMwhAAFjaRgEGwRyAACgMCFtAACgcyphAJdjbQBsADuAywDLQAABaXApBC0E8yF0cwCgAyLvJG5lbnRpYWxFAKBHIYACY2Zpb3MAPQQ/BEMEXQRyBHkAJGRyAADgNdgJ3WwibGVkAFMCTAQAAAAAVARtJWFsbFNxdWFyZQAAoPwlZSdyeVNtYWxsU3F1YXJlAACgqiVwA2UEAABpBAAAAABtBGYAAOA12D3dwSFsbACgACLyI2llcnRyZgCgMSFjAPIAcQQABkpUYWJjZGZnb3JzdIgEiwSOBJMElwSkBKcEqwStBLIE5QTqBGMAeQADZDuAPgA+QO0hbWFkoJMD3GNyImV2ZQAeYYABZWl5AJ0EoASjBOQhaWwiYXIAYwAcYRNkbwB0ACBhcgAA4DXYCt0AoNkicABmAADgNdg+3eUiYXRlcgADRUZHTFNUvwTIBM8E1QTZBOAEcSJ1YWwATKBlIuUhc3MAoNsidSRsbEVxdWFsAACgZyJyI2VhdGVyAACgoirlIXNzAKB3IuwkYW50RXF1YWwAoH4qaSJsZGUAAKBzImMAcgAA4DXYotwAoGsiAARBYWNmaW9zdfkE/QQFBQgFCwUTBSIFKwVSIkRjeQAqZAABY3QBBQQFZQBrAMdiXmDpIXJjJGFyAACgDCFsJWJlcnRTcGFjZQAAoAsh8AEYBQAAGwVmAACgDSHpJXpvbnRhbExpbmUAoAAlAAFjdCYFKAXyABIF8iFvayZhbQBwAEQBMQU5BW8AdwBuAEgAdQBtAPAAAAFxInVhbAAAoE8iAAdFSk9hY2RmZ21ub3N0dVMFVgVZBVwFYwVtBXAFcwV6BZAFtgXFBckFzQVjAHkAFWTsIWlnMmFjAHkAAWRjAHUAdABlADuAzQDNQAABaXlnBWwFcgBjADuAzgDOQBhkbwB0ADBhcgAAoBEhcgBhAHYAZQA7gMwAzEAAoREhYXB/BYsFAAFjZ4MFhQVyACphaSNuYXJ5SQAAoEghbABpAGUA8wD6AvQBlQUAAKUFZaAsIgABZ3KaBZ4F8iFhbACgKyLzI2VjdGlvbgCgwiJpI3NpYmxlAAABQ1SsBbEFbyJtbWEAAKBjIGkibWVzAACgYiCAAWdwdAC8Bb8FwwVvAG4ALmFmAADgNdhA3WEAmWNjAHIAAKAQIWkibGRlAChh6wHSBQAA1QVjAHkABmRsADuAzwDPQIACY2Zvc3UA4QXpBe0F8gX9BQABaXnlBegFcgBjADRhGWRyAADgNdgN3XAAZgAA4DXYQd3jAfcFAAD7BXIAAOA12KXc8iFjeQhk6yFjeQRkgANISmFjZm9zAAwGDwYSBhUGHQYhBiYGYwB5ACVkYwB5AAxk8CFwYZpjAAFleRkGHAbkIWlsNmEaZHIAAOA12A7dcABmAADgNdhC3WMAcgAA4DXYptyABUpUYWNlZmxtb3N0AD0GQAZDBl4GawZkB2gHcAd0B80H2gdjAHkACWQ7gDwAPECAAmNtbnByAEwGTwZSBlUGWwb1IXRlOWHiIWRhm2NnAACg6ifsI2FjZXRyZgCgEiFyAACgniGAAWFleQBkBmcGagbyIW9uPWHkIWlsO2EbZAABZnNvBjQHdAAABUFDREZSVFVWYXKABp4GpAbGBssG3AYDByEHwQIqBwABbnKEBowGZyVsZUJyYWNrZXQAAKDoJ/Ihb3cAoZAhQlKTBpcGYQByAACg5CHpJGdodEFycm93AKDGIWUjaWxpbmcAAKAII28A9QGqBgAAsgZiJWxlQnJhY2tldAAAoOYnbgDUAbcGAAC+BmUkZVZlY3RvcgAAoGEp5SJjdG9yQqDDIWEAcgAAoFkpbCJvb3IAAKAKI2kiZ2h0AAABQVbSBtcGciJyb3cAAKCUIeUiY3RvcgCgTikAAWVy4AbwBmUAAKGjIkFW5gbrBnIicm93AACgpCHlImN0b3IAoFopaSNhbmdsZQBCorIi+wYAAAAA/wZhAHIAAKDPKXEidWFsAACgtCJwAIABRFRWAAoHEQcYB+8kd25WZWN0b3IAoFEpZSRlVmVjdG9yAACgYCnlImN0b3JCoL8hYQByAACgWCnlImN0b3JCoLwhYQByAACgUilpAGcAaAB0AGEAcgByAG8A9wDMAnMAAANFRkdMU1Q/B0cHTgdUB1gHXwfxJXVhbEdyZWF0ZXIAoNoidSRsbEVxdWFsAACgZiJyI2VhdGVyAACgdiLlIXNzAKChKuwkYW50RXF1YWwAoH0qaSJsZGUAAKByInIAAOA12A/dZaDYIuYjdGFycm93AKDaIWkiZG90AD9hgAFucHcAege1B7kHZwAAAkxSbHKCB5QHmwerB+UhZnQAAUFSiAeNB3Iicm93AACg9SfpJGdodEFycm93AKD3J+kkZ2h0QXJyb3cAoPYn5SFmdAABYXLcAqEHaQBnAGgAdABhAHIAcgBvAPcA5wJpAGcAaAB0AGEAcgByAG8A9wDuAmYAAOA12EPdZQByAAABTFK/B8YHZSRmdEFycm93AACgmSHpJGdodEFycm93AKCYIYABY2h0ANMH1QfXB/IAWgYAoLAh8iFva0FhAKBqIgAEYWNlZmlvc3XpB+wH7gf/BwMICQgOCBEIcAAAoAUpeQAcZAABZGzyB/kHaSR1bVNwYWNlAACgXyBsI2ludHJmAACgMyFyAADgNdgQ3e4jdXNQbHVzAKATInAAZgAA4DXYRN1jAPIA/gecY4AESmFjZWZvc3R1ACEIJAgoCDUIgQiFCDsKQApHCmMAeQAKZGMidXRlAENhgAFhZXkALggxCDQI8iFvbkdh5CFpbEVhHWSAAWdzdwA7CGEIfQjhInRpdmWAAU1UVgBECEwIWQhlJWRpdW1TcGFjZQAAoAsgaABpAAABY25SCFMIawBTAHAAYQBjAOUASwhlAHIAeQBUAGgAaQDuAFQI9CFlZAABR0xnCHUIcgBlAGEAdABlAHIARwByAGUAYQB0AGUA8gDrBGUAcwBzAEwAZQBzAPMA2wdMImluZQAKYHIAAOA12BHdAAJCbnB0jAiRCJkInAhyImVhawAAoGAgwiZyZWFraW5nU3BhY2WgYGYAAKAVIUOq7CqzCMIIzQgAAOcIGwkAAAAAAAAtCQAAbwkAAIcJAACdCcAJGQoAADQKAAFvdbYIvAjuI2dydWVudACgYiJwIkNhcAAAoG0ibyh1YmxlVmVydGljYWxCYXIAAKAmIoABbHF4ANII1wjhCOUibWVudACgCSL1IWFsVKBgImkibGRlAADgQiI4A2kic3RzAACgBCJyI2VhdGVyAACjbyJFRkdMU1T1CPoIAgkJCQ0JFQlxInVhbAAAoHEidSRsbEVxdWFsAADgZyI4A3IjZWF0ZXIAAOBrIjgD5SFzcwCgeSLsJGFudEVxdWFsAOB+KjgDaSJsZGUAAKB1IvUhbXBEASAJJwnvI3duSHVtcADgTiI4A3EidWFsAADgTyI4A2UAAAFmczEJRgn0JFRyaWFuZ2xlQqLqIj0JAAAAAEIJYQByAADgzyk4A3EidWFsAACg7CJzAICibiJFR0xTVABRCVYJXAlhCWkJcSJ1YWwAAKBwInIjZWF0ZXIAAKB4IuUhc3MA4GoiOAPsJGFudEVxdWFsAOB9KjgDaSJsZGUAAKB0IuUic3RlZAABR0x1CX8J8iZlYXRlckdyZWF0ZXIA4KIqOAPlI3NzTGVzcwDgoSo4A/IjZWNlZGVzAKGAIkVTjwmVCXEidWFsAADgryo4A+wkYW50RXF1YWwAoOAiAAFlaaAJqQl2JmVyc2VFbGVtZW50AACgDCLnJWh0VHJpYW5nbGVCousitgkAAAAAuwlhAHIAAODQKTgDcSJ1YWwAAKDtIgABcXXDCeAJdSNhcmVTdQAAAWJwywnVCfMhZXRF4I8iOANxInVhbAAAoOIi5SJyc2V0ReCQIjgDcSJ1YWwAAKDjIoABYmNwAOYJ8AkNCvMhZXRF4IIi0iBxInVhbAAAoIgi4yJlZWRzgKGBIkVTVAD6CQAKBwpxInVhbAAA4LAqOAPsJGFudEVxdWFsAKDhImkibGRlAADgfyI4A+UicnNldEXggyLSIHEidWFsAACgiSJpImxkZQCAoUEiRUZUACIKJwouCnEidWFsAACgRCJ1JGxsRXF1YWwAAKBHImkibGRlAACgSSJlJXJ0aWNhbEJhcgAAoCQiYwByAADgNdip3GkAbABkAGUAO4DRANFAnWMAB0VhY2RmZ21vcHJzdHV2XgphCmgKcgp2CnoKgQqRCpYKqwqtCrsKyArNCuwhaWdSYWMAdQB0AGUAO4DTANNAAAFpeWwKcQpyAGMAO4DUANRAHmRiImxhYwBQYXIAAOA12BLdcgBhAHYAZQA7gNIA0kCAAWFlaQCHCooKjQpjAHIATGFnAGEAqWNjInJvbgCfY3AAZgAA4DXYRt3lI25DdXJseQABRFGeCqYKbyV1YmxlUXVvdGUAAKAcIHUib3RlAACgGCAAoFQqAAFjbLEKtQpyAADgNdiq3GEAcwBoADuA2ADYQGkAbAHACsUKZABlADuA1QDVQGUAcwAAoDcqbQBsADuA1gDWQGUAcgAAAUJQ0wrmCgABYXLXCtoKcgAAoD4gYQBjAAABZWvgCuIKAKDeI2UAdAAAoLQjYSVyZW50aGVzaXMAAKDcI4AEYWNmaGlsb3JzAP0KAwsFCwkLCwsMCxELIwtaC3IjdGlhbEQAAKACInkAH2RyAADgNdgT3WkApmOgY/Ujc01pbnVzsWAAAWlwFQsgC24AYwBhAHIAZQBwAGwAYQBuAOUACgVmAACgGSGAobsqZWlvACoLRQtJC+MiZWRlc4CheiJFU1QANAs5C0ALcSJ1YWwAAKCvKuwkYW50RXF1YWwAoHwiaSJsZGUAAKB+Im0AZQAAoDMgAAFkcE0LUQv1IWN0AKAPIm8jcnRpb24AYaA3ImwAAKAdIgABY2leC2ILcgAA4DXYq9yoYwACVWZvc2oLbwtzC3cLTwBUADuAIgAiQHIAAOA12BTdcABmAACgGiFjAHIAAOA12KzcAAZCRWFjZWZoaW9yc3WPC5MLlwupC7YL2AvbC90LhQyTDJoMowzhIXJyAKAQKUcAO4CuAK5AgAFjbnIAnQugC6ML9SF0ZVRhZwAAoOsncgB0oKAhbAAAoBYpgAFhZXkArwuyC7UL8iFvblhh5CFpbFZhIGR2oBwhZSJyc2UAAAFFVb8LzwsAAWxxwwvIC+UibWVudACgCyL1JGlsaWJyaXVtAKDLIXAmRXF1aWxpYnJpdW0AAKBvKXIAAKAcIW8AoWPnIWh0AARBQ0RGVFVWYewLCgwQDDIMNwxeDHwM9gIAAW5y8Av4C2clbGVCcmFja2V0AACg6SfyIW93AKGSIUJM/wsDDGEAcgAAoOUhZSRmdEFycm93AACgxCFlI2lsaW5nAACgCSNvAPUBFgwAAB4MYiVsZUJyYWNrZXQAAKDnJ24A1AEjDAAAKgxlJGVWZWN0b3IAAKBdKeUiY3RvckKgwiFhAHIAAKBVKWwib29yAACgCyMAAWVyOwxLDGUAAKGiIkFWQQxGDHIicm93AACgpiHlImN0b3IAoFspaSNhbmdsZQBCorMiVgwAAAAAWgxhAHIAAKDQKXEidWFsAACgtSJwAIABRFRWAGUMbAxzDO8kd25WZWN0b3IAoE8pZSRlVmVjdG9yAACgXCnlImN0b3JCoL4hYQByAACgVCnlImN0b3JCoMAhYQByAACgUykAAXB1iQyMDGYAAKAdIe4kZEltcGxpZXMAoHAp6SRnaHRhcnJvdwCg2yEAAWNongyhDHIAAKAbIQCgsSHsJGVEZWxheWVkAKD0KYAGSE9hY2ZoaW1vcXN0dQC/DMgMzAzQDOIM5gwKDQ0NFA0ZDU8NVA1YDQABQ2PDDMYMyCFjeSlkeQAoZEYiVGN5ACxkYyJ1dGUAWmEAorwqYWVpedgM2wzeDOEM8iFvbmBh5CFpbF5hcgBjAFxhIWRyAADgNdgW3e8hcnQAAkRMUlXvDPYM/QwEDW8kd25BcnJvdwAAoJMhZSRmdEFycm93AACgkCHpJGdodEFycm93AKCSIXAjQXJyb3cAAKCRIechbWGjY+EkbGxDaXJjbGUAoBgicABmAADgNdhK3XICHw0AAAAAIg10AACgGiLhIXJlgKGhJUlTVQAqDTINSg3uJXRlcnNlY3Rpb24AoJMidQAAAWJwNw1ADfMhZXRFoI8icSJ1YWwAAKCRIuUicnNldEWgkCJxInVhbAAAoJIibiJpb24AAKCUImMAcgAA4DXYrtxhAHIAAKDGIgACYmNtcF8Nag2ODZANc6DQImUAdABFoNAicSJ1YWwAAKCGIgABY2huDYkNZSJlZHMAgKF7IkVTVAB4DX0NhA1xInVhbAAAoLAq7CRhbnRFcXVhbACgfSJpImxkZQAAoH8iVABoAGEA9ADHCwCgESIAodEiZXOVDZ8NciJzZXQARaCDInEidWFsAACghyJlAHQAAKDRIoAFSFJTYWNmaGlvcnMAtQ27Db8NyA3ODdsN3w3+DRgOHQ4jDk8AUgBOADuA3gDeQMEhREUAoCIhAAFIY8MNxg1jAHkAC2R5ACZkAAFidcwNzQ0JYKRjgAFhZXkA1A3XDdoN8iFvbmRh5CFpbGJhImRyAADgNdgX3QABZWnjDe4N8gHoDQAA7Q3lImZvcmUAoDQiYQCYYwABY27yDfkNayNTcGFjZQAA4F8gCiDTInBhY2UAoAkg7CFkZYChPCJFRlQABw4MDhMOcSJ1YWwAAKBDInUkbGxFcXVhbAAAoEUiaSJsZGUAAKBIInAAZgAA4DXYS93pI3BsZURvdACg2yAAAWN0Jw4rDnIAAOA12K/c8iFva2Zh4QpFDlYOYA5qDgAAbg5yDgAAAAAAAAAAAAB5DnwOqA6zDgAADg8RDxYPGg8AAWNySA5ODnUAdABlADuA2gDaQHIAb6CfIeMhaXIAoEkpcgDjAVsOAABdDnkADmR2AGUAbGEAAWl5Yw5oDnIAYwA7gNsA20AjZGIibGFjAHBhcgAA4DXYGN1yAGEAdgBlADuA2QDZQOEhY3JqYQABZGl/Dp8OZQByAAABQlCFDpcOAAFhcokOiw5yAF9gYQBjAAABZWuRDpMOAKDfI2UAdAAAoLUjYSVyZW50aGVzaXMAAKDdI28AbgBQoMMi7CF1cwCgjiIAAWdwqw6uDm8AbgByYWYAAOA12EzdAARBREVUYWRwc78O0g7ZDuEOBQPqDvMOBw9yInJvdwDCoZEhyA4AAMwOYQByAACgEilvJHduQXJyb3cAAKDFIW8kd25BcnJvdwAAoJUhcSV1aWxpYnJpdW0AAKBuKWUAZQBBoKUiciJyb3cAAKClIW8AdwBuAGEAcgByAG8A9wAQA2UAcgAAAUxS+Q4AD2UkZnRBcnJvdwAAoJYh6SRnaHRBcnJvdwCglyFpAGyg0gNvAG4ApWPpIW5nbmFjAHIAAOA12LDcaSJsZGUAaGFtAGwAO4DcANxAgAREYmNkZWZvc3YALQ8xDzUPNw89D3IPdg97D4AP4SFzaACgqyJhAHIAAKDrKnkAEmThIXNobKCpIgCg5ioAAWVyQQ9DDwCgwSKAAWJ0eQBJD00Paw9hAHIAAKAWIGmgFiDjIWFsAAJCTFNUWA9cD18PZg9hAHIAAKAjIukhbmV8YGUkcGFyYXRvcgAAoFgnaSJsZGUAAKBAItQkaGluU3BhY2UAoAogcgAA4DXYGd1wAGYAAOA12E3dYwByAADgNdix3GQiYXNoAACgqiKAAmNlZm9zAI4PkQ+VD5kPng/pIXJjdGHkIWdlAKDAInIAAOA12BrdcABmAADgNdhO3WMAcgAA4DXYstwAAmZpb3OqD64Prw+0D3IAAOA12BvdnmNwAGYAAOA12E/dYwByAADgNdiz3IAEQUlVYWNmb3N1AMgPyw/OD9EP2A/gD+QP6Q/uD2MAeQAvZGMAeQAHZGMAeQAuZGMAdQB0AGUAO4DdAN1AAAFpedwP3w9yAGMAdmErZHIAAOA12BzdcABmAADgNdhQ3WMAcgAA4DXYtNxtAGwAeGEABEhhY2RlZm9z/g8BEAUQDRAQEB0QIBAkEGMAeQAWZGMidXRlAHlhAAFheQkQDBDyIW9ufWEXZG8AdAB7YfIBFRAAABwQbwBXAGkAZAB0AOgAVAhhAJZjcgAAoCghcABmAACgJCFjAHIAAOA12LXc4QtCEEkQTRAAAGcQbRByEAAAAAAAAAAAeRCKEJcQ8hD9EAAAGxEhETIROREAAD4RYwB1AHQAZQA7gOEA4UByImV2ZQADYYCiPiJFZGl1eQBWEFkQWxBgEGUQAOA+IjMDAKA/InIAYwA7gOIA4kB0AGUAO4C0ALRAMGRsAGkAZwA7gOYA5kByoGEgAOA12B7dcgBhAHYAZQA7gOAA4EAAAWVwfBCGEAABZnCAEIQQ8yF5bQCgNSHoAIMQaABhALFjAAFhcI0QWwAAAWNskRCTEHIAAWFnAACgPypkApwQAAAAALEQAKInImFkc3ajEKcQqRCuEG4AZAAAoFUqAKBcKmwib3BlAACgWCoAoFoqAKMgImVsbXJzersQvRDAEN0Q5RDtEACgpCllAACgICJzAGQAYaAhImEEzhDQENIQ1BDWENgQ2hDcEACgqCkAoKkpAKCqKQCgqykAoKwpAKCtKQCgrikAoK8pdAB2oB8iYgBkoL4iAKCdKQABcHTpEOwQaAAAoCIixWDhIXJyAKB8IwABZ3D1EPgQbwBuAAVhZgAA4DXYUt0Ao0giRWFlaW9wBxEJEQ0RDxESERQRAKBwKuMhaXIAoG8qAKBKImQAAKBLInMAJ2DyIW94ZaBIIvEADhFpAG4AZwA7gOUA5UCAAWN0eQAmESoRKxFyAADgNdi23CpgbQBwAGWgSCLxAPgBaQBsAGQAZQA7gOMA40BtAGwAO4DkAORAAAFjaUERRxFvAG4AaQBuAPQA6AFuAHQAAKARKgAITmFiY2RlZmlrbG5vcHJzdWQRaBGXEZ8RpxGrEdIR1hErEjASexKKEn0RThNbE3oTbwB0AACg7SoAAWNybBGJEWsAAAJjZXBzdBF4EX0RghHvIW5nAKBMInAjc2lsb24A9mNyImltZQAAoDUgaQBtAGWgPSJxAACgzSJ2AY0RkRFlAGUAAKC9ImUAZABnoAUjZQAAoAUjcgBrAHSgtSPiIXJrAKC2IwABb3mjEaYRbgDnAHcRMWTxIXVvAKAeIIACY21wcnQAtBG5Eb4RwRHFEeEhdXPloDUi5ABwInR5dgAAoLApcwDpAH0RbgBvAPUA6gCAAWFodwDLEcwRzhGyYwCgNiHlIWVuAKBsInIAAOA12B/dZwCAA2Nvc3R1dncA4xHyEQUSEhIhEiYSKRKAAWFpdQDpEesR7xHwAKMFcgBjAACg7yVwAACgwyKAAWRwdAD4EfwRABJvAHQAAKAAKuwhdXMAoAEqaSJtZXMAAKACKnECCxIAAAAADxLjIXVwAKAGKmEAcgAAoAUm8iNpYW5nbGUAAWR1GhIeEu8hd24AoL0lcAAAoLMlcCJsdXMAAKAEKmUA5QBCD+UAkg9hInJvdwAAoA0pgAFha28ANhJoEncSAAFjbjoSZRJrAIABbHN0AEESRxJNEm8jemVuZ2UAAKDrKXEAdQBhAHIA5QBcBPIjaWFuZ2xlgKG0JWRscgBYElwSYBLvIXduAKC+JeUhZnQAoMIlaSJnaHQAAKC4JWsAAKAjJLEBbRIAAHUSsgFxEgAAcxIAoJIlAKCRJTQAAKCTJWMAawAAoIglAAFlb38ShxJx4D0A5SD1IWl2AOBhIuUgdAAAoBAjAAJwdHd4kRKVEpsSnxJmAADgNdhT3XSgpSJvAG0AAKClIvQhaWUAoMgiAAZESFVWYmRobXB0dXayEsES0RLgEvcS+xIKExoTHxMjEygTNxMAAkxSbHK5ErsSvRK/EgCgVyUAoFQlAKBWJQCgUyUAolAlRFVkdckSyxLNEs8SAKBmJQCgaSUAoGQlAKBnJQACTFJsctgS2hLcEt4SAKBdJQCgWiUAoFwlAKBZJQCjUSVITFJobHLrEu0S7xLxEvMS9RIAoGwlAKBjJQCgYCUAoGslAKBiJQCgXyVvAHgAAKDJKQACTFJscgITBBMGEwgTAKBVJQCgUiUAoBAlAKAMJQCiACVEVWR1EhMUExYTGBMAoGUlAKBoJQCgLCUAoDQlaSJudXMAAKCfIuwhdXMAoJ4iaSJtZXMAAKCgIgACTFJsci8TMRMzEzUTAKBbJQCgWCUAoBglAKAUJQCjAiVITFJobHJCE0QTRhNIE0oTTBMAoGolAKBhJQCgXiUAoDwlAKAkJQCgHCUAAWV2UhNVE3YA5QD5AGIAYQByADuApgCmQAACY2Vpb2ITZhNqE24TcgAA4DXYt9xtAGkAAKBPIG0A5aA9IogRbAAAoVwAYmh0E3YTAKDFKfMhdWIAoMgnbAF+E4QTbABloCIgdAAAoCIgcAAAoU4iRWWJE4sTAKCuKvGgTyI8BeEMqRMAAN8TABQDFB8UAAAjFDQUAAAAAIUUAAAAAI0UAAAAANcU4xT3FPsUAACIFQAAlhWAAWNwcgCuE7ET1RP1IXRlB2GAoikiYWJjZHMAuxO/E8QTzhPSE24AZAAAoEQqciJjdXAAAKBJKgABYXXIE8sTcAAAoEsqcAAAoEcqbwB0AACgQCoA4CkiAP4AAWVv2RPcE3QAAKBBIO4ABAUAAmFlaXXlE+8T9RP4E/AB6hMAAO0TcwAAoE0qbwBuAA1hZABpAGwAO4DnAOdAcgBjAAlhcABzAHOgTCptAACgUCpvAHQAC2GAAWRtbgAIFA0UEhRpAGwAO4C4ALhAcCJ0eXYAAKCyKXQAAIGiADtlGBQZFKJAcgBkAG8A9ABiAXIAAOA12CDdgAFjZWkAKBQqFDIUeQBHZGMAawBtoBMn4SFyawCgEyfHY3IAAKPLJUVjZWZtcz8UQRRHFHcUfBSAFACgwykAocYCZWxGFEkUcQAAoFciZQBhAlAUAAAAAGAUciJyb3cAAAFsclYUWhTlIWZ0AKC6IWkiZ2h0AACguyGAAlJTYWNkAGgUaRRrFG8UcxSuYACgyCRzAHQAAKCbIukhcmMAoJoi4SFzaACgnSJuImludAAAoBAqaQBkAACg7yrjIWlyAKDCKfUhYnN1oGMmaQB0AACgYybsApMUmhS2FAAAwxRvAG4AZaA6APGgVCKrAG0CnxQAAAAAoxRhAHSgLABAYAChASJmbKcUqRTuABMNZQAAAW14rhSyFOUhbnQAoAEiZQDzANIB5wG6FAAAwBRkoEUibwB0AACgbSpuAPQAzAGAAWZyeQDIFMsUzhQA4DXYVN1vAOQA1wEAgakAO3MeAdMUcgAAoBchAAFhb9oU3hRyAHIAAKC1IXMAcwAAoBcnAAFjdeYU6hRyAADgNdi43AABYnDuFPIUZaDPKgCg0SploNAqAKDSKuQhb3QAoO8igANkZWxwcnZ3AAYVEBUbFSEVRBVlFYQV4SFycgABbHIMFQ4VAKA4KQCgNSlwAhYVAAAAABkVcgAAoN4iYwAAoN8i4SFycnCgtiEAoD0pgKIqImJjZG9zACsVMBU6FT4VQRVyImNhcAAAoEgqAAFhdTQVNxVwAACgRipwAACgSipvAHQAAKCNInIAAKBFKgDgKiIA/gACYWxydksVURVuFXMVcgByAG2gtyEAoDwpeQCAAWV2dwBYFWUVaRVxAHACXxUAAAAAYxVyAGUA4wAXFXUA4wAZFWUAZQAAoM4iZSJkZ2UAAKDPImUAbgA7gKQApEBlI2Fycm93AAABbHJ7FX8V5SFmdACgtiFpImdodAAAoLchZQDkAG0VAAFjaYsVkRVvAG4AaQBuAPQAkwFuAHQAAKAxImwiY3R5AACgLSOACUFIYWJjZGVmaGlqbG9yc3R1d3oAuBW7Fb8V1RXgFegV+RUKFhUWHxZUFlcWZRbFFtsW7xb7FgUXChdyAPIAtAJhAHIAAKBlKQACZ2xyc8YVyhXOFdAV5yFlcgCgICDlIXRoAKA4IfIA9QxoAHagECAAoKMiawHZFd4VYSJyb3cAAKAPKWEA4wBfAgABYXnkFecV8iFvbg9hNGQAoUYhYW/tFfQVAAFnciEC8RVyAACgyiF0InNlcQAAoHcqgAFnbG0A/xUCFgUWO4CwALBAdABhALRjcCJ0eXYAAKCxKQABaXIOFhIW8yFodACgfykA4DXYId1hAHIAAAFschsWHRYAoMMhAKDCIYACYWVnc3YAKBauAjYWOhY+Fm0AAKHEIm9zLhY0Fm4AZABzoMQi9SFpdACgZiZhIm1tYQDdY2kAbgAAoPIiAKH3AGlvQxZRFmQAZQAAgfcAO29KFksW90BuI3RpbWVzAACgxyJuAPgAUBZjAHkAUmRjAG8CXhYAAAAAYhZyAG4AAKAeI28AcAAAoA0jgAJscHR1dwBuFnEWdRaSFp4W7CFhciRgZgAA4DXYVd0AotkCZW1wc30WhBaJFo0WcQBkoFAibwB0AACgUSJpIm51cwAAoDgi7CF1cwCgFCLxInVhcmUAoKEiYgBsAGUAYgBhAHIAdwBlAGQAZwDlANcAbgCAAWFkaAClFqoWtBZyAHIAbwD3APUMbwB3AG4AYQByAHIAbwB3APMA8xVhI3Jwb29uAAABbHK8FsAWZQBmAPQAHBZpAGcAaAD0AB4WYgHJFs8WawBhAHIAbwD3AJILbwLUFgAAAADYFnIAbgAAoB8jbwBwAACgDCOAAWNvdADhFukW7BYAAXJ55RboFgDgNdi53FVkbAAAoPYp8iFvaxFhAAFkcvMW9xZvAHQAAKDxImkA5qC/JVsSAAFhaP8WAhdyAPIANQNhAPIA1wvhIm5nbGUAoKYpAAFjaQ4XEBd5AF9k5yJyYXJyAKD/JwAJRGFjZGVmZ2xtbm9wcXJzdHV4MRc4F0YXWxcyBF4XaRd5F40XrBe0F78X2RcVGCEYLRg1GEAYAAFEbzUXgRZvAPQA+BUAAWNzPBdCF3UAdABlADuA6QDpQPQhZXIAoG4qAAJhaW95TRdQF1YXWhfyIW9uG2FyAGOgViI7gOoA6kDsIW9uAKBVIk1kbwB0ABdhAAFEcmIXZhdvAHQAAKBSIgDgNdgi3XKhmipuF3QXYQB2AGUAO4DoAOhAZKCWKm8AdAAAoJgqgKGZKmlscwCAF4UXhxfuInRlcnMAoOcjAKATIWSglSpvAHQAAKCXKoABYXBzAJMXlheiF2MAcgATYXQAeQBzogUinxcAAAAAoRdlAHQAAKAFInAAMaADIDMBqRerFwCgBCAAoAUgAAFnc7AXsRdLYXAAAKACIAABZ3C4F7sXbwBuABlhZgAA4DXYVt2AAWFscwDFF8sXzxdyAHOg1SJsAACg4yl1AHMAAKBxKmkAAKG1A2x21RfYF28AbgC1Y/VjAAJjc3V24BfoF/0XEBgAAWlv5BdWF3IAYwAAoFYiaQLuFwAAAADwF+0ADQThIW50AAFnbPUX+Rd0AHIAAKCWKuUhc3MAoJUqgAFhZWkAAxgGGAoYbABzAD1gcwB0AACgXyJ2AESgYSJEAACgeCrwImFyc2wAoOUpAAFEYRkYHRhvAHQAAKBTInIAcgAAoHEpgAFjZGkAJxgqGO0XcgAAoC8hbwD0AIwCAAFhaDEYMhi3YzuA8ADwQAABbXI5GD0YbAA7gOsA60BvAACgrCCAAWNpcABGGEgYSxhsACFgcwD0ACwEAAFlb08YVxhjAHQAYQB0AGkAbwDuABoEbgBlAG4AdABpAGEAbADlADME4Ql1GAAAgRgAAIMYiBgAAAAAoRilGAAAqhgAALsYvhjRGAAA1xgnGWwAbABpAG4AZwBkAG8AdABzAGUA8QBlF3kARGRtImFsZQAAoEAmgAFpbHIAjRiRGJ0Y7CFpZwCgA/tpApcYAAAAAJoYZwAAoAD7aQBnAACgBPsA4DXYI93sIWlnAKAB++whaWcA4GYAagCAAWFsdACvGLIYthh0AACgbSZpAGcAAKAC+24AcwAAoLElbwBmAJJh8AHCGAAAxhhmAADgNdhX3QABYWvJGMwYbADsAGsEdqDUIgCg2SphI3J0aW50AACgDSoAAWFv2hgiGQABY3PeGB8ZsQPnGP0YBRkSGRUZAAAdGbID7xjyGPQY9xj5GAAA+xg7gL0AvUAAoFMhO4C8ALxAAKBVIQCgWSEAoFshswEBGQAAAxkAoFQhAKBWIbQCCxkOGQAAAAAQGTuAvgC+QACgVyEAoFwhNQAAoFghtgEZGQAAGxkAoFohAKBdITgAAKBeIWwAAKBEIHcAbgAAoCIjYwByAADgNdi73IAIRWFiY2RlZmdpamxub3JzdHYARhlKGVoZXhlmGWkZkhmWGZkZnRmgGa0ZxhnLGc8Z4BkjGmygZyIAoIwqgAFjbXAAUBlTGVgZ9SF0ZfVhbQBhAOSgswM6FgCghipyImV2ZQAfYQABaXliGWUZcgBjAB1hM2RvAHQAIWGAoWUibHFzAMYEcBl6GfGhZSLOBAAAdhlsAGEAbgD0AN8EgKF+KmNkbACBGYQZjBljAACgqSpvAHQAb6CAKmyggioAoIQqZeDbIgD+cwAAoJQqcgAA4DXYJN3noGsirATtIWVsAKA3IWMAeQBTZIChdyJFYWoApxmpGasZAKCSKgCgpSoAoKQqAAJFYWVztBm2Gb0ZwhkAoGkicABwoIoq8iFveACgiipxoIgq8aCIKrUZaQBtAACg5yJwAGYAAOA12FjdYQB2AOUAYwIAAWNp0xnWGXIAAKAKIW0AAKFzImVs3BneGQCgjioAoJAqAIM+ADtjZGxxco0E6xn0GfgZ/BkBGgABY2nvGfEZAKCnKnIAAKB6Km8AdAAAoNci0CFhcgCglSl1ImVzdAAAoHwqgAJhZGVscwAKGvQZFhrVBCAa8AEPGgAAFBpwAHIAbwD4AFkZcgAAoHgpcQAAAWxxxAQbGmwAZQBzAPMASRlpAO0A5AQAAWVuJxouGnIjdG5lcXEAAOBpIgD+xQAsGgAFQWFiY2Vma29zeUAaQxpmGmoabRqDGocalhrCGtMacgDyAMwCAAJpbG1yShpOGlAaVBpyAHMA8ABxD2YAvWBpAGwA9AASBQABZHJYGlsaYwB5AEpkAKGUIWN3YBpkGmkAcgAAoEgpAKCtIWEAcgAAoA8h6SFyYyVhgAFhbHIAcxp7Gn8a8iF0c3WgZSZpAHQAAKBlJuwhaXAAoCYg4yFvbgCguSJyAADgNdgl3XMAAAFld4wakRphInJvdwAAoCUpYSJyb3cAAKAmKYACYW1vcHIAnxqjGqcauhq+GnIAcgAAoP8h9CFodACgOyJrAAABbHKsGrMaZSRmdGFycm93AACgqSHpJGdodGFycm93AKCqIWYAAOA12Fnd4iFhcgCgFSCAAWNsdADIGswa0BpyAADgNdi93GEAcwDoAGka8iFvaydhAAFicNca2xr1IWxsAKBDIOghZW4AoBAg4Qr2GgAA/RoAAAgbExsaGwAAIRs7GwAAAAA+G2IbmRuVG6sbAACyG80b0htjAHUAdABlADuA7QDtQAChYyBpeQEbBhtyAGMAO4DuAO5AOGQAAWN4CxsNG3kANWRjAGwAO4ChAKFAAAFmcssCFhsA4DXYJt1yAGEAdgBlADuA7ADsQIChSCFpbm8AJxsyGzYbAAFpbisbLxtuAHQAAKAMKnQAAKAtIuYhaW4AoNwpdABhAACgKSHsIWlnM2GAAWFvcABDG1sbXhuAAWNndABJG0sbWRtyACthgAFlbHAAcQVRG1UbaQBuAOUAyAVhAHIA9AByBWgAMWFmAACgtyJlAGQAtWEAoggiY2ZvdGkbbRt1G3kb4SFyZQCgBSFpAG4AdKAeImkAZQAAoN0pZABvAPQAWxsAoisiY2VscIEbhRuPG5QbYQBsAACguiIAAWdyiRuNG2UAcgDzACMQ4wCCG2EicmhrAACgFyryIW9kAKA8KgACY2dwdJ8boRukG6gbeQBRZG8AbgAvYWYAAOA12FrdYQC5Y3UAZQBzAHQAO4C/AL9AAAFjabUbuRtyAADgNdi+3G4AAKIIIkVkc3bCG8QbyBvQAwCg+SJvAHQAAKD1Inag9CIAoPMiaaBiIOwhZGUpYesB1hsAANkbYwB5AFZkbAA7gO8A70AAA2NmbW9zdeYb7hvyG/Ub+hsFHAABaXnqG+0bcgBjADVhOWRyAADgNdgn3eEhdGg3YnAAZgAA4DXYW93jAf8bAAADHHIAAOA12L/c8iFjeVhk6yFjeVRkAARhY2ZnaGpvcxUcGhwiHCYcKhwtHDAcNRzwIXBhdqC6A/BjAAFleR4cIRzkIWlsN2E6ZHIAAOA12CjdciJlZW4AOGFjAHkARWRjAHkAXGRwAGYAAOA12FzdYwByAADgNdjA3IALQUJFSGFiY2RlZmdoamxtbm9wcnN0dXYAXhxtHHEcdRx5HN8cBx0dHTwd3B3tHfEdAR4EHh0eLB5FHrwewx7hHgkfPR9LH4ABYXJ0AGQcZxxpHHIA8gBvB/IAxQLhIWlsAKAbKeEhcnIAoA4pZ6BmIgCgiyphAHIAAKBiKWMJjRwAAJAcAACVHAAAAAAAAAAAAACZHJwcAACmHKgcrRwAANIc9SF0ZTph7SJwdHl2AKC0KXIAYQDuAFoG4iFkYbtjZwAAoegnZGyhHKMcAKCRKeUAiwYAoIUqdQBvADuAqwCrQHIAgKOQIWJmaGxwc3QAuhy/HMIcxBzHHMoczhxmoOQhcwAAoB8pcwAAoB0p6wCyGnAAAKCrIWwAAKA5KWkAbQAAoHMpbAAAoKIhAKGrKmFl1hzaHGkAbAAAoBkpc6CtKgDgrSoA/oABYWJyAOUc6RztHHIAcgAAoAwpcgBrAACgcicAAWFr8Rz4HGMAAAFla/Yc9xx7YFtgAAFlc/wc/hwAoIspbAAAAWR1Ax0FHQCgjykAoI0pAAJhZXV5Dh0RHRodHB3yIW9uPmEAAWRpFR0YHWkAbAA8YewAowbiAPccO2QAAmNxcnMkHScdLB05HWEAAKA2KXUAbwDyoBwgqhEAAWR1MB00HeghYXIAoGcpcyJoYXIAAKBLKWgAAKCyIQCiZCJmZ3FzRB1FB5Qdnh10AIACYWhscnQATh1WHWUdbB2NHXIicm93AHSgkCFhAOkAzxxhI3Jwb29uAAABZHVeHWId7yF3bgCgvSFwAACgvCHlJGZ0YXJyb3dzAKDHIWkiZ2h0AIABYWhzAHUdex2DHXIicm93APOglCGdBmEAcgBwAG8AbwBuAPMAzgtxAHUAaQBnAGEAcgByAG8A9wBlGugkcmVldGltZXMAoMsi8aFkIk0HAACaHWwAYQBuAPQAXgcAon0qY2Rnc6YdqR2xHbcdYwAAoKgqbwB0AG+gfypyoIEqAKCDKmXg2iIA/nMAAKCTKoACYWRlZ3MAwB3GHcod1h3ZHXAAcAByAG8A+ACmHG8AdAAAoNYicQAAAWdxzx3SHXQA8gBGB2cAdADyAHQcdADyAFMHaQDtAGMHgAFpbHIA4h3mHeod8yFodACgfClvAG8A8gDKBgDgNdgp3UWgdiIAoJEqYQH1Hf4dcgAAAWR1YB35HWygvCEAoGopbABrAACghCVjAHkAWWQAomoiYWNodAweDx4VHhkecgDyAGsdbwByAG4AZQDyAGAW4SFyZACgaylyAGkAAKD6JQABaW8hHiQe5CFvdEBh9SFzdGGgsCPjIWhlAKCwIwACRWFlczMeNR48HkEeAKBoInAAcKCJKvIhb3gAoIkqcaCHKvGghyo0HmkAbQAAoOYiAARhYm5vcHR3elIeXB5fHoUelh6mHqsetB4AAW5yVh5ZHmcAAKDsJ3IAAKD9IXIA6wCwBmcAgAFsbXIAZh52Hnse5SFmdAABYXKIB2weaQBnAGgAdABhAHIAcgBvAPcAkwfhInBzdG8AoPwnaQBnAGgAdABhAHIAcgBvAPcAmgdwI2Fycm93AAABbHKNHpEeZQBmAPQAxhxpImdodAAAoKwhgAFhZmwAnB6fHqIecgAAoIUpAOA12F3ddQBzAACgLSppIm1lcwAAoDQqYQGvHrMecwB0AACgFyLhAIoOZaHKJbkeRhLuIWdlAKDKJWEAcgBsoCgAdAAAoJMpgAJhY2htdADMHs8e1R7bHt0ecgDyAJ0GbwByAG4AZQDyANYWYQByAGSgyyEAoG0pAKAOIHIAaQAAoL8iAANhY2hpcXTrHu8e1QfzHv0eBh/xIXVvAKA5IHIAAOA12MHcbQDloXIi+h4AAPweAKCNKgCgjyoAAWJ19xwBH28AcqAYIACgGiDyIW9rQmEAhDwAO2NkaGlscXJCBhcfxh0gHyQfKB8sHzEfAAFjaRsfHR8AoKYqcgAAoHkqcgBlAOUAkx3tIWVzAKDJIuEhcnIAoHYpdSJlc3QAAKB7KgABUGk1HzkfYQByAACglillocMlAgdfEnIAAAFkdUIfRx9zImhhcgAAoEop6CFhcgCgZikAAWVuTx9WH3IjdG5lcXEAAOBoIgD+xQBUHwAHRGFjZGVmaGlsbm9wc3VuH3Ifoh+rH68ftx+7H74f5h/uH/MfBwj/HwsgxCFvdACgOiIAAmNscHJ5H30fiR+eH3IAO4CvAK9AAAFldIEfgx8AoEImZaAgJ3MAZQAAoCAnc6CmIXQAbwCAoaYhZGx1AJQfmB+cH28AdwDuAHkDZQBmAPQA6gbwAOkO6yFlcgCgriUAAW95ph+qH+0hbWEAoCkqPGThIXNoAKAUIOElc3VyZWRhbmdsZQCgISJyAADgNdgq3W8AAKAnIYABY2RuAMQfyR/bH3IAbwA7gLUAtUBhoiMi0B8AANMf1x9zAPQAKxFpAHIAAKDwKm8AdAA7gLcAt0B1AHMA4qESIh4TAADjH3WgOCIAoCoqYwHqH+0fcAAAoNsq8gB+GnAAbAB1APMACAgAAWRw9x/7H+UhbHMAoKciZgAA4DXYXt0AAWN0AyAHIHIAAOA12MLc8CFvcwCgPiJsobwDECAVIPQiaW1hcACguCJhAPAAEyAADEdMUlZhYmNkZWZnaGlqbG1vcHJzdHV2dzwgRyBmIG0geSCqILgg2iDeIBEhFSEyIUMhTSFQIZwhnyHSIQAiIyKLIrEivyIUIwABZ3RAIEMgAODZIjgD9uBrItIgBwmAAWVsdABNIF8gYiBmAHQAAAFhclMgWCByInJvdwAAoM0h6SRnaHRhcnJvdwCgziEA4NgiOAP24Goi0iBfCekkZ2h0YXJyb3cAoM8hAAFEZHEgdSDhIXNoAKCvIuEhc2gAoK4igAJiY25wdACCIIYgiSCNIKIgbABhAACgByL1IXRlRGFnAADgICLSIACiSSJFaW9wlSCYIJwgniAA4HAqOANkAADgSyI4A3MASWFyAG8A+AAyCnUAcgBhoG4mbADzoG4mmwjzAa8gAACzIHAAO4CgAKBAbQBwAOXgTiI4AyoJgAJhZW91eQDBIMogzSDWINkg8AHGIAAAyCAAoEMqbwBuAEhh5CFpbEZhbgBnAGSgRyJvAHQAAOBtKjgDcAAAoEIqPWThIXNoAKATIACjYCJBYWRxc3jpIO0g+SD+IAIhDCFyAHIAAKDXIXIAAAFocvIg9SBrAACgJClvoJch9wAGD28AdAAA4FAiOAN1AGkA9gC7CAABZWkGIQohYQByAACgKCntAN8I6SFzdPOgBCLlCHIAAOA12CvdAAJFZXN0/wgcISshLiHxoXEiIiEAABMJ8aFxIgAJAAAnIWwAYQBuAPQAEwlpAO0AGQlyoG8iAKBvIoABQWFwADghOyE/IXIA8gBeIHIAcgAAoK4hYQByAACg8ipzogsiSiEAAAAAxwtkoPwiAKD6ImMAeQBaZIADQUVhZGVzdABcIV8hYiFmIWkhkyGWIXIA8gBXIADgZiI4A3IAcgAAoJohcgAAoCUggKFwImZxcwBwIYQhjiF0AAABYXJ1IXohcgByAG8A9wBlIWkAZwBoAHQAYQByAHIAbwD3AD4h8aFwImAhAACKIWwAYQBuAPQAZwlz4H0qOAMAoG4iaQDtAG0JcqBuImkA5aDqIkUJaQDkADoKAAFwdKMhpyFmAADgNdhf3YCBrAA7aW4AriGvIcchrEBuAIChCSJFZHYAtyG6Ib8hAOD5IjgDbwB0AADg9SI4A+EB1gjEIcYhAKD3IgCg9iJpAHagDCLhAagJzyHRIQCg/iIAoP0igAFhb3IA2CHsIfEhcgCAoSYiYXN0AOAh5SHpIWwAbABlAOwAywhsAADg/SrlIADgAiI4A2wiaW50AACgFCrjoYAi9yEAAPohdQDlAJsJY+CvKjgDZaCAIvEAkwkAAkFhaXQHIgoiFyIeInIA8gBsIHIAcgAAoZshY3cRIhQiAOAzKTgDAOCdITgDZyRodGFycm93AACgmyFyAGkA5aDrIr4JgANjaGltcHF1AC8iPCJHIpwhTSJQIloigKGBImNlcgA2Iv0JOSJ1AOUABgoA4DXYw9zvIXJ0bQKdIQAAAABEImEAcgDhAOEhbQBloEEi8aBEIiYKYQDyAMsIcwB1AAABYnBWIlgi5QDUCeUA3wmAAWJjcABgInMieCKAoYQiRWVzAGci7glqIgDgxSo4A2UAdABl4IIi0iBxAPGgiCJoImMAZaCBIvEA/gmAoYUiRWVzAH8iFgqCIgDgxio4A2UAdABl4IMi0iBxAPGgiSKAIgACZ2lscpIilCKaIpwi7AAMCWwAZABlADuA8QDxQOcAWwlpI2FuZ2xlAAABbHKkIqoi5SFmdGWg6iLxAEUJaSJnaHQAZaDrIvEAvgltoL0DAKEjAGVzuCK8InIAbwAAoBYhcAAAoAcggARESGFkZ2lscnMAziLSItYi2iLeIugi7SICIw8j4SFzaACgrSLhIXJyAKAEKXAAAOBNItIg4SFzaACgrCIAAWV04iLlIgDgZSLSIADgPgDSIG4iZmluAACg3imAAUFldADzIvci+iJyAHIAAKACKQDgZCLSIHLgPADSIGkAZQAA4LQi0iAAAUF0BiMKI3IAcgAAoAMp8iFpZQDgtSLSIGkAbQAA4Dwi0iCAAUFhbgAaIx4jKiNyAHIAAKDWIXIAAAFociMjJiNrAACgIylvoJYh9wD/DuUhYXIAoCcpUxJqFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVCMAAF4jaSN/I4IjjSOeI8AUAAAAAKYjwCMAANoj3yMAAO8jHiQvJD8kRCQAAWNzVyNsFHUAdABlADuA8wDzQAABaXlhI2cjcgBjoJoiO4D0APRAPmSAAmFiaW9zAHEjdCN3I3EBeiNzAOgAdhTsIWFjUWF2AACgOCrvIWxkAKC8KewhaWdTYQABY3KFI4kjaQByAACgvykA4DXYLN1vA5QjAAAAAJYjAACcI24A22JhAHYAZQA7gPIA8kAAoMEpAAFibaEjjAphAHIAAKC1KQACYWNpdKwjryO6I70jcgDyAFkUAAFpcrMjtiNyAACgvinvIXNzAKC7KW4A5QDZCgCgwCmAAWFlaQDFI8gjyyNjAHIATWFnAGEAyWOAAWNkbgDRI9Qj1iPyIW9uv2MAoLYpdQDzAHgBcABmAADgNdhg3YABYWVsAOQj5yPrI3IAAKC3KXIAcAAAoLkpdQDzAHwBAKMoImFkaW9zdvkj/CMPJBMkFiQbJHIA8gBeFIChXSplZm0AAyQJJAwkcgBvoDQhZgAAoDQhO4CqAKpAO4C6ALpA5yFvZgCgtiJyAACgVipsIm9wZQAAoFcqAKBbKoABY2xvACMkJSQrJPIACCRhAHMAaAA7gPgA+EBsAACgmCJpAGwBMyQ4JGQAZQA7gPUA9UBlAHMAYaCXInMAAKA2Km0AbAA7gPYA9kDiIWFyAKA9I+EKXiQAAHokAAB8JJQkAACYJKkkAAAAALUkEQsAAPAkAAAAAAQleiUAAIMlcgCAoSUiYXN0AGUkbyQBCwCBtgA7bGokayS2QGwAZQDsABgDaQJ1JAAAAAB4JG0AAKDzKgCg/Sp5AD9kcgCAAmNpbXB0AIUkiCSLJJkSjyRuAHQAJWBvAGQALmBpAGwAAKAwIOUhbmsAoDEgcgAA4DXYLd2AAWltbwCdJKAkpCR2oMYD1WNtAGEA9AD+B24AZQAAoA4m9KHAA64kAAC0JGMjaGZvcmsAAKDUItZjAAFhdbgkxCRuAAABY2u9JMIkawBooA8hAKAOIfYAaRpzAACkKwBhYmNkZW1zdNMkIRPXJNsk4STjJOck6yTjIWlyAKAjKmkAcgAAoCIqAAFvdYsW3yQAoCUqAKByKm4AO4CxALFAaQBtAACgJip3AG8AAKAnKoABaXB1APUk+iT+JO4idGludACgFSpmAADgNdhh3W4AZAA7gKMAo0CApHoiRWFjZWlub3N1ABMlFSUYJRslTCVRJVklSSV1JQCgsypwAACgtyp1AOUAPwtjoK8qgKJ6ImFjZW5zACclLSU0JTYlSSVwAHAAcgBvAPgAFyV1AHIAbAB5AGUA8QA/C/EAOAuAAWFlcwA8JUElRSXwInByb3gAoLkqcQBxAACgtSppAG0AAKDoImkA7QBEC20AZQDzoDIgIguAAUVhcwBDJVclRSXwAEAlgAFkZnAATwtfJXElgAFhbHMAZSVpJW0l7CFhcgCgLiPpIW5lAKASI/UhcmYAoBMjdKAdIu8AWQvyIWVsAKCwIgABY2l9JYElcgAA4DXYxdzIY24iY3NwAACgCCAAA2Zpb3BzdZElKxuVJZolnyWkJXIAAOA12C7dcABmAADgNdhi3XIiaW1lAACgVyBjAHIAAOA12MbcgAFhZW8AqiW6JcAldAAAAWVpryW2JXIAbgBpAG8AbgDzABkFbgB0AACgFipzAHQAZaA/APEACRj0AG0LgApBQkhhYmNkZWZoaWxtbm9wcnN0dXgA4yXyJfYl+iVpJpAmpia9JtUm5ib4JlonaCdxJ3UnnietJ7EnyCfiJ+cngAFhcnQA6SXsJe4lcgDyAJkM8gD6AuEhaWwAoBwpYQByAPIA3BVhAHIAAKBkKYADY2RlbnFydAAGJhAmEyYYJiYmKyZaJgABZXUKJg0mAOA9IjEDdABlAFVhaQDjACAN7SJwdHl2AKCzKWcAgKHpJ2RlbAAgJiImJCYAoJIpAKClKeUA9wt1AG8AO4C7ALtAcgAApZIhYWJjZmhscHN0dz0mQCZFJkcmSiZMJk4mUSZVJlgmcAAAoHUpZqDlIXMAAKAgKQCgMylzAACgHinrALka8ACVHmwAAKBFKWkAbQAAoHQpbAAAoKMhAKCdIQABYWleJmImaQBsAACgGilvAG6gNiJhAGwA8wB2C4ABYWJyAG8mciZ2JnIA8gAvEnIAawAAoHMnAAFha3omgSZjAAABZWt/JoAmfWBdYAABZXOFJocmAKCMKWwAAAFkdYwmjiYAoI4pAKCQKQACYWV1eZcmmiajJqUm8iFvbllhAAFkaZ4moSZpAGwAV2HsAA8M4gCAJkBkAAJjbHFzrSawJrUmuiZhAACgNylkImhhcgAAoGkpdQBvAPKgHSCjAWgAAKCzIYABYWNnAMMm0iaUC2wAgKEcIWlwcwDLJs4migxuAOUAoAxhAHIA9ADaC3QAAKCtJYABaWxyANsm3ybjJvMhaHQAoH0pbwBvAPIANgwA4DXYL90AAWFv6ib1JnIAAAFkde8m8SYAoMEhbKDAIQCgbCl2oMED8WOAAWducwD+Jk4nUCdoAHQAAANhaGxyc3QKJxInISc1Jz0nRydyInJvdwB0oJIhYQDpAFYmYSNycG9vbgAAAWR1GiceJ28AdwDuAPAmcAAAoMAh5SFmdAABYWgnJy0ncgByAG8AdwDzAAkMYQByAHAAbwBvAG4A8wATBGklZ2h0YXJyb3dzAACgySFxAHUAaQBnAGEAcgByAG8A9wBZJugkcmVldGltZXMAoMwiZwDaYmkAbgBnAGQAbwB0AHMAZQDxABwYgAFhaG0AYCdjJ2YncgDyAAkMYQDyABMEAKAPIG8idXN0AGGgsSPjIWhlAKCxI+0haWQAoO4qAAJhYnB0fCeGJ4knmScAAW5ygCeDJ2cAAKDtJ3IAAKD+IXIA6wAcDIABYWZsAI8nkieVJ3IAAKCGKQDgNdhj3XUAcwAAoC4qaSJtZXMAAKA1KgABYXCiJ6gncgBnoCkAdAAAoJQp7yJsaW50AKASKmEAcgDyADwnAAJhY2hxuCe8J6EMwCfxIXVvAKA6IHIAAOA12MfcAAFidYAmxCdvAPKgGSCoAYABaGlyAM4n0ifWJ3IAZQDlAE0n7SFlcwCgyiJpAIChuSVlZmwAXAxjEt4n9CFyaQCgzinsInVoYXIAoGgpAKAeIWENBSgJKA0oSyhVKIYoAACLKLAoAAAAAOMo5ygAABApJCkxKW0pcSmHKaYpAACYKgAAAACxKmMidXRlAFthcQB1AO8ABR+ApHsiRWFjZWlucHN5ABwoHignKCooLygyKEEoRihJKACgtCrwASMoAAAlKACguCpvAG4AYWF1AOUAgw1koLAqaQBsAF9hcgBjAF1hgAFFYXMAOCg6KD0oAKC2KnAAAKC6KmkAbQAAoOki7yJsaW50AKATKmkA7QCIDUFkbwB0AGKixSKRFgAAAABTKACgZiqAA0FhY21zdHgAYChkKG8ocyh1KHkogihyAHIAAKDYIXIAAAFocmkoayjrAJAab6CYIfcAzAd0ADuApwCnQGkAO2D3IWFyAKApKW0AAAFpbn4ozQBuAHUA8wDOAHQAAKA2J3IA7+A12DDdIxkAAmFjb3mRKJUonSisKHIAcAAAoG8mAAFoeZkonChjAHkASWRIZHIAdABtAqUoAAAAAKgoaQDkAFsPYQByAGEA7ABsJDuArQCtQAABZ22zKLsobQBhAAChwwNmdroouijCY4CjPCJkZWdsbnByAMgozCjPKNMo1yjaKN4obwB0AACgairxoEMiCw5FoJ4qAKCgKkWgnSoAoJ8qZQAAoEYi7CF1cwCgJCrhIXJyAKByKWEAcgDyAPwMAAJhZWl07Sj8KAEpCCkAAWxz8Sj4KGwAcwBlAHQAbQDpAH8oaABwAACgMyrwImFyc2wAoOQpAAFkbFoPBSllAACgIyNloKoqc6CsKgDgrCoA/oABZmxwABUpGCkfKfQhY3lMZGKgLwBhoMQpcgAAoD8jZgAA4DXYZN1hAAABZHIoKRcDZQBzAHWgYCZpAHQAAKBgJoABY3N1ADYpRilhKQABYXU6KUApcABzoJMiAOCTIgD+cABzoJQiAOCUIgD+dQAAAWJwSylWKQChjyJlcz4NUCllAHQAZaCPIvEAPw0AoZAiZXNIDVspZQB0AGWgkCLxAEkNAKGhJWFmZilbBHIAZQFrKVwEAKChJWEAcgDyAAMNAAJjZW10dyl7KX8pgilyAADgNdjI3HQAbQDuAM4AaQDsAAYpYQByAOYAVw0AAWFyiimOKXIA5qAGJhESAAFhbpIpoylpImdodAAAAWVwmSmgKXAAcwBpAGwAbwDuANkXaADpAKAkcwCvYIACYmNtbnAArin8KY4NJSooKgCkgiJFZGVtbnByc7wpvinCKcgpzCnUKdgp3CkAoMUqbwB0AACgvSpkoIYibwB0AACgwyr1IWx0AKDBKgABRWXQKdIpAKDLKgCgiiLsIXVzAKC/KuEhcnIAoHkpgAFlaXUA4inxKfQpdAAAoYIiZW7oKewpcQDxoIYivSllAHEA8aCKItEpbQAAoMcqAAFicPgp+ikAoNUqAKDTKmMAgKJ7ImFjZW5zAAcqDSoUKhYqRihwAHAAcgBvAPgAIyh1AHIAbAB5AGUA8QCDDfEAfA2AAWFlcwAcKiIqPShwAHAAcgBvAPgAPChxAPEAOShnAACgaiYApoMiMTIzRWRlaGxtbnBzPCo/KkIqRSpHKlIqWCpjKmcqaypzKncqO4C5ALlAO4CyALJAO4CzALNAAKDGKgABb3NLKk4qdAAAoL4qdQBiAACg2CpkoIcibwB0AACgxCpzAAABb3VdKmAqbAAAoMknYgAAoNcq4SFycgCgeyn1IWx0AKDCKgABRWVvKnEqAKDMKgCgiyLsIXVzAKDAKoABZWl1AH0qjCqPKnQAAKGDImVugyqHKnEA8aCHIkYqZQBxAPGgiyJwKm0AAKDIKgABYnCTKpUqAKDUKgCg1iqAAUFhbgCdKqEqrCpyAHIAAKDZIXIAAAFocqYqqCrrAJUab6CZIfcAxQf3IWFyAKAqKWwAaQBnADuA3wDfQOELzyrZKtwq6SrsKvEqAAD1KjQrAAAAAAAAAAAAAEwrbCsAAHErvSsAAAAAAADRK3IC1CoAAAAA2CrnIWV0AKAWI8RjcgDrAOUKgAFhZXkA4SrkKucq8iFvbmVh5CFpbGNhQmRvAPQAIg5sInJlYwAAoBUjcgAA4DXYMd0AAmVpa2/7KhIrKCsuK/IBACsAAAkrZQAAATRm6g0EK28AcgDlAOsNYQBzorgDECsAAAAAEit5AG0A0WMAAWNuFislK2sAAAFhcxsrIStwAHAAcgBvAPgAFw5pAG0AAKA8InMA8AD9DQABYXMsKyEr8AAXDnIAbgA7gP4A/kDsATgrOyswG2QA5QBnAmUAcwCAgdcAO2JkAEMrRCtJK9dAYaCgInIAAKAxKgCgMCqAAWVwcwBRK1MraSvhAAkh4qKkIlsrXysAAAAAYytvAHQAAKA2I2kAcgAAoPEqb+A12GXdcgBrAACg2irhAHgociJpbWUAAKA0IIABYWlwAHYreSu3K2QA5QC+DYADYWRlbXBzdACFK6MrmiunK6wrsCuzK24iZ2xlAACitSVkbHFykCuUK5ornCvvIXduAKC/JeUhZnRloMMl8QACBwCgXCJpImdodABloLkl8QBdDG8AdAAAoOwlaSJudXMAAKA6KuwhdXMAoDkqYgAAoM0p6SFtZQCgOyrlInppdW0AoOIjgAFjaHQAwivKK80rAAFyecYrySsA4DXYydxGZGMAeQBbZPIhb2tnYQABaW/UK9creAD0ANERaCJlYWQAAAFsct4r5ytlAGYAdABhAHIAcgBvAPcAXQbpJGdodGFycm93AKCgIQAJQUhhYmNkZmdobG1vcHJzdHV3CiwNLBEsHSwnLDEsQCxLLFIsYix6LIQsjyzLLOgs7Sz/LAotcgDyAAkDYQByAACgYykAAWNyFSwbLHUAdABlADuA+gD6QPIACQ1yAOMBIywAACUseQBeZHYAZQBtYQABaXkrLDAscgBjADuA+wD7QENkgAFhYmgANyw6LD0scgDyANEO7CFhY3FhYQDyAOAOAAFpckQsSCzzIWh0AKB+KQDgNdgy3XIAYQB2AGUAO4D5APlAYQFWLF8scgAAAWxyWixcLACgvyEAoL4hbABrAACggCUAAWN0Zix2LG8CbCwAAAAAcyxyAG4AZaAcI3IAAKAcI28AcAAAoA8jcgBpAACg+CUAAWFsfiyBLGMAcgBrYTuAqACoQAABZ3CILIssbwBuAHNhZgAA4DXYZt0AA2FkaGxzdZksniynLLgsuyzFLHIAcgBvAPcACQ1vAHcAbgBhAHIAcgBvAPcA2A5hI3Jwb29uAAABbHKvLLMsZQBmAPQAWyxpAGcAaAD0AF0sdQDzAKYOaQAAocUDaGzBLMIs0mNvAG4AxWPwI2Fycm93cwCgyCGAAWNpdADRLOEs5CxvAtcsAAAAAN4scgBuAGWgHSNyAACgHSNvAHAAAKAOI24AZwBvYXIAaQAAoPklYwByAADgNdjK3IABZGlyAPMs9yz6LG8AdAAAoPAi7CFkZWlhaQBmoLUlAKC0JQABYW0DLQYtcgDyAMosbAA7gPwA/EDhIm5nbGUAoKcpgAdBQkRhY2RlZmxub3Byc3oAJy0qLTAtNC2bLZ0toS2/LcMtxy3TLdgt3C3gLfwtcgDyABADYQByAHag6CoAoOkqYQBzAOgA/gIAAW5yOC08LechcnQAoJwpgANla25wcnN0AJkpSC1NLVQtXi1iLYItYQBwAHAA4QAaHG8AdABoAGkAbgDnAKEXgAFoaXIAoSmzJFotbwBwAPQAdCVooJUh7wD4JgABaXVmLWotZwBtAOEAuygAAWJwbi14LXMjZXRuZXEAceCKIgD+AODLKgD+cyNldG5lcQBx4IsiAP4A4MwqAP4AAWhyhi2KLWUAdADhABIraSNhbmdsZQAAAWxyki2WLeUhZnQAoLIiaSJnaHQAAKCzInkAMmThIXNoAKCiIoABZWxyAKcttC24LWKiKCKuLQAAAACyLWEAcgAAoLsicQAAoFoi7CFpcACg7iIAAWJ0vC1eD2EA8gBfD3IAAOA12DPddAByAOkAlS1zAHUAAAFicM0t0C0A4IIi0iAA4IMi0iBwAGYAAOA12GfdcgBvAPAAWQt0AHIA6QCaLQABY3XkLegtcgAA4DXYy9wAAWJw7C30LW4AAAFFZXUt8S0A4IoiAP5uAAABRWV/LfktAOCLIgD+6SJnemFnAKCaKYADY2Vmb3BycwANLhAuJS4pLiMuLi40LukhcmN1YQABZGkULiEuAAFiZxguHC5hAHIAAKBfKmUAcaAnIgCgWSLlIXJwAKAYIXIAAOA12DTdcABmAADgNdho3WWgQCJhAHQA6ABqD2MAcgAA4DXYzNzjCuQRUC4AAFQuAABYLmIuAAAAAGMubS5wLnQuAAAAAIguki4AAJouJxIqEnQAcgDpAB0ScgAA4DXYNd0AAUFhWy5eLnIA8gDnAnIA8gCTB75jAAFBYWYuaS5yAPIA4AJyAPIAjAdhAPAAeh5pAHMAAKD7IoABZHB0APgReS6DLgABZmx9LoAuAOA12GnddQDzAP8RaQBtAOUABBIAAUFhiy6OLnIA8gDuAnIA8gCaBwABY3GVLgoScgAA4DXYzdwAAXB0nS6hLmwAdQDzACUScgDpACASAARhY2VmaW9zdbEuvC7ELsguzC7PLtQu2S5jAAABdXm2LrsudABlADuA/QD9QE9kAAFpecAuwy5yAGMAd2FLZG4AO4ClAKVAcgAA4DXYNt1jAHkAV2RwAGYAAOA12GrdYwByAADgNdjO3AABY23dLt8ueQBOZGwAO4D/AP9AAAVhY2RlZmhpb3N38y73Lv8uAi8MLxAvEy8YLx0vIi9jInV0ZQB6YQABYXn7Lv4u8iFvbn5hN2RvAHQAfGEAAWV0Bi8KL3QAcgDmAB8QYQC2Y3IAAOA12DfdYwB5ADZk5yJyYXJyAKDdIXAAZgAA4DXYa91jAHIAAOA12M/cAAFqbiYvKC8AoA0gagAAoAwg");

// node_modules/.pnpm/entities@7.0.1/node_modules/entities/dist/esm/generated/decode-data-xml.js
var xmlDecodeTree = /* @__PURE__ */ decodeBase64("AAJhZ2xxBwARABMAFQBtAg0AAAAAAA8AcAAmYG8AcwAnYHQAPmB0ADxg9SFvdCJg");

// node_modules/.pnpm/entities@7.0.1/node_modules/entities/dist/esm/internal/bin-trie-flags.js
var BinTrieFlags;
(function(BinTrieFlags3) {
  BinTrieFlags3[BinTrieFlags3["VALUE_LENGTH"] = 49152] = "VALUE_LENGTH";
  BinTrieFlags3[BinTrieFlags3["FLAG13"] = 8192] = "FLAG13";
  BinTrieFlags3[BinTrieFlags3["BRANCH_LENGTH"] = 8064] = "BRANCH_LENGTH";
  BinTrieFlags3[BinTrieFlags3["JUMP_TABLE"] = 127] = "JUMP_TABLE";
})(BinTrieFlags || (BinTrieFlags = {}));

// node_modules/.pnpm/entities@7.0.1/node_modules/entities/dist/esm/decode.js
var CharCodes;
(function(CharCodes4) {
  CharCodes4[CharCodes4["NUM"] = 35] = "NUM";
  CharCodes4[CharCodes4["SEMI"] = 59] = "SEMI";
  CharCodes4[CharCodes4["EQUALS"] = 61] = "EQUALS";
  CharCodes4[CharCodes4["ZERO"] = 48] = "ZERO";
  CharCodes4[CharCodes4["NINE"] = 57] = "NINE";
  CharCodes4[CharCodes4["LOWER_A"] = 97] = "LOWER_A";
  CharCodes4[CharCodes4["LOWER_F"] = 102] = "LOWER_F";
  CharCodes4[CharCodes4["LOWER_X"] = 120] = "LOWER_X";
  CharCodes4[CharCodes4["LOWER_Z"] = 122] = "LOWER_Z";
  CharCodes4[CharCodes4["UPPER_A"] = 65] = "UPPER_A";
  CharCodes4[CharCodes4["UPPER_F"] = 70] = "UPPER_F";
  CharCodes4[CharCodes4["UPPER_Z"] = 90] = "UPPER_Z";
})(CharCodes || (CharCodes = {}));
var TO_LOWER_BIT = 32;
function isNumber(code) {
  return code >= CharCodes.ZERO && code <= CharCodes.NINE;
}
function isHexadecimalCharacter(code) {
  return code >= CharCodes.UPPER_A && code <= CharCodes.UPPER_F || code >= CharCodes.LOWER_A && code <= CharCodes.LOWER_F;
}
function isAsciiAlphaNumeric(code) {
  return code >= CharCodes.UPPER_A && code <= CharCodes.UPPER_Z || code >= CharCodes.LOWER_A && code <= CharCodes.LOWER_Z || isNumber(code);
}
function isEntityInAttributeInvalidEnd(code) {
  return code === CharCodes.EQUALS || isAsciiAlphaNumeric(code);
}
var EntityDecoderState;
(function(EntityDecoderState3) {
  EntityDecoderState3[EntityDecoderState3["EntityStart"] = 0] = "EntityStart";
  EntityDecoderState3[EntityDecoderState3["NumericStart"] = 1] = "NumericStart";
  EntityDecoderState3[EntityDecoderState3["NumericDecimal"] = 2] = "NumericDecimal";
  EntityDecoderState3[EntityDecoderState3["NumericHex"] = 3] = "NumericHex";
  EntityDecoderState3[EntityDecoderState3["NamedEntity"] = 4] = "NamedEntity";
})(EntityDecoderState || (EntityDecoderState = {}));
var DecodingMode;
(function(DecodingMode3) {
  DecodingMode3[DecodingMode3["Legacy"] = 0] = "Legacy";
  DecodingMode3[DecodingMode3["Strict"] = 1] = "Strict";
  DecodingMode3[DecodingMode3["Attribute"] = 2] = "Attribute";
})(DecodingMode || (DecodingMode = {}));
var EntityDecoder = class {
  constructor(decodeTree, emitCodePoint, errors) {
    this.decodeTree = decodeTree;
    this.emitCodePoint = emitCodePoint;
    this.errors = errors;
    this.state = EntityDecoderState.EntityStart;
    this.consumed = 1;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.decodeMode = DecodingMode.Strict;
    this.runConsumed = 0;
  }
  /** Resets the instance to make it reusable. */
  startEntity(decodeMode) {
    this.decodeMode = decodeMode;
    this.state = EntityDecoderState.EntityStart;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.consumed = 1;
    this.runConsumed = 0;
  }
  /**
   * Write an entity to the decoder. This can be called multiple times with partial entities.
   * If the entity is incomplete, the decoder will return -1.
   *
   * Mirrors the implementation of `getDecoder`, but with the ability to stop decoding if the
   * entity is incomplete, and resume when the next string is written.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The offset at which the entity begins. Should be 0 if this is not the first call.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  write(input, offset) {
    switch (this.state) {
      case EntityDecoderState.EntityStart: {
        if (input.charCodeAt(offset) === CharCodes.NUM) {
          this.state = EntityDecoderState.NumericStart;
          this.consumed += 1;
          return this.stateNumericStart(input, offset + 1);
        }
        this.state = EntityDecoderState.NamedEntity;
        return this.stateNamedEntity(input, offset);
      }
      case EntityDecoderState.NumericStart: {
        return this.stateNumericStart(input, offset);
      }
      case EntityDecoderState.NumericDecimal: {
        return this.stateNumericDecimal(input, offset);
      }
      case EntityDecoderState.NumericHex: {
        return this.stateNumericHex(input, offset);
      }
      case EntityDecoderState.NamedEntity: {
        return this.stateNamedEntity(input, offset);
      }
    }
  }
  /**
   * Switches between the numeric decimal and hexadecimal states.
   *
   * Equivalent to the `Numeric character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericStart(input, offset) {
    if (offset >= input.length) {
      return -1;
    }
    if ((input.charCodeAt(offset) | TO_LOWER_BIT) === CharCodes.LOWER_X) {
      this.state = EntityDecoderState.NumericHex;
      this.consumed += 1;
      return this.stateNumericHex(input, offset + 1);
    }
    this.state = EntityDecoderState.NumericDecimal;
    return this.stateNumericDecimal(input, offset);
  }
  /**
   * Parses a hexadecimal numeric entity.
   *
   * Equivalent to the `Hexademical character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericHex(input, offset) {
    while (offset < input.length) {
      const char = input.charCodeAt(offset);
      if (isNumber(char) || isHexadecimalCharacter(char)) {
        const digit = char <= CharCodes.NINE ? char - CharCodes.ZERO : (char | TO_LOWER_BIT) - CharCodes.LOWER_A + 10;
        this.result = this.result * 16 + digit;
        this.consumed++;
        offset++;
      } else {
        return this.emitNumericEntity(char, 3);
      }
    }
    return -1;
  }
  /**
   * Parses a decimal numeric entity.
   *
   * Equivalent to the `Decimal character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericDecimal(input, offset) {
    while (offset < input.length) {
      const char = input.charCodeAt(offset);
      if (isNumber(char)) {
        this.result = this.result * 10 + (char - CharCodes.ZERO);
        this.consumed++;
        offset++;
      } else {
        return this.emitNumericEntity(char, 2);
      }
    }
    return -1;
  }
  /**
   * Validate and emit a numeric entity.
   *
   * Implements the logic from the `Hexademical character reference start
   * state` and `Numeric character reference end state` in the HTML spec.
   *
   * @param lastCp The last code point of the entity. Used to see if the
   *               entity was terminated with a semicolon.
   * @param expectedLength The minimum number of characters that should be
   *                       consumed. Used to validate that at least one digit
   *                       was consumed.
   * @returns The number of characters that were consumed.
   */
  emitNumericEntity(lastCp, expectedLength) {
    var _a3;
    if (this.consumed <= expectedLength) {
      (_a3 = this.errors) === null || _a3 === void 0 ? void 0 : _a3.absenceOfDigitsInNumericCharacterReference(this.consumed);
      return 0;
    }
    if (lastCp === CharCodes.SEMI) {
      this.consumed += 1;
    } else if (this.decodeMode === DecodingMode.Strict) {
      return 0;
    }
    this.emitCodePoint(replaceCodePoint(this.result), this.consumed);
    if (this.errors) {
      if (lastCp !== CharCodes.SEMI) {
        this.errors.missingSemicolonAfterCharacterReference();
      }
      this.errors.validateNumericCharacterReference(this.result);
    }
    return this.consumed;
  }
  /**
   * Parses a named entity.
   *
   * Equivalent to the `Named character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNamedEntity(input, offset) {
    const { decodeTree } = this;
    let current = decodeTree[this.treeIndex];
    let valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
    while (offset < input.length) {
      if (valueLength === 0 && (current & BinTrieFlags.FLAG13) !== 0) {
        const runLength = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
        if (this.runConsumed === 0) {
          const firstChar = current & BinTrieFlags.JUMP_TABLE;
          if (input.charCodeAt(offset) !== firstChar) {
            return this.result === 0 ? 0 : this.emitNotTerminatedNamedEntity();
          }
          offset++;
          this.excess++;
          this.runConsumed++;
        }
        while (this.runConsumed < runLength) {
          if (offset >= input.length) {
            return -1;
          }
          const charIndexInPacked = this.runConsumed - 1;
          const packedWord = decodeTree[this.treeIndex + 1 + (charIndexInPacked >> 1)];
          const expectedChar = charIndexInPacked % 2 === 0 ? packedWord & 255 : packedWord >> 8 & 255;
          if (input.charCodeAt(offset) !== expectedChar) {
            this.runConsumed = 0;
            return this.result === 0 ? 0 : this.emitNotTerminatedNamedEntity();
          }
          offset++;
          this.excess++;
          this.runConsumed++;
        }
        this.runConsumed = 0;
        this.treeIndex += 1 + (runLength >> 1);
        current = decodeTree[this.treeIndex];
        valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
      }
      if (offset >= input.length)
        break;
      const char = input.charCodeAt(offset);
      if (char === CharCodes.SEMI && valueLength !== 0 && (current & BinTrieFlags.FLAG13) !== 0) {
        return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
      }
      this.treeIndex = determineBranch(decodeTree, current, this.treeIndex + Math.max(1, valueLength), char);
      if (this.treeIndex < 0) {
        return this.result === 0 || // If we are parsing an attribute
        this.decodeMode === DecodingMode.Attribute && // We shouldn't have consumed any characters after the entity,
        (valueLength === 0 || // And there should be no invalid characters.
        isEntityInAttributeInvalidEnd(char)) ? 0 : this.emitNotTerminatedNamedEntity();
      }
      current = decodeTree[this.treeIndex];
      valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
      if (valueLength !== 0) {
        if (char === CharCodes.SEMI) {
          return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
        }
        if (this.decodeMode !== DecodingMode.Strict && (current & BinTrieFlags.FLAG13) === 0) {
          this.result = this.treeIndex;
          this.consumed += this.excess;
          this.excess = 0;
        }
      }
      offset++;
      this.excess++;
    }
    return -1;
  }
  /**
   * Emit a named entity that was not terminated with a semicolon.
   *
   * @returns The number of characters consumed.
   */
  emitNotTerminatedNamedEntity() {
    var _a3;
    const { result, decodeTree } = this;
    const valueLength = (decodeTree[result] & BinTrieFlags.VALUE_LENGTH) >> 14;
    this.emitNamedEntityData(result, valueLength, this.consumed);
    (_a3 = this.errors) === null || _a3 === void 0 ? void 0 : _a3.missingSemicolonAfterCharacterReference();
    return this.consumed;
  }
  /**
   * Emit a named entity.
   *
   * @param result The index of the entity in the decode tree.
   * @param valueLength The number of bytes in the entity.
   * @param consumed The number of characters consumed.
   *
   * @returns The number of characters consumed.
   */
  emitNamedEntityData(result, valueLength, consumed) {
    const { decodeTree } = this;
    this.emitCodePoint(valueLength === 1 ? decodeTree[result] & ~(BinTrieFlags.VALUE_LENGTH | BinTrieFlags.FLAG13) : decodeTree[result + 1], consumed);
    if (valueLength === 3) {
      this.emitCodePoint(decodeTree[result + 2], consumed);
    }
    return consumed;
  }
  /**
   * Signal to the parser that the end of the input was reached.
   *
   * Remaining data will be emitted and relevant errors will be produced.
   *
   * @returns The number of characters consumed.
   */
  end() {
    var _a3;
    switch (this.state) {
      case EntityDecoderState.NamedEntity: {
        return this.result !== 0 && (this.decodeMode !== DecodingMode.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
      }
      case EntityDecoderState.NumericDecimal: {
        return this.emitNumericEntity(0, 2);
      }
      case EntityDecoderState.NumericHex: {
        return this.emitNumericEntity(0, 3);
      }
      case EntityDecoderState.NumericStart: {
        (_a3 = this.errors) === null || _a3 === void 0 ? void 0 : _a3.absenceOfDigitsInNumericCharacterReference(this.consumed);
        return 0;
      }
      case EntityDecoderState.EntityStart: {
        return 0;
      }
    }
  }
};
function determineBranch(decodeTree, current, nodeIndex, char) {
  const branchCount = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
  const jumpOffset = current & BinTrieFlags.JUMP_TABLE;
  if (branchCount === 0) {
    return jumpOffset !== 0 && char === jumpOffset ? nodeIndex : -1;
  }
  if (jumpOffset) {
    const value = char - jumpOffset;
    return value < 0 || value >= branchCount ? -1 : decodeTree[nodeIndex + value] - 1;
  }
  const packedKeySlots = branchCount + 1 >> 1;
  let lo = 0;
  let hi = branchCount - 1;
  while (lo <= hi) {
    const mid = lo + hi >>> 1;
    const slot = mid >> 1;
    const packed = decodeTree[nodeIndex + slot];
    const midKey = packed >> (mid & 1) * 8 & 255;
    if (midKey < char) {
      lo = mid + 1;
    } else if (midKey > char) {
      hi = mid - 1;
    } else {
      return decodeTree[nodeIndex + packedKeySlots + mid];
    }
  }
  return -1;
}

// node_modules/.pnpm/htmlparser2@10.1.0/node_modules/htmlparser2/dist/esm/Tokenizer.js
var CharCodes2;
(function(CharCodes4) {
  CharCodes4[CharCodes4["Tab"] = 9] = "Tab";
  CharCodes4[CharCodes4["NewLine"] = 10] = "NewLine";
  CharCodes4[CharCodes4["FormFeed"] = 12] = "FormFeed";
  CharCodes4[CharCodes4["CarriageReturn"] = 13] = "CarriageReturn";
  CharCodes4[CharCodes4["Space"] = 32] = "Space";
  CharCodes4[CharCodes4["ExclamationMark"] = 33] = "ExclamationMark";
  CharCodes4[CharCodes4["Number"] = 35] = "Number";
  CharCodes4[CharCodes4["Amp"] = 38] = "Amp";
  CharCodes4[CharCodes4["SingleQuote"] = 39] = "SingleQuote";
  CharCodes4[CharCodes4["DoubleQuote"] = 34] = "DoubleQuote";
  CharCodes4[CharCodes4["Dash"] = 45] = "Dash";
  CharCodes4[CharCodes4["Slash"] = 47] = "Slash";
  CharCodes4[CharCodes4["Zero"] = 48] = "Zero";
  CharCodes4[CharCodes4["Nine"] = 57] = "Nine";
  CharCodes4[CharCodes4["Semi"] = 59] = "Semi";
  CharCodes4[CharCodes4["Lt"] = 60] = "Lt";
  CharCodes4[CharCodes4["Eq"] = 61] = "Eq";
  CharCodes4[CharCodes4["Gt"] = 62] = "Gt";
  CharCodes4[CharCodes4["Questionmark"] = 63] = "Questionmark";
  CharCodes4[CharCodes4["UpperA"] = 65] = "UpperA";
  CharCodes4[CharCodes4["LowerA"] = 97] = "LowerA";
  CharCodes4[CharCodes4["UpperF"] = 70] = "UpperF";
  CharCodes4[CharCodes4["LowerF"] = 102] = "LowerF";
  CharCodes4[CharCodes4["UpperZ"] = 90] = "UpperZ";
  CharCodes4[CharCodes4["LowerZ"] = 122] = "LowerZ";
  CharCodes4[CharCodes4["LowerX"] = 120] = "LowerX";
  CharCodes4[CharCodes4["OpeningSquareBracket"] = 91] = "OpeningSquareBracket";
})(CharCodes2 || (CharCodes2 = {}));
var State;
(function(State2) {
  State2[State2["Text"] = 1] = "Text";
  State2[State2["BeforeTagName"] = 2] = "BeforeTagName";
  State2[State2["InTagName"] = 3] = "InTagName";
  State2[State2["InSelfClosingTag"] = 4] = "InSelfClosingTag";
  State2[State2["BeforeClosingTagName"] = 5] = "BeforeClosingTagName";
  State2[State2["InClosingTagName"] = 6] = "InClosingTagName";
  State2[State2["AfterClosingTagName"] = 7] = "AfterClosingTagName";
  State2[State2["BeforeAttributeName"] = 8] = "BeforeAttributeName";
  State2[State2["InAttributeName"] = 9] = "InAttributeName";
  State2[State2["AfterAttributeName"] = 10] = "AfterAttributeName";
  State2[State2["BeforeAttributeValue"] = 11] = "BeforeAttributeValue";
  State2[State2["InAttributeValueDq"] = 12] = "InAttributeValueDq";
  State2[State2["InAttributeValueSq"] = 13] = "InAttributeValueSq";
  State2[State2["InAttributeValueNq"] = 14] = "InAttributeValueNq";
  State2[State2["BeforeDeclaration"] = 15] = "BeforeDeclaration";
  State2[State2["InDeclaration"] = 16] = "InDeclaration";
  State2[State2["InProcessingInstruction"] = 17] = "InProcessingInstruction";
  State2[State2["BeforeComment"] = 18] = "BeforeComment";
  State2[State2["CDATASequence"] = 19] = "CDATASequence";
  State2[State2["InSpecialComment"] = 20] = "InSpecialComment";
  State2[State2["InCommentLike"] = 21] = "InCommentLike";
  State2[State2["BeforeSpecialS"] = 22] = "BeforeSpecialS";
  State2[State2["BeforeSpecialT"] = 23] = "BeforeSpecialT";
  State2[State2["SpecialStartSequence"] = 24] = "SpecialStartSequence";
  State2[State2["InSpecialTag"] = 25] = "InSpecialTag";
  State2[State2["InEntity"] = 26] = "InEntity";
})(State || (State = {}));
function isWhitespace(c) {
  return c === CharCodes2.Space || c === CharCodes2.NewLine || c === CharCodes2.Tab || c === CharCodes2.FormFeed || c === CharCodes2.CarriageReturn;
}
function isEndOfTagSection(c) {
  return c === CharCodes2.Slash || c === CharCodes2.Gt || isWhitespace(c);
}
function isASCIIAlpha(c) {
  return c >= CharCodes2.LowerA && c <= CharCodes2.LowerZ || c >= CharCodes2.UpperA && c <= CharCodes2.UpperZ;
}
var QuoteType;
(function(QuoteType2) {
  QuoteType2[QuoteType2["NoValue"] = 0] = "NoValue";
  QuoteType2[QuoteType2["Unquoted"] = 1] = "Unquoted";
  QuoteType2[QuoteType2["Single"] = 2] = "Single";
  QuoteType2[QuoteType2["Double"] = 3] = "Double";
})(QuoteType || (QuoteType = {}));
var Sequences = {
  Cdata: new Uint8Array([67, 68, 65, 84, 65, 91]),
  // CDATA[
  CdataEnd: new Uint8Array([93, 93, 62]),
  // ]]>
  CommentEnd: new Uint8Array([45, 45, 62]),
  // `-->`
  ScriptEnd: new Uint8Array([60, 47, 115, 99, 114, 105, 112, 116]),
  // `</script`
  StyleEnd: new Uint8Array([60, 47, 115, 116, 121, 108, 101]),
  // `</style`
  TitleEnd: new Uint8Array([60, 47, 116, 105, 116, 108, 101]),
  // `</title`
  TextareaEnd: new Uint8Array([
    60,
    47,
    116,
    101,
    120,
    116,
    97,
    114,
    101,
    97
  ]),
  // `</textarea`
  XmpEnd: new Uint8Array([60, 47, 120, 109, 112])
  // `</xmp`
};
var Tokenizer = class {
  constructor({ xmlMode = false, decodeEntities = true }, cbs) {
    this.cbs = cbs;
    this.state = State.Text;
    this.buffer = "";
    this.sectionStart = 0;
    this.index = 0;
    this.entityStart = 0;
    this.baseState = State.Text;
    this.isSpecial = false;
    this.running = true;
    this.offset = 0;
    this.currentSequence = void 0;
    this.sequenceIndex = 0;
    this.xmlMode = xmlMode;
    this.decodeEntities = decodeEntities;
    this.entityDecoder = new EntityDecoder(xmlMode ? xmlDecodeTree : htmlDecodeTree, (cp, consumed) => this.emitCodePoint(cp, consumed));
  }
  reset() {
    this.state = State.Text;
    this.buffer = "";
    this.sectionStart = 0;
    this.index = 0;
    this.baseState = State.Text;
    this.currentSequence = void 0;
    this.running = true;
    this.offset = 0;
  }
  write(chunk) {
    this.offset += this.buffer.length;
    this.buffer = chunk;
    this.parse();
  }
  end() {
    if (this.running)
      this.finish();
  }
  pause() {
    this.running = false;
  }
  resume() {
    this.running = true;
    if (this.index < this.buffer.length + this.offset) {
      this.parse();
    }
  }
  stateText(c) {
    if (c === CharCodes2.Lt || !this.decodeEntities && this.fastForwardTo(CharCodes2.Lt)) {
      if (this.index > this.sectionStart) {
        this.cbs.ontext(this.sectionStart, this.index);
      }
      this.state = State.BeforeTagName;
      this.sectionStart = this.index;
    } else if (this.decodeEntities && c === CharCodes2.Amp) {
      this.startEntity();
    }
  }
  stateSpecialStartSequence(c) {
    const isEnd = this.sequenceIndex === this.currentSequence.length;
    const isMatch = isEnd ? (
      // If we are at the end of the sequence, make sure the tag name has ended
      isEndOfTagSection(c)
    ) : (
      // Otherwise, do a case-insensitive comparison
      (c | 32) === this.currentSequence[this.sequenceIndex]
    );
    if (!isMatch) {
      this.isSpecial = false;
    } else if (!isEnd) {
      this.sequenceIndex++;
      return;
    }
    this.sequenceIndex = 0;
    this.state = State.InTagName;
    this.stateInTagName(c);
  }
  /** Look for an end tag. For <title> tags, also decode entities. */
  stateInSpecialTag(c) {
    if (this.sequenceIndex === this.currentSequence.length) {
      if (c === CharCodes2.Gt || isWhitespace(c)) {
        const endOfText = this.index - this.currentSequence.length;
        if (this.sectionStart < endOfText) {
          const actualIndex = this.index;
          this.index = endOfText;
          this.cbs.ontext(this.sectionStart, endOfText);
          this.index = actualIndex;
        }
        this.isSpecial = false;
        this.sectionStart = endOfText + 2;
        this.stateInClosingTagName(c);
        return;
      }
      this.sequenceIndex = 0;
    }
    if ((c | 32) === this.currentSequence[this.sequenceIndex]) {
      this.sequenceIndex += 1;
    } else if (this.sequenceIndex === 0) {
      if (this.currentSequence === Sequences.TitleEnd) {
        if (this.decodeEntities && c === CharCodes2.Amp) {
          this.startEntity();
        }
      } else if (this.fastForwardTo(CharCodes2.Lt)) {
        this.sequenceIndex = 1;
      }
    } else {
      this.sequenceIndex = Number(c === CharCodes2.Lt);
    }
  }
  stateCDATASequence(c) {
    if (c === Sequences.Cdata[this.sequenceIndex]) {
      if (++this.sequenceIndex === Sequences.Cdata.length) {
        this.state = State.InCommentLike;
        this.currentSequence = Sequences.CdataEnd;
        this.sequenceIndex = 0;
        this.sectionStart = this.index + 1;
      }
    } else {
      this.sequenceIndex = 0;
      this.state = State.InDeclaration;
      this.stateInDeclaration(c);
    }
  }
  /**
   * When we wait for one specific character, we can speed things up
   * by skipping through the buffer until we find it.
   *
   * @returns Whether the character was found.
   */
  fastForwardTo(c) {
    while (++this.index < this.buffer.length + this.offset) {
      if (this.buffer.charCodeAt(this.index - this.offset) === c) {
        return true;
      }
    }
    this.index = this.buffer.length + this.offset - 1;
    return false;
  }
  /**
   * Comments and CDATA end with `-->` and `]]>`.
   *
   * Their common qualities are:
   * - Their end sequences have a distinct character they start with.
   * - That character is then repeated, so we have to check multiple repeats.
   * - All characters but the start character of the sequence can be skipped.
   */
  stateInCommentLike(c) {
    if (c === this.currentSequence[this.sequenceIndex]) {
      if (++this.sequenceIndex === this.currentSequence.length) {
        if (this.currentSequence === Sequences.CdataEnd) {
          this.cbs.oncdata(this.sectionStart, this.index, 2);
        } else {
          this.cbs.oncomment(this.sectionStart, this.index, 2);
        }
        this.sequenceIndex = 0;
        this.sectionStart = this.index + 1;
        this.state = State.Text;
      }
    } else if (this.sequenceIndex === 0) {
      if (this.fastForwardTo(this.currentSequence[0])) {
        this.sequenceIndex = 1;
      }
    } else if (c !== this.currentSequence[this.sequenceIndex - 1]) {
      this.sequenceIndex = 0;
    }
  }
  /**
   * HTML only allows ASCII alpha characters (a-z and A-Z) at the beginning of a tag name.
   *
   * XML allows a lot more characters here (@see https://www.w3.org/TR/REC-xml/#NT-NameStartChar).
   * We allow anything that wouldn't end the tag.
   */
  isTagStartChar(c) {
    return this.xmlMode ? !isEndOfTagSection(c) : isASCIIAlpha(c);
  }
  startSpecial(sequence, offset) {
    this.isSpecial = true;
    this.currentSequence = sequence;
    this.sequenceIndex = offset;
    this.state = State.SpecialStartSequence;
  }
  stateBeforeTagName(c) {
    if (c === CharCodes2.ExclamationMark) {
      this.state = State.BeforeDeclaration;
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes2.Questionmark) {
      this.state = State.InProcessingInstruction;
      this.sectionStart = this.index + 1;
    } else if (this.isTagStartChar(c)) {
      const lower = c | 32;
      this.sectionStart = this.index;
      if (this.xmlMode) {
        this.state = State.InTagName;
      } else if (lower === Sequences.ScriptEnd[2]) {
        this.state = State.BeforeSpecialS;
      } else if (lower === Sequences.TitleEnd[2] || lower === Sequences.XmpEnd[2]) {
        this.state = State.BeforeSpecialT;
      } else {
        this.state = State.InTagName;
      }
    } else if (c === CharCodes2.Slash) {
      this.state = State.BeforeClosingTagName;
    } else {
      this.state = State.Text;
      this.stateText(c);
    }
  }
  stateInTagName(c) {
    if (isEndOfTagSection(c)) {
      this.cbs.onopentagname(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    }
  }
  stateBeforeClosingTagName(c) {
    if (isWhitespace(c)) {
    } else if (c === CharCodes2.Gt) {
      this.state = State.Text;
    } else {
      this.state = this.isTagStartChar(c) ? State.InClosingTagName : State.InSpecialComment;
      this.sectionStart = this.index;
    }
  }
  stateInClosingTagName(c) {
    if (c === CharCodes2.Gt || isWhitespace(c)) {
      this.cbs.onclosetag(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.state = State.AfterClosingTagName;
      this.stateAfterClosingTagName(c);
    }
  }
  stateAfterClosingTagName(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateBeforeAttributeName(c) {
    if (c === CharCodes2.Gt) {
      this.cbs.onopentagend(this.index);
      if (this.isSpecial) {
        this.state = State.InSpecialTag;
        this.sequenceIndex = 0;
      } else {
        this.state = State.Text;
      }
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes2.Slash) {
      this.state = State.InSelfClosingTag;
    } else if (!isWhitespace(c)) {
      this.state = State.InAttributeName;
      this.sectionStart = this.index;
    }
  }
  stateInSelfClosingTag(c) {
    if (c === CharCodes2.Gt) {
      this.cbs.onselfclosingtag(this.index);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
      this.isSpecial = false;
    } else if (!isWhitespace(c)) {
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    }
  }
  stateInAttributeName(c) {
    if (c === CharCodes2.Eq || isEndOfTagSection(c)) {
      this.cbs.onattribname(this.sectionStart, this.index);
      this.sectionStart = this.index;
      this.state = State.AfterAttributeName;
      this.stateAfterAttributeName(c);
    }
  }
  stateAfterAttributeName(c) {
    if (c === CharCodes2.Eq) {
      this.state = State.BeforeAttributeValue;
    } else if (c === CharCodes2.Slash || c === CharCodes2.Gt) {
      this.cbs.onattribend(QuoteType.NoValue, this.sectionStart);
      this.sectionStart = -1;
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    } else if (!isWhitespace(c)) {
      this.cbs.onattribend(QuoteType.NoValue, this.sectionStart);
      this.state = State.InAttributeName;
      this.sectionStart = this.index;
    }
  }
  stateBeforeAttributeValue(c) {
    if (c === CharCodes2.DoubleQuote) {
      this.state = State.InAttributeValueDq;
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes2.SingleQuote) {
      this.state = State.InAttributeValueSq;
      this.sectionStart = this.index + 1;
    } else if (!isWhitespace(c)) {
      this.sectionStart = this.index;
      this.state = State.InAttributeValueNq;
      this.stateInAttributeValueNoQuotes(c);
    }
  }
  handleInAttributeValue(c, quote) {
    if (c === quote || !this.decodeEntities && this.fastForwardTo(quote)) {
      this.cbs.onattribdata(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.cbs.onattribend(quote === CharCodes2.DoubleQuote ? QuoteType.Double : QuoteType.Single, this.index + 1);
      this.state = State.BeforeAttributeName;
    } else if (this.decodeEntities && c === CharCodes2.Amp) {
      this.startEntity();
    }
  }
  stateInAttributeValueDoubleQuotes(c) {
    this.handleInAttributeValue(c, CharCodes2.DoubleQuote);
  }
  stateInAttributeValueSingleQuotes(c) {
    this.handleInAttributeValue(c, CharCodes2.SingleQuote);
  }
  stateInAttributeValueNoQuotes(c) {
    if (isWhitespace(c) || c === CharCodes2.Gt) {
      this.cbs.onattribdata(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.cbs.onattribend(QuoteType.Unquoted, this.index);
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    } else if (this.decodeEntities && c === CharCodes2.Amp) {
      this.startEntity();
    }
  }
  stateBeforeDeclaration(c) {
    if (c === CharCodes2.OpeningSquareBracket) {
      this.state = State.CDATASequence;
      this.sequenceIndex = 0;
    } else {
      this.state = c === CharCodes2.Dash ? State.BeforeComment : State.InDeclaration;
    }
  }
  stateInDeclaration(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.cbs.ondeclaration(this.sectionStart, this.index);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateInProcessingInstruction(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.cbs.onprocessinginstruction(this.sectionStart, this.index);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateBeforeComment(c) {
    if (c === CharCodes2.Dash) {
      this.state = State.InCommentLike;
      this.currentSequence = Sequences.CommentEnd;
      this.sequenceIndex = 2;
      this.sectionStart = this.index + 1;
    } else {
      this.state = State.InDeclaration;
    }
  }
  stateInSpecialComment(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.cbs.oncomment(this.sectionStart, this.index, 0);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateBeforeSpecialS(c) {
    const lower = c | 32;
    if (lower === Sequences.ScriptEnd[3]) {
      this.startSpecial(Sequences.ScriptEnd, 4);
    } else if (lower === Sequences.StyleEnd[3]) {
      this.startSpecial(Sequences.StyleEnd, 4);
    } else {
      this.state = State.InTagName;
      this.stateInTagName(c);
    }
  }
  stateBeforeSpecialT(c) {
    const lower = c | 32;
    switch (lower) {
      case Sequences.TitleEnd[3]: {
        this.startSpecial(Sequences.TitleEnd, 4);
        break;
      }
      case Sequences.TextareaEnd[3]: {
        this.startSpecial(Sequences.TextareaEnd, 4);
        break;
      }
      case Sequences.XmpEnd[3]: {
        this.startSpecial(Sequences.XmpEnd, 4);
        break;
      }
      default: {
        this.state = State.InTagName;
        this.stateInTagName(c);
      }
    }
  }
  startEntity() {
    this.baseState = this.state;
    this.state = State.InEntity;
    this.entityStart = this.index;
    this.entityDecoder.startEntity(this.xmlMode ? DecodingMode.Strict : this.baseState === State.Text || this.baseState === State.InSpecialTag ? DecodingMode.Legacy : DecodingMode.Attribute);
  }
  stateInEntity() {
    const indexInBuffer = this.index - this.offset;
    const length = this.entityDecoder.write(this.buffer, indexInBuffer);
    if (length >= 0) {
      this.state = this.baseState;
      if (length === 0) {
        this.index -= 1;
      }
    } else {
      if (indexInBuffer < this.buffer.length && this.buffer.charCodeAt(indexInBuffer) === CharCodes2.Amp) {
        this.state = this.baseState;
        this.index -= 1;
        return;
      }
      this.index = this.offset + this.buffer.length - 1;
    }
  }
  /**
   * Remove data that has already been consumed from the buffer.
   */
  cleanup() {
    if (this.running && this.sectionStart !== this.index) {
      if (this.state === State.Text || this.state === State.InSpecialTag && this.sequenceIndex === 0) {
        this.cbs.ontext(this.sectionStart, this.index);
        this.sectionStart = this.index;
      } else if (this.state === State.InAttributeValueDq || this.state === State.InAttributeValueSq || this.state === State.InAttributeValueNq) {
        this.cbs.onattribdata(this.sectionStart, this.index);
        this.sectionStart = this.index;
      }
    }
  }
  shouldContinue() {
    return this.index < this.buffer.length + this.offset && this.running;
  }
  /**
   * Iterates through the buffer, calling the function corresponding to the current state.
   *
   * States that are more likely to be hit are higher up, as a performance improvement.
   */
  parse() {
    while (this.shouldContinue()) {
      const c = this.buffer.charCodeAt(this.index - this.offset);
      switch (this.state) {
        case State.Text: {
          this.stateText(c);
          break;
        }
        case State.SpecialStartSequence: {
          this.stateSpecialStartSequence(c);
          break;
        }
        case State.InSpecialTag: {
          this.stateInSpecialTag(c);
          break;
        }
        case State.CDATASequence: {
          this.stateCDATASequence(c);
          break;
        }
        case State.InAttributeValueDq: {
          this.stateInAttributeValueDoubleQuotes(c);
          break;
        }
        case State.InAttributeName: {
          this.stateInAttributeName(c);
          break;
        }
        case State.InCommentLike: {
          this.stateInCommentLike(c);
          break;
        }
        case State.InSpecialComment: {
          this.stateInSpecialComment(c);
          break;
        }
        case State.BeforeAttributeName: {
          this.stateBeforeAttributeName(c);
          break;
        }
        case State.InTagName: {
          this.stateInTagName(c);
          break;
        }
        case State.InClosingTagName: {
          this.stateInClosingTagName(c);
          break;
        }
        case State.BeforeTagName: {
          this.stateBeforeTagName(c);
          break;
        }
        case State.AfterAttributeName: {
          this.stateAfterAttributeName(c);
          break;
        }
        case State.InAttributeValueSq: {
          this.stateInAttributeValueSingleQuotes(c);
          break;
        }
        case State.BeforeAttributeValue: {
          this.stateBeforeAttributeValue(c);
          break;
        }
        case State.BeforeClosingTagName: {
          this.stateBeforeClosingTagName(c);
          break;
        }
        case State.AfterClosingTagName: {
          this.stateAfterClosingTagName(c);
          break;
        }
        case State.BeforeSpecialS: {
          this.stateBeforeSpecialS(c);
          break;
        }
        case State.BeforeSpecialT: {
          this.stateBeforeSpecialT(c);
          break;
        }
        case State.InAttributeValueNq: {
          this.stateInAttributeValueNoQuotes(c);
          break;
        }
        case State.InSelfClosingTag: {
          this.stateInSelfClosingTag(c);
          break;
        }
        case State.InDeclaration: {
          this.stateInDeclaration(c);
          break;
        }
        case State.BeforeDeclaration: {
          this.stateBeforeDeclaration(c);
          break;
        }
        case State.BeforeComment: {
          this.stateBeforeComment(c);
          break;
        }
        case State.InProcessingInstruction: {
          this.stateInProcessingInstruction(c);
          break;
        }
        case State.InEntity: {
          this.stateInEntity();
          break;
        }
      }
      this.index++;
    }
    this.cleanup();
  }
  finish() {
    if (this.state === State.InEntity) {
      this.entityDecoder.end();
      this.state = this.baseState;
    }
    this.handleTrailingData();
    this.cbs.onend();
  }
  /** Handle any trailing data. */
  handleTrailingData() {
    const endIndex = this.buffer.length + this.offset;
    if (this.sectionStart >= endIndex) {
      return;
    }
    if (this.state === State.InCommentLike) {
      if (this.currentSequence === Sequences.CdataEnd) {
        this.cbs.oncdata(this.sectionStart, endIndex, 0);
      } else {
        this.cbs.oncomment(this.sectionStart, endIndex, 0);
      }
    } else if (this.state === State.InTagName || this.state === State.BeforeAttributeName || this.state === State.BeforeAttributeValue || this.state === State.AfterAttributeName || this.state === State.InAttributeName || this.state === State.InAttributeValueSq || this.state === State.InAttributeValueDq || this.state === State.InAttributeValueNq || this.state === State.InClosingTagName) {
    } else {
      this.cbs.ontext(this.sectionStart, endIndex);
    }
  }
  emitCodePoint(cp, consumed) {
    if (this.baseState !== State.Text && this.baseState !== State.InSpecialTag) {
      if (this.sectionStart < this.entityStart) {
        this.cbs.onattribdata(this.sectionStart, this.entityStart);
      }
      this.sectionStart = this.entityStart + consumed;
      this.index = this.sectionStart - 1;
      this.cbs.onattribentity(cp);
    } else {
      if (this.sectionStart < this.entityStart) {
        this.cbs.ontext(this.sectionStart, this.entityStart);
      }
      this.sectionStart = this.entityStart + consumed;
      this.index = this.sectionStart - 1;
      this.cbs.ontextentity(cp, this.sectionStart);
    }
  }
};

// node_modules/.pnpm/htmlparser2@10.1.0/node_modules/htmlparser2/dist/esm/Parser.js
var formTags = /* @__PURE__ */ new Set([
  "input",
  "option",
  "optgroup",
  "select",
  "button",
  "datalist",
  "textarea"
]);
var pTag = /* @__PURE__ */ new Set(["p"]);
var tableSectionTags = /* @__PURE__ */ new Set(["thead", "tbody"]);
var ddtTags = /* @__PURE__ */ new Set(["dd", "dt"]);
var rtpTags = /* @__PURE__ */ new Set(["rt", "rp"]);
var openImpliesClose = /* @__PURE__ */ new Map([
  ["tr", /* @__PURE__ */ new Set(["tr", "th", "td"])],
  ["th", /* @__PURE__ */ new Set(["th"])],
  ["td", /* @__PURE__ */ new Set(["thead", "th", "td"])],
  ["body", /* @__PURE__ */ new Set(["head", "link", "script"])],
  ["li", /* @__PURE__ */ new Set(["li"])],
  ["p", pTag],
  ["h1", pTag],
  ["h2", pTag],
  ["h3", pTag],
  ["h4", pTag],
  ["h5", pTag],
  ["h6", pTag],
  ["select", formTags],
  ["input", formTags],
  ["output", formTags],
  ["button", formTags],
  ["datalist", formTags],
  ["textarea", formTags],
  ["option", /* @__PURE__ */ new Set(["option"])],
  ["optgroup", /* @__PURE__ */ new Set(["optgroup", "option"])],
  ["dd", ddtTags],
  ["dt", ddtTags],
  ["address", pTag],
  ["article", pTag],
  ["aside", pTag],
  ["blockquote", pTag],
  ["details", pTag],
  ["div", pTag],
  ["dl", pTag],
  ["fieldset", pTag],
  ["figcaption", pTag],
  ["figure", pTag],
  ["footer", pTag],
  ["form", pTag],
  ["header", pTag],
  ["hr", pTag],
  ["main", pTag],
  ["nav", pTag],
  ["ol", pTag],
  ["pre", pTag],
  ["section", pTag],
  ["table", pTag],
  ["ul", pTag],
  ["rt", rtpTags],
  ["rp", rtpTags],
  ["tbody", tableSectionTags],
  ["tfoot", tableSectionTags]
]);
var voidElements = /* @__PURE__ */ new Set([
  "area",
  "base",
  "basefont",
  "br",
  "col",
  "command",
  "embed",
  "frame",
  "hr",
  "img",
  "input",
  "isindex",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);
var foreignContextElements = /* @__PURE__ */ new Set(["math", "svg"]);
var htmlIntegrationElements = /* @__PURE__ */ new Set([
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "annotation-xml",
  "foreignobject",
  "desc",
  "title"
]);
var reNameEnd = /\s|\//;
var Parser = class {
  constructor(cbs, options = {}) {
    var _a3, _b, _c, _d, _e, _f;
    this.options = options;
    this.startIndex = 0;
    this.endIndex = 0;
    this.openTagStart = 0;
    this.tagname = "";
    this.attribname = "";
    this.attribvalue = "";
    this.attribs = null;
    this.stack = [];
    this.buffers = [];
    this.bufferOffset = 0;
    this.writeIndex = 0;
    this.ended = false;
    this.cbs = cbs !== null && cbs !== void 0 ? cbs : {};
    this.htmlMode = !this.options.xmlMode;
    this.lowerCaseTagNames = (_a3 = options.lowerCaseTags) !== null && _a3 !== void 0 ? _a3 : this.htmlMode;
    this.lowerCaseAttributeNames = (_b = options.lowerCaseAttributeNames) !== null && _b !== void 0 ? _b : this.htmlMode;
    this.recognizeSelfClosing = (_c = options.recognizeSelfClosing) !== null && _c !== void 0 ? _c : !this.htmlMode;
    this.tokenizer = new ((_d = options.Tokenizer) !== null && _d !== void 0 ? _d : Tokenizer)(this.options, this);
    this.foreignContext = [!this.htmlMode];
    (_f = (_e = this.cbs).onparserinit) === null || _f === void 0 ? void 0 : _f.call(_e, this);
  }
  // Tokenizer event handlers
  /** @internal */
  ontext(start, endIndex) {
    var _a3, _b;
    const data = this.getSlice(start, endIndex);
    this.endIndex = endIndex - 1;
    (_b = (_a3 = this.cbs).ontext) === null || _b === void 0 ? void 0 : _b.call(_a3, data);
    this.startIndex = endIndex;
  }
  /** @internal */
  ontextentity(cp, endIndex) {
    var _a3, _b;
    this.endIndex = endIndex - 1;
    (_b = (_a3 = this.cbs).ontext) === null || _b === void 0 ? void 0 : _b.call(_a3, fromCodePoint(cp));
    this.startIndex = endIndex;
  }
  /**
   * Checks if the current tag is a void element. Override this if you want
   * to specify your own additional void elements.
   */
  isVoidElement(name) {
    return this.htmlMode && voidElements.has(name);
  }
  /** @internal */
  onopentagname(start, endIndex) {
    this.endIndex = endIndex;
    let name = this.getSlice(start, endIndex);
    if (this.lowerCaseTagNames) {
      name = name.toLowerCase();
    }
    this.emitOpenTag(name);
  }
  emitOpenTag(name) {
    var _a3, _b, _c, _d;
    this.openTagStart = this.startIndex;
    this.tagname = name;
    const impliesClose = this.htmlMode && openImpliesClose.get(name);
    if (impliesClose) {
      while (this.stack.length > 0 && impliesClose.has(this.stack[0])) {
        const element = this.stack.shift();
        (_b = (_a3 = this.cbs).onclosetag) === null || _b === void 0 ? void 0 : _b.call(_a3, element, true);
      }
    }
    if (!this.isVoidElement(name)) {
      this.stack.unshift(name);
      if (this.htmlMode) {
        if (foreignContextElements.has(name)) {
          this.foreignContext.unshift(true);
        } else if (htmlIntegrationElements.has(name)) {
          this.foreignContext.unshift(false);
        }
      }
    }
    (_d = (_c = this.cbs).onopentagname) === null || _d === void 0 ? void 0 : _d.call(_c, name);
    if (this.cbs.onopentag)
      this.attribs = {};
  }
  endOpenTag(isImplied) {
    var _a3, _b;
    this.startIndex = this.openTagStart;
    if (this.attribs) {
      (_b = (_a3 = this.cbs).onopentag) === null || _b === void 0 ? void 0 : _b.call(_a3, this.tagname, this.attribs, isImplied);
      this.attribs = null;
    }
    if (this.cbs.onclosetag && this.isVoidElement(this.tagname)) {
      this.cbs.onclosetag(this.tagname, true);
    }
    this.tagname = "";
  }
  /** @internal */
  onopentagend(endIndex) {
    this.endIndex = endIndex;
    this.endOpenTag(false);
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onclosetag(start, endIndex) {
    var _a3, _b, _c, _d, _e, _f, _g, _h;
    this.endIndex = endIndex;
    let name = this.getSlice(start, endIndex);
    if (this.lowerCaseTagNames) {
      name = name.toLowerCase();
    }
    if (this.htmlMode && (foreignContextElements.has(name) || htmlIntegrationElements.has(name))) {
      this.foreignContext.shift();
    }
    if (!this.isVoidElement(name)) {
      const pos = this.stack.indexOf(name);
      if (pos !== -1) {
        for (let index = 0; index <= pos; index++) {
          const element = this.stack.shift();
          (_b = (_a3 = this.cbs).onclosetag) === null || _b === void 0 ? void 0 : _b.call(_a3, element, index !== pos);
        }
      } else if (this.htmlMode && name === "p") {
        this.emitOpenTag("p");
        this.closeCurrentTag(true);
      }
    } else if (this.htmlMode && name === "br") {
      (_d = (_c = this.cbs).onopentagname) === null || _d === void 0 ? void 0 : _d.call(_c, "br");
      (_f = (_e = this.cbs).onopentag) === null || _f === void 0 ? void 0 : _f.call(_e, "br", {}, true);
      (_h = (_g = this.cbs).onclosetag) === null || _h === void 0 ? void 0 : _h.call(_g, "br", false);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onselfclosingtag(endIndex) {
    this.endIndex = endIndex;
    if (this.recognizeSelfClosing || this.foreignContext[0]) {
      this.closeCurrentTag(false);
      this.startIndex = endIndex + 1;
    } else {
      this.onopentagend(endIndex);
    }
  }
  closeCurrentTag(isOpenImplied) {
    var _a3, _b;
    const name = this.tagname;
    this.endOpenTag(isOpenImplied);
    if (this.stack[0] === name) {
      (_b = (_a3 = this.cbs).onclosetag) === null || _b === void 0 ? void 0 : _b.call(_a3, name, !isOpenImplied);
      this.stack.shift();
    }
  }
  /** @internal */
  onattribname(start, endIndex) {
    this.startIndex = start;
    const name = this.getSlice(start, endIndex);
    this.attribname = this.lowerCaseAttributeNames ? name.toLowerCase() : name;
  }
  /** @internal */
  onattribdata(start, endIndex) {
    this.attribvalue += this.getSlice(start, endIndex);
  }
  /** @internal */
  onattribentity(cp) {
    this.attribvalue += fromCodePoint(cp);
  }
  /** @internal */
  onattribend(quote, endIndex) {
    var _a3, _b;
    this.endIndex = endIndex;
    (_b = (_a3 = this.cbs).onattribute) === null || _b === void 0 ? void 0 : _b.call(_a3, this.attribname, this.attribvalue, quote === QuoteType.Double ? '"' : quote === QuoteType.Single ? "'" : quote === QuoteType.NoValue ? void 0 : null);
    if (this.attribs && !Object.prototype.hasOwnProperty.call(this.attribs, this.attribname)) {
      this.attribs[this.attribname] = this.attribvalue;
    }
    this.attribvalue = "";
  }
  getInstructionName(value) {
    const index = value.search(reNameEnd);
    let name = index < 0 ? value : value.substr(0, index);
    if (this.lowerCaseTagNames) {
      name = name.toLowerCase();
    }
    return name;
  }
  /** @internal */
  ondeclaration(start, endIndex) {
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex);
    if (this.cbs.onprocessinginstruction) {
      const name = this.getInstructionName(value);
      this.cbs.onprocessinginstruction(`!${name}`, `!${value}`);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onprocessinginstruction(start, endIndex) {
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex);
    if (this.cbs.onprocessinginstruction) {
      const name = this.getInstructionName(value);
      this.cbs.onprocessinginstruction(`?${name}`, `?${value}`);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  oncomment(start, endIndex, offset) {
    var _a3, _b, _c, _d;
    this.endIndex = endIndex;
    (_b = (_a3 = this.cbs).oncomment) === null || _b === void 0 ? void 0 : _b.call(_a3, this.getSlice(start, endIndex - offset));
    (_d = (_c = this.cbs).oncommentend) === null || _d === void 0 ? void 0 : _d.call(_c);
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  oncdata(start, endIndex, offset) {
    var _a3, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex - offset);
    if (!this.htmlMode || this.options.recognizeCDATA) {
      (_b = (_a3 = this.cbs).oncdatastart) === null || _b === void 0 ? void 0 : _b.call(_a3);
      (_d = (_c = this.cbs).ontext) === null || _d === void 0 ? void 0 : _d.call(_c, value);
      (_f = (_e = this.cbs).oncdataend) === null || _f === void 0 ? void 0 : _f.call(_e);
    } else {
      (_h = (_g = this.cbs).oncomment) === null || _h === void 0 ? void 0 : _h.call(_g, `[CDATA[${value}]]`);
      (_k = (_j = this.cbs).oncommentend) === null || _k === void 0 ? void 0 : _k.call(_j);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onend() {
    var _a3, _b;
    if (this.cbs.onclosetag) {
      this.endIndex = this.startIndex;
      for (let index = 0; index < this.stack.length; index++) {
        this.cbs.onclosetag(this.stack[index], true);
      }
    }
    (_b = (_a3 = this.cbs).onend) === null || _b === void 0 ? void 0 : _b.call(_a3);
  }
  /**
   * Resets the parser to a blank state, ready to parse a new HTML document
   */
  reset() {
    var _a3, _b, _c, _d;
    (_b = (_a3 = this.cbs).onreset) === null || _b === void 0 ? void 0 : _b.call(_a3);
    this.tokenizer.reset();
    this.tagname = "";
    this.attribname = "";
    this.attribs = null;
    this.stack.length = 0;
    this.startIndex = 0;
    this.endIndex = 0;
    (_d = (_c = this.cbs).onparserinit) === null || _d === void 0 ? void 0 : _d.call(_c, this);
    this.buffers.length = 0;
    this.foreignContext.length = 0;
    this.foreignContext.unshift(!this.htmlMode);
    this.bufferOffset = 0;
    this.writeIndex = 0;
    this.ended = false;
  }
  /**
   * Resets the parser, then parses a complete document and
   * pushes it to the handler.
   *
   * @param data Document to parse.
   */
  parseComplete(data) {
    this.reset();
    this.end(data);
  }
  getSlice(start, end) {
    while (start - this.bufferOffset >= this.buffers[0].length) {
      this.shiftBuffer();
    }
    let slice = this.buffers[0].slice(start - this.bufferOffset, end - this.bufferOffset);
    while (end - this.bufferOffset > this.buffers[0].length) {
      this.shiftBuffer();
      slice += this.buffers[0].slice(0, end - this.bufferOffset);
    }
    return slice;
  }
  shiftBuffer() {
    this.bufferOffset += this.buffers[0].length;
    this.writeIndex--;
    this.buffers.shift();
  }
  /**
   * Parses a chunk of data and calls the corresponding callbacks.
   *
   * @param chunk Chunk to parse.
   */
  write(chunk) {
    var _a3, _b;
    if (this.ended) {
      (_b = (_a3 = this.cbs).onerror) === null || _b === void 0 ? void 0 : _b.call(_a3, new Error(".write() after done!"));
      return;
    }
    this.buffers.push(chunk);
    if (this.tokenizer.running) {
      this.tokenizer.write(chunk);
      this.writeIndex++;
    }
  }
  /**
   * Parses the end of the buffer and clears the stack, calls onend.
   *
   * @param chunk Optional final chunk to parse.
   */
  end(chunk) {
    var _a3, _b;
    if (this.ended) {
      (_b = (_a3 = this.cbs).onerror) === null || _b === void 0 ? void 0 : _b.call(_a3, new Error(".end() after done!"));
      return;
    }
    if (chunk)
      this.write(chunk);
    this.ended = true;
    this.tokenizer.end();
  }
  /**
   * Pauses parsing. The parser won't emit events until `resume` is called.
   */
  pause() {
    this.tokenizer.pause();
  }
  /**
   * Resumes parsing after `pause` was called.
   */
  resume() {
    this.tokenizer.resume();
    while (this.tokenizer.running && this.writeIndex < this.buffers.length) {
      this.tokenizer.write(this.buffers[this.writeIndex++]);
    }
    if (this.ended)
      this.tokenizer.end();
  }
  /**
   * Alias of `write`, for backwards compatibility.
   *
   * @param chunk Chunk to parse.
   * @deprecated
   */
  parseChunk(chunk) {
    this.write(chunk);
  }
  /**
   * Alias of `end`, for backwards compatibility.
   *
   * @param chunk Optional final chunk to parse.
   * @deprecated
   */
  done(chunk) {
    this.end(chunk);
  }
};

// node_modules/.pnpm/domelementtype@2.3.0/node_modules/domelementtype/lib/esm/index.js
var esm_exports = {};
__export(esm_exports, {
  CDATA: () => CDATA,
  Comment: () => Comment,
  Directive: () => Directive,
  Doctype: () => Doctype,
  ElementType: () => ElementType,
  Root: () => Root,
  Script: () => Script,
  Style: () => Style,
  Tag: () => Tag,
  Text: () => Text,
  isTag: () => isTag
});
var ElementType;
(function(ElementType2) {
  ElementType2["Root"] = "root";
  ElementType2["Text"] = "text";
  ElementType2["Directive"] = "directive";
  ElementType2["Comment"] = "comment";
  ElementType2["Script"] = "script";
  ElementType2["Style"] = "style";
  ElementType2["Tag"] = "tag";
  ElementType2["CDATA"] = "cdata";
  ElementType2["Doctype"] = "doctype";
})(ElementType || (ElementType = {}));
function isTag(elem) {
  return elem.type === ElementType.Tag || elem.type === ElementType.Script || elem.type === ElementType.Style;
}
var Root = ElementType.Root;
var Text = ElementType.Text;
var Directive = ElementType.Directive;
var Comment = ElementType.Comment;
var Script = ElementType.Script;
var Style = ElementType.Style;
var Tag = ElementType.Tag;
var CDATA = ElementType.CDATA;
var Doctype = ElementType.Doctype;

// node_modules/.pnpm/domhandler@5.0.3/node_modules/domhandler/lib/esm/node.js
var Node = class {
  constructor() {
    this.parent = null;
    this.prev = null;
    this.next = null;
    this.startIndex = null;
    this.endIndex = null;
  }
  // Read-write aliases for properties
  /**
   * Same as {@link parent}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get parentNode() {
    return this.parent;
  }
  set parentNode(parent) {
    this.parent = parent;
  }
  /**
   * Same as {@link prev}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get previousSibling() {
    return this.prev;
  }
  set previousSibling(prev) {
    this.prev = prev;
  }
  /**
   * Same as {@link next}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get nextSibling() {
    return this.next;
  }
  set nextSibling(next) {
    this.next = next;
  }
  /**
   * Clone this node, and optionally its children.
   *
   * @param recursive Clone child nodes as well.
   * @returns A clone of the node.
   */
  cloneNode(recursive = false) {
    return cloneNode(this, recursive);
  }
};
var DataNode = class extends Node {
  /**
   * @param data The content of the data node
   */
  constructor(data) {
    super();
    this.data = data;
  }
  /**
   * Same as {@link data}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get nodeValue() {
    return this.data;
  }
  set nodeValue(data) {
    this.data = data;
  }
};
var Text2 = class extends DataNode {
  constructor() {
    super(...arguments);
    this.type = ElementType.Text;
  }
  get nodeType() {
    return 3;
  }
};
var Comment2 = class extends DataNode {
  constructor() {
    super(...arguments);
    this.type = ElementType.Comment;
  }
  get nodeType() {
    return 8;
  }
};
var ProcessingInstruction = class extends DataNode {
  constructor(name, data) {
    super(data);
    this.name = name;
    this.type = ElementType.Directive;
  }
  get nodeType() {
    return 1;
  }
};
var NodeWithChildren = class extends Node {
  /**
   * @param children Children of the node. Only certain node types can have children.
   */
  constructor(children) {
    super();
    this.children = children;
  }
  // Aliases
  /** First child of the node. */
  get firstChild() {
    var _a3;
    return (_a3 = this.children[0]) !== null && _a3 !== void 0 ? _a3 : null;
  }
  /** Last child of the node. */
  get lastChild() {
    return this.children.length > 0 ? this.children[this.children.length - 1] : null;
  }
  /**
   * Same as {@link children}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get childNodes() {
    return this.children;
  }
  set childNodes(children) {
    this.children = children;
  }
};
var CDATA2 = class extends NodeWithChildren {
  constructor() {
    super(...arguments);
    this.type = ElementType.CDATA;
  }
  get nodeType() {
    return 4;
  }
};
var Document = class extends NodeWithChildren {
  constructor() {
    super(...arguments);
    this.type = ElementType.Root;
  }
  get nodeType() {
    return 9;
  }
};
var Element = class extends NodeWithChildren {
  /**
   * @param name Name of the tag, eg. `div`, `span`.
   * @param attribs Object mapping attribute names to attribute values.
   * @param children Children of the node.
   */
  constructor(name, attribs, children = [], type = name === "script" ? ElementType.Script : name === "style" ? ElementType.Style : ElementType.Tag) {
    super(children);
    this.name = name;
    this.attribs = attribs;
    this.type = type;
  }
  get nodeType() {
    return 1;
  }
  // DOM Level 1 aliases
  /**
   * Same as {@link name}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get tagName() {
    return this.name;
  }
  set tagName(name) {
    this.name = name;
  }
  get attributes() {
    return Object.keys(this.attribs).map((name) => {
      var _a3, _b;
      return {
        name,
        value: this.attribs[name],
        namespace: (_a3 = this["x-attribsNamespace"]) === null || _a3 === void 0 ? void 0 : _a3[name],
        prefix: (_b = this["x-attribsPrefix"]) === null || _b === void 0 ? void 0 : _b[name]
      };
    });
  }
};
function isTag2(node) {
  return isTag(node);
}
function isCDATA(node) {
  return node.type === ElementType.CDATA;
}
function isText(node) {
  return node.type === ElementType.Text;
}
function isComment(node) {
  return node.type === ElementType.Comment;
}
function isDirective(node) {
  return node.type === ElementType.Directive;
}
function isDocument(node) {
  return node.type === ElementType.Root;
}
function hasChildren(node) {
  return Object.prototype.hasOwnProperty.call(node, "children");
}
function cloneNode(node, recursive = false) {
  let result;
  if (isText(node)) {
    result = new Text2(node.data);
  } else if (isComment(node)) {
    result = new Comment2(node.data);
  } else if (isTag2(node)) {
    const children = recursive ? cloneChildren(node.children) : [];
    const clone = new Element(node.name, { ...node.attribs }, children);
    children.forEach((child) => child.parent = clone);
    if (node.namespace != null) {
      clone.namespace = node.namespace;
    }
    if (node["x-attribsNamespace"]) {
      clone["x-attribsNamespace"] = { ...node["x-attribsNamespace"] };
    }
    if (node["x-attribsPrefix"]) {
      clone["x-attribsPrefix"] = { ...node["x-attribsPrefix"] };
    }
    result = clone;
  } else if (isCDATA(node)) {
    const children = recursive ? cloneChildren(node.children) : [];
    const clone = new CDATA2(children);
    children.forEach((child) => child.parent = clone);
    result = clone;
  } else if (isDocument(node)) {
    const children = recursive ? cloneChildren(node.children) : [];
    const clone = new Document(children);
    children.forEach((child) => child.parent = clone);
    if (node["x-mode"]) {
      clone["x-mode"] = node["x-mode"];
    }
    result = clone;
  } else if (isDirective(node)) {
    const instruction = new ProcessingInstruction(node.name, node.data);
    if (node["x-name"] != null) {
      instruction["x-name"] = node["x-name"];
      instruction["x-publicId"] = node["x-publicId"];
      instruction["x-systemId"] = node["x-systemId"];
    }
    result = instruction;
  } else {
    throw new Error(`Not implemented yet: ${node.type}`);
  }
  result.startIndex = node.startIndex;
  result.endIndex = node.endIndex;
  if (node.sourceCodeLocation != null) {
    result.sourceCodeLocation = node.sourceCodeLocation;
  }
  return result;
}
function cloneChildren(childs) {
  const children = childs.map((child) => cloneNode(child, true));
  for (let i = 1; i < children.length; i++) {
    children[i].prev = children[i - 1];
    children[i - 1].next = children[i];
  }
  return children;
}

// node_modules/.pnpm/domhandler@5.0.3/node_modules/domhandler/lib/esm/index.js
var defaultOpts = {
  withStartIndices: false,
  withEndIndices: false,
  xmlMode: false
};
var DomHandler = class {
  /**
   * @param callback Called once parsing has completed.
   * @param options Settings for the handler.
   * @param elementCB Callback whenever a tag is closed.
   */
  constructor(callback, options, elementCB) {
    this.dom = [];
    this.root = new Document(this.dom);
    this.done = false;
    this.tagStack = [this.root];
    this.lastNode = null;
    this.parser = null;
    if (typeof options === "function") {
      elementCB = options;
      options = defaultOpts;
    }
    if (typeof callback === "object") {
      options = callback;
      callback = void 0;
    }
    this.callback = callback !== null && callback !== void 0 ? callback : null;
    this.options = options !== null && options !== void 0 ? options : defaultOpts;
    this.elementCB = elementCB !== null && elementCB !== void 0 ? elementCB : null;
  }
  onparserinit(parser) {
    this.parser = parser;
  }
  // Resets the handler back to starting state
  onreset() {
    this.dom = [];
    this.root = new Document(this.dom);
    this.done = false;
    this.tagStack = [this.root];
    this.lastNode = null;
    this.parser = null;
  }
  // Signals the handler that parsing is done
  onend() {
    if (this.done)
      return;
    this.done = true;
    this.parser = null;
    this.handleCallback(null);
  }
  onerror(error) {
    this.handleCallback(error);
  }
  onclosetag() {
    this.lastNode = null;
    const elem = this.tagStack.pop();
    if (this.options.withEndIndices) {
      elem.endIndex = this.parser.endIndex;
    }
    if (this.elementCB)
      this.elementCB(elem);
  }
  onopentag(name, attribs) {
    const type = this.options.xmlMode ? ElementType.Tag : void 0;
    const element = new Element(name, attribs, void 0, type);
    this.addNode(element);
    this.tagStack.push(element);
  }
  ontext(data) {
    const { lastNode } = this;
    if (lastNode && lastNode.type === ElementType.Text) {
      lastNode.data += data;
      if (this.options.withEndIndices) {
        lastNode.endIndex = this.parser.endIndex;
      }
    } else {
      const node = new Text2(data);
      this.addNode(node);
      this.lastNode = node;
    }
  }
  oncomment(data) {
    if (this.lastNode && this.lastNode.type === ElementType.Comment) {
      this.lastNode.data += data;
      return;
    }
    const node = new Comment2(data);
    this.addNode(node);
    this.lastNode = node;
  }
  oncommentend() {
    this.lastNode = null;
  }
  oncdatastart() {
    const text3 = new Text2("");
    const node = new CDATA2([text3]);
    this.addNode(node);
    text3.parent = node;
    this.lastNode = text3;
  }
  oncdataend() {
    this.lastNode = null;
  }
  onprocessinginstruction(name, data) {
    const node = new ProcessingInstruction(name, data);
    this.addNode(node);
  }
  handleCallback(error) {
    if (typeof this.callback === "function") {
      this.callback(error, this.dom);
    } else if (error) {
      throw error;
    }
  }
  addNode(node) {
    const parent = this.tagStack[this.tagStack.length - 1];
    const previousSibling2 = parent.children[parent.children.length - 1];
    if (this.options.withStartIndices) {
      node.startIndex = this.parser.startIndex;
    }
    if (this.options.withEndIndices) {
      node.endIndex = this.parser.endIndex;
    }
    parent.children.push(node);
    if (previousSibling2) {
      node.prev = previousSibling2;
      previousSibling2.next = node;
    }
    node.parent = parent;
    this.lastNode = null;
  }
};

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/index.js
var esm_exports2 = {};
__export(esm_exports2, {
  DocumentPosition: () => DocumentPosition,
  append: () => append,
  appendChild: () => appendChild,
  compareDocumentPosition: () => compareDocumentPosition,
  existsOne: () => existsOne,
  filter: () => filter,
  find: () => find,
  findAll: () => findAll,
  findOne: () => findOne,
  findOneChild: () => findOneChild,
  getAttributeValue: () => getAttributeValue,
  getChildren: () => getChildren,
  getElementById: () => getElementById,
  getElements: () => getElements,
  getElementsByClassName: () => getElementsByClassName,
  getElementsByTagName: () => getElementsByTagName,
  getElementsByTagType: () => getElementsByTagType,
  getFeed: () => getFeed,
  getInnerHTML: () => getInnerHTML,
  getName: () => getName,
  getOuterHTML: () => getOuterHTML,
  getParent: () => getParent,
  getSiblings: () => getSiblings,
  getText: () => getText,
  hasAttrib: () => hasAttrib,
  hasChildren: () => hasChildren,
  innerText: () => innerText,
  isCDATA: () => isCDATA,
  isComment: () => isComment,
  isDocument: () => isDocument,
  isTag: () => isTag2,
  isText: () => isText,
  nextElementSibling: () => nextElementSibling,
  prepend: () => prepend,
  prependChild: () => prependChild,
  prevElementSibling: () => prevElementSibling,
  removeElement: () => removeElement,
  removeSubsets: () => removeSubsets,
  replaceElement: () => replaceElement,
  testElement: () => testElement,
  textContent: () => textContent,
  uniqueSort: () => uniqueSort
});

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/generated/decode-data-html.js
var decode_data_html_default = new Uint16Array(
  // prettier-ignore
  '\u1D41<\xD5\u0131\u028A\u049D\u057B\u05D0\u0675\u06DE\u07A2\u07D6\u080F\u0A4A\u0A91\u0DA1\u0E6D\u0F09\u0F26\u10CA\u1228\u12E1\u1415\u149D\u14C3\u14DF\u1525\0\0\0\0\0\0\u156B\u16CD\u198D\u1C12\u1DDD\u1F7E\u2060\u21B0\u228D\u23C0\u23FB\u2442\u2824\u2912\u2D08\u2E48\u2FCE\u3016\u32BA\u3639\u37AC\u38FE\u3A28\u3A71\u3AE0\u3B2E\u0800EMabcfglmnoprstu\\bfms\x7F\x84\x8B\x90\x95\x98\xA6\xB3\xB9\xC8\xCFlig\u803B\xC6\u40C6P\u803B&\u4026cute\u803B\xC1\u40C1reve;\u4102\u0100iyx}rc\u803B\xC2\u40C2;\u4410r;\uC000\u{1D504}rave\u803B\xC0\u40C0pha;\u4391acr;\u4100d;\u6A53\u0100gp\x9D\xA1on;\u4104f;\uC000\u{1D538}plyFunction;\u6061ing\u803B\xC5\u40C5\u0100cs\xBE\xC3r;\uC000\u{1D49C}ign;\u6254ilde\u803B\xC3\u40C3ml\u803B\xC4\u40C4\u0400aceforsu\xE5\xFB\xFE\u0117\u011C\u0122\u0127\u012A\u0100cr\xEA\xF2kslash;\u6216\u0176\xF6\xF8;\u6AE7ed;\u6306y;\u4411\u0180crt\u0105\u010B\u0114ause;\u6235noullis;\u612Ca;\u4392r;\uC000\u{1D505}pf;\uC000\u{1D539}eve;\u42D8c\xF2\u0113mpeq;\u624E\u0700HOacdefhilorsu\u014D\u0151\u0156\u0180\u019E\u01A2\u01B5\u01B7\u01BA\u01DC\u0215\u0273\u0278\u027Ecy;\u4427PY\u803B\xA9\u40A9\u0180cpy\u015D\u0162\u017Aute;\u4106\u0100;i\u0167\u0168\u62D2talDifferentialD;\u6145leys;\u612D\u0200aeio\u0189\u018E\u0194\u0198ron;\u410Cdil\u803B\xC7\u40C7rc;\u4108nint;\u6230ot;\u410A\u0100dn\u01A7\u01ADilla;\u40B8terDot;\u40B7\xF2\u017Fi;\u43A7rcle\u0200DMPT\u01C7\u01CB\u01D1\u01D6ot;\u6299inus;\u6296lus;\u6295imes;\u6297o\u0100cs\u01E2\u01F8kwiseContourIntegral;\u6232eCurly\u0100DQ\u0203\u020FoubleQuote;\u601Duote;\u6019\u0200lnpu\u021E\u0228\u0247\u0255on\u0100;e\u0225\u0226\u6237;\u6A74\u0180git\u022F\u0236\u023Aruent;\u6261nt;\u622FourIntegral;\u622E\u0100fr\u024C\u024E;\u6102oduct;\u6210nterClockwiseContourIntegral;\u6233oss;\u6A2Fcr;\uC000\u{1D49E}p\u0100;C\u0284\u0285\u62D3ap;\u624D\u0580DJSZacefios\u02A0\u02AC\u02B0\u02B4\u02B8\u02CB\u02D7\u02E1\u02E6\u0333\u048D\u0100;o\u0179\u02A5trahd;\u6911cy;\u4402cy;\u4405cy;\u440F\u0180grs\u02BF\u02C4\u02C7ger;\u6021r;\u61A1hv;\u6AE4\u0100ay\u02D0\u02D5ron;\u410E;\u4414l\u0100;t\u02DD\u02DE\u6207a;\u4394r;\uC000\u{1D507}\u0100af\u02EB\u0327\u0100cm\u02F0\u0322ritical\u0200ADGT\u0300\u0306\u0316\u031Ccute;\u40B4o\u0174\u030B\u030D;\u42D9bleAcute;\u42DDrave;\u4060ilde;\u42DCond;\u62C4ferentialD;\u6146\u0470\u033D\0\0\0\u0342\u0354\0\u0405f;\uC000\u{1D53B}\u0180;DE\u0348\u0349\u034D\u40A8ot;\u60DCqual;\u6250ble\u0300CDLRUV\u0363\u0372\u0382\u03CF\u03E2\u03F8ontourIntegra\xEC\u0239o\u0274\u0379\0\0\u037B\xBB\u0349nArrow;\u61D3\u0100eo\u0387\u03A4ft\u0180ART\u0390\u0396\u03A1rrow;\u61D0ightArrow;\u61D4e\xE5\u02CAng\u0100LR\u03AB\u03C4eft\u0100AR\u03B3\u03B9rrow;\u67F8ightArrow;\u67FAightArrow;\u67F9ight\u0100AT\u03D8\u03DErrow;\u61D2ee;\u62A8p\u0241\u03E9\0\0\u03EFrrow;\u61D1ownArrow;\u61D5erticalBar;\u6225n\u0300ABLRTa\u0412\u042A\u0430\u045E\u047F\u037Crrow\u0180;BU\u041D\u041E\u0422\u6193ar;\u6913pArrow;\u61F5reve;\u4311eft\u02D2\u043A\0\u0446\0\u0450ightVector;\u6950eeVector;\u695Eector\u0100;B\u0459\u045A\u61BDar;\u6956ight\u01D4\u0467\0\u0471eeVector;\u695Fector\u0100;B\u047A\u047B\u61C1ar;\u6957ee\u0100;A\u0486\u0487\u62A4rrow;\u61A7\u0100ct\u0492\u0497r;\uC000\u{1D49F}rok;\u4110\u0800NTacdfglmopqstux\u04BD\u04C0\u04C4\u04CB\u04DE\u04E2\u04E7\u04EE\u04F5\u0521\u052F\u0536\u0552\u055D\u0560\u0565G;\u414AH\u803B\xD0\u40D0cute\u803B\xC9\u40C9\u0180aiy\u04D2\u04D7\u04DCron;\u411Arc\u803B\xCA\u40CA;\u442Dot;\u4116r;\uC000\u{1D508}rave\u803B\xC8\u40C8ement;\u6208\u0100ap\u04FA\u04FEcr;\u4112ty\u0253\u0506\0\0\u0512mallSquare;\u65FBerySmallSquare;\u65AB\u0100gp\u0526\u052Aon;\u4118f;\uC000\u{1D53C}silon;\u4395u\u0100ai\u053C\u0549l\u0100;T\u0542\u0543\u6A75ilde;\u6242librium;\u61CC\u0100ci\u0557\u055Ar;\u6130m;\u6A73a;\u4397ml\u803B\xCB\u40CB\u0100ip\u056A\u056Fsts;\u6203onentialE;\u6147\u0280cfios\u0585\u0588\u058D\u05B2\u05CCy;\u4424r;\uC000\u{1D509}lled\u0253\u0597\0\0\u05A3mallSquare;\u65FCerySmallSquare;\u65AA\u0370\u05BA\0\u05BF\0\0\u05C4f;\uC000\u{1D53D}All;\u6200riertrf;\u6131c\xF2\u05CB\u0600JTabcdfgorst\u05E8\u05EC\u05EF\u05FA\u0600\u0612\u0616\u061B\u061D\u0623\u066C\u0672cy;\u4403\u803B>\u403Emma\u0100;d\u05F7\u05F8\u4393;\u43DCreve;\u411E\u0180eiy\u0607\u060C\u0610dil;\u4122rc;\u411C;\u4413ot;\u4120r;\uC000\u{1D50A};\u62D9pf;\uC000\u{1D53E}eater\u0300EFGLST\u0635\u0644\u064E\u0656\u065B\u0666qual\u0100;L\u063E\u063F\u6265ess;\u62DBullEqual;\u6267reater;\u6AA2ess;\u6277lantEqual;\u6A7Eilde;\u6273cr;\uC000\u{1D4A2};\u626B\u0400Aacfiosu\u0685\u068B\u0696\u069B\u069E\u06AA\u06BE\u06CARDcy;\u442A\u0100ct\u0690\u0694ek;\u42C7;\u405Eirc;\u4124r;\u610ClbertSpace;\u610B\u01F0\u06AF\0\u06B2f;\u610DizontalLine;\u6500\u0100ct\u06C3\u06C5\xF2\u06A9rok;\u4126mp\u0144\u06D0\u06D8ownHum\xF0\u012Fqual;\u624F\u0700EJOacdfgmnostu\u06FA\u06FE\u0703\u0707\u070E\u071A\u071E\u0721\u0728\u0744\u0778\u078B\u078F\u0795cy;\u4415lig;\u4132cy;\u4401cute\u803B\xCD\u40CD\u0100iy\u0713\u0718rc\u803B\xCE\u40CE;\u4418ot;\u4130r;\u6111rave\u803B\xCC\u40CC\u0180;ap\u0720\u072F\u073F\u0100cg\u0734\u0737r;\u412AinaryI;\u6148lie\xF3\u03DD\u01F4\u0749\0\u0762\u0100;e\u074D\u074E\u622C\u0100gr\u0753\u0758ral;\u622Bsection;\u62C2isible\u0100CT\u076C\u0772omma;\u6063imes;\u6062\u0180gpt\u077F\u0783\u0788on;\u412Ef;\uC000\u{1D540}a;\u4399cr;\u6110ilde;\u4128\u01EB\u079A\0\u079Ecy;\u4406l\u803B\xCF\u40CF\u0280cfosu\u07AC\u07B7\u07BC\u07C2\u07D0\u0100iy\u07B1\u07B5rc;\u4134;\u4419r;\uC000\u{1D50D}pf;\uC000\u{1D541}\u01E3\u07C7\0\u07CCr;\uC000\u{1D4A5}rcy;\u4408kcy;\u4404\u0380HJacfos\u07E4\u07E8\u07EC\u07F1\u07FD\u0802\u0808cy;\u4425cy;\u440Cppa;\u439A\u0100ey\u07F6\u07FBdil;\u4136;\u441Ar;\uC000\u{1D50E}pf;\uC000\u{1D542}cr;\uC000\u{1D4A6}\u0580JTaceflmost\u0825\u0829\u082C\u0850\u0863\u09B3\u09B8\u09C7\u09CD\u0A37\u0A47cy;\u4409\u803B<\u403C\u0280cmnpr\u0837\u083C\u0841\u0844\u084Dute;\u4139bda;\u439Bg;\u67EAlacetrf;\u6112r;\u619E\u0180aey\u0857\u085C\u0861ron;\u413Ddil;\u413B;\u441B\u0100fs\u0868\u0970t\u0500ACDFRTUVar\u087E\u08A9\u08B1\u08E0\u08E6\u08FC\u092F\u095B\u0390\u096A\u0100nr\u0883\u088FgleBracket;\u67E8row\u0180;BR\u0899\u089A\u089E\u6190ar;\u61E4ightArrow;\u61C6eiling;\u6308o\u01F5\u08B7\0\u08C3bleBracket;\u67E6n\u01D4\u08C8\0\u08D2eeVector;\u6961ector\u0100;B\u08DB\u08DC\u61C3ar;\u6959loor;\u630Aight\u0100AV\u08EF\u08F5rrow;\u6194ector;\u694E\u0100er\u0901\u0917e\u0180;AV\u0909\u090A\u0910\u62A3rrow;\u61A4ector;\u695Aiangle\u0180;BE\u0924\u0925\u0929\u62B2ar;\u69CFqual;\u62B4p\u0180DTV\u0937\u0942\u094CownVector;\u6951eeVector;\u6960ector\u0100;B\u0956\u0957\u61BFar;\u6958ector\u0100;B\u0965\u0966\u61BCar;\u6952ight\xE1\u039Cs\u0300EFGLST\u097E\u098B\u0995\u099D\u09A2\u09ADqualGreater;\u62DAullEqual;\u6266reater;\u6276ess;\u6AA1lantEqual;\u6A7Dilde;\u6272r;\uC000\u{1D50F}\u0100;e\u09BD\u09BE\u62D8ftarrow;\u61DAidot;\u413F\u0180npw\u09D4\u0A16\u0A1Bg\u0200LRlr\u09DE\u09F7\u0A02\u0A10eft\u0100AR\u09E6\u09ECrrow;\u67F5ightArrow;\u67F7ightArrow;\u67F6eft\u0100ar\u03B3\u0A0Aight\xE1\u03BFight\xE1\u03CAf;\uC000\u{1D543}er\u0100LR\u0A22\u0A2CeftArrow;\u6199ightArrow;\u6198\u0180cht\u0A3E\u0A40\u0A42\xF2\u084C;\u61B0rok;\u4141;\u626A\u0400acefiosu\u0A5A\u0A5D\u0A60\u0A77\u0A7C\u0A85\u0A8B\u0A8Ep;\u6905y;\u441C\u0100dl\u0A65\u0A6FiumSpace;\u605Flintrf;\u6133r;\uC000\u{1D510}nusPlus;\u6213pf;\uC000\u{1D544}c\xF2\u0A76;\u439C\u0480Jacefostu\u0AA3\u0AA7\u0AAD\u0AC0\u0B14\u0B19\u0D91\u0D97\u0D9Ecy;\u440Acute;\u4143\u0180aey\u0AB4\u0AB9\u0ABEron;\u4147dil;\u4145;\u441D\u0180gsw\u0AC7\u0AF0\u0B0Eative\u0180MTV\u0AD3\u0ADF\u0AE8ediumSpace;\u600Bhi\u0100cn\u0AE6\u0AD8\xEB\u0AD9eryThi\xEE\u0AD9ted\u0100GL\u0AF8\u0B06reaterGreate\xF2\u0673essLes\xF3\u0A48Line;\u400Ar;\uC000\u{1D511}\u0200Bnpt\u0B22\u0B28\u0B37\u0B3Areak;\u6060BreakingSpace;\u40A0f;\u6115\u0680;CDEGHLNPRSTV\u0B55\u0B56\u0B6A\u0B7C\u0BA1\u0BEB\u0C04\u0C5E\u0C84\u0CA6\u0CD8\u0D61\u0D85\u6AEC\u0100ou\u0B5B\u0B64ngruent;\u6262pCap;\u626DoubleVerticalBar;\u6226\u0180lqx\u0B83\u0B8A\u0B9Bement;\u6209ual\u0100;T\u0B92\u0B93\u6260ilde;\uC000\u2242\u0338ists;\u6204reater\u0380;EFGLST\u0BB6\u0BB7\u0BBD\u0BC9\u0BD3\u0BD8\u0BE5\u626Fqual;\u6271ullEqual;\uC000\u2267\u0338reater;\uC000\u226B\u0338ess;\u6279lantEqual;\uC000\u2A7E\u0338ilde;\u6275ump\u0144\u0BF2\u0BFDownHump;\uC000\u224E\u0338qual;\uC000\u224F\u0338e\u0100fs\u0C0A\u0C27tTriangle\u0180;BE\u0C1A\u0C1B\u0C21\u62EAar;\uC000\u29CF\u0338qual;\u62ECs\u0300;EGLST\u0C35\u0C36\u0C3C\u0C44\u0C4B\u0C58\u626Equal;\u6270reater;\u6278ess;\uC000\u226A\u0338lantEqual;\uC000\u2A7D\u0338ilde;\u6274ested\u0100GL\u0C68\u0C79reaterGreater;\uC000\u2AA2\u0338essLess;\uC000\u2AA1\u0338recedes\u0180;ES\u0C92\u0C93\u0C9B\u6280qual;\uC000\u2AAF\u0338lantEqual;\u62E0\u0100ei\u0CAB\u0CB9verseElement;\u620CghtTriangle\u0180;BE\u0CCB\u0CCC\u0CD2\u62EBar;\uC000\u29D0\u0338qual;\u62ED\u0100qu\u0CDD\u0D0CuareSu\u0100bp\u0CE8\u0CF9set\u0100;E\u0CF0\u0CF3\uC000\u228F\u0338qual;\u62E2erset\u0100;E\u0D03\u0D06\uC000\u2290\u0338qual;\u62E3\u0180bcp\u0D13\u0D24\u0D4Eset\u0100;E\u0D1B\u0D1E\uC000\u2282\u20D2qual;\u6288ceeds\u0200;EST\u0D32\u0D33\u0D3B\u0D46\u6281qual;\uC000\u2AB0\u0338lantEqual;\u62E1ilde;\uC000\u227F\u0338erset\u0100;E\u0D58\u0D5B\uC000\u2283\u20D2qual;\u6289ilde\u0200;EFT\u0D6E\u0D6F\u0D75\u0D7F\u6241qual;\u6244ullEqual;\u6247ilde;\u6249erticalBar;\u6224cr;\uC000\u{1D4A9}ilde\u803B\xD1\u40D1;\u439D\u0700Eacdfgmoprstuv\u0DBD\u0DC2\u0DC9\u0DD5\u0DDB\u0DE0\u0DE7\u0DFC\u0E02\u0E20\u0E22\u0E32\u0E3F\u0E44lig;\u4152cute\u803B\xD3\u40D3\u0100iy\u0DCE\u0DD3rc\u803B\xD4\u40D4;\u441Eblac;\u4150r;\uC000\u{1D512}rave\u803B\xD2\u40D2\u0180aei\u0DEE\u0DF2\u0DF6cr;\u414Cga;\u43A9cron;\u439Fpf;\uC000\u{1D546}enCurly\u0100DQ\u0E0E\u0E1AoubleQuote;\u601Cuote;\u6018;\u6A54\u0100cl\u0E27\u0E2Cr;\uC000\u{1D4AA}ash\u803B\xD8\u40D8i\u016C\u0E37\u0E3Cde\u803B\xD5\u40D5es;\u6A37ml\u803B\xD6\u40D6er\u0100BP\u0E4B\u0E60\u0100ar\u0E50\u0E53r;\u603Eac\u0100ek\u0E5A\u0E5C;\u63DEet;\u63B4arenthesis;\u63DC\u0480acfhilors\u0E7F\u0E87\u0E8A\u0E8F\u0E92\u0E94\u0E9D\u0EB0\u0EFCrtialD;\u6202y;\u441Fr;\uC000\u{1D513}i;\u43A6;\u43A0usMinus;\u40B1\u0100ip\u0EA2\u0EADncareplan\xE5\u069Df;\u6119\u0200;eio\u0EB9\u0EBA\u0EE0\u0EE4\u6ABBcedes\u0200;EST\u0EC8\u0EC9\u0ECF\u0EDA\u627Aqual;\u6AAFlantEqual;\u627Cilde;\u627Eme;\u6033\u0100dp\u0EE9\u0EEEuct;\u620Fortion\u0100;a\u0225\u0EF9l;\u621D\u0100ci\u0F01\u0F06r;\uC000\u{1D4AB};\u43A8\u0200Ufos\u0F11\u0F16\u0F1B\u0F1FOT\u803B"\u4022r;\uC000\u{1D514}pf;\u611Acr;\uC000\u{1D4AC}\u0600BEacefhiorsu\u0F3E\u0F43\u0F47\u0F60\u0F73\u0FA7\u0FAA\u0FAD\u1096\u10A9\u10B4\u10BEarr;\u6910G\u803B\xAE\u40AE\u0180cnr\u0F4E\u0F53\u0F56ute;\u4154g;\u67EBr\u0100;t\u0F5C\u0F5D\u61A0l;\u6916\u0180aey\u0F67\u0F6C\u0F71ron;\u4158dil;\u4156;\u4420\u0100;v\u0F78\u0F79\u611Cerse\u0100EU\u0F82\u0F99\u0100lq\u0F87\u0F8Eement;\u620Builibrium;\u61CBpEquilibrium;\u696Fr\xBB\u0F79o;\u43A1ght\u0400ACDFTUVa\u0FC1\u0FEB\u0FF3\u1022\u1028\u105B\u1087\u03D8\u0100nr\u0FC6\u0FD2gleBracket;\u67E9row\u0180;BL\u0FDC\u0FDD\u0FE1\u6192ar;\u61E5eftArrow;\u61C4eiling;\u6309o\u01F5\u0FF9\0\u1005bleBracket;\u67E7n\u01D4\u100A\0\u1014eeVector;\u695Dector\u0100;B\u101D\u101E\u61C2ar;\u6955loor;\u630B\u0100er\u102D\u1043e\u0180;AV\u1035\u1036\u103C\u62A2rrow;\u61A6ector;\u695Biangle\u0180;BE\u1050\u1051\u1055\u62B3ar;\u69D0qual;\u62B5p\u0180DTV\u1063\u106E\u1078ownVector;\u694FeeVector;\u695Cector\u0100;B\u1082\u1083\u61BEar;\u6954ector\u0100;B\u1091\u1092\u61C0ar;\u6953\u0100pu\u109B\u109Ef;\u611DndImplies;\u6970ightarrow;\u61DB\u0100ch\u10B9\u10BCr;\u611B;\u61B1leDelayed;\u69F4\u0680HOacfhimoqstu\u10E4\u10F1\u10F7\u10FD\u1119\u111E\u1151\u1156\u1161\u1167\u11B5\u11BB\u11BF\u0100Cc\u10E9\u10EEHcy;\u4429y;\u4428FTcy;\u442Ccute;\u415A\u0280;aeiy\u1108\u1109\u110E\u1113\u1117\u6ABCron;\u4160dil;\u415Erc;\u415C;\u4421r;\uC000\u{1D516}ort\u0200DLRU\u112A\u1134\u113E\u1149ownArrow\xBB\u041EeftArrow\xBB\u089AightArrow\xBB\u0FDDpArrow;\u6191gma;\u43A3allCircle;\u6218pf;\uC000\u{1D54A}\u0272\u116D\0\0\u1170t;\u621Aare\u0200;ISU\u117B\u117C\u1189\u11AF\u65A1ntersection;\u6293u\u0100bp\u118F\u119Eset\u0100;E\u1197\u1198\u628Fqual;\u6291erset\u0100;E\u11A8\u11A9\u6290qual;\u6292nion;\u6294cr;\uC000\u{1D4AE}ar;\u62C6\u0200bcmp\u11C8\u11DB\u1209\u120B\u0100;s\u11CD\u11CE\u62D0et\u0100;E\u11CD\u11D5qual;\u6286\u0100ch\u11E0\u1205eeds\u0200;EST\u11ED\u11EE\u11F4\u11FF\u627Bqual;\u6AB0lantEqual;\u627Dilde;\u627FTh\xE1\u0F8C;\u6211\u0180;es\u1212\u1213\u1223\u62D1rset\u0100;E\u121C\u121D\u6283qual;\u6287et\xBB\u1213\u0580HRSacfhiors\u123E\u1244\u1249\u1255\u125E\u1271\u1276\u129F\u12C2\u12C8\u12D1ORN\u803B\xDE\u40DEADE;\u6122\u0100Hc\u124E\u1252cy;\u440By;\u4426\u0100bu\u125A\u125C;\u4009;\u43A4\u0180aey\u1265\u126A\u126Fron;\u4164dil;\u4162;\u4422r;\uC000\u{1D517}\u0100ei\u127B\u1289\u01F2\u1280\0\u1287efore;\u6234a;\u4398\u0100cn\u128E\u1298kSpace;\uC000\u205F\u200ASpace;\u6009lde\u0200;EFT\u12AB\u12AC\u12B2\u12BC\u623Cqual;\u6243ullEqual;\u6245ilde;\u6248pf;\uC000\u{1D54B}ipleDot;\u60DB\u0100ct\u12D6\u12DBr;\uC000\u{1D4AF}rok;\u4166\u0AE1\u12F7\u130E\u131A\u1326\0\u132C\u1331\0\0\0\0\0\u1338\u133D\u1377\u1385\0\u13FF\u1404\u140A\u1410\u0100cr\u12FB\u1301ute\u803B\xDA\u40DAr\u0100;o\u1307\u1308\u619Fcir;\u6949r\u01E3\u1313\0\u1316y;\u440Eve;\u416C\u0100iy\u131E\u1323rc\u803B\xDB\u40DB;\u4423blac;\u4170r;\uC000\u{1D518}rave\u803B\xD9\u40D9acr;\u416A\u0100di\u1341\u1369er\u0100BP\u1348\u135D\u0100ar\u134D\u1350r;\u405Fac\u0100ek\u1357\u1359;\u63DFet;\u63B5arenthesis;\u63DDon\u0100;P\u1370\u1371\u62C3lus;\u628E\u0100gp\u137B\u137Fon;\u4172f;\uC000\u{1D54C}\u0400ADETadps\u1395\u13AE\u13B8\u13C4\u03E8\u13D2\u13D7\u13F3rrow\u0180;BD\u1150\u13A0\u13A4ar;\u6912ownArrow;\u61C5ownArrow;\u6195quilibrium;\u696Eee\u0100;A\u13CB\u13CC\u62A5rrow;\u61A5own\xE1\u03F3er\u0100LR\u13DE\u13E8eftArrow;\u6196ightArrow;\u6197i\u0100;l\u13F9\u13FA\u43D2on;\u43A5ing;\u416Ecr;\uC000\u{1D4B0}ilde;\u4168ml\u803B\xDC\u40DC\u0480Dbcdefosv\u1427\u142C\u1430\u1433\u143E\u1485\u148A\u1490\u1496ash;\u62ABar;\u6AEBy;\u4412ash\u0100;l\u143B\u143C\u62A9;\u6AE6\u0100er\u1443\u1445;\u62C1\u0180bty\u144C\u1450\u147Aar;\u6016\u0100;i\u144F\u1455cal\u0200BLST\u1461\u1465\u146A\u1474ar;\u6223ine;\u407Ceparator;\u6758ilde;\u6240ThinSpace;\u600Ar;\uC000\u{1D519}pf;\uC000\u{1D54D}cr;\uC000\u{1D4B1}dash;\u62AA\u0280cefos\u14A7\u14AC\u14B1\u14B6\u14BCirc;\u4174dge;\u62C0r;\uC000\u{1D51A}pf;\uC000\u{1D54E}cr;\uC000\u{1D4B2}\u0200fios\u14CB\u14D0\u14D2\u14D8r;\uC000\u{1D51B};\u439Epf;\uC000\u{1D54F}cr;\uC000\u{1D4B3}\u0480AIUacfosu\u14F1\u14F5\u14F9\u14FD\u1504\u150F\u1514\u151A\u1520cy;\u442Fcy;\u4407cy;\u442Ecute\u803B\xDD\u40DD\u0100iy\u1509\u150Drc;\u4176;\u442Br;\uC000\u{1D51C}pf;\uC000\u{1D550}cr;\uC000\u{1D4B4}ml;\u4178\u0400Hacdefos\u1535\u1539\u153F\u154B\u154F\u155D\u1560\u1564cy;\u4416cute;\u4179\u0100ay\u1544\u1549ron;\u417D;\u4417ot;\u417B\u01F2\u1554\0\u155BoWidt\xE8\u0AD9a;\u4396r;\u6128pf;\u6124cr;\uC000\u{1D4B5}\u0BE1\u1583\u158A\u1590\0\u15B0\u15B6\u15BF\0\0\0\0\u15C6\u15DB\u15EB\u165F\u166D\0\u1695\u169B\u16B2\u16B9\0\u16BEcute\u803B\xE1\u40E1reve;\u4103\u0300;Ediuy\u159C\u159D\u15A1\u15A3\u15A8\u15AD\u623E;\uC000\u223E\u0333;\u623Frc\u803B\xE2\u40E2te\u80BB\xB4\u0306;\u4430lig\u803B\xE6\u40E6\u0100;r\xB2\u15BA;\uC000\u{1D51E}rave\u803B\xE0\u40E0\u0100ep\u15CA\u15D6\u0100fp\u15CF\u15D4sym;\u6135\xE8\u15D3ha;\u43B1\u0100ap\u15DFc\u0100cl\u15E4\u15E7r;\u4101g;\u6A3F\u0264\u15F0\0\0\u160A\u0280;adsv\u15FA\u15FB\u15FF\u1601\u1607\u6227nd;\u6A55;\u6A5Clope;\u6A58;\u6A5A\u0380;elmrsz\u1618\u1619\u161B\u161E\u163F\u164F\u1659\u6220;\u69A4e\xBB\u1619sd\u0100;a\u1625\u1626\u6221\u0461\u1630\u1632\u1634\u1636\u1638\u163A\u163C\u163E;\u69A8;\u69A9;\u69AA;\u69AB;\u69AC;\u69AD;\u69AE;\u69AFt\u0100;v\u1645\u1646\u621Fb\u0100;d\u164C\u164D\u62BE;\u699D\u0100pt\u1654\u1657h;\u6222\xBB\xB9arr;\u637C\u0100gp\u1663\u1667on;\u4105f;\uC000\u{1D552}\u0380;Eaeiop\u12C1\u167B\u167D\u1682\u1684\u1687\u168A;\u6A70cir;\u6A6F;\u624Ad;\u624Bs;\u4027rox\u0100;e\u12C1\u1692\xF1\u1683ing\u803B\xE5\u40E5\u0180cty\u16A1\u16A6\u16A8r;\uC000\u{1D4B6};\u402Amp\u0100;e\u12C1\u16AF\xF1\u0288ilde\u803B\xE3\u40E3ml\u803B\xE4\u40E4\u0100ci\u16C2\u16C8onin\xF4\u0272nt;\u6A11\u0800Nabcdefiklnoprsu\u16ED\u16F1\u1730\u173C\u1743\u1748\u1778\u177D\u17E0\u17E6\u1839\u1850\u170D\u193D\u1948\u1970ot;\u6AED\u0100cr\u16F6\u171Ek\u0200ceps\u1700\u1705\u170D\u1713ong;\u624Cpsilon;\u43F6rime;\u6035im\u0100;e\u171A\u171B\u623Dq;\u62CD\u0176\u1722\u1726ee;\u62BDed\u0100;g\u172C\u172D\u6305e\xBB\u172Drk\u0100;t\u135C\u1737brk;\u63B6\u0100oy\u1701\u1741;\u4431quo;\u601E\u0280cmprt\u1753\u175B\u1761\u1764\u1768aus\u0100;e\u010A\u0109ptyv;\u69B0s\xE9\u170Cno\xF5\u0113\u0180ahw\u176F\u1771\u1773;\u43B2;\u6136een;\u626Cr;\uC000\u{1D51F}g\u0380costuvw\u178D\u179D\u17B3\u17C1\u17D5\u17DB\u17DE\u0180aiu\u1794\u1796\u179A\xF0\u0760rc;\u65EFp\xBB\u1371\u0180dpt\u17A4\u17A8\u17ADot;\u6A00lus;\u6A01imes;\u6A02\u0271\u17B9\0\0\u17BEcup;\u6A06ar;\u6605riangle\u0100du\u17CD\u17D2own;\u65BDp;\u65B3plus;\u6A04e\xE5\u1444\xE5\u14ADarow;\u690D\u0180ako\u17ED\u1826\u1835\u0100cn\u17F2\u1823k\u0180lst\u17FA\u05AB\u1802ozenge;\u69EBriangle\u0200;dlr\u1812\u1813\u1818\u181D\u65B4own;\u65BEeft;\u65C2ight;\u65B8k;\u6423\u01B1\u182B\0\u1833\u01B2\u182F\0\u1831;\u6592;\u65914;\u6593ck;\u6588\u0100eo\u183E\u184D\u0100;q\u1843\u1846\uC000=\u20E5uiv;\uC000\u2261\u20E5t;\u6310\u0200ptwx\u1859\u185E\u1867\u186Cf;\uC000\u{1D553}\u0100;t\u13CB\u1863om\xBB\u13CCtie;\u62C8\u0600DHUVbdhmptuv\u1885\u1896\u18AA\u18BB\u18D7\u18DB\u18EC\u18FF\u1905\u190A\u1910\u1921\u0200LRlr\u188E\u1890\u1892\u1894;\u6557;\u6554;\u6556;\u6553\u0280;DUdu\u18A1\u18A2\u18A4\u18A6\u18A8\u6550;\u6566;\u6569;\u6564;\u6567\u0200LRlr\u18B3\u18B5\u18B7\u18B9;\u655D;\u655A;\u655C;\u6559\u0380;HLRhlr\u18CA\u18CB\u18CD\u18CF\u18D1\u18D3\u18D5\u6551;\u656C;\u6563;\u6560;\u656B;\u6562;\u655Fox;\u69C9\u0200LRlr\u18E4\u18E6\u18E8\u18EA;\u6555;\u6552;\u6510;\u650C\u0280;DUdu\u06BD\u18F7\u18F9\u18FB\u18FD;\u6565;\u6568;\u652C;\u6534inus;\u629Flus;\u629Eimes;\u62A0\u0200LRlr\u1919\u191B\u191D\u191F;\u655B;\u6558;\u6518;\u6514\u0380;HLRhlr\u1930\u1931\u1933\u1935\u1937\u1939\u193B\u6502;\u656A;\u6561;\u655E;\u653C;\u6524;\u651C\u0100ev\u0123\u1942bar\u803B\xA6\u40A6\u0200ceio\u1951\u1956\u195A\u1960r;\uC000\u{1D4B7}mi;\u604Fm\u0100;e\u171A\u171Cl\u0180;bh\u1968\u1969\u196B\u405C;\u69C5sub;\u67C8\u016C\u1974\u197El\u0100;e\u1979\u197A\u6022t\xBB\u197Ap\u0180;Ee\u012F\u1985\u1987;\u6AAE\u0100;q\u06DC\u06DB\u0CE1\u19A7\0\u19E8\u1A11\u1A15\u1A32\0\u1A37\u1A50\0\0\u1AB4\0\0\u1AC1\0\0\u1B21\u1B2E\u1B4D\u1B52\0\u1BFD\0\u1C0C\u0180cpr\u19AD\u19B2\u19DDute;\u4107\u0300;abcds\u19BF\u19C0\u19C4\u19CA\u19D5\u19D9\u6229nd;\u6A44rcup;\u6A49\u0100au\u19CF\u19D2p;\u6A4Bp;\u6A47ot;\u6A40;\uC000\u2229\uFE00\u0100eo\u19E2\u19E5t;\u6041\xEE\u0693\u0200aeiu\u19F0\u19FB\u1A01\u1A05\u01F0\u19F5\0\u19F8s;\u6A4Don;\u410Ddil\u803B\xE7\u40E7rc;\u4109ps\u0100;s\u1A0C\u1A0D\u6A4Cm;\u6A50ot;\u410B\u0180dmn\u1A1B\u1A20\u1A26il\u80BB\xB8\u01ADptyv;\u69B2t\u8100\xA2;e\u1A2D\u1A2E\u40A2r\xE4\u01B2r;\uC000\u{1D520}\u0180cei\u1A3D\u1A40\u1A4Dy;\u4447ck\u0100;m\u1A47\u1A48\u6713ark\xBB\u1A48;\u43C7r\u0380;Ecefms\u1A5F\u1A60\u1A62\u1A6B\u1AA4\u1AAA\u1AAE\u65CB;\u69C3\u0180;el\u1A69\u1A6A\u1A6D\u42C6q;\u6257e\u0261\u1A74\0\0\u1A88rrow\u0100lr\u1A7C\u1A81eft;\u61BAight;\u61BB\u0280RSacd\u1A92\u1A94\u1A96\u1A9A\u1A9F\xBB\u0F47;\u64C8st;\u629Birc;\u629Aash;\u629Dnint;\u6A10id;\u6AEFcir;\u69C2ubs\u0100;u\u1ABB\u1ABC\u6663it\xBB\u1ABC\u02EC\u1AC7\u1AD4\u1AFA\0\u1B0Aon\u0100;e\u1ACD\u1ACE\u403A\u0100;q\xC7\xC6\u026D\u1AD9\0\0\u1AE2a\u0100;t\u1ADE\u1ADF\u402C;\u4040\u0180;fl\u1AE8\u1AE9\u1AEB\u6201\xEE\u1160e\u0100mx\u1AF1\u1AF6ent\xBB\u1AE9e\xF3\u024D\u01E7\u1AFE\0\u1B07\u0100;d\u12BB\u1B02ot;\u6A6Dn\xF4\u0246\u0180fry\u1B10\u1B14\u1B17;\uC000\u{1D554}o\xE4\u0254\u8100\xA9;s\u0155\u1B1Dr;\u6117\u0100ao\u1B25\u1B29rr;\u61B5ss;\u6717\u0100cu\u1B32\u1B37r;\uC000\u{1D4B8}\u0100bp\u1B3C\u1B44\u0100;e\u1B41\u1B42\u6ACF;\u6AD1\u0100;e\u1B49\u1B4A\u6AD0;\u6AD2dot;\u62EF\u0380delprvw\u1B60\u1B6C\u1B77\u1B82\u1BAC\u1BD4\u1BF9arr\u0100lr\u1B68\u1B6A;\u6938;\u6935\u0270\u1B72\0\0\u1B75r;\u62DEc;\u62DFarr\u0100;p\u1B7F\u1B80\u61B6;\u693D\u0300;bcdos\u1B8F\u1B90\u1B96\u1BA1\u1BA5\u1BA8\u622Arcap;\u6A48\u0100au\u1B9B\u1B9Ep;\u6A46p;\u6A4Aot;\u628Dr;\u6A45;\uC000\u222A\uFE00\u0200alrv\u1BB5\u1BBF\u1BDE\u1BE3rr\u0100;m\u1BBC\u1BBD\u61B7;\u693Cy\u0180evw\u1BC7\u1BD4\u1BD8q\u0270\u1BCE\0\0\u1BD2re\xE3\u1B73u\xE3\u1B75ee;\u62CEedge;\u62CFen\u803B\xA4\u40A4earrow\u0100lr\u1BEE\u1BF3eft\xBB\u1B80ight\xBB\u1BBDe\xE4\u1BDD\u0100ci\u1C01\u1C07onin\xF4\u01F7nt;\u6231lcty;\u632D\u0980AHabcdefhijlorstuwz\u1C38\u1C3B\u1C3F\u1C5D\u1C69\u1C75\u1C8A\u1C9E\u1CAC\u1CB7\u1CFB\u1CFF\u1D0D\u1D7B\u1D91\u1DAB\u1DBB\u1DC6\u1DCDr\xF2\u0381ar;\u6965\u0200glrs\u1C48\u1C4D\u1C52\u1C54ger;\u6020eth;\u6138\xF2\u1133h\u0100;v\u1C5A\u1C5B\u6010\xBB\u090A\u016B\u1C61\u1C67arow;\u690Fa\xE3\u0315\u0100ay\u1C6E\u1C73ron;\u410F;\u4434\u0180;ao\u0332\u1C7C\u1C84\u0100gr\u02BF\u1C81r;\u61CAtseq;\u6A77\u0180glm\u1C91\u1C94\u1C98\u803B\xB0\u40B0ta;\u43B4ptyv;\u69B1\u0100ir\u1CA3\u1CA8sht;\u697F;\uC000\u{1D521}ar\u0100lr\u1CB3\u1CB5\xBB\u08DC\xBB\u101E\u0280aegsv\u1CC2\u0378\u1CD6\u1CDC\u1CE0m\u0180;os\u0326\u1CCA\u1CD4nd\u0100;s\u0326\u1CD1uit;\u6666amma;\u43DDin;\u62F2\u0180;io\u1CE7\u1CE8\u1CF8\u40F7de\u8100\xF7;o\u1CE7\u1CF0ntimes;\u62C7n\xF8\u1CF7cy;\u4452c\u026F\u1D06\0\0\u1D0Arn;\u631Eop;\u630D\u0280lptuw\u1D18\u1D1D\u1D22\u1D49\u1D55lar;\u4024f;\uC000\u{1D555}\u0280;emps\u030B\u1D2D\u1D37\u1D3D\u1D42q\u0100;d\u0352\u1D33ot;\u6251inus;\u6238lus;\u6214quare;\u62A1blebarwedg\xE5\xFAn\u0180adh\u112E\u1D5D\u1D67ownarrow\xF3\u1C83arpoon\u0100lr\u1D72\u1D76ef\xF4\u1CB4igh\xF4\u1CB6\u0162\u1D7F\u1D85karo\xF7\u0F42\u026F\u1D8A\0\0\u1D8Ern;\u631Fop;\u630C\u0180cot\u1D98\u1DA3\u1DA6\u0100ry\u1D9D\u1DA1;\uC000\u{1D4B9};\u4455l;\u69F6rok;\u4111\u0100dr\u1DB0\u1DB4ot;\u62F1i\u0100;f\u1DBA\u1816\u65BF\u0100ah\u1DC0\u1DC3r\xF2\u0429a\xF2\u0FA6angle;\u69A6\u0100ci\u1DD2\u1DD5y;\u445Fgrarr;\u67FF\u0900Dacdefglmnopqrstux\u1E01\u1E09\u1E19\u1E38\u0578\u1E3C\u1E49\u1E61\u1E7E\u1EA5\u1EAF\u1EBD\u1EE1\u1F2A\u1F37\u1F44\u1F4E\u1F5A\u0100Do\u1E06\u1D34o\xF4\u1C89\u0100cs\u1E0E\u1E14ute\u803B\xE9\u40E9ter;\u6A6E\u0200aioy\u1E22\u1E27\u1E31\u1E36ron;\u411Br\u0100;c\u1E2D\u1E2E\u6256\u803B\xEA\u40EAlon;\u6255;\u444Dot;\u4117\u0100Dr\u1E41\u1E45ot;\u6252;\uC000\u{1D522}\u0180;rs\u1E50\u1E51\u1E57\u6A9Aave\u803B\xE8\u40E8\u0100;d\u1E5C\u1E5D\u6A96ot;\u6A98\u0200;ils\u1E6A\u1E6B\u1E72\u1E74\u6A99nters;\u63E7;\u6113\u0100;d\u1E79\u1E7A\u6A95ot;\u6A97\u0180aps\u1E85\u1E89\u1E97cr;\u4113ty\u0180;sv\u1E92\u1E93\u1E95\u6205et\xBB\u1E93p\u01001;\u1E9D\u1EA4\u0133\u1EA1\u1EA3;\u6004;\u6005\u6003\u0100gs\u1EAA\u1EAC;\u414Bp;\u6002\u0100gp\u1EB4\u1EB8on;\u4119f;\uC000\u{1D556}\u0180als\u1EC4\u1ECE\u1ED2r\u0100;s\u1ECA\u1ECB\u62D5l;\u69E3us;\u6A71i\u0180;lv\u1EDA\u1EDB\u1EDF\u43B5on\xBB\u1EDB;\u43F5\u0200csuv\u1EEA\u1EF3\u1F0B\u1F23\u0100io\u1EEF\u1E31rc\xBB\u1E2E\u0269\u1EF9\0\0\u1EFB\xED\u0548ant\u0100gl\u1F02\u1F06tr\xBB\u1E5Dess\xBB\u1E7A\u0180aei\u1F12\u1F16\u1F1Als;\u403Dst;\u625Fv\u0100;D\u0235\u1F20D;\u6A78parsl;\u69E5\u0100Da\u1F2F\u1F33ot;\u6253rr;\u6971\u0180cdi\u1F3E\u1F41\u1EF8r;\u612Fo\xF4\u0352\u0100ah\u1F49\u1F4B;\u43B7\u803B\xF0\u40F0\u0100mr\u1F53\u1F57l\u803B\xEB\u40EBo;\u60AC\u0180cip\u1F61\u1F64\u1F67l;\u4021s\xF4\u056E\u0100eo\u1F6C\u1F74ctatio\xEE\u0559nential\xE5\u0579\u09E1\u1F92\0\u1F9E\0\u1FA1\u1FA7\0\0\u1FC6\u1FCC\0\u1FD3\0\u1FE6\u1FEA\u2000\0\u2008\u205Allingdotse\xF1\u1E44y;\u4444male;\u6640\u0180ilr\u1FAD\u1FB3\u1FC1lig;\u8000\uFB03\u0269\u1FB9\0\0\u1FBDg;\u8000\uFB00ig;\u8000\uFB04;\uC000\u{1D523}lig;\u8000\uFB01lig;\uC000fj\u0180alt\u1FD9\u1FDC\u1FE1t;\u666Dig;\u8000\uFB02ns;\u65B1of;\u4192\u01F0\u1FEE\0\u1FF3f;\uC000\u{1D557}\u0100ak\u05BF\u1FF7\u0100;v\u1FFC\u1FFD\u62D4;\u6AD9artint;\u6A0D\u0100ao\u200C\u2055\u0100cs\u2011\u2052\u03B1\u201A\u2030\u2038\u2045\u2048\0\u2050\u03B2\u2022\u2025\u2027\u202A\u202C\0\u202E\u803B\xBD\u40BD;\u6153\u803B\xBC\u40BC;\u6155;\u6159;\u615B\u01B3\u2034\0\u2036;\u6154;\u6156\u02B4\u203E\u2041\0\0\u2043\u803B\xBE\u40BE;\u6157;\u615C5;\u6158\u01B6\u204C\0\u204E;\u615A;\u615D8;\u615El;\u6044wn;\u6322cr;\uC000\u{1D4BB}\u0880Eabcdefgijlnorstv\u2082\u2089\u209F\u20A5\u20B0\u20B4\u20F0\u20F5\u20FA\u20FF\u2103\u2112\u2138\u0317\u213E\u2152\u219E\u0100;l\u064D\u2087;\u6A8C\u0180cmp\u2090\u2095\u209Dute;\u41F5ma\u0100;d\u209C\u1CDA\u43B3;\u6A86reve;\u411F\u0100iy\u20AA\u20AErc;\u411D;\u4433ot;\u4121\u0200;lqs\u063E\u0642\u20BD\u20C9\u0180;qs\u063E\u064C\u20C4lan\xF4\u0665\u0200;cdl\u0665\u20D2\u20D5\u20E5c;\u6AA9ot\u0100;o\u20DC\u20DD\u6A80\u0100;l\u20E2\u20E3\u6A82;\u6A84\u0100;e\u20EA\u20ED\uC000\u22DB\uFE00s;\u6A94r;\uC000\u{1D524}\u0100;g\u0673\u061Bmel;\u6137cy;\u4453\u0200;Eaj\u065A\u210C\u210E\u2110;\u6A92;\u6AA5;\u6AA4\u0200Eaes\u211B\u211D\u2129\u2134;\u6269p\u0100;p\u2123\u2124\u6A8Arox\xBB\u2124\u0100;q\u212E\u212F\u6A88\u0100;q\u212E\u211Bim;\u62E7pf;\uC000\u{1D558}\u0100ci\u2143\u2146r;\u610Am\u0180;el\u066B\u214E\u2150;\u6A8E;\u6A90\u8300>;cdlqr\u05EE\u2160\u216A\u216E\u2173\u2179\u0100ci\u2165\u2167;\u6AA7r;\u6A7Aot;\u62D7Par;\u6995uest;\u6A7C\u0280adels\u2184\u216A\u2190\u0656\u219B\u01F0\u2189\0\u218Epro\xF8\u209Er;\u6978q\u0100lq\u063F\u2196les\xF3\u2088i\xED\u066B\u0100en\u21A3\u21ADrtneqq;\uC000\u2269\uFE00\xC5\u21AA\u0500Aabcefkosy\u21C4\u21C7\u21F1\u21F5\u21FA\u2218\u221D\u222F\u2268\u227Dr\xF2\u03A0\u0200ilmr\u21D0\u21D4\u21D7\u21DBrs\xF0\u1484f\xBB\u2024il\xF4\u06A9\u0100dr\u21E0\u21E4cy;\u444A\u0180;cw\u08F4\u21EB\u21EFir;\u6948;\u61ADar;\u610Firc;\u4125\u0180alr\u2201\u220E\u2213rts\u0100;u\u2209\u220A\u6665it\xBB\u220Alip;\u6026con;\u62B9r;\uC000\u{1D525}s\u0100ew\u2223\u2229arow;\u6925arow;\u6926\u0280amopr\u223A\u223E\u2243\u225E\u2263rr;\u61FFtht;\u623Bk\u0100lr\u2249\u2253eftarrow;\u61A9ightarrow;\u61AAf;\uC000\u{1D559}bar;\u6015\u0180clt\u226F\u2274\u2278r;\uC000\u{1D4BD}as\xE8\u21F4rok;\u4127\u0100bp\u2282\u2287ull;\u6043hen\xBB\u1C5B\u0AE1\u22A3\0\u22AA\0\u22B8\u22C5\u22CE\0\u22D5\u22F3\0\0\u22F8\u2322\u2367\u2362\u237F\0\u2386\u23AA\u23B4cute\u803B\xED\u40ED\u0180;iy\u0771\u22B0\u22B5rc\u803B\xEE\u40EE;\u4438\u0100cx\u22BC\u22BFy;\u4435cl\u803B\xA1\u40A1\u0100fr\u039F\u22C9;\uC000\u{1D526}rave\u803B\xEC\u40EC\u0200;ino\u073E\u22DD\u22E9\u22EE\u0100in\u22E2\u22E6nt;\u6A0Ct;\u622Dfin;\u69DCta;\u6129lig;\u4133\u0180aop\u22FE\u231A\u231D\u0180cgt\u2305\u2308\u2317r;\u412B\u0180elp\u071F\u230F\u2313in\xE5\u078Ear\xF4\u0720h;\u4131f;\u62B7ed;\u41B5\u0280;cfot\u04F4\u232C\u2331\u233D\u2341are;\u6105in\u0100;t\u2338\u2339\u621Eie;\u69DDdo\xF4\u2319\u0280;celp\u0757\u234C\u2350\u235B\u2361al;\u62BA\u0100gr\u2355\u2359er\xF3\u1563\xE3\u234Darhk;\u6A17rod;\u6A3C\u0200cgpt\u236F\u2372\u2376\u237By;\u4451on;\u412Ff;\uC000\u{1D55A}a;\u43B9uest\u803B\xBF\u40BF\u0100ci\u238A\u238Fr;\uC000\u{1D4BE}n\u0280;Edsv\u04F4\u239B\u239D\u23A1\u04F3;\u62F9ot;\u62F5\u0100;v\u23A6\u23A7\u62F4;\u62F3\u0100;i\u0777\u23AElde;\u4129\u01EB\u23B8\0\u23BCcy;\u4456l\u803B\xEF\u40EF\u0300cfmosu\u23CC\u23D7\u23DC\u23E1\u23E7\u23F5\u0100iy\u23D1\u23D5rc;\u4135;\u4439r;\uC000\u{1D527}ath;\u4237pf;\uC000\u{1D55B}\u01E3\u23EC\0\u23F1r;\uC000\u{1D4BF}rcy;\u4458kcy;\u4454\u0400acfghjos\u240B\u2416\u2422\u2427\u242D\u2431\u2435\u243Bppa\u0100;v\u2413\u2414\u43BA;\u43F0\u0100ey\u241B\u2420dil;\u4137;\u443Ar;\uC000\u{1D528}reen;\u4138cy;\u4445cy;\u445Cpf;\uC000\u{1D55C}cr;\uC000\u{1D4C0}\u0B80ABEHabcdefghjlmnoprstuv\u2470\u2481\u2486\u248D\u2491\u250E\u253D\u255A\u2580\u264E\u265E\u2665\u2679\u267D\u269A\u26B2\u26D8\u275D\u2768\u278B\u27C0\u2801\u2812\u0180art\u2477\u247A\u247Cr\xF2\u09C6\xF2\u0395ail;\u691Barr;\u690E\u0100;g\u0994\u248B;\u6A8Bar;\u6962\u0963\u24A5\0\u24AA\0\u24B1\0\0\0\0\0\u24B5\u24BA\0\u24C6\u24C8\u24CD\0\u24F9ute;\u413Amptyv;\u69B4ra\xEE\u084Cbda;\u43BBg\u0180;dl\u088E\u24C1\u24C3;\u6991\xE5\u088E;\u6A85uo\u803B\xAB\u40ABr\u0400;bfhlpst\u0899\u24DE\u24E6\u24E9\u24EB\u24EE\u24F1\u24F5\u0100;f\u089D\u24E3s;\u691Fs;\u691D\xEB\u2252p;\u61ABl;\u6939im;\u6973l;\u61A2\u0180;ae\u24FF\u2500\u2504\u6AABil;\u6919\u0100;s\u2509\u250A\u6AAD;\uC000\u2AAD\uFE00\u0180abr\u2515\u2519\u251Drr;\u690Crk;\u6772\u0100ak\u2522\u252Cc\u0100ek\u2528\u252A;\u407B;\u405B\u0100es\u2531\u2533;\u698Bl\u0100du\u2539\u253B;\u698F;\u698D\u0200aeuy\u2546\u254B\u2556\u2558ron;\u413E\u0100di\u2550\u2554il;\u413C\xEC\u08B0\xE2\u2529;\u443B\u0200cqrs\u2563\u2566\u256D\u257Da;\u6936uo\u0100;r\u0E19\u1746\u0100du\u2572\u2577har;\u6967shar;\u694Bh;\u61B2\u0280;fgqs\u258B\u258C\u0989\u25F3\u25FF\u6264t\u0280ahlrt\u2598\u25A4\u25B7\u25C2\u25E8rrow\u0100;t\u0899\u25A1a\xE9\u24F6arpoon\u0100du\u25AF\u25B4own\xBB\u045Ap\xBB\u0966eftarrows;\u61C7ight\u0180ahs\u25CD\u25D6\u25DErrow\u0100;s\u08F4\u08A7arpoon\xF3\u0F98quigarro\xF7\u21F0hreetimes;\u62CB\u0180;qs\u258B\u0993\u25FAlan\xF4\u09AC\u0280;cdgs\u09AC\u260A\u260D\u261D\u2628c;\u6AA8ot\u0100;o\u2614\u2615\u6A7F\u0100;r\u261A\u261B\u6A81;\u6A83\u0100;e\u2622\u2625\uC000\u22DA\uFE00s;\u6A93\u0280adegs\u2633\u2639\u263D\u2649\u264Bppro\xF8\u24C6ot;\u62D6q\u0100gq\u2643\u2645\xF4\u0989gt\xF2\u248C\xF4\u099Bi\xED\u09B2\u0180ilr\u2655\u08E1\u265Asht;\u697C;\uC000\u{1D529}\u0100;E\u099C\u2663;\u6A91\u0161\u2669\u2676r\u0100du\u25B2\u266E\u0100;l\u0965\u2673;\u696Alk;\u6584cy;\u4459\u0280;acht\u0A48\u2688\u268B\u2691\u2696r\xF2\u25C1orne\xF2\u1D08ard;\u696Bri;\u65FA\u0100io\u269F\u26A4dot;\u4140ust\u0100;a\u26AC\u26AD\u63B0che\xBB\u26AD\u0200Eaes\u26BB\u26BD\u26C9\u26D4;\u6268p\u0100;p\u26C3\u26C4\u6A89rox\xBB\u26C4\u0100;q\u26CE\u26CF\u6A87\u0100;q\u26CE\u26BBim;\u62E6\u0400abnoptwz\u26E9\u26F4\u26F7\u271A\u272F\u2741\u2747\u2750\u0100nr\u26EE\u26F1g;\u67ECr;\u61FDr\xEB\u08C1g\u0180lmr\u26FF\u270D\u2714eft\u0100ar\u09E6\u2707ight\xE1\u09F2apsto;\u67FCight\xE1\u09FDparrow\u0100lr\u2725\u2729ef\xF4\u24EDight;\u61AC\u0180afl\u2736\u2739\u273Dr;\u6985;\uC000\u{1D55D}us;\u6A2Dimes;\u6A34\u0161\u274B\u274Fst;\u6217\xE1\u134E\u0180;ef\u2757\u2758\u1800\u65CAnge\xBB\u2758ar\u0100;l\u2764\u2765\u4028t;\u6993\u0280achmt\u2773\u2776\u277C\u2785\u2787r\xF2\u08A8orne\xF2\u1D8Car\u0100;d\u0F98\u2783;\u696D;\u600Eri;\u62BF\u0300achiqt\u2798\u279D\u0A40\u27A2\u27AE\u27BBquo;\u6039r;\uC000\u{1D4C1}m\u0180;eg\u09B2\u27AA\u27AC;\u6A8D;\u6A8F\u0100bu\u252A\u27B3o\u0100;r\u0E1F\u27B9;\u601Arok;\u4142\u8400<;cdhilqr\u082B\u27D2\u2639\u27DC\u27E0\u27E5\u27EA\u27F0\u0100ci\u27D7\u27D9;\u6AA6r;\u6A79re\xE5\u25F2mes;\u62C9arr;\u6976uest;\u6A7B\u0100Pi\u27F5\u27F9ar;\u6996\u0180;ef\u2800\u092D\u181B\u65C3r\u0100du\u2807\u280Dshar;\u694Ahar;\u6966\u0100en\u2817\u2821rtneqq;\uC000\u2268\uFE00\xC5\u281E\u0700Dacdefhilnopsu\u2840\u2845\u2882\u288E\u2893\u28A0\u28A5\u28A8\u28DA\u28E2\u28E4\u0A83\u28F3\u2902Dot;\u623A\u0200clpr\u284E\u2852\u2863\u287Dr\u803B\xAF\u40AF\u0100et\u2857\u2859;\u6642\u0100;e\u285E\u285F\u6720se\xBB\u285F\u0100;s\u103B\u2868to\u0200;dlu\u103B\u2873\u2877\u287Bow\xEE\u048Cef\xF4\u090F\xF0\u13D1ker;\u65AE\u0100oy\u2887\u288Cmma;\u6A29;\u443Cash;\u6014asuredangle\xBB\u1626r;\uC000\u{1D52A}o;\u6127\u0180cdn\u28AF\u28B4\u28C9ro\u803B\xB5\u40B5\u0200;acd\u1464\u28BD\u28C0\u28C4s\xF4\u16A7ir;\u6AF0ot\u80BB\xB7\u01B5us\u0180;bd\u28D2\u1903\u28D3\u6212\u0100;u\u1D3C\u28D8;\u6A2A\u0163\u28DE\u28E1p;\u6ADB\xF2\u2212\xF0\u0A81\u0100dp\u28E9\u28EEels;\u62A7f;\uC000\u{1D55E}\u0100ct\u28F8\u28FDr;\uC000\u{1D4C2}pos\xBB\u159D\u0180;lm\u2909\u290A\u290D\u43BCtimap;\u62B8\u0C00GLRVabcdefghijlmoprstuvw\u2942\u2953\u297E\u2989\u2998\u29DA\u29E9\u2A15\u2A1A\u2A58\u2A5D\u2A83\u2A95\u2AA4\u2AA8\u2B04\u2B07\u2B44\u2B7F\u2BAE\u2C34\u2C67\u2C7C\u2CE9\u0100gt\u2947\u294B;\uC000\u22D9\u0338\u0100;v\u2950\u0BCF\uC000\u226B\u20D2\u0180elt\u295A\u2972\u2976ft\u0100ar\u2961\u2967rrow;\u61CDightarrow;\u61CE;\uC000\u22D8\u0338\u0100;v\u297B\u0C47\uC000\u226A\u20D2ightarrow;\u61CF\u0100Dd\u298E\u2993ash;\u62AFash;\u62AE\u0280bcnpt\u29A3\u29A7\u29AC\u29B1\u29CCla\xBB\u02DEute;\u4144g;\uC000\u2220\u20D2\u0280;Eiop\u0D84\u29BC\u29C0\u29C5\u29C8;\uC000\u2A70\u0338d;\uC000\u224B\u0338s;\u4149ro\xF8\u0D84ur\u0100;a\u29D3\u29D4\u666El\u0100;s\u29D3\u0B38\u01F3\u29DF\0\u29E3p\u80BB\xA0\u0B37mp\u0100;e\u0BF9\u0C00\u0280aeouy\u29F4\u29FE\u2A03\u2A10\u2A13\u01F0\u29F9\0\u29FB;\u6A43on;\u4148dil;\u4146ng\u0100;d\u0D7E\u2A0Aot;\uC000\u2A6D\u0338p;\u6A42;\u443Dash;\u6013\u0380;Aadqsx\u0B92\u2A29\u2A2D\u2A3B\u2A41\u2A45\u2A50rr;\u61D7r\u0100hr\u2A33\u2A36k;\u6924\u0100;o\u13F2\u13F0ot;\uC000\u2250\u0338ui\xF6\u0B63\u0100ei\u2A4A\u2A4Ear;\u6928\xED\u0B98ist\u0100;s\u0BA0\u0B9Fr;\uC000\u{1D52B}\u0200Eest\u0BC5\u2A66\u2A79\u2A7C\u0180;qs\u0BBC\u2A6D\u0BE1\u0180;qs\u0BBC\u0BC5\u2A74lan\xF4\u0BE2i\xED\u0BEA\u0100;r\u0BB6\u2A81\xBB\u0BB7\u0180Aap\u2A8A\u2A8D\u2A91r\xF2\u2971rr;\u61AEar;\u6AF2\u0180;sv\u0F8D\u2A9C\u0F8C\u0100;d\u2AA1\u2AA2\u62FC;\u62FAcy;\u445A\u0380AEadest\u2AB7\u2ABA\u2ABE\u2AC2\u2AC5\u2AF6\u2AF9r\xF2\u2966;\uC000\u2266\u0338rr;\u619Ar;\u6025\u0200;fqs\u0C3B\u2ACE\u2AE3\u2AEFt\u0100ar\u2AD4\u2AD9rro\xF7\u2AC1ightarro\xF7\u2A90\u0180;qs\u0C3B\u2ABA\u2AEAlan\xF4\u0C55\u0100;s\u0C55\u2AF4\xBB\u0C36i\xED\u0C5D\u0100;r\u0C35\u2AFEi\u0100;e\u0C1A\u0C25i\xE4\u0D90\u0100pt\u2B0C\u2B11f;\uC000\u{1D55F}\u8180\xAC;in\u2B19\u2B1A\u2B36\u40ACn\u0200;Edv\u0B89\u2B24\u2B28\u2B2E;\uC000\u22F9\u0338ot;\uC000\u22F5\u0338\u01E1\u0B89\u2B33\u2B35;\u62F7;\u62F6i\u0100;v\u0CB8\u2B3C\u01E1\u0CB8\u2B41\u2B43;\u62FE;\u62FD\u0180aor\u2B4B\u2B63\u2B69r\u0200;ast\u0B7B\u2B55\u2B5A\u2B5Flle\xEC\u0B7Bl;\uC000\u2AFD\u20E5;\uC000\u2202\u0338lint;\u6A14\u0180;ce\u0C92\u2B70\u2B73u\xE5\u0CA5\u0100;c\u0C98\u2B78\u0100;e\u0C92\u2B7D\xF1\u0C98\u0200Aait\u2B88\u2B8B\u2B9D\u2BA7r\xF2\u2988rr\u0180;cw\u2B94\u2B95\u2B99\u619B;\uC000\u2933\u0338;\uC000\u219D\u0338ghtarrow\xBB\u2B95ri\u0100;e\u0CCB\u0CD6\u0380chimpqu\u2BBD\u2BCD\u2BD9\u2B04\u0B78\u2BE4\u2BEF\u0200;cer\u0D32\u2BC6\u0D37\u2BC9u\xE5\u0D45;\uC000\u{1D4C3}ort\u026D\u2B05\0\0\u2BD6ar\xE1\u2B56m\u0100;e\u0D6E\u2BDF\u0100;q\u0D74\u0D73su\u0100bp\u2BEB\u2BED\xE5\u0CF8\xE5\u0D0B\u0180bcp\u2BF6\u2C11\u2C19\u0200;Ees\u2BFF\u2C00\u0D22\u2C04\u6284;\uC000\u2AC5\u0338et\u0100;e\u0D1B\u2C0Bq\u0100;q\u0D23\u2C00c\u0100;e\u0D32\u2C17\xF1\u0D38\u0200;Ees\u2C22\u2C23\u0D5F\u2C27\u6285;\uC000\u2AC6\u0338et\u0100;e\u0D58\u2C2Eq\u0100;q\u0D60\u2C23\u0200gilr\u2C3D\u2C3F\u2C45\u2C47\xEC\u0BD7lde\u803B\xF1\u40F1\xE7\u0C43iangle\u0100lr\u2C52\u2C5Ceft\u0100;e\u0C1A\u2C5A\xF1\u0C26ight\u0100;e\u0CCB\u2C65\xF1\u0CD7\u0100;m\u2C6C\u2C6D\u43BD\u0180;es\u2C74\u2C75\u2C79\u4023ro;\u6116p;\u6007\u0480DHadgilrs\u2C8F\u2C94\u2C99\u2C9E\u2CA3\u2CB0\u2CB6\u2CD3\u2CE3ash;\u62ADarr;\u6904p;\uC000\u224D\u20D2ash;\u62AC\u0100et\u2CA8\u2CAC;\uC000\u2265\u20D2;\uC000>\u20D2nfin;\u69DE\u0180Aet\u2CBD\u2CC1\u2CC5rr;\u6902;\uC000\u2264\u20D2\u0100;r\u2CCA\u2CCD\uC000<\u20D2ie;\uC000\u22B4\u20D2\u0100At\u2CD8\u2CDCrr;\u6903rie;\uC000\u22B5\u20D2im;\uC000\u223C\u20D2\u0180Aan\u2CF0\u2CF4\u2D02rr;\u61D6r\u0100hr\u2CFA\u2CFDk;\u6923\u0100;o\u13E7\u13E5ear;\u6927\u1253\u1A95\0\0\0\0\0\0\0\0\0\0\0\0\0\u2D2D\0\u2D38\u2D48\u2D60\u2D65\u2D72\u2D84\u1B07\0\0\u2D8D\u2DAB\0\u2DC8\u2DCE\0\u2DDC\u2E19\u2E2B\u2E3E\u2E43\u0100cs\u2D31\u1A97ute\u803B\xF3\u40F3\u0100iy\u2D3C\u2D45r\u0100;c\u1A9E\u2D42\u803B\xF4\u40F4;\u443E\u0280abios\u1AA0\u2D52\u2D57\u01C8\u2D5Alac;\u4151v;\u6A38old;\u69BClig;\u4153\u0100cr\u2D69\u2D6Dir;\u69BF;\uC000\u{1D52C}\u036F\u2D79\0\0\u2D7C\0\u2D82n;\u42DBave\u803B\xF2\u40F2;\u69C1\u0100bm\u2D88\u0DF4ar;\u69B5\u0200acit\u2D95\u2D98\u2DA5\u2DA8r\xF2\u1A80\u0100ir\u2D9D\u2DA0r;\u69BEoss;\u69BBn\xE5\u0E52;\u69C0\u0180aei\u2DB1\u2DB5\u2DB9cr;\u414Dga;\u43C9\u0180cdn\u2DC0\u2DC5\u01CDron;\u43BF;\u69B6pf;\uC000\u{1D560}\u0180ael\u2DD4\u2DD7\u01D2r;\u69B7rp;\u69B9\u0380;adiosv\u2DEA\u2DEB\u2DEE\u2E08\u2E0D\u2E10\u2E16\u6228r\xF2\u1A86\u0200;efm\u2DF7\u2DF8\u2E02\u2E05\u6A5Dr\u0100;o\u2DFE\u2DFF\u6134f\xBB\u2DFF\u803B\xAA\u40AA\u803B\xBA\u40BAgof;\u62B6r;\u6A56lope;\u6A57;\u6A5B\u0180clo\u2E1F\u2E21\u2E27\xF2\u2E01ash\u803B\xF8\u40F8l;\u6298i\u016C\u2E2F\u2E34de\u803B\xF5\u40F5es\u0100;a\u01DB\u2E3As;\u6A36ml\u803B\xF6\u40F6bar;\u633D\u0AE1\u2E5E\0\u2E7D\0\u2E80\u2E9D\0\u2EA2\u2EB9\0\0\u2ECB\u0E9C\0\u2F13\0\0\u2F2B\u2FBC\0\u2FC8r\u0200;ast\u0403\u2E67\u2E72\u0E85\u8100\xB6;l\u2E6D\u2E6E\u40B6le\xEC\u0403\u0269\u2E78\0\0\u2E7Bm;\u6AF3;\u6AFDy;\u443Fr\u0280cimpt\u2E8B\u2E8F\u2E93\u1865\u2E97nt;\u4025od;\u402Eil;\u6030enk;\u6031r;\uC000\u{1D52D}\u0180imo\u2EA8\u2EB0\u2EB4\u0100;v\u2EAD\u2EAE\u43C6;\u43D5ma\xF4\u0A76ne;\u660E\u0180;tv\u2EBF\u2EC0\u2EC8\u43C0chfork\xBB\u1FFD;\u43D6\u0100au\u2ECF\u2EDFn\u0100ck\u2ED5\u2EDDk\u0100;h\u21F4\u2EDB;\u610E\xF6\u21F4s\u0480;abcdemst\u2EF3\u2EF4\u1908\u2EF9\u2EFD\u2F04\u2F06\u2F0A\u2F0E\u402Bcir;\u6A23ir;\u6A22\u0100ou\u1D40\u2F02;\u6A25;\u6A72n\u80BB\xB1\u0E9Dim;\u6A26wo;\u6A27\u0180ipu\u2F19\u2F20\u2F25ntint;\u6A15f;\uC000\u{1D561}nd\u803B\xA3\u40A3\u0500;Eaceinosu\u0EC8\u2F3F\u2F41\u2F44\u2F47\u2F81\u2F89\u2F92\u2F7E\u2FB6;\u6AB3p;\u6AB7u\xE5\u0ED9\u0100;c\u0ECE\u2F4C\u0300;acens\u0EC8\u2F59\u2F5F\u2F66\u2F68\u2F7Eppro\xF8\u2F43urlye\xF1\u0ED9\xF1\u0ECE\u0180aes\u2F6F\u2F76\u2F7Approx;\u6AB9qq;\u6AB5im;\u62E8i\xED\u0EDFme\u0100;s\u2F88\u0EAE\u6032\u0180Eas\u2F78\u2F90\u2F7A\xF0\u2F75\u0180dfp\u0EEC\u2F99\u2FAF\u0180als\u2FA0\u2FA5\u2FAAlar;\u632Eine;\u6312urf;\u6313\u0100;t\u0EFB\u2FB4\xEF\u0EFBrel;\u62B0\u0100ci\u2FC0\u2FC5r;\uC000\u{1D4C5};\u43C8ncsp;\u6008\u0300fiopsu\u2FDA\u22E2\u2FDF\u2FE5\u2FEB\u2FF1r;\uC000\u{1D52E}pf;\uC000\u{1D562}rime;\u6057cr;\uC000\u{1D4C6}\u0180aeo\u2FF8\u3009\u3013t\u0100ei\u2FFE\u3005rnion\xF3\u06B0nt;\u6A16st\u0100;e\u3010\u3011\u403F\xF1\u1F19\xF4\u0F14\u0A80ABHabcdefhilmnoprstux\u3040\u3051\u3055\u3059\u30E0\u310E\u312B\u3147\u3162\u3172\u318E\u3206\u3215\u3224\u3229\u3258\u326E\u3272\u3290\u32B0\u32B7\u0180art\u3047\u304A\u304Cr\xF2\u10B3\xF2\u03DDail;\u691Car\xF2\u1C65ar;\u6964\u0380cdenqrt\u3068\u3075\u3078\u307F\u308F\u3094\u30CC\u0100eu\u306D\u3071;\uC000\u223D\u0331te;\u4155i\xE3\u116Emptyv;\u69B3g\u0200;del\u0FD1\u3089\u308B\u308D;\u6992;\u69A5\xE5\u0FD1uo\u803B\xBB\u40BBr\u0580;abcfhlpstw\u0FDC\u30AC\u30AF\u30B7\u30B9\u30BC\u30BE\u30C0\u30C3\u30C7\u30CAp;\u6975\u0100;f\u0FE0\u30B4s;\u6920;\u6933s;\u691E\xEB\u225D\xF0\u272El;\u6945im;\u6974l;\u61A3;\u619D\u0100ai\u30D1\u30D5il;\u691Ao\u0100;n\u30DB\u30DC\u6236al\xF3\u0F1E\u0180abr\u30E7\u30EA\u30EEr\xF2\u17E5rk;\u6773\u0100ak\u30F3\u30FDc\u0100ek\u30F9\u30FB;\u407D;\u405D\u0100es\u3102\u3104;\u698Cl\u0100du\u310A\u310C;\u698E;\u6990\u0200aeuy\u3117\u311C\u3127\u3129ron;\u4159\u0100di\u3121\u3125il;\u4157\xEC\u0FF2\xE2\u30FA;\u4440\u0200clqs\u3134\u3137\u313D\u3144a;\u6937dhar;\u6969uo\u0100;r\u020E\u020Dh;\u61B3\u0180acg\u314E\u315F\u0F44l\u0200;ips\u0F78\u3158\u315B\u109Cn\xE5\u10BBar\xF4\u0FA9t;\u65AD\u0180ilr\u3169\u1023\u316Esht;\u697D;\uC000\u{1D52F}\u0100ao\u3177\u3186r\u0100du\u317D\u317F\xBB\u047B\u0100;l\u1091\u3184;\u696C\u0100;v\u318B\u318C\u43C1;\u43F1\u0180gns\u3195\u31F9\u31FCht\u0300ahlrst\u31A4\u31B0\u31C2\u31D8\u31E4\u31EErrow\u0100;t\u0FDC\u31ADa\xE9\u30C8arpoon\u0100du\u31BB\u31BFow\xEE\u317Ep\xBB\u1092eft\u0100ah\u31CA\u31D0rrow\xF3\u0FEAarpoon\xF3\u0551ightarrows;\u61C9quigarro\xF7\u30CBhreetimes;\u62CCg;\u42DAingdotse\xF1\u1F32\u0180ahm\u320D\u3210\u3213r\xF2\u0FEAa\xF2\u0551;\u600Foust\u0100;a\u321E\u321F\u63B1che\xBB\u321Fmid;\u6AEE\u0200abpt\u3232\u323D\u3240\u3252\u0100nr\u3237\u323Ag;\u67EDr;\u61FEr\xEB\u1003\u0180afl\u3247\u324A\u324Er;\u6986;\uC000\u{1D563}us;\u6A2Eimes;\u6A35\u0100ap\u325D\u3267r\u0100;g\u3263\u3264\u4029t;\u6994olint;\u6A12ar\xF2\u31E3\u0200achq\u327B\u3280\u10BC\u3285quo;\u603Ar;\uC000\u{1D4C7}\u0100bu\u30FB\u328Ao\u0100;r\u0214\u0213\u0180hir\u3297\u329B\u32A0re\xE5\u31F8mes;\u62CAi\u0200;efl\u32AA\u1059\u1821\u32AB\u65B9tri;\u69CEluhar;\u6968;\u611E\u0D61\u32D5\u32DB\u32DF\u332C\u3338\u3371\0\u337A\u33A4\0\0\u33EC\u33F0\0\u3428\u3448\u345A\u34AD\u34B1\u34CA\u34F1\0\u3616\0\0\u3633cute;\u415Bqu\xEF\u27BA\u0500;Eaceinpsy\u11ED\u32F3\u32F5\u32FF\u3302\u330B\u330F\u331F\u3326\u3329;\u6AB4\u01F0\u32FA\0\u32FC;\u6AB8on;\u4161u\xE5\u11FE\u0100;d\u11F3\u3307il;\u415Frc;\u415D\u0180Eas\u3316\u3318\u331B;\u6AB6p;\u6ABAim;\u62E9olint;\u6A13i\xED\u1204;\u4441ot\u0180;be\u3334\u1D47\u3335\u62C5;\u6A66\u0380Aacmstx\u3346\u334A\u3357\u335B\u335E\u3363\u336Drr;\u61D8r\u0100hr\u3350\u3352\xEB\u2228\u0100;o\u0A36\u0A34t\u803B\xA7\u40A7i;\u403Bwar;\u6929m\u0100in\u3369\xF0nu\xF3\xF1t;\u6736r\u0100;o\u3376\u2055\uC000\u{1D530}\u0200acoy\u3382\u3386\u3391\u33A0rp;\u666F\u0100hy\u338B\u338Fcy;\u4449;\u4448rt\u026D\u3399\0\0\u339Ci\xE4\u1464ara\xEC\u2E6F\u803B\xAD\u40AD\u0100gm\u33A8\u33B4ma\u0180;fv\u33B1\u33B2\u33B2\u43C3;\u43C2\u0400;deglnpr\u12AB\u33C5\u33C9\u33CE\u33D6\u33DE\u33E1\u33E6ot;\u6A6A\u0100;q\u12B1\u12B0\u0100;E\u33D3\u33D4\u6A9E;\u6AA0\u0100;E\u33DB\u33DC\u6A9D;\u6A9Fe;\u6246lus;\u6A24arr;\u6972ar\xF2\u113D\u0200aeit\u33F8\u3408\u340F\u3417\u0100ls\u33FD\u3404lsetm\xE9\u336Ahp;\u6A33parsl;\u69E4\u0100dl\u1463\u3414e;\u6323\u0100;e\u341C\u341D\u6AAA\u0100;s\u3422\u3423\u6AAC;\uC000\u2AAC\uFE00\u0180flp\u342E\u3433\u3442tcy;\u444C\u0100;b\u3438\u3439\u402F\u0100;a\u343E\u343F\u69C4r;\u633Ff;\uC000\u{1D564}a\u0100dr\u344D\u0402es\u0100;u\u3454\u3455\u6660it\xBB\u3455\u0180csu\u3460\u3479\u349F\u0100au\u3465\u346Fp\u0100;s\u1188\u346B;\uC000\u2293\uFE00p\u0100;s\u11B4\u3475;\uC000\u2294\uFE00u\u0100bp\u347F\u348F\u0180;es\u1197\u119C\u3486et\u0100;e\u1197\u348D\xF1\u119D\u0180;es\u11A8\u11AD\u3496et\u0100;e\u11A8\u349D\xF1\u11AE\u0180;af\u117B\u34A6\u05B0r\u0165\u34AB\u05B1\xBB\u117Car\xF2\u1148\u0200cemt\u34B9\u34BE\u34C2\u34C5r;\uC000\u{1D4C8}tm\xEE\xF1i\xEC\u3415ar\xE6\u11BE\u0100ar\u34CE\u34D5r\u0100;f\u34D4\u17BF\u6606\u0100an\u34DA\u34EDight\u0100ep\u34E3\u34EApsilo\xEE\u1EE0h\xE9\u2EAFs\xBB\u2852\u0280bcmnp\u34FB\u355E\u1209\u358B\u358E\u0480;Edemnprs\u350E\u350F\u3511\u3515\u351E\u3523\u352C\u3531\u3536\u6282;\u6AC5ot;\u6ABD\u0100;d\u11DA\u351Aot;\u6AC3ult;\u6AC1\u0100Ee\u3528\u352A;\u6ACB;\u628Alus;\u6ABFarr;\u6979\u0180eiu\u353D\u3552\u3555t\u0180;en\u350E\u3545\u354Bq\u0100;q\u11DA\u350Feq\u0100;q\u352B\u3528m;\u6AC7\u0100bp\u355A\u355C;\u6AD5;\u6AD3c\u0300;acens\u11ED\u356C\u3572\u3579\u357B\u3326ppro\xF8\u32FAurlye\xF1\u11FE\xF1\u11F3\u0180aes\u3582\u3588\u331Bppro\xF8\u331Aq\xF1\u3317g;\u666A\u0680123;Edehlmnps\u35A9\u35AC\u35AF\u121C\u35B2\u35B4\u35C0\u35C9\u35D5\u35DA\u35DF\u35E8\u35ED\u803B\xB9\u40B9\u803B\xB2\u40B2\u803B\xB3\u40B3;\u6AC6\u0100os\u35B9\u35BCt;\u6ABEub;\u6AD8\u0100;d\u1222\u35C5ot;\u6AC4s\u0100ou\u35CF\u35D2l;\u67C9b;\u6AD7arr;\u697Bult;\u6AC2\u0100Ee\u35E4\u35E6;\u6ACC;\u628Blus;\u6AC0\u0180eiu\u35F4\u3609\u360Ct\u0180;en\u121C\u35FC\u3602q\u0100;q\u1222\u35B2eq\u0100;q\u35E7\u35E4m;\u6AC8\u0100bp\u3611\u3613;\u6AD4;\u6AD6\u0180Aan\u361C\u3620\u362Drr;\u61D9r\u0100hr\u3626\u3628\xEB\u222E\u0100;o\u0A2B\u0A29war;\u692Alig\u803B\xDF\u40DF\u0BE1\u3651\u365D\u3660\u12CE\u3673\u3679\0\u367E\u36C2\0\0\0\0\0\u36DB\u3703\0\u3709\u376C\0\0\0\u3787\u0272\u3656\0\0\u365Bget;\u6316;\u43C4r\xEB\u0E5F\u0180aey\u3666\u366B\u3670ron;\u4165dil;\u4163;\u4442lrec;\u6315r;\uC000\u{1D531}\u0200eiko\u3686\u369D\u36B5\u36BC\u01F2\u368B\0\u3691e\u01004f\u1284\u1281a\u0180;sv\u3698\u3699\u369B\u43B8ym;\u43D1\u0100cn\u36A2\u36B2k\u0100as\u36A8\u36AEppro\xF8\u12C1im\xBB\u12ACs\xF0\u129E\u0100as\u36BA\u36AE\xF0\u12C1rn\u803B\xFE\u40FE\u01EC\u031F\u36C6\u22E7es\u8180\xD7;bd\u36CF\u36D0\u36D8\u40D7\u0100;a\u190F\u36D5r;\u6A31;\u6A30\u0180eps\u36E1\u36E3\u3700\xE1\u2A4D\u0200;bcf\u0486\u36EC\u36F0\u36F4ot;\u6336ir;\u6AF1\u0100;o\u36F9\u36FC\uC000\u{1D565}rk;\u6ADA\xE1\u3362rime;\u6034\u0180aip\u370F\u3712\u3764d\xE5\u1248\u0380adempst\u3721\u374D\u3740\u3751\u3757\u375C\u375Fngle\u0280;dlqr\u3730\u3731\u3736\u3740\u3742\u65B5own\xBB\u1DBBeft\u0100;e\u2800\u373E\xF1\u092E;\u625Cight\u0100;e\u32AA\u374B\xF1\u105Aot;\u65ECinus;\u6A3Alus;\u6A39b;\u69CDime;\u6A3Bezium;\u63E2\u0180cht\u3772\u377D\u3781\u0100ry\u3777\u377B;\uC000\u{1D4C9};\u4446cy;\u445Brok;\u4167\u0100io\u378B\u378Ex\xF4\u1777head\u0100lr\u3797\u37A0eftarro\xF7\u084Fightarrow\xBB\u0F5D\u0900AHabcdfghlmoprstuw\u37D0\u37D3\u37D7\u37E4\u37F0\u37FC\u380E\u381C\u3823\u3834\u3851\u385D\u386B\u38A9\u38CC\u38D2\u38EA\u38F6r\xF2\u03EDar;\u6963\u0100cr\u37DC\u37E2ute\u803B\xFA\u40FA\xF2\u1150r\u01E3\u37EA\0\u37EDy;\u445Eve;\u416D\u0100iy\u37F5\u37FArc\u803B\xFB\u40FB;\u4443\u0180abh\u3803\u3806\u380Br\xF2\u13ADlac;\u4171a\xF2\u13C3\u0100ir\u3813\u3818sht;\u697E;\uC000\u{1D532}rave\u803B\xF9\u40F9\u0161\u3827\u3831r\u0100lr\u382C\u382E\xBB\u0957\xBB\u1083lk;\u6580\u0100ct\u3839\u384D\u026F\u383F\0\0\u384Arn\u0100;e\u3845\u3846\u631Cr\xBB\u3846op;\u630Fri;\u65F8\u0100al\u3856\u385Acr;\u416B\u80BB\xA8\u0349\u0100gp\u3862\u3866on;\u4173f;\uC000\u{1D566}\u0300adhlsu\u114B\u3878\u387D\u1372\u3891\u38A0own\xE1\u13B3arpoon\u0100lr\u3888\u388Cef\xF4\u382Digh\xF4\u382Fi\u0180;hl\u3899\u389A\u389C\u43C5\xBB\u13FAon\xBB\u389Aparrows;\u61C8\u0180cit\u38B0\u38C4\u38C8\u026F\u38B6\0\0\u38C1rn\u0100;e\u38BC\u38BD\u631Dr\xBB\u38BDop;\u630Eng;\u416Fri;\u65F9cr;\uC000\u{1D4CA}\u0180dir\u38D9\u38DD\u38E2ot;\u62F0lde;\u4169i\u0100;f\u3730\u38E8\xBB\u1813\u0100am\u38EF\u38F2r\xF2\u38A8l\u803B\xFC\u40FCangle;\u69A7\u0780ABDacdeflnoprsz\u391C\u391F\u3929\u392D\u39B5\u39B8\u39BD\u39DF\u39E4\u39E8\u39F3\u39F9\u39FD\u3A01\u3A20r\xF2\u03F7ar\u0100;v\u3926\u3927\u6AE8;\u6AE9as\xE8\u03E1\u0100nr\u3932\u3937grt;\u699C\u0380eknprst\u34E3\u3946\u394B\u3952\u395D\u3964\u3996app\xE1\u2415othin\xE7\u1E96\u0180hir\u34EB\u2EC8\u3959op\xF4\u2FB5\u0100;h\u13B7\u3962\xEF\u318D\u0100iu\u3969\u396Dgm\xE1\u33B3\u0100bp\u3972\u3984setneq\u0100;q\u397D\u3980\uC000\u228A\uFE00;\uC000\u2ACB\uFE00setneq\u0100;q\u398F\u3992\uC000\u228B\uFE00;\uC000\u2ACC\uFE00\u0100hr\u399B\u399Fet\xE1\u369Ciangle\u0100lr\u39AA\u39AFeft\xBB\u0925ight\xBB\u1051y;\u4432ash\xBB\u1036\u0180elr\u39C4\u39D2\u39D7\u0180;be\u2DEA\u39CB\u39CFar;\u62BBq;\u625Alip;\u62EE\u0100bt\u39DC\u1468a\xF2\u1469r;\uC000\u{1D533}tr\xE9\u39AEsu\u0100bp\u39EF\u39F1\xBB\u0D1C\xBB\u0D59pf;\uC000\u{1D567}ro\xF0\u0EFBtr\xE9\u39B4\u0100cu\u3A06\u3A0Br;\uC000\u{1D4CB}\u0100bp\u3A10\u3A18n\u0100Ee\u3980\u3A16\xBB\u397En\u0100Ee\u3992\u3A1E\xBB\u3990igzag;\u699A\u0380cefoprs\u3A36\u3A3B\u3A56\u3A5B\u3A54\u3A61\u3A6Airc;\u4175\u0100di\u3A40\u3A51\u0100bg\u3A45\u3A49ar;\u6A5Fe\u0100;q\u15FA\u3A4F;\u6259erp;\u6118r;\uC000\u{1D534}pf;\uC000\u{1D568}\u0100;e\u1479\u3A66at\xE8\u1479cr;\uC000\u{1D4CC}\u0AE3\u178E\u3A87\0\u3A8B\0\u3A90\u3A9B\0\0\u3A9D\u3AA8\u3AAB\u3AAF\0\0\u3AC3\u3ACE\0\u3AD8\u17DC\u17DFtr\xE9\u17D1r;\uC000\u{1D535}\u0100Aa\u3A94\u3A97r\xF2\u03C3r\xF2\u09F6;\u43BE\u0100Aa\u3AA1\u3AA4r\xF2\u03B8r\xF2\u09EBa\xF0\u2713is;\u62FB\u0180dpt\u17A4\u3AB5\u3ABE\u0100fl\u3ABA\u17A9;\uC000\u{1D569}im\xE5\u17B2\u0100Aa\u3AC7\u3ACAr\xF2\u03CEr\xF2\u0A01\u0100cq\u3AD2\u17B8r;\uC000\u{1D4CD}\u0100pt\u17D6\u3ADCr\xE9\u17D4\u0400acefiosu\u3AF0\u3AFD\u3B08\u3B0C\u3B11\u3B15\u3B1B\u3B21c\u0100uy\u3AF6\u3AFBte\u803B\xFD\u40FD;\u444F\u0100iy\u3B02\u3B06rc;\u4177;\u444Bn\u803B\xA5\u40A5r;\uC000\u{1D536}cy;\u4457pf;\uC000\u{1D56A}cr;\uC000\u{1D4CE}\u0100cm\u3B26\u3B29y;\u444El\u803B\xFF\u40FF\u0500acdefhiosw\u3B42\u3B48\u3B54\u3B58\u3B64\u3B69\u3B6D\u3B74\u3B7A\u3B80cute;\u417A\u0100ay\u3B4D\u3B52ron;\u417E;\u4437ot;\u417C\u0100et\u3B5D\u3B61tr\xE6\u155Fa;\u43B6r;\uC000\u{1D537}cy;\u4436grarr;\u61DDpf;\uC000\u{1D56B}cr;\uC000\u{1D4CF}\u0100jn\u3B85\u3B87;\u600Dj;\u600C'.split("").map((c) => c.charCodeAt(0))
);

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/generated/decode-data-xml.js
var decode_data_xml_default = new Uint16Array(
  // prettier-ignore
  "\u0200aglq	\x1B\u026D\0\0p;\u4026os;\u4027t;\u403Et;\u403Cuot;\u4022".split("").map((c) => c.charCodeAt(0))
);

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/decode_codepoint.js
var _a2;
var decodeMap2 = /* @__PURE__ */ new Map([
  [0, 65533],
  // C1 Unicode control character reference replacements
  [128, 8364],
  [130, 8218],
  [131, 402],
  [132, 8222],
  [133, 8230],
  [134, 8224],
  [135, 8225],
  [136, 710],
  [137, 8240],
  [138, 352],
  [139, 8249],
  [140, 338],
  [142, 381],
  [145, 8216],
  [146, 8217],
  [147, 8220],
  [148, 8221],
  [149, 8226],
  [150, 8211],
  [151, 8212],
  [152, 732],
  [153, 8482],
  [154, 353],
  [155, 8250],
  [156, 339],
  [158, 382],
  [159, 376]
]);
var fromCodePoint2 = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, node/no-unsupported-features/es-builtins
  (_a2 = String.fromCodePoint) !== null && _a2 !== void 0 ? _a2 : function(codePoint) {
    let output = "";
    if (codePoint > 65535) {
      codePoint -= 65536;
      output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296);
      codePoint = 56320 | codePoint & 1023;
    }
    output += String.fromCharCode(codePoint);
    return output;
  }
);
function replaceCodePoint2(codePoint) {
  var _a3;
  if (codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111) {
    return 65533;
  }
  return (_a3 = decodeMap2.get(codePoint)) !== null && _a3 !== void 0 ? _a3 : codePoint;
}

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/decode.js
var CharCodes3;
(function(CharCodes4) {
  CharCodes4[CharCodes4["NUM"] = 35] = "NUM";
  CharCodes4[CharCodes4["SEMI"] = 59] = "SEMI";
  CharCodes4[CharCodes4["EQUALS"] = 61] = "EQUALS";
  CharCodes4[CharCodes4["ZERO"] = 48] = "ZERO";
  CharCodes4[CharCodes4["NINE"] = 57] = "NINE";
  CharCodes4[CharCodes4["LOWER_A"] = 97] = "LOWER_A";
  CharCodes4[CharCodes4["LOWER_F"] = 102] = "LOWER_F";
  CharCodes4[CharCodes4["LOWER_X"] = 120] = "LOWER_X";
  CharCodes4[CharCodes4["LOWER_Z"] = 122] = "LOWER_Z";
  CharCodes4[CharCodes4["UPPER_A"] = 65] = "UPPER_A";
  CharCodes4[CharCodes4["UPPER_F"] = 70] = "UPPER_F";
  CharCodes4[CharCodes4["UPPER_Z"] = 90] = "UPPER_Z";
})(CharCodes3 || (CharCodes3 = {}));
var TO_LOWER_BIT2 = 32;
var BinTrieFlags2;
(function(BinTrieFlags3) {
  BinTrieFlags3[BinTrieFlags3["VALUE_LENGTH"] = 49152] = "VALUE_LENGTH";
  BinTrieFlags3[BinTrieFlags3["BRANCH_LENGTH"] = 16256] = "BRANCH_LENGTH";
  BinTrieFlags3[BinTrieFlags3["JUMP_TABLE"] = 127] = "JUMP_TABLE";
})(BinTrieFlags2 || (BinTrieFlags2 = {}));
function isNumber2(code) {
  return code >= CharCodes3.ZERO && code <= CharCodes3.NINE;
}
function isHexadecimalCharacter2(code) {
  return code >= CharCodes3.UPPER_A && code <= CharCodes3.UPPER_F || code >= CharCodes3.LOWER_A && code <= CharCodes3.LOWER_F;
}
function isAsciiAlphaNumeric2(code) {
  return code >= CharCodes3.UPPER_A && code <= CharCodes3.UPPER_Z || code >= CharCodes3.LOWER_A && code <= CharCodes3.LOWER_Z || isNumber2(code);
}
function isEntityInAttributeInvalidEnd2(code) {
  return code === CharCodes3.EQUALS || isAsciiAlphaNumeric2(code);
}
var EntityDecoderState2;
(function(EntityDecoderState3) {
  EntityDecoderState3[EntityDecoderState3["EntityStart"] = 0] = "EntityStart";
  EntityDecoderState3[EntityDecoderState3["NumericStart"] = 1] = "NumericStart";
  EntityDecoderState3[EntityDecoderState3["NumericDecimal"] = 2] = "NumericDecimal";
  EntityDecoderState3[EntityDecoderState3["NumericHex"] = 3] = "NumericHex";
  EntityDecoderState3[EntityDecoderState3["NamedEntity"] = 4] = "NamedEntity";
})(EntityDecoderState2 || (EntityDecoderState2 = {}));
var DecodingMode2;
(function(DecodingMode3) {
  DecodingMode3[DecodingMode3["Legacy"] = 0] = "Legacy";
  DecodingMode3[DecodingMode3["Strict"] = 1] = "Strict";
  DecodingMode3[DecodingMode3["Attribute"] = 2] = "Attribute";
})(DecodingMode2 || (DecodingMode2 = {}));
var EntityDecoder2 = class {
  constructor(decodeTree, emitCodePoint, errors) {
    this.decodeTree = decodeTree;
    this.emitCodePoint = emitCodePoint;
    this.errors = errors;
    this.state = EntityDecoderState2.EntityStart;
    this.consumed = 1;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.decodeMode = DecodingMode2.Strict;
  }
  /** Resets the instance to make it reusable. */
  startEntity(decodeMode) {
    this.decodeMode = decodeMode;
    this.state = EntityDecoderState2.EntityStart;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.consumed = 1;
  }
  /**
   * Write an entity to the decoder. This can be called multiple times with partial entities.
   * If the entity is incomplete, the decoder will return -1.
   *
   * Mirrors the implementation of `getDecoder`, but with the ability to stop decoding if the
   * entity is incomplete, and resume when the next string is written.
   *
   * @param string The string containing the entity (or a continuation of the entity).
   * @param offset The offset at which the entity begins. Should be 0 if this is not the first call.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  write(str2, offset) {
    switch (this.state) {
      case EntityDecoderState2.EntityStart: {
        if (str2.charCodeAt(offset) === CharCodes3.NUM) {
          this.state = EntityDecoderState2.NumericStart;
          this.consumed += 1;
          return this.stateNumericStart(str2, offset + 1);
        }
        this.state = EntityDecoderState2.NamedEntity;
        return this.stateNamedEntity(str2, offset);
      }
      case EntityDecoderState2.NumericStart: {
        return this.stateNumericStart(str2, offset);
      }
      case EntityDecoderState2.NumericDecimal: {
        return this.stateNumericDecimal(str2, offset);
      }
      case EntityDecoderState2.NumericHex: {
        return this.stateNumericHex(str2, offset);
      }
      case EntityDecoderState2.NamedEntity: {
        return this.stateNamedEntity(str2, offset);
      }
    }
  }
  /**
   * Switches between the numeric decimal and hexadecimal states.
   *
   * Equivalent to the `Numeric character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericStart(str2, offset) {
    if (offset >= str2.length) {
      return -1;
    }
    if ((str2.charCodeAt(offset) | TO_LOWER_BIT2) === CharCodes3.LOWER_X) {
      this.state = EntityDecoderState2.NumericHex;
      this.consumed += 1;
      return this.stateNumericHex(str2, offset + 1);
    }
    this.state = EntityDecoderState2.NumericDecimal;
    return this.stateNumericDecimal(str2, offset);
  }
  addToNumericResult(str2, start, end, base) {
    if (start !== end) {
      const digitCount = end - start;
      this.result = this.result * Math.pow(base, digitCount) + parseInt(str2.substr(start, digitCount), base);
      this.consumed += digitCount;
    }
  }
  /**
   * Parses a hexadecimal numeric entity.
   *
   * Equivalent to the `Hexademical character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericHex(str2, offset) {
    const startIdx = offset;
    while (offset < str2.length) {
      const char = str2.charCodeAt(offset);
      if (isNumber2(char) || isHexadecimalCharacter2(char)) {
        offset += 1;
      } else {
        this.addToNumericResult(str2, startIdx, offset, 16);
        return this.emitNumericEntity(char, 3);
      }
    }
    this.addToNumericResult(str2, startIdx, offset, 16);
    return -1;
  }
  /**
   * Parses a decimal numeric entity.
   *
   * Equivalent to the `Decimal character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericDecimal(str2, offset) {
    const startIdx = offset;
    while (offset < str2.length) {
      const char = str2.charCodeAt(offset);
      if (isNumber2(char)) {
        offset += 1;
      } else {
        this.addToNumericResult(str2, startIdx, offset, 10);
        return this.emitNumericEntity(char, 2);
      }
    }
    this.addToNumericResult(str2, startIdx, offset, 10);
    return -1;
  }
  /**
   * Validate and emit a numeric entity.
   *
   * Implements the logic from the `Hexademical character reference start
   * state` and `Numeric character reference end state` in the HTML spec.
   *
   * @param lastCp The last code point of the entity. Used to see if the
   *               entity was terminated with a semicolon.
   * @param expectedLength The minimum number of characters that should be
   *                       consumed. Used to validate that at least one digit
   *                       was consumed.
   * @returns The number of characters that were consumed.
   */
  emitNumericEntity(lastCp, expectedLength) {
    var _a3;
    if (this.consumed <= expectedLength) {
      (_a3 = this.errors) === null || _a3 === void 0 ? void 0 : _a3.absenceOfDigitsInNumericCharacterReference(this.consumed);
      return 0;
    }
    if (lastCp === CharCodes3.SEMI) {
      this.consumed += 1;
    } else if (this.decodeMode === DecodingMode2.Strict) {
      return 0;
    }
    this.emitCodePoint(replaceCodePoint2(this.result), this.consumed);
    if (this.errors) {
      if (lastCp !== CharCodes3.SEMI) {
        this.errors.missingSemicolonAfterCharacterReference();
      }
      this.errors.validateNumericCharacterReference(this.result);
    }
    return this.consumed;
  }
  /**
   * Parses a named entity.
   *
   * Equivalent to the `Named character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNamedEntity(str2, offset) {
    const { decodeTree } = this;
    let current = decodeTree[this.treeIndex];
    let valueLength = (current & BinTrieFlags2.VALUE_LENGTH) >> 14;
    for (; offset < str2.length; offset++, this.excess++) {
      const char = str2.charCodeAt(offset);
      this.treeIndex = determineBranch2(decodeTree, current, this.treeIndex + Math.max(1, valueLength), char);
      if (this.treeIndex < 0) {
        return this.result === 0 || // If we are parsing an attribute
        this.decodeMode === DecodingMode2.Attribute && // We shouldn't have consumed any characters after the entity,
        (valueLength === 0 || // And there should be no invalid characters.
        isEntityInAttributeInvalidEnd2(char)) ? 0 : this.emitNotTerminatedNamedEntity();
      }
      current = decodeTree[this.treeIndex];
      valueLength = (current & BinTrieFlags2.VALUE_LENGTH) >> 14;
      if (valueLength !== 0) {
        if (char === CharCodes3.SEMI) {
          return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
        }
        if (this.decodeMode !== DecodingMode2.Strict) {
          this.result = this.treeIndex;
          this.consumed += this.excess;
          this.excess = 0;
        }
      }
    }
    return -1;
  }
  /**
   * Emit a named entity that was not terminated with a semicolon.
   *
   * @returns The number of characters consumed.
   */
  emitNotTerminatedNamedEntity() {
    var _a3;
    const { result, decodeTree } = this;
    const valueLength = (decodeTree[result] & BinTrieFlags2.VALUE_LENGTH) >> 14;
    this.emitNamedEntityData(result, valueLength, this.consumed);
    (_a3 = this.errors) === null || _a3 === void 0 ? void 0 : _a3.missingSemicolonAfterCharacterReference();
    return this.consumed;
  }
  /**
   * Emit a named entity.
   *
   * @param result The index of the entity in the decode tree.
   * @param valueLength The number of bytes in the entity.
   * @param consumed The number of characters consumed.
   *
   * @returns The number of characters consumed.
   */
  emitNamedEntityData(result, valueLength, consumed) {
    const { decodeTree } = this;
    this.emitCodePoint(valueLength === 1 ? decodeTree[result] & ~BinTrieFlags2.VALUE_LENGTH : decodeTree[result + 1], consumed);
    if (valueLength === 3) {
      this.emitCodePoint(decodeTree[result + 2], consumed);
    }
    return consumed;
  }
  /**
   * Signal to the parser that the end of the input was reached.
   *
   * Remaining data will be emitted and relevant errors will be produced.
   *
   * @returns The number of characters consumed.
   */
  end() {
    var _a3;
    switch (this.state) {
      case EntityDecoderState2.NamedEntity: {
        return this.result !== 0 && (this.decodeMode !== DecodingMode2.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
      }
      case EntityDecoderState2.NumericDecimal: {
        return this.emitNumericEntity(0, 2);
      }
      case EntityDecoderState2.NumericHex: {
        return this.emitNumericEntity(0, 3);
      }
      case EntityDecoderState2.NumericStart: {
        (_a3 = this.errors) === null || _a3 === void 0 ? void 0 : _a3.absenceOfDigitsInNumericCharacterReference(this.consumed);
        return 0;
      }
      case EntityDecoderState2.EntityStart: {
        return 0;
      }
    }
  }
};
function getDecoder(decodeTree) {
  let ret = "";
  const decoder = new EntityDecoder2(decodeTree, (str2) => ret += fromCodePoint2(str2));
  return function decodeWithTrie(str2, decodeMode) {
    let lastIndex = 0;
    let offset = 0;
    while ((offset = str2.indexOf("&", offset)) >= 0) {
      ret += str2.slice(lastIndex, offset);
      decoder.startEntity(decodeMode);
      const len = decoder.write(
        str2,
        // Skip the "&"
        offset + 1
      );
      if (len < 0) {
        lastIndex = offset + decoder.end();
        break;
      }
      lastIndex = offset + len;
      offset = len === 0 ? lastIndex + 1 : lastIndex;
    }
    const result = ret + str2.slice(lastIndex);
    ret = "";
    return result;
  };
}
function determineBranch2(decodeTree, current, nodeIdx, char) {
  const branchCount = (current & BinTrieFlags2.BRANCH_LENGTH) >> 7;
  const jumpOffset = current & BinTrieFlags2.JUMP_TABLE;
  if (branchCount === 0) {
    return jumpOffset !== 0 && char === jumpOffset ? nodeIdx : -1;
  }
  if (jumpOffset) {
    const value = char - jumpOffset;
    return value < 0 || value >= branchCount ? -1 : decodeTree[nodeIdx + value] - 1;
  }
  let lo = nodeIdx;
  let hi = lo + branchCount - 1;
  while (lo <= hi) {
    const mid = lo + hi >>> 1;
    const midVal = decodeTree[mid];
    if (midVal < char) {
      lo = mid + 1;
    } else if (midVal > char) {
      hi = mid - 1;
    } else {
      return decodeTree[mid + branchCount];
    }
  }
  return -1;
}
var htmlDecoder = getDecoder(decode_data_html_default);
var xmlDecoder = getDecoder(decode_data_xml_default);

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/generated/encode-html.js
function restoreDiff(arr) {
  for (let i = 1; i < arr.length; i++) {
    arr[i][0] += arr[i - 1][0] + 1;
  }
  return arr;
}
var encode_html_default = new Map(/* @__PURE__ */ restoreDiff([[9, "&Tab;"], [0, "&NewLine;"], [22, "&excl;"], [0, "&quot;"], [0, "&num;"], [0, "&dollar;"], [0, "&percnt;"], [0, "&amp;"], [0, "&apos;"], [0, "&lpar;"], [0, "&rpar;"], [0, "&ast;"], [0, "&plus;"], [0, "&comma;"], [1, "&period;"], [0, "&sol;"], [10, "&colon;"], [0, "&semi;"], [0, { v: "&lt;", n: 8402, o: "&nvlt;" }], [0, { v: "&equals;", n: 8421, o: "&bne;" }], [0, { v: "&gt;", n: 8402, o: "&nvgt;" }], [0, "&quest;"], [0, "&commat;"], [26, "&lbrack;"], [0, "&bsol;"], [0, "&rbrack;"], [0, "&Hat;"], [0, "&lowbar;"], [0, "&DiacriticalGrave;"], [5, { n: 106, o: "&fjlig;" }], [20, "&lbrace;"], [0, "&verbar;"], [0, "&rbrace;"], [34, "&nbsp;"], [0, "&iexcl;"], [0, "&cent;"], [0, "&pound;"], [0, "&curren;"], [0, "&yen;"], [0, "&brvbar;"], [0, "&sect;"], [0, "&die;"], [0, "&copy;"], [0, "&ordf;"], [0, "&laquo;"], [0, "&not;"], [0, "&shy;"], [0, "&circledR;"], [0, "&macr;"], [0, "&deg;"], [0, "&PlusMinus;"], [0, "&sup2;"], [0, "&sup3;"], [0, "&acute;"], [0, "&micro;"], [0, "&para;"], [0, "&centerdot;"], [0, "&cedil;"], [0, "&sup1;"], [0, "&ordm;"], [0, "&raquo;"], [0, "&frac14;"], [0, "&frac12;"], [0, "&frac34;"], [0, "&iquest;"], [0, "&Agrave;"], [0, "&Aacute;"], [0, "&Acirc;"], [0, "&Atilde;"], [0, "&Auml;"], [0, "&angst;"], [0, "&AElig;"], [0, "&Ccedil;"], [0, "&Egrave;"], [0, "&Eacute;"], [0, "&Ecirc;"], [0, "&Euml;"], [0, "&Igrave;"], [0, "&Iacute;"], [0, "&Icirc;"], [0, "&Iuml;"], [0, "&ETH;"], [0, "&Ntilde;"], [0, "&Ograve;"], [0, "&Oacute;"], [0, "&Ocirc;"], [0, "&Otilde;"], [0, "&Ouml;"], [0, "&times;"], [0, "&Oslash;"], [0, "&Ugrave;"], [0, "&Uacute;"], [0, "&Ucirc;"], [0, "&Uuml;"], [0, "&Yacute;"], [0, "&THORN;"], [0, "&szlig;"], [0, "&agrave;"], [0, "&aacute;"], [0, "&acirc;"], [0, "&atilde;"], [0, "&auml;"], [0, "&aring;"], [0, "&aelig;"], [0, "&ccedil;"], [0, "&egrave;"], [0, "&eacute;"], [0, "&ecirc;"], [0, "&euml;"], [0, "&igrave;"], [0, "&iacute;"], [0, "&icirc;"], [0, "&iuml;"], [0, "&eth;"], [0, "&ntilde;"], [0, "&ograve;"], [0, "&oacute;"], [0, "&ocirc;"], [0, "&otilde;"], [0, "&ouml;"], [0, "&div;"], [0, "&oslash;"], [0, "&ugrave;"], [0, "&uacute;"], [0, "&ucirc;"], [0, "&uuml;"], [0, "&yacute;"], [0, "&thorn;"], [0, "&yuml;"], [0, "&Amacr;"], [0, "&amacr;"], [0, "&Abreve;"], [0, "&abreve;"], [0, "&Aogon;"], [0, "&aogon;"], [0, "&Cacute;"], [0, "&cacute;"], [0, "&Ccirc;"], [0, "&ccirc;"], [0, "&Cdot;"], [0, "&cdot;"], [0, "&Ccaron;"], [0, "&ccaron;"], [0, "&Dcaron;"], [0, "&dcaron;"], [0, "&Dstrok;"], [0, "&dstrok;"], [0, "&Emacr;"], [0, "&emacr;"], [2, "&Edot;"], [0, "&edot;"], [0, "&Eogon;"], [0, "&eogon;"], [0, "&Ecaron;"], [0, "&ecaron;"], [0, "&Gcirc;"], [0, "&gcirc;"], [0, "&Gbreve;"], [0, "&gbreve;"], [0, "&Gdot;"], [0, "&gdot;"], [0, "&Gcedil;"], [1, "&Hcirc;"], [0, "&hcirc;"], [0, "&Hstrok;"], [0, "&hstrok;"], [0, "&Itilde;"], [0, "&itilde;"], [0, "&Imacr;"], [0, "&imacr;"], [2, "&Iogon;"], [0, "&iogon;"], [0, "&Idot;"], [0, "&imath;"], [0, "&IJlig;"], [0, "&ijlig;"], [0, "&Jcirc;"], [0, "&jcirc;"], [0, "&Kcedil;"], [0, "&kcedil;"], [0, "&kgreen;"], [0, "&Lacute;"], [0, "&lacute;"], [0, "&Lcedil;"], [0, "&lcedil;"], [0, "&Lcaron;"], [0, "&lcaron;"], [0, "&Lmidot;"], [0, "&lmidot;"], [0, "&Lstrok;"], [0, "&lstrok;"], [0, "&Nacute;"], [0, "&nacute;"], [0, "&Ncedil;"], [0, "&ncedil;"], [0, "&Ncaron;"], [0, "&ncaron;"], [0, "&napos;"], [0, "&ENG;"], [0, "&eng;"], [0, "&Omacr;"], [0, "&omacr;"], [2, "&Odblac;"], [0, "&odblac;"], [0, "&OElig;"], [0, "&oelig;"], [0, "&Racute;"], [0, "&racute;"], [0, "&Rcedil;"], [0, "&rcedil;"], [0, "&Rcaron;"], [0, "&rcaron;"], [0, "&Sacute;"], [0, "&sacute;"], [0, "&Scirc;"], [0, "&scirc;"], [0, "&Scedil;"], [0, "&scedil;"], [0, "&Scaron;"], [0, "&scaron;"], [0, "&Tcedil;"], [0, "&tcedil;"], [0, "&Tcaron;"], [0, "&tcaron;"], [0, "&Tstrok;"], [0, "&tstrok;"], [0, "&Utilde;"], [0, "&utilde;"], [0, "&Umacr;"], [0, "&umacr;"], [0, "&Ubreve;"], [0, "&ubreve;"], [0, "&Uring;"], [0, "&uring;"], [0, "&Udblac;"], [0, "&udblac;"], [0, "&Uogon;"], [0, "&uogon;"], [0, "&Wcirc;"], [0, "&wcirc;"], [0, "&Ycirc;"], [0, "&ycirc;"], [0, "&Yuml;"], [0, "&Zacute;"], [0, "&zacute;"], [0, "&Zdot;"], [0, "&zdot;"], [0, "&Zcaron;"], [0, "&zcaron;"], [19, "&fnof;"], [34, "&imped;"], [63, "&gacute;"], [65, "&jmath;"], [142, "&circ;"], [0, "&caron;"], [16, "&breve;"], [0, "&DiacriticalDot;"], [0, "&ring;"], [0, "&ogon;"], [0, "&DiacriticalTilde;"], [0, "&dblac;"], [51, "&DownBreve;"], [127, "&Alpha;"], [0, "&Beta;"], [0, "&Gamma;"], [0, "&Delta;"], [0, "&Epsilon;"], [0, "&Zeta;"], [0, "&Eta;"], [0, "&Theta;"], [0, "&Iota;"], [0, "&Kappa;"], [0, "&Lambda;"], [0, "&Mu;"], [0, "&Nu;"], [0, "&Xi;"], [0, "&Omicron;"], [0, "&Pi;"], [0, "&Rho;"], [1, "&Sigma;"], [0, "&Tau;"], [0, "&Upsilon;"], [0, "&Phi;"], [0, "&Chi;"], [0, "&Psi;"], [0, "&ohm;"], [7, "&alpha;"], [0, "&beta;"], [0, "&gamma;"], [0, "&delta;"], [0, "&epsi;"], [0, "&zeta;"], [0, "&eta;"], [0, "&theta;"], [0, "&iota;"], [0, "&kappa;"], [0, "&lambda;"], [0, "&mu;"], [0, "&nu;"], [0, "&xi;"], [0, "&omicron;"], [0, "&pi;"], [0, "&rho;"], [0, "&sigmaf;"], [0, "&sigma;"], [0, "&tau;"], [0, "&upsi;"], [0, "&phi;"], [0, "&chi;"], [0, "&psi;"], [0, "&omega;"], [7, "&thetasym;"], [0, "&Upsi;"], [2, "&phiv;"], [0, "&piv;"], [5, "&Gammad;"], [0, "&digamma;"], [18, "&kappav;"], [0, "&rhov;"], [3, "&epsiv;"], [0, "&backepsilon;"], [10, "&IOcy;"], [0, "&DJcy;"], [0, "&GJcy;"], [0, "&Jukcy;"], [0, "&DScy;"], [0, "&Iukcy;"], [0, "&YIcy;"], [0, "&Jsercy;"], [0, "&LJcy;"], [0, "&NJcy;"], [0, "&TSHcy;"], [0, "&KJcy;"], [1, "&Ubrcy;"], [0, "&DZcy;"], [0, "&Acy;"], [0, "&Bcy;"], [0, "&Vcy;"], [0, "&Gcy;"], [0, "&Dcy;"], [0, "&IEcy;"], [0, "&ZHcy;"], [0, "&Zcy;"], [0, "&Icy;"], [0, "&Jcy;"], [0, "&Kcy;"], [0, "&Lcy;"], [0, "&Mcy;"], [0, "&Ncy;"], [0, "&Ocy;"], [0, "&Pcy;"], [0, "&Rcy;"], [0, "&Scy;"], [0, "&Tcy;"], [0, "&Ucy;"], [0, "&Fcy;"], [0, "&KHcy;"], [0, "&TScy;"], [0, "&CHcy;"], [0, "&SHcy;"], [0, "&SHCHcy;"], [0, "&HARDcy;"], [0, "&Ycy;"], [0, "&SOFTcy;"], [0, "&Ecy;"], [0, "&YUcy;"], [0, "&YAcy;"], [0, "&acy;"], [0, "&bcy;"], [0, "&vcy;"], [0, "&gcy;"], [0, "&dcy;"], [0, "&iecy;"], [0, "&zhcy;"], [0, "&zcy;"], [0, "&icy;"], [0, "&jcy;"], [0, "&kcy;"], [0, "&lcy;"], [0, "&mcy;"], [0, "&ncy;"], [0, "&ocy;"], [0, "&pcy;"], [0, "&rcy;"], [0, "&scy;"], [0, "&tcy;"], [0, "&ucy;"], [0, "&fcy;"], [0, "&khcy;"], [0, "&tscy;"], [0, "&chcy;"], [0, "&shcy;"], [0, "&shchcy;"], [0, "&hardcy;"], [0, "&ycy;"], [0, "&softcy;"], [0, "&ecy;"], [0, "&yucy;"], [0, "&yacy;"], [1, "&iocy;"], [0, "&djcy;"], [0, "&gjcy;"], [0, "&jukcy;"], [0, "&dscy;"], [0, "&iukcy;"], [0, "&yicy;"], [0, "&jsercy;"], [0, "&ljcy;"], [0, "&njcy;"], [0, "&tshcy;"], [0, "&kjcy;"], [1, "&ubrcy;"], [0, "&dzcy;"], [7074, "&ensp;"], [0, "&emsp;"], [0, "&emsp13;"], [0, "&emsp14;"], [1, "&numsp;"], [0, "&puncsp;"], [0, "&ThinSpace;"], [0, "&hairsp;"], [0, "&NegativeMediumSpace;"], [0, "&zwnj;"], [0, "&zwj;"], [0, "&lrm;"], [0, "&rlm;"], [0, "&dash;"], [2, "&ndash;"], [0, "&mdash;"], [0, "&horbar;"], [0, "&Verbar;"], [1, "&lsquo;"], [0, "&CloseCurlyQuote;"], [0, "&lsquor;"], [1, "&ldquo;"], [0, "&CloseCurlyDoubleQuote;"], [0, "&bdquo;"], [1, "&dagger;"], [0, "&Dagger;"], [0, "&bull;"], [2, "&nldr;"], [0, "&hellip;"], [9, "&permil;"], [0, "&pertenk;"], [0, "&prime;"], [0, "&Prime;"], [0, "&tprime;"], [0, "&backprime;"], [3, "&lsaquo;"], [0, "&rsaquo;"], [3, "&oline;"], [2, "&caret;"], [1, "&hybull;"], [0, "&frasl;"], [10, "&bsemi;"], [7, "&qprime;"], [7, { v: "&MediumSpace;", n: 8202, o: "&ThickSpace;" }], [0, "&NoBreak;"], [0, "&af;"], [0, "&InvisibleTimes;"], [0, "&ic;"], [72, "&euro;"], [46, "&tdot;"], [0, "&DotDot;"], [37, "&complexes;"], [2, "&incare;"], [4, "&gscr;"], [0, "&hamilt;"], [0, "&Hfr;"], [0, "&Hopf;"], [0, "&planckh;"], [0, "&hbar;"], [0, "&imagline;"], [0, "&Ifr;"], [0, "&lagran;"], [0, "&ell;"], [1, "&naturals;"], [0, "&numero;"], [0, "&copysr;"], [0, "&weierp;"], [0, "&Popf;"], [0, "&Qopf;"], [0, "&realine;"], [0, "&real;"], [0, "&reals;"], [0, "&rx;"], [3, "&trade;"], [1, "&integers;"], [2, "&mho;"], [0, "&zeetrf;"], [0, "&iiota;"], [2, "&bernou;"], [0, "&Cayleys;"], [1, "&escr;"], [0, "&Escr;"], [0, "&Fouriertrf;"], [1, "&Mellintrf;"], [0, "&order;"], [0, "&alefsym;"], [0, "&beth;"], [0, "&gimel;"], [0, "&daleth;"], [12, "&CapitalDifferentialD;"], [0, "&dd;"], [0, "&ee;"], [0, "&ii;"], [10, "&frac13;"], [0, "&frac23;"], [0, "&frac15;"], [0, "&frac25;"], [0, "&frac35;"], [0, "&frac45;"], [0, "&frac16;"], [0, "&frac56;"], [0, "&frac18;"], [0, "&frac38;"], [0, "&frac58;"], [0, "&frac78;"], [49, "&larr;"], [0, "&ShortUpArrow;"], [0, "&rarr;"], [0, "&darr;"], [0, "&harr;"], [0, "&updownarrow;"], [0, "&nwarr;"], [0, "&nearr;"], [0, "&LowerRightArrow;"], [0, "&LowerLeftArrow;"], [0, "&nlarr;"], [0, "&nrarr;"], [1, { v: "&rarrw;", n: 824, o: "&nrarrw;" }], [0, "&Larr;"], [0, "&Uarr;"], [0, "&Rarr;"], [0, "&Darr;"], [0, "&larrtl;"], [0, "&rarrtl;"], [0, "&LeftTeeArrow;"], [0, "&mapstoup;"], [0, "&map;"], [0, "&DownTeeArrow;"], [1, "&hookleftarrow;"], [0, "&hookrightarrow;"], [0, "&larrlp;"], [0, "&looparrowright;"], [0, "&harrw;"], [0, "&nharr;"], [1, "&lsh;"], [0, "&rsh;"], [0, "&ldsh;"], [0, "&rdsh;"], [1, "&crarr;"], [0, "&cularr;"], [0, "&curarr;"], [2, "&circlearrowleft;"], [0, "&circlearrowright;"], [0, "&leftharpoonup;"], [0, "&DownLeftVector;"], [0, "&RightUpVector;"], [0, "&LeftUpVector;"], [0, "&rharu;"], [0, "&DownRightVector;"], [0, "&dharr;"], [0, "&dharl;"], [0, "&RightArrowLeftArrow;"], [0, "&udarr;"], [0, "&LeftArrowRightArrow;"], [0, "&leftleftarrows;"], [0, "&upuparrows;"], [0, "&rightrightarrows;"], [0, "&ddarr;"], [0, "&leftrightharpoons;"], [0, "&Equilibrium;"], [0, "&nlArr;"], [0, "&nhArr;"], [0, "&nrArr;"], [0, "&DoubleLeftArrow;"], [0, "&DoubleUpArrow;"], [0, "&DoubleRightArrow;"], [0, "&dArr;"], [0, "&DoubleLeftRightArrow;"], [0, "&DoubleUpDownArrow;"], [0, "&nwArr;"], [0, "&neArr;"], [0, "&seArr;"], [0, "&swArr;"], [0, "&lAarr;"], [0, "&rAarr;"], [1, "&zigrarr;"], [6, "&larrb;"], [0, "&rarrb;"], [15, "&DownArrowUpArrow;"], [7, "&loarr;"], [0, "&roarr;"], [0, "&hoarr;"], [0, "&forall;"], [0, "&comp;"], [0, { v: "&part;", n: 824, o: "&npart;" }], [0, "&exist;"], [0, "&nexist;"], [0, "&empty;"], [1, "&Del;"], [0, "&Element;"], [0, "&NotElement;"], [1, "&ni;"], [0, "&notni;"], [2, "&prod;"], [0, "&coprod;"], [0, "&sum;"], [0, "&minus;"], [0, "&MinusPlus;"], [0, "&dotplus;"], [1, "&Backslash;"], [0, "&lowast;"], [0, "&compfn;"], [1, "&radic;"], [2, "&prop;"], [0, "&infin;"], [0, "&angrt;"], [0, { v: "&ang;", n: 8402, o: "&nang;" }], [0, "&angmsd;"], [0, "&angsph;"], [0, "&mid;"], [0, "&nmid;"], [0, "&DoubleVerticalBar;"], [0, "&NotDoubleVerticalBar;"], [0, "&and;"], [0, "&or;"], [0, { v: "&cap;", n: 65024, o: "&caps;" }], [0, { v: "&cup;", n: 65024, o: "&cups;" }], [0, "&int;"], [0, "&Int;"], [0, "&iiint;"], [0, "&conint;"], [0, "&Conint;"], [0, "&Cconint;"], [0, "&cwint;"], [0, "&ClockwiseContourIntegral;"], [0, "&awconint;"], [0, "&there4;"], [0, "&becaus;"], [0, "&ratio;"], [0, "&Colon;"], [0, "&dotminus;"], [1, "&mDDot;"], [0, "&homtht;"], [0, { v: "&sim;", n: 8402, o: "&nvsim;" }], [0, { v: "&backsim;", n: 817, o: "&race;" }], [0, { v: "&ac;", n: 819, o: "&acE;" }], [0, "&acd;"], [0, "&VerticalTilde;"], [0, "&NotTilde;"], [0, { v: "&eqsim;", n: 824, o: "&nesim;" }], [0, "&sime;"], [0, "&NotTildeEqual;"], [0, "&cong;"], [0, "&simne;"], [0, "&ncong;"], [0, "&ap;"], [0, "&nap;"], [0, "&ape;"], [0, { v: "&apid;", n: 824, o: "&napid;" }], [0, "&backcong;"], [0, { v: "&asympeq;", n: 8402, o: "&nvap;" }], [0, { v: "&bump;", n: 824, o: "&nbump;" }], [0, { v: "&bumpe;", n: 824, o: "&nbumpe;" }], [0, { v: "&doteq;", n: 824, o: "&nedot;" }], [0, "&doteqdot;"], [0, "&efDot;"], [0, "&erDot;"], [0, "&Assign;"], [0, "&ecolon;"], [0, "&ecir;"], [0, "&circeq;"], [1, "&wedgeq;"], [0, "&veeeq;"], [1, "&triangleq;"], [2, "&equest;"], [0, "&ne;"], [0, { v: "&Congruent;", n: 8421, o: "&bnequiv;" }], [0, "&nequiv;"], [1, { v: "&le;", n: 8402, o: "&nvle;" }], [0, { v: "&ge;", n: 8402, o: "&nvge;" }], [0, { v: "&lE;", n: 824, o: "&nlE;" }], [0, { v: "&gE;", n: 824, o: "&ngE;" }], [0, { v: "&lnE;", n: 65024, o: "&lvertneqq;" }], [0, { v: "&gnE;", n: 65024, o: "&gvertneqq;" }], [0, { v: "&ll;", n: new Map(/* @__PURE__ */ restoreDiff([[824, "&nLtv;"], [7577, "&nLt;"]])) }], [0, { v: "&gg;", n: new Map(/* @__PURE__ */ restoreDiff([[824, "&nGtv;"], [7577, "&nGt;"]])) }], [0, "&between;"], [0, "&NotCupCap;"], [0, "&nless;"], [0, "&ngt;"], [0, "&nle;"], [0, "&nge;"], [0, "&lesssim;"], [0, "&GreaterTilde;"], [0, "&nlsim;"], [0, "&ngsim;"], [0, "&LessGreater;"], [0, "&gl;"], [0, "&NotLessGreater;"], [0, "&NotGreaterLess;"], [0, "&pr;"], [0, "&sc;"], [0, "&prcue;"], [0, "&sccue;"], [0, "&PrecedesTilde;"], [0, { v: "&scsim;", n: 824, o: "&NotSucceedsTilde;" }], [0, "&NotPrecedes;"], [0, "&NotSucceeds;"], [0, { v: "&sub;", n: 8402, o: "&NotSubset;" }], [0, { v: "&sup;", n: 8402, o: "&NotSuperset;" }], [0, "&nsub;"], [0, "&nsup;"], [0, "&sube;"], [0, "&supe;"], [0, "&NotSubsetEqual;"], [0, "&NotSupersetEqual;"], [0, { v: "&subne;", n: 65024, o: "&varsubsetneq;" }], [0, { v: "&supne;", n: 65024, o: "&varsupsetneq;" }], [1, "&cupdot;"], [0, "&UnionPlus;"], [0, { v: "&sqsub;", n: 824, o: "&NotSquareSubset;" }], [0, { v: "&sqsup;", n: 824, o: "&NotSquareSuperset;" }], [0, "&sqsube;"], [0, "&sqsupe;"], [0, { v: "&sqcap;", n: 65024, o: "&sqcaps;" }], [0, { v: "&sqcup;", n: 65024, o: "&sqcups;" }], [0, "&CirclePlus;"], [0, "&CircleMinus;"], [0, "&CircleTimes;"], [0, "&osol;"], [0, "&CircleDot;"], [0, "&circledcirc;"], [0, "&circledast;"], [1, "&circleddash;"], [0, "&boxplus;"], [0, "&boxminus;"], [0, "&boxtimes;"], [0, "&dotsquare;"], [0, "&RightTee;"], [0, "&dashv;"], [0, "&DownTee;"], [0, "&bot;"], [1, "&models;"], [0, "&DoubleRightTee;"], [0, "&Vdash;"], [0, "&Vvdash;"], [0, "&VDash;"], [0, "&nvdash;"], [0, "&nvDash;"], [0, "&nVdash;"], [0, "&nVDash;"], [0, "&prurel;"], [1, "&LeftTriangle;"], [0, "&RightTriangle;"], [0, { v: "&LeftTriangleEqual;", n: 8402, o: "&nvltrie;" }], [0, { v: "&RightTriangleEqual;", n: 8402, o: "&nvrtrie;" }], [0, "&origof;"], [0, "&imof;"], [0, "&multimap;"], [0, "&hercon;"], [0, "&intcal;"], [0, "&veebar;"], [1, "&barvee;"], [0, "&angrtvb;"], [0, "&lrtri;"], [0, "&bigwedge;"], [0, "&bigvee;"], [0, "&bigcap;"], [0, "&bigcup;"], [0, "&diam;"], [0, "&sdot;"], [0, "&sstarf;"], [0, "&divideontimes;"], [0, "&bowtie;"], [0, "&ltimes;"], [0, "&rtimes;"], [0, "&leftthreetimes;"], [0, "&rightthreetimes;"], [0, "&backsimeq;"], [0, "&curlyvee;"], [0, "&curlywedge;"], [0, "&Sub;"], [0, "&Sup;"], [0, "&Cap;"], [0, "&Cup;"], [0, "&fork;"], [0, "&epar;"], [0, "&lessdot;"], [0, "&gtdot;"], [0, { v: "&Ll;", n: 824, o: "&nLl;" }], [0, { v: "&Gg;", n: 824, o: "&nGg;" }], [0, { v: "&leg;", n: 65024, o: "&lesg;" }], [0, { v: "&gel;", n: 65024, o: "&gesl;" }], [2, "&cuepr;"], [0, "&cuesc;"], [0, "&NotPrecedesSlantEqual;"], [0, "&NotSucceedsSlantEqual;"], [0, "&NotSquareSubsetEqual;"], [0, "&NotSquareSupersetEqual;"], [2, "&lnsim;"], [0, "&gnsim;"], [0, "&precnsim;"], [0, "&scnsim;"], [0, "&nltri;"], [0, "&NotRightTriangle;"], [0, "&nltrie;"], [0, "&NotRightTriangleEqual;"], [0, "&vellip;"], [0, "&ctdot;"], [0, "&utdot;"], [0, "&dtdot;"], [0, "&disin;"], [0, "&isinsv;"], [0, "&isins;"], [0, { v: "&isindot;", n: 824, o: "&notindot;" }], [0, "&notinvc;"], [0, "&notinvb;"], [1, { v: "&isinE;", n: 824, o: "&notinE;" }], [0, "&nisd;"], [0, "&xnis;"], [0, "&nis;"], [0, "&notnivc;"], [0, "&notnivb;"], [6, "&barwed;"], [0, "&Barwed;"], [1, "&lceil;"], [0, "&rceil;"], [0, "&LeftFloor;"], [0, "&rfloor;"], [0, "&drcrop;"], [0, "&dlcrop;"], [0, "&urcrop;"], [0, "&ulcrop;"], [0, "&bnot;"], [1, "&profline;"], [0, "&profsurf;"], [1, "&telrec;"], [0, "&target;"], [5, "&ulcorn;"], [0, "&urcorn;"], [0, "&dlcorn;"], [0, "&drcorn;"], [2, "&frown;"], [0, "&smile;"], [9, "&cylcty;"], [0, "&profalar;"], [7, "&topbot;"], [6, "&ovbar;"], [1, "&solbar;"], [60, "&angzarr;"], [51, "&lmoustache;"], [0, "&rmoustache;"], [2, "&OverBracket;"], [0, "&bbrk;"], [0, "&bbrktbrk;"], [37, "&OverParenthesis;"], [0, "&UnderParenthesis;"], [0, "&OverBrace;"], [0, "&UnderBrace;"], [2, "&trpezium;"], [4, "&elinters;"], [59, "&blank;"], [164, "&circledS;"], [55, "&boxh;"], [1, "&boxv;"], [9, "&boxdr;"], [3, "&boxdl;"], [3, "&boxur;"], [3, "&boxul;"], [3, "&boxvr;"], [7, "&boxvl;"], [7, "&boxhd;"], [7, "&boxhu;"], [7, "&boxvh;"], [19, "&boxH;"], [0, "&boxV;"], [0, "&boxdR;"], [0, "&boxDr;"], [0, "&boxDR;"], [0, "&boxdL;"], [0, "&boxDl;"], [0, "&boxDL;"], [0, "&boxuR;"], [0, "&boxUr;"], [0, "&boxUR;"], [0, "&boxuL;"], [0, "&boxUl;"], [0, "&boxUL;"], [0, "&boxvR;"], [0, "&boxVr;"], [0, "&boxVR;"], [0, "&boxvL;"], [0, "&boxVl;"], [0, "&boxVL;"], [0, "&boxHd;"], [0, "&boxhD;"], [0, "&boxHD;"], [0, "&boxHu;"], [0, "&boxhU;"], [0, "&boxHU;"], [0, "&boxvH;"], [0, "&boxVh;"], [0, "&boxVH;"], [19, "&uhblk;"], [3, "&lhblk;"], [3, "&block;"], [8, "&blk14;"], [0, "&blk12;"], [0, "&blk34;"], [13, "&square;"], [8, "&blacksquare;"], [0, "&EmptyVerySmallSquare;"], [1, "&rect;"], [0, "&marker;"], [2, "&fltns;"], [1, "&bigtriangleup;"], [0, "&blacktriangle;"], [0, "&triangle;"], [2, "&blacktriangleright;"], [0, "&rtri;"], [3, "&bigtriangledown;"], [0, "&blacktriangledown;"], [0, "&dtri;"], [2, "&blacktriangleleft;"], [0, "&ltri;"], [6, "&loz;"], [0, "&cir;"], [32, "&tridot;"], [2, "&bigcirc;"], [8, "&ultri;"], [0, "&urtri;"], [0, "&lltri;"], [0, "&EmptySmallSquare;"], [0, "&FilledSmallSquare;"], [8, "&bigstar;"], [0, "&star;"], [7, "&phone;"], [49, "&female;"], [1, "&male;"], [29, "&spades;"], [2, "&clubs;"], [1, "&hearts;"], [0, "&diamondsuit;"], [3, "&sung;"], [2, "&flat;"], [0, "&natural;"], [0, "&sharp;"], [163, "&check;"], [3, "&cross;"], [8, "&malt;"], [21, "&sext;"], [33, "&VerticalSeparator;"], [25, "&lbbrk;"], [0, "&rbbrk;"], [84, "&bsolhsub;"], [0, "&suphsol;"], [28, "&LeftDoubleBracket;"], [0, "&RightDoubleBracket;"], [0, "&lang;"], [0, "&rang;"], [0, "&Lang;"], [0, "&Rang;"], [0, "&loang;"], [0, "&roang;"], [7, "&longleftarrow;"], [0, "&longrightarrow;"], [0, "&longleftrightarrow;"], [0, "&DoubleLongLeftArrow;"], [0, "&DoubleLongRightArrow;"], [0, "&DoubleLongLeftRightArrow;"], [1, "&longmapsto;"], [2, "&dzigrarr;"], [258, "&nvlArr;"], [0, "&nvrArr;"], [0, "&nvHarr;"], [0, "&Map;"], [6, "&lbarr;"], [0, "&bkarow;"], [0, "&lBarr;"], [0, "&dbkarow;"], [0, "&drbkarow;"], [0, "&DDotrahd;"], [0, "&UpArrowBar;"], [0, "&DownArrowBar;"], [2, "&Rarrtl;"], [2, "&latail;"], [0, "&ratail;"], [0, "&lAtail;"], [0, "&rAtail;"], [0, "&larrfs;"], [0, "&rarrfs;"], [0, "&larrbfs;"], [0, "&rarrbfs;"], [2, "&nwarhk;"], [0, "&nearhk;"], [0, "&hksearow;"], [0, "&hkswarow;"], [0, "&nwnear;"], [0, "&nesear;"], [0, "&seswar;"], [0, "&swnwar;"], [8, { v: "&rarrc;", n: 824, o: "&nrarrc;" }], [1, "&cudarrr;"], [0, "&ldca;"], [0, "&rdca;"], [0, "&cudarrl;"], [0, "&larrpl;"], [2, "&curarrm;"], [0, "&cularrp;"], [7, "&rarrpl;"], [2, "&harrcir;"], [0, "&Uarrocir;"], [0, "&lurdshar;"], [0, "&ldrushar;"], [2, "&LeftRightVector;"], [0, "&RightUpDownVector;"], [0, "&DownLeftRightVector;"], [0, "&LeftUpDownVector;"], [0, "&LeftVectorBar;"], [0, "&RightVectorBar;"], [0, "&RightUpVectorBar;"], [0, "&RightDownVectorBar;"], [0, "&DownLeftVectorBar;"], [0, "&DownRightVectorBar;"], [0, "&LeftUpVectorBar;"], [0, "&LeftDownVectorBar;"], [0, "&LeftTeeVector;"], [0, "&RightTeeVector;"], [0, "&RightUpTeeVector;"], [0, "&RightDownTeeVector;"], [0, "&DownLeftTeeVector;"], [0, "&DownRightTeeVector;"], [0, "&LeftUpTeeVector;"], [0, "&LeftDownTeeVector;"], [0, "&lHar;"], [0, "&uHar;"], [0, "&rHar;"], [0, "&dHar;"], [0, "&luruhar;"], [0, "&ldrdhar;"], [0, "&ruluhar;"], [0, "&rdldhar;"], [0, "&lharul;"], [0, "&llhard;"], [0, "&rharul;"], [0, "&lrhard;"], [0, "&udhar;"], [0, "&duhar;"], [0, "&RoundImplies;"], [0, "&erarr;"], [0, "&simrarr;"], [0, "&larrsim;"], [0, "&rarrsim;"], [0, "&rarrap;"], [0, "&ltlarr;"], [1, "&gtrarr;"], [0, "&subrarr;"], [1, "&suplarr;"], [0, "&lfisht;"], [0, "&rfisht;"], [0, "&ufisht;"], [0, "&dfisht;"], [5, "&lopar;"], [0, "&ropar;"], [4, "&lbrke;"], [0, "&rbrke;"], [0, "&lbrkslu;"], [0, "&rbrksld;"], [0, "&lbrksld;"], [0, "&rbrkslu;"], [0, "&langd;"], [0, "&rangd;"], [0, "&lparlt;"], [0, "&rpargt;"], [0, "&gtlPar;"], [0, "&ltrPar;"], [3, "&vzigzag;"], [1, "&vangrt;"], [0, "&angrtvbd;"], [6, "&ange;"], [0, "&range;"], [0, "&dwangle;"], [0, "&uwangle;"], [0, "&angmsdaa;"], [0, "&angmsdab;"], [0, "&angmsdac;"], [0, "&angmsdad;"], [0, "&angmsdae;"], [0, "&angmsdaf;"], [0, "&angmsdag;"], [0, "&angmsdah;"], [0, "&bemptyv;"], [0, "&demptyv;"], [0, "&cemptyv;"], [0, "&raemptyv;"], [0, "&laemptyv;"], [0, "&ohbar;"], [0, "&omid;"], [0, "&opar;"], [1, "&operp;"], [1, "&olcross;"], [0, "&odsold;"], [1, "&olcir;"], [0, "&ofcir;"], [0, "&olt;"], [0, "&ogt;"], [0, "&cirscir;"], [0, "&cirE;"], [0, "&solb;"], [0, "&bsolb;"], [3, "&boxbox;"], [3, "&trisb;"], [0, "&rtriltri;"], [0, { v: "&LeftTriangleBar;", n: 824, o: "&NotLeftTriangleBar;" }], [0, { v: "&RightTriangleBar;", n: 824, o: "&NotRightTriangleBar;" }], [11, "&iinfin;"], [0, "&infintie;"], [0, "&nvinfin;"], [4, "&eparsl;"], [0, "&smeparsl;"], [0, "&eqvparsl;"], [5, "&blacklozenge;"], [8, "&RuleDelayed;"], [1, "&dsol;"], [9, "&bigodot;"], [0, "&bigoplus;"], [0, "&bigotimes;"], [1, "&biguplus;"], [1, "&bigsqcup;"], [5, "&iiiint;"], [0, "&fpartint;"], [2, "&cirfnint;"], [0, "&awint;"], [0, "&rppolint;"], [0, "&scpolint;"], [0, "&npolint;"], [0, "&pointint;"], [0, "&quatint;"], [0, "&intlarhk;"], [10, "&pluscir;"], [0, "&plusacir;"], [0, "&simplus;"], [0, "&plusdu;"], [0, "&plussim;"], [0, "&plustwo;"], [1, "&mcomma;"], [0, "&minusdu;"], [2, "&loplus;"], [0, "&roplus;"], [0, "&Cross;"], [0, "&timesd;"], [0, "&timesbar;"], [1, "&smashp;"], [0, "&lotimes;"], [0, "&rotimes;"], [0, "&otimesas;"], [0, "&Otimes;"], [0, "&odiv;"], [0, "&triplus;"], [0, "&triminus;"], [0, "&tritime;"], [0, "&intprod;"], [2, "&amalg;"], [0, "&capdot;"], [1, "&ncup;"], [0, "&ncap;"], [0, "&capand;"], [0, "&cupor;"], [0, "&cupcap;"], [0, "&capcup;"], [0, "&cupbrcap;"], [0, "&capbrcup;"], [0, "&cupcup;"], [0, "&capcap;"], [0, "&ccups;"], [0, "&ccaps;"], [2, "&ccupssm;"], [2, "&And;"], [0, "&Or;"], [0, "&andand;"], [0, "&oror;"], [0, "&orslope;"], [0, "&andslope;"], [1, "&andv;"], [0, "&orv;"], [0, "&andd;"], [0, "&ord;"], [1, "&wedbar;"], [6, "&sdote;"], [3, "&simdot;"], [2, { v: "&congdot;", n: 824, o: "&ncongdot;" }], [0, "&easter;"], [0, "&apacir;"], [0, { v: "&apE;", n: 824, o: "&napE;" }], [0, "&eplus;"], [0, "&pluse;"], [0, "&Esim;"], [0, "&Colone;"], [0, "&Equal;"], [1, "&ddotseq;"], [0, "&equivDD;"], [0, "&ltcir;"], [0, "&gtcir;"], [0, "&ltquest;"], [0, "&gtquest;"], [0, { v: "&leqslant;", n: 824, o: "&nleqslant;" }], [0, { v: "&geqslant;", n: 824, o: "&ngeqslant;" }], [0, "&lesdot;"], [0, "&gesdot;"], [0, "&lesdoto;"], [0, "&gesdoto;"], [0, "&lesdotor;"], [0, "&gesdotol;"], [0, "&lap;"], [0, "&gap;"], [0, "&lne;"], [0, "&gne;"], [0, "&lnap;"], [0, "&gnap;"], [0, "&lEg;"], [0, "&gEl;"], [0, "&lsime;"], [0, "&gsime;"], [0, "&lsimg;"], [0, "&gsiml;"], [0, "&lgE;"], [0, "&glE;"], [0, "&lesges;"], [0, "&gesles;"], [0, "&els;"], [0, "&egs;"], [0, "&elsdot;"], [0, "&egsdot;"], [0, "&el;"], [0, "&eg;"], [2, "&siml;"], [0, "&simg;"], [0, "&simlE;"], [0, "&simgE;"], [0, { v: "&LessLess;", n: 824, o: "&NotNestedLessLess;" }], [0, { v: "&GreaterGreater;", n: 824, o: "&NotNestedGreaterGreater;" }], [1, "&glj;"], [0, "&gla;"], [0, "&ltcc;"], [0, "&gtcc;"], [0, "&lescc;"], [0, "&gescc;"], [0, "&smt;"], [0, "&lat;"], [0, { v: "&smte;", n: 65024, o: "&smtes;" }], [0, { v: "&late;", n: 65024, o: "&lates;" }], [0, "&bumpE;"], [0, { v: "&PrecedesEqual;", n: 824, o: "&NotPrecedesEqual;" }], [0, { v: "&sce;", n: 824, o: "&NotSucceedsEqual;" }], [2, "&prE;"], [0, "&scE;"], [0, "&precneqq;"], [0, "&scnE;"], [0, "&prap;"], [0, "&scap;"], [0, "&precnapprox;"], [0, "&scnap;"], [0, "&Pr;"], [0, "&Sc;"], [0, "&subdot;"], [0, "&supdot;"], [0, "&subplus;"], [0, "&supplus;"], [0, "&submult;"], [0, "&supmult;"], [0, "&subedot;"], [0, "&supedot;"], [0, { v: "&subE;", n: 824, o: "&nsubE;" }], [0, { v: "&supE;", n: 824, o: "&nsupE;" }], [0, "&subsim;"], [0, "&supsim;"], [2, { v: "&subnE;", n: 65024, o: "&varsubsetneqq;" }], [0, { v: "&supnE;", n: 65024, o: "&varsupsetneqq;" }], [2, "&csub;"], [0, "&csup;"], [0, "&csube;"], [0, "&csupe;"], [0, "&subsup;"], [0, "&supsub;"], [0, "&subsub;"], [0, "&supsup;"], [0, "&suphsub;"], [0, "&supdsub;"], [0, "&forkv;"], [0, "&topfork;"], [0, "&mlcp;"], [8, "&Dashv;"], [1, "&Vdashl;"], [0, "&Barv;"], [0, "&vBar;"], [0, "&vBarv;"], [1, "&Vbar;"], [0, "&Not;"], [0, "&bNot;"], [0, "&rnmid;"], [0, "&cirmid;"], [0, "&midcir;"], [0, "&topcir;"], [0, "&nhpar;"], [0, "&parsim;"], [9, { v: "&parsl;", n: 8421, o: "&nparsl;" }], [44343, { n: new Map(/* @__PURE__ */ restoreDiff([[56476, "&Ascr;"], [1, "&Cscr;"], [0, "&Dscr;"], [2, "&Gscr;"], [2, "&Jscr;"], [0, "&Kscr;"], [2, "&Nscr;"], [0, "&Oscr;"], [0, "&Pscr;"], [0, "&Qscr;"], [1, "&Sscr;"], [0, "&Tscr;"], [0, "&Uscr;"], [0, "&Vscr;"], [0, "&Wscr;"], [0, "&Xscr;"], [0, "&Yscr;"], [0, "&Zscr;"], [0, "&ascr;"], [0, "&bscr;"], [0, "&cscr;"], [0, "&dscr;"], [1, "&fscr;"], [1, "&hscr;"], [0, "&iscr;"], [0, "&jscr;"], [0, "&kscr;"], [0, "&lscr;"], [0, "&mscr;"], [0, "&nscr;"], [1, "&pscr;"], [0, "&qscr;"], [0, "&rscr;"], [0, "&sscr;"], [0, "&tscr;"], [0, "&uscr;"], [0, "&vscr;"], [0, "&wscr;"], [0, "&xscr;"], [0, "&yscr;"], [0, "&zscr;"], [52, "&Afr;"], [0, "&Bfr;"], [1, "&Dfr;"], [0, "&Efr;"], [0, "&Ffr;"], [0, "&Gfr;"], [2, "&Jfr;"], [0, "&Kfr;"], [0, "&Lfr;"], [0, "&Mfr;"], [0, "&Nfr;"], [0, "&Ofr;"], [0, "&Pfr;"], [0, "&Qfr;"], [1, "&Sfr;"], [0, "&Tfr;"], [0, "&Ufr;"], [0, "&Vfr;"], [0, "&Wfr;"], [0, "&Xfr;"], [0, "&Yfr;"], [1, "&afr;"], [0, "&bfr;"], [0, "&cfr;"], [0, "&dfr;"], [0, "&efr;"], [0, "&ffr;"], [0, "&gfr;"], [0, "&hfr;"], [0, "&ifr;"], [0, "&jfr;"], [0, "&kfr;"], [0, "&lfr;"], [0, "&mfr;"], [0, "&nfr;"], [0, "&ofr;"], [0, "&pfr;"], [0, "&qfr;"], [0, "&rfr;"], [0, "&sfr;"], [0, "&tfr;"], [0, "&ufr;"], [0, "&vfr;"], [0, "&wfr;"], [0, "&xfr;"], [0, "&yfr;"], [0, "&zfr;"], [0, "&Aopf;"], [0, "&Bopf;"], [1, "&Dopf;"], [0, "&Eopf;"], [0, "&Fopf;"], [0, "&Gopf;"], [1, "&Iopf;"], [0, "&Jopf;"], [0, "&Kopf;"], [0, "&Lopf;"], [0, "&Mopf;"], [1, "&Oopf;"], [3, "&Sopf;"], [0, "&Topf;"], [0, "&Uopf;"], [0, "&Vopf;"], [0, "&Wopf;"], [0, "&Xopf;"], [0, "&Yopf;"], [1, "&aopf;"], [0, "&bopf;"], [0, "&copf;"], [0, "&dopf;"], [0, "&eopf;"], [0, "&fopf;"], [0, "&gopf;"], [0, "&hopf;"], [0, "&iopf;"], [0, "&jopf;"], [0, "&kopf;"], [0, "&lopf;"], [0, "&mopf;"], [0, "&nopf;"], [0, "&oopf;"], [0, "&popf;"], [0, "&qopf;"], [0, "&ropf;"], [0, "&sopf;"], [0, "&topf;"], [0, "&uopf;"], [0, "&vopf;"], [0, "&wopf;"], [0, "&xopf;"], [0, "&yopf;"], [0, "&zopf;"]])) }], [8906, "&fflig;"], [0, "&filig;"], [0, "&fllig;"], [0, "&ffilig;"], [0, "&ffllig;"]]));

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/escape.js
var xmlReplacer = /["&'<>$\x80-\uFFFF]/g;
var xmlCodeMap = /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [39, "&apos;"],
  [60, "&lt;"],
  [62, "&gt;"]
]);
var getCodePoint = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  String.prototype.codePointAt != null ? (str2, index) => str2.codePointAt(index) : (
    // http://mathiasbynens.be/notes/javascript-encoding#surrogate-formulae
    (c, index) => (c.charCodeAt(index) & 64512) === 55296 ? (c.charCodeAt(index) - 55296) * 1024 + c.charCodeAt(index + 1) - 56320 + 65536 : c.charCodeAt(index)
  )
);
function encodeXML(str2) {
  let ret = "";
  let lastIdx = 0;
  let match;
  while ((match = xmlReplacer.exec(str2)) !== null) {
    const i = match.index;
    const char = str2.charCodeAt(i);
    const next = xmlCodeMap.get(char);
    if (next !== void 0) {
      ret += str2.substring(lastIdx, i) + next;
      lastIdx = i + 1;
    } else {
      ret += `${str2.substring(lastIdx, i)}&#x${getCodePoint(str2, i).toString(16)};`;
      lastIdx = xmlReplacer.lastIndex += Number((char & 64512) === 55296);
    }
  }
  return ret + str2.substr(lastIdx);
}
function getEscaper(regex, map) {
  return function escape3(data) {
    let match;
    let lastIdx = 0;
    let result = "";
    while (match = regex.exec(data)) {
      if (lastIdx !== match.index) {
        result += data.substring(lastIdx, match.index);
      }
      result += map.get(match[0].charCodeAt(0));
      lastIdx = match.index + 1;
    }
    return result + data.substring(lastIdx);
  };
}
var escapeUTF8 = getEscaper(/[&<>'"]/g, xmlCodeMap);
var escapeAttribute = getEscaper(/["&\u00A0]/g, /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [160, "&nbsp;"]
]));
var escapeText = getEscaper(/[&<>\u00A0]/g, /* @__PURE__ */ new Map([
  [38, "&amp;"],
  [60, "&lt;"],
  [62, "&gt;"],
  [160, "&nbsp;"]
]));

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/index.js
var EntityLevel;
(function(EntityLevel2) {
  EntityLevel2[EntityLevel2["XML"] = 0] = "XML";
  EntityLevel2[EntityLevel2["HTML"] = 1] = "HTML";
})(EntityLevel || (EntityLevel = {}));
var EncodingMode;
(function(EncodingMode2) {
  EncodingMode2[EncodingMode2["UTF8"] = 0] = "UTF8";
  EncodingMode2[EncodingMode2["ASCII"] = 1] = "ASCII";
  EncodingMode2[EncodingMode2["Extensive"] = 2] = "Extensive";
  EncodingMode2[EncodingMode2["Attribute"] = 3] = "Attribute";
  EncodingMode2[EncodingMode2["Text"] = 4] = "Text";
})(EncodingMode || (EncodingMode = {}));

// node_modules/.pnpm/dom-serializer@2.0.0/node_modules/dom-serializer/lib/esm/foreignNames.js
var elementNames = new Map([
  "altGlyph",
  "altGlyphDef",
  "altGlyphItem",
  "animateColor",
  "animateMotion",
  "animateTransform",
  "clipPath",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feDropShadow",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
  "foreignObject",
  "glyphRef",
  "linearGradient",
  "radialGradient",
  "textPath"
].map((val) => [val.toLowerCase(), val]));
var attributeNames = new Map([
  "definitionURL",
  "attributeName",
  "attributeType",
  "baseFrequency",
  "baseProfile",
  "calcMode",
  "clipPathUnits",
  "diffuseConstant",
  "edgeMode",
  "filterUnits",
  "glyphRef",
  "gradientTransform",
  "gradientUnits",
  "kernelMatrix",
  "kernelUnitLength",
  "keyPoints",
  "keySplines",
  "keyTimes",
  "lengthAdjust",
  "limitingConeAngle",
  "markerHeight",
  "markerUnits",
  "markerWidth",
  "maskContentUnits",
  "maskUnits",
  "numOctaves",
  "pathLength",
  "patternContentUnits",
  "patternTransform",
  "patternUnits",
  "pointsAtX",
  "pointsAtY",
  "pointsAtZ",
  "preserveAlpha",
  "preserveAspectRatio",
  "primitiveUnits",
  "refX",
  "refY",
  "repeatCount",
  "repeatDur",
  "requiredExtensions",
  "requiredFeatures",
  "specularConstant",
  "specularExponent",
  "spreadMethod",
  "startOffset",
  "stdDeviation",
  "stitchTiles",
  "surfaceScale",
  "systemLanguage",
  "tableValues",
  "targetX",
  "targetY",
  "textLength",
  "viewBox",
  "viewTarget",
  "xChannelSelector",
  "yChannelSelector",
  "zoomAndPan"
].map((val) => [val.toLowerCase(), val]));

// node_modules/.pnpm/dom-serializer@2.0.0/node_modules/dom-serializer/lib/esm/index.js
var unencodedElements = /* @__PURE__ */ new Set([
  "style",
  "script",
  "xmp",
  "iframe",
  "noembed",
  "noframes",
  "plaintext",
  "noscript"
]);
function replaceQuotes(value) {
  return value.replace(/"/g, "&quot;");
}
function formatAttributes(attributes2, opts) {
  var _a3;
  if (!attributes2)
    return;
  const encode = ((_a3 = opts.encodeEntities) !== null && _a3 !== void 0 ? _a3 : opts.decodeEntities) === false ? replaceQuotes : opts.xmlMode || opts.encodeEntities !== "utf8" ? encodeXML : escapeAttribute;
  return Object.keys(attributes2).map((key2) => {
    var _a4, _b;
    const value = (_a4 = attributes2[key2]) !== null && _a4 !== void 0 ? _a4 : "";
    if (opts.xmlMode === "foreign") {
      key2 = (_b = attributeNames.get(key2)) !== null && _b !== void 0 ? _b : key2;
    }
    if (!opts.emptyAttrs && !opts.xmlMode && value === "") {
      return key2;
    }
    return `${key2}="${encode(value)}"`;
  }).join(" ");
}
var singleTag = /* @__PURE__ */ new Set([
  "area",
  "base",
  "basefont",
  "br",
  "col",
  "command",
  "embed",
  "frame",
  "hr",
  "img",
  "input",
  "isindex",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);
function render(node, options = {}) {
  const nodes = "length" in node ? node : [node];
  let output = "";
  for (let i = 0; i < nodes.length; i++) {
    output += renderNode(nodes[i], options);
  }
  return output;
}
var esm_default = render;
function renderNode(node, options) {
  switch (node.type) {
    case Root:
      return render(node.children, options);
    case Doctype:
    case Directive:
      return renderDirective(node);
    case Comment:
      return renderComment(node);
    case CDATA:
      return renderCdata(node);
    case Script:
    case Style:
    case Tag:
      return renderTag(node, options);
    case Text:
      return renderText(node, options);
  }
}
var foreignModeIntegrationPoints = /* @__PURE__ */ new Set([
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "annotation-xml",
  "foreignObject",
  "desc",
  "title"
]);
var foreignElements = /* @__PURE__ */ new Set(["svg", "math"]);
function renderTag(elem, opts) {
  var _a3;
  if (opts.xmlMode === "foreign") {
    elem.name = (_a3 = elementNames.get(elem.name)) !== null && _a3 !== void 0 ? _a3 : elem.name;
    if (elem.parent && foreignModeIntegrationPoints.has(elem.parent.name)) {
      opts = { ...opts, xmlMode: false };
    }
  }
  if (!opts.xmlMode && foreignElements.has(elem.name)) {
    opts = { ...opts, xmlMode: "foreign" };
  }
  let tag = `<${elem.name}`;
  const attribs = formatAttributes(elem.attribs, opts);
  if (attribs) {
    tag += ` ${attribs}`;
  }
  if (elem.children.length === 0 && (opts.xmlMode ? (
    // In XML mode or foreign mode, and user hasn't explicitly turned off self-closing tags
    opts.selfClosingTags !== false
  ) : (
    // User explicitly asked for self-closing tags, even in HTML mode
    opts.selfClosingTags && singleTag.has(elem.name)
  ))) {
    if (!opts.xmlMode)
      tag += " ";
    tag += "/>";
  } else {
    tag += ">";
    if (elem.children.length > 0) {
      tag += render(elem.children, opts);
    }
    if (opts.xmlMode || !singleTag.has(elem.name)) {
      tag += `</${elem.name}>`;
    }
  }
  return tag;
}
function renderDirective(elem) {
  return `<${elem.data}>`;
}
function renderText(elem, opts) {
  var _a3;
  let data = elem.data || "";
  if (((_a3 = opts.encodeEntities) !== null && _a3 !== void 0 ? _a3 : opts.decodeEntities) !== false && !(!opts.xmlMode && elem.parent && unencodedElements.has(elem.parent.name))) {
    data = opts.xmlMode || opts.encodeEntities !== "utf8" ? encodeXML(data) : escapeText(data);
  }
  return data;
}
function renderCdata(elem) {
  return `<![CDATA[${elem.children[0].data}]]>`;
}
function renderComment(elem) {
  return `<!--${elem.data}-->`;
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/stringify.js
function getOuterHTML(node, options) {
  return esm_default(node, options);
}
function getInnerHTML(node, options) {
  return hasChildren(node) ? node.children.map((node2) => getOuterHTML(node2, options)).join("") : "";
}
function getText(node) {
  if (Array.isArray(node))
    return node.map(getText).join("");
  if (isTag2(node))
    return node.name === "br" ? "\n" : getText(node.children);
  if (isCDATA(node))
    return getText(node.children);
  if (isText(node))
    return node.data;
  return "";
}
function textContent(node) {
  if (Array.isArray(node))
    return node.map(textContent).join("");
  if (hasChildren(node) && !isComment(node)) {
    return textContent(node.children);
  }
  if (isText(node))
    return node.data;
  return "";
}
function innerText(node) {
  if (Array.isArray(node))
    return node.map(innerText).join("");
  if (hasChildren(node) && (node.type === ElementType.Tag || isCDATA(node))) {
    return innerText(node.children);
  }
  if (isText(node))
    return node.data;
  return "";
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/traversal.js
function getChildren(elem) {
  return hasChildren(elem) ? elem.children : [];
}
function getParent(elem) {
  return elem.parent || null;
}
function getSiblings(elem) {
  const parent = getParent(elem);
  if (parent != null)
    return getChildren(parent);
  const siblings = [elem];
  let { prev, next } = elem;
  while (prev != null) {
    siblings.unshift(prev);
    ({ prev } = prev);
  }
  while (next != null) {
    siblings.push(next);
    ({ next } = next);
  }
  return siblings;
}
function getAttributeValue(elem, name) {
  var _a3;
  return (_a3 = elem.attribs) === null || _a3 === void 0 ? void 0 : _a3[name];
}
function hasAttrib(elem, name) {
  return elem.attribs != null && Object.prototype.hasOwnProperty.call(elem.attribs, name) && elem.attribs[name] != null;
}
function getName(elem) {
  return elem.name;
}
function nextElementSibling(elem) {
  let { next } = elem;
  while (next !== null && !isTag2(next))
    ({ next } = next);
  return next;
}
function prevElementSibling(elem) {
  let { prev } = elem;
  while (prev !== null && !isTag2(prev))
    ({ prev } = prev);
  return prev;
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/manipulation.js
function removeElement(elem) {
  if (elem.prev)
    elem.prev.next = elem.next;
  if (elem.next)
    elem.next.prev = elem.prev;
  if (elem.parent) {
    const childs = elem.parent.children;
    const childsIndex = childs.lastIndexOf(elem);
    if (childsIndex >= 0) {
      childs.splice(childsIndex, 1);
    }
  }
  elem.next = null;
  elem.prev = null;
  elem.parent = null;
}
function replaceElement(elem, replacement) {
  const prev = replacement.prev = elem.prev;
  if (prev) {
    prev.next = replacement;
  }
  const next = replacement.next = elem.next;
  if (next) {
    next.prev = replacement;
  }
  const parent = replacement.parent = elem.parent;
  if (parent) {
    const childs = parent.children;
    childs[childs.lastIndexOf(elem)] = replacement;
    elem.parent = null;
  }
}
function appendChild(parent, child) {
  removeElement(child);
  child.next = null;
  child.parent = parent;
  if (parent.children.push(child) > 1) {
    const sibling = parent.children[parent.children.length - 2];
    sibling.next = child;
    child.prev = sibling;
  } else {
    child.prev = null;
  }
}
function append(elem, next) {
  removeElement(next);
  const { parent } = elem;
  const currNext = elem.next;
  next.next = currNext;
  next.prev = elem;
  elem.next = next;
  next.parent = parent;
  if (currNext) {
    currNext.prev = next;
    if (parent) {
      const childs = parent.children;
      childs.splice(childs.lastIndexOf(currNext), 0, next);
    }
  } else if (parent) {
    parent.children.push(next);
  }
}
function prependChild(parent, child) {
  removeElement(child);
  child.parent = parent;
  child.prev = null;
  if (parent.children.unshift(child) !== 1) {
    const sibling = parent.children[1];
    sibling.prev = child;
    child.next = sibling;
  } else {
    child.next = null;
  }
}
function prepend(elem, prev) {
  removeElement(prev);
  const { parent } = elem;
  if (parent) {
    const childs = parent.children;
    childs.splice(childs.indexOf(elem), 0, prev);
  }
  if (elem.prev) {
    elem.prev.next = prev;
  }
  prev.parent = parent;
  prev.prev = elem.prev;
  prev.next = elem;
  elem.prev = prev;
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/querying.js
function filter(test, node, recurse = true, limit = Infinity) {
  return find(test, Array.isArray(node) ? node : [node], recurse, limit);
}
function find(test, nodes, recurse, limit) {
  const result = [];
  const nodeStack = [Array.isArray(nodes) ? nodes : [nodes]];
  const indexStack = [0];
  for (; ; ) {
    if (indexStack[0] >= nodeStack[0].length) {
      if (indexStack.length === 1) {
        return result;
      }
      nodeStack.shift();
      indexStack.shift();
      continue;
    }
    const elem = nodeStack[0][indexStack[0]++];
    if (test(elem)) {
      result.push(elem);
      if (--limit <= 0)
        return result;
    }
    if (recurse && hasChildren(elem) && elem.children.length > 0) {
      indexStack.unshift(0);
      nodeStack.unshift(elem.children);
    }
  }
}
function findOneChild(test, nodes) {
  return nodes.find(test);
}
function findOne(test, nodes, recurse = true) {
  const searchedNodes = Array.isArray(nodes) ? nodes : [nodes];
  for (let i = 0; i < searchedNodes.length; i++) {
    const node = searchedNodes[i];
    if (isTag2(node) && test(node)) {
      return node;
    }
    if (recurse && hasChildren(node) && node.children.length > 0) {
      const found = findOne(test, node.children, true);
      if (found)
        return found;
    }
  }
  return null;
}
function existsOne(test, nodes) {
  return (Array.isArray(nodes) ? nodes : [nodes]).some((node) => isTag2(node) && test(node) || hasChildren(node) && existsOne(test, node.children));
}
function findAll(test, nodes) {
  const result = [];
  const nodeStack = [Array.isArray(nodes) ? nodes : [nodes]];
  const indexStack = [0];
  for (; ; ) {
    if (indexStack[0] >= nodeStack[0].length) {
      if (nodeStack.length === 1) {
        return result;
      }
      nodeStack.shift();
      indexStack.shift();
      continue;
    }
    const elem = nodeStack[0][indexStack[0]++];
    if (isTag2(elem) && test(elem))
      result.push(elem);
    if (hasChildren(elem) && elem.children.length > 0) {
      indexStack.unshift(0);
      nodeStack.unshift(elem.children);
    }
  }
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/legacy.js
var Checks = {
  tag_name(name) {
    if (typeof name === "function") {
      return (elem) => isTag2(elem) && name(elem.name);
    } else if (name === "*") {
      return isTag2;
    }
    return (elem) => isTag2(elem) && elem.name === name;
  },
  tag_type(type) {
    if (typeof type === "function") {
      return (elem) => type(elem.type);
    }
    return (elem) => elem.type === type;
  },
  tag_contains(data) {
    if (typeof data === "function") {
      return (elem) => isText(elem) && data(elem.data);
    }
    return (elem) => isText(elem) && elem.data === data;
  }
};
function getAttribCheck(attrib, value) {
  if (typeof value === "function") {
    return (elem) => isTag2(elem) && value(elem.attribs[attrib]);
  }
  return (elem) => isTag2(elem) && elem.attribs[attrib] === value;
}
function combineFuncs(a, b) {
  return (elem) => a(elem) || b(elem);
}
function compileTest(options) {
  const funcs = Object.keys(options).map((key2) => {
    const value = options[key2];
    return Object.prototype.hasOwnProperty.call(Checks, key2) ? Checks[key2](value) : getAttribCheck(key2, value);
  });
  return funcs.length === 0 ? null : funcs.reduce(combineFuncs);
}
function testElement(options, node) {
  const test = compileTest(options);
  return test ? test(node) : true;
}
function getElements(options, nodes, recurse, limit = Infinity) {
  const test = compileTest(options);
  return test ? filter(test, nodes, recurse, limit) : [];
}
function getElementById(id, nodes, recurse = true) {
  if (!Array.isArray(nodes))
    nodes = [nodes];
  return findOne(getAttribCheck("id", id), nodes, recurse);
}
function getElementsByTagName(tagName19, nodes, recurse = true, limit = Infinity) {
  return filter(Checks["tag_name"](tagName19), nodes, recurse, limit);
}
function getElementsByClassName(className, nodes, recurse = true, limit = Infinity) {
  return filter(getAttribCheck("class", className), nodes, recurse, limit);
}
function getElementsByTagType(type, nodes, recurse = true, limit = Infinity) {
  return filter(Checks["tag_type"](type), nodes, recurse, limit);
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/helpers.js
function removeSubsets(nodes) {
  let idx = nodes.length;
  while (--idx >= 0) {
    const node = nodes[idx];
    if (idx > 0 && nodes.lastIndexOf(node, idx - 1) >= 0) {
      nodes.splice(idx, 1);
      continue;
    }
    for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
      if (nodes.includes(ancestor)) {
        nodes.splice(idx, 1);
        break;
      }
    }
  }
  return nodes;
}
var DocumentPosition;
(function(DocumentPosition2) {
  DocumentPosition2[DocumentPosition2["DISCONNECTED"] = 1] = "DISCONNECTED";
  DocumentPosition2[DocumentPosition2["PRECEDING"] = 2] = "PRECEDING";
  DocumentPosition2[DocumentPosition2["FOLLOWING"] = 4] = "FOLLOWING";
  DocumentPosition2[DocumentPosition2["CONTAINS"] = 8] = "CONTAINS";
  DocumentPosition2[DocumentPosition2["CONTAINED_BY"] = 16] = "CONTAINED_BY";
})(DocumentPosition || (DocumentPosition = {}));
function compareDocumentPosition(nodeA, nodeB) {
  const aParents = [];
  const bParents = [];
  if (nodeA === nodeB) {
    return 0;
  }
  let current = hasChildren(nodeA) ? nodeA : nodeA.parent;
  while (current) {
    aParents.unshift(current);
    current = current.parent;
  }
  current = hasChildren(nodeB) ? nodeB : nodeB.parent;
  while (current) {
    bParents.unshift(current);
    current = current.parent;
  }
  const maxIdx = Math.min(aParents.length, bParents.length);
  let idx = 0;
  while (idx < maxIdx && aParents[idx] === bParents[idx]) {
    idx++;
  }
  if (idx === 0) {
    return DocumentPosition.DISCONNECTED;
  }
  const sharedParent = aParents[idx - 1];
  const siblings = sharedParent.children;
  const aSibling = aParents[idx];
  const bSibling = bParents[idx];
  if (siblings.indexOf(aSibling) > siblings.indexOf(bSibling)) {
    if (sharedParent === nodeB) {
      return DocumentPosition.FOLLOWING | DocumentPosition.CONTAINED_BY;
    }
    return DocumentPosition.FOLLOWING;
  }
  if (sharedParent === nodeA) {
    return DocumentPosition.PRECEDING | DocumentPosition.CONTAINS;
  }
  return DocumentPosition.PRECEDING;
}
function uniqueSort(nodes) {
  nodes = nodes.filter((node, i, arr) => !arr.includes(node, i + 1));
  nodes.sort((a, b) => {
    const relative = compareDocumentPosition(a, b);
    if (relative & DocumentPosition.PRECEDING) {
      return -1;
    } else if (relative & DocumentPosition.FOLLOWING) {
      return 1;
    }
    return 0;
  });
  return nodes;
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/feeds.js
function getFeed(doc) {
  const feedRoot = getOneElement(isValidFeed, doc);
  return !feedRoot ? null : feedRoot.name === "feed" ? getAtomFeed(feedRoot) : getRssFeed(feedRoot);
}
function getAtomFeed(feedRoot) {
  var _a3;
  const childs = feedRoot.children;
  const feed = {
    type: "atom",
    items: getElementsByTagName("entry", childs).map((item) => {
      var _a4;
      const { children } = item;
      const entry = { media: getMediaElements(children) };
      addConditionally(entry, "id", "id", children);
      addConditionally(entry, "title", "title", children);
      const href2 = (_a4 = getOneElement("link", children)) === null || _a4 === void 0 ? void 0 : _a4.attribs["href"];
      if (href2) {
        entry.link = href2;
      }
      const description = fetch2("summary", children) || fetch2("content", children);
      if (description) {
        entry.description = description;
      }
      const pubDate = fetch2("updated", children);
      if (pubDate) {
        entry.pubDate = new Date(pubDate);
      }
      return entry;
    })
  };
  addConditionally(feed, "id", "id", childs);
  addConditionally(feed, "title", "title", childs);
  const href = (_a3 = getOneElement("link", childs)) === null || _a3 === void 0 ? void 0 : _a3.attribs["href"];
  if (href) {
    feed.link = href;
  }
  addConditionally(feed, "description", "subtitle", childs);
  const updated = fetch2("updated", childs);
  if (updated) {
    feed.updated = new Date(updated);
  }
  addConditionally(feed, "author", "email", childs, true);
  return feed;
}
function getRssFeed(feedRoot) {
  var _a3, _b;
  const childs = (_b = (_a3 = getOneElement("channel", feedRoot.children)) === null || _a3 === void 0 ? void 0 : _a3.children) !== null && _b !== void 0 ? _b : [];
  const feed = {
    type: feedRoot.name.substr(0, 3),
    id: "",
    items: getElementsByTagName("item", feedRoot.children).map((item) => {
      const { children } = item;
      const entry = { media: getMediaElements(children) };
      addConditionally(entry, "id", "guid", children);
      addConditionally(entry, "title", "title", children);
      addConditionally(entry, "link", "link", children);
      addConditionally(entry, "description", "description", children);
      const pubDate = fetch2("pubDate", children) || fetch2("dc:date", children);
      if (pubDate)
        entry.pubDate = new Date(pubDate);
      return entry;
    })
  };
  addConditionally(feed, "title", "title", childs);
  addConditionally(feed, "link", "link", childs);
  addConditionally(feed, "description", "description", childs);
  const updated = fetch2("lastBuildDate", childs);
  if (updated) {
    feed.updated = new Date(updated);
  }
  addConditionally(feed, "author", "managingEditor", childs, true);
  return feed;
}
var MEDIA_KEYS_STRING = ["url", "type", "lang"];
var MEDIA_KEYS_INT = [
  "fileSize",
  "bitrate",
  "framerate",
  "samplingrate",
  "channels",
  "duration",
  "height",
  "width"
];
function getMediaElements(where) {
  return getElementsByTagName("media:content", where).map((elem) => {
    const { attribs } = elem;
    const media = {
      medium: attribs["medium"],
      isDefault: !!attribs["isDefault"]
    };
    for (const attrib of MEDIA_KEYS_STRING) {
      if (attribs[attrib]) {
        media[attrib] = attribs[attrib];
      }
    }
    for (const attrib of MEDIA_KEYS_INT) {
      if (attribs[attrib]) {
        media[attrib] = parseInt(attribs[attrib], 10);
      }
    }
    if (attribs["expression"]) {
      media.expression = attribs["expression"];
    }
    return media;
  });
}
function getOneElement(tagName19, node) {
  return getElementsByTagName(tagName19, node, true, 1)[0];
}
function fetch2(tagName19, where, recurse = false) {
  return textContent(getElementsByTagName(tagName19, where, recurse, 1)).trim();
}
function addConditionally(obj, prop2, tagName19, where, recurse = false) {
  const val = fetch2(tagName19, where, recurse);
  if (val)
    obj[prop2] = val;
}
function isValidFeed(value) {
  return value === "rss" || value === "feed" || value === "rdf:RDF";
}

// node_modules/.pnpm/htmlparser2@10.1.0/node_modules/htmlparser2/dist/esm/index.js
function parseDocument(data, options) {
  const handler4 = new DomHandler(void 0, options);
  new Parser(handler4, options).end(data);
  return handler4.root;
}
function parseDOM(data, options) {
  return parseDocument(data, options).children;
}
function createDocumentStream(callback, options, elementCallback) {
  const handler4 = new DomHandler((error) => callback(error, handler4.root), options, elementCallback);
  return new Parser(handler4, options);
}
function createDomStream(callback, options, elementCallback) {
  const handler4 = new DomHandler(callback, options, elementCallback);
  return new Parser(handler4, options);
}
var parseFeedDefaultOptions = { xmlMode: true };
function parseFeed(feed, options = parseFeedDefaultOptions) {
  return getFeed(parseDOM(feed, options));
}

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/constants.js
var NODE_END = -1;
var ELEMENT_NODE = 1;
var ATTRIBUTE_NODE = 2;
var TEXT_NODE = 3;
var CDATA_SECTION_NODE = 4;
var COMMENT_NODE = 8;
var DOCUMENT_NODE = 9;
var DOCUMENT_TYPE_NODE = 10;
var DOCUMENT_FRAGMENT_NODE = 11;
var BLOCK_ELEMENTS = /* @__PURE__ */ new Set(["ARTICLE", "ASIDE", "BLOCKQUOTE", "BODY", "BR", "BUTTON", "CANVAS", "CAPTION", "COL", "COLGROUP", "DD", "DIV", "DL", "DT", "EMBED", "FIELDSET", "FIGCAPTION", "FIGURE", "FOOTER", "FORM", "H1", "H2", "H3", "H4", "H5", "H6", "LI", "UL", "OL", "P"]);
var SHOW_ALL = -1;
var SHOW_ELEMENT = 1;
var SHOW_TEXT = 4;
var SHOW_CDATA_SECTION = 8;
var SHOW_COMMENT = 128;
var DOCUMENT_POSITION_DISCONNECTED = 1;
var DOCUMENT_POSITION_PRECEDING = 2;
var DOCUMENT_POSITION_FOLLOWING = 4;
var DOCUMENT_POSITION_CONTAINS = 8;
var DOCUMENT_POSITION_CONTAINED_BY = 16;
var DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC = 32;
var SVG_NAMESPACE = "http://www.w3.org/2000/svg";

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/object.js
var {
  assign,
  create,
  defineProperties,
  entries,
  getOwnPropertyDescriptors,
  keys,
  setPrototypeOf
} = Object;

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/utils.js
var $String = String;
var getEnd = (node) => node.nodeType === ELEMENT_NODE ? node[END] : node;
var ignoreCase = ({ ownerDocument }) => ownerDocument[MIME].ignoreCase;
var knownAdjacent = (prev, next) => {
  prev[NEXT] = next;
  next[PREV] = prev;
};
var knownBoundaries = (prev, current, next) => {
  knownAdjacent(prev, current);
  knownAdjacent(getEnd(current), next);
};
var knownSegment = (prev, start, end, next) => {
  knownAdjacent(prev, start);
  knownAdjacent(getEnd(end), next);
};
var knownSiblings = (prev, current, next) => {
  knownAdjacent(prev, current);
  knownAdjacent(current, next);
};
var localCase = ({ localName, ownerDocument }) => {
  return ownerDocument[MIME].ignoreCase ? localName.toUpperCase() : localName;
};
var setAdjacent = (prev, next) => {
  if (prev)
    prev[NEXT] = next;
  if (next)
    next[PREV] = prev;
};
var htmlToFragment = (ownerDocument, html) => {
  const fragment = ownerDocument.createDocumentFragment();
  const elem = ownerDocument.createElement("");
  elem.innerHTML = html;
  const { firstChild, lastChild } = elem;
  if (firstChild) {
    knownSegment(fragment, firstChild, lastChild, fragment[END]);
    let child = firstChild;
    do {
      child.parentNode = fragment;
    } while (child !== lastChild && (child = getEnd(child)[NEXT]));
  }
  return fragment;
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/shadow-roots.js
var shadowRoots = /* @__PURE__ */ new WeakMap();

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/custom-element-registry.js
var reactive = false;
var Classes = /* @__PURE__ */ new WeakMap();
var customElements = /* @__PURE__ */ new WeakMap();
var attributeChangedCallback = (element, attributeName, oldValue, newValue) => {
  if (reactive && customElements.has(element) && element.attributeChangedCallback && element.constructor.observedAttributes.includes(attributeName)) {
    element.attributeChangedCallback(attributeName, oldValue, newValue);
  }
};
var createTrigger = (method, isConnected2) => (element) => {
  if (customElements.has(element)) {
    const info = customElements.get(element);
    if (info.connected !== isConnected2 && element.isConnected === isConnected2) {
      info.connected = isConnected2;
      if (method in element)
        element[method]();
    }
  }
};
var triggerConnected = createTrigger("connectedCallback", true);
var connectedCallback = (element) => {
  if (reactive) {
    triggerConnected(element);
    if (shadowRoots.has(element))
      element = shadowRoots.get(element).shadowRoot;
    let { [NEXT]: next, [END]: end } = element;
    while (next !== end) {
      if (next.nodeType === ELEMENT_NODE)
        triggerConnected(next);
      next = next[NEXT];
    }
  }
};
var triggerDisconnected = createTrigger("disconnectedCallback", false);
var disconnectedCallback = (element) => {
  if (reactive) {
    triggerDisconnected(element);
    if (shadowRoots.has(element))
      element = shadowRoots.get(element).shadowRoot;
    let { [NEXT]: next, [END]: end } = element;
    while (next !== end) {
      if (next.nodeType === ELEMENT_NODE)
        triggerDisconnected(next);
      next = next[NEXT];
    }
  }
};
var CustomElementRegistry = class {
  /**
   * @param {Document} ownerDocument
   */
  constructor(ownerDocument) {
    this.ownerDocument = ownerDocument;
    this.registry = /* @__PURE__ */ new Map();
    this.waiting = /* @__PURE__ */ new Map();
    this.active = false;
  }
  /**
   * @param {string} localName the custom element definition name
   * @param {Function} Class the custom element **Class** definition
   * @param {object?} options the optional object with an `extends` property
   */
  define(localName, Class, options = {}) {
    const { ownerDocument, registry, waiting } = this;
    if (registry.has(localName))
      throw new Error("unable to redefine " + localName);
    if (Classes.has(Class))
      throw new Error("unable to redefine the same class: " + Class);
    this.active = reactive = true;
    const { extends: extend } = options;
    Classes.set(Class, {
      ownerDocument,
      options: { is: extend ? localName : "" },
      localName: extend || localName
    });
    const check = extend ? (element) => {
      return element.localName === extend && element.getAttribute("is") === localName;
    } : (element) => element.localName === localName;
    registry.set(localName, { Class, check });
    if (waiting.has(localName)) {
      for (const resolve of waiting.get(localName))
        resolve(Class);
      waiting.delete(localName);
    }
    ownerDocument.querySelectorAll(
      extend ? `${extend}[is="${localName}"]` : localName
    ).forEach(this.upgrade, this);
  }
  /**
   * @param {Element} element
   */
  upgrade(element) {
    if (customElements.has(element))
      return;
    const { ownerDocument, registry } = this;
    const ce = element.getAttribute("is") || element.localName;
    if (registry.has(ce)) {
      const { Class, check } = registry.get(ce);
      if (check(element)) {
        const { attributes: attributes2, isConnected: isConnected2 } = element;
        for (const attr of attributes2)
          element.removeAttributeNode(attr);
        const values = entries(element);
        for (const [key2] of values)
          delete element[key2];
        setPrototypeOf(element, Class.prototype);
        ownerDocument[UPGRADE] = { element, values };
        new Class(ownerDocument, ce);
        customElements.set(element, { connected: isConnected2 });
        for (const attr of attributes2)
          element.setAttributeNode(attr);
        if (isConnected2 && element.connectedCallback)
          element.connectedCallback();
      }
    }
  }
  /**
   * @param {string} localName the custom element definition name
   */
  whenDefined(localName) {
    const { registry, waiting } = this;
    return new Promise((resolve) => {
      if (registry.has(localName))
        resolve(registry.get(localName).Class);
      else {
        if (!waiting.has(localName))
          waiting.set(localName, []);
        waiting.get(localName).push(resolve);
      }
    });
  }
  /**
   * @param {string} localName the custom element definition name
   * @returns {Function?} the custom element **Class**, if any
   */
  get(localName) {
    const info = this.registry.get(localName);
    return info && info.Class;
  }
  /**
   * @param {Function} Class **Class** of custom element
   * @returns {string?} found tag name or null
   */
  getName(Class) {
    if (Classes.has(Class)) {
      const { localName } = Classes.get(Class);
      return localName;
    }
    return null;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/parse-from-string.js
var { Parser: Parser2 } = esm_exports3;
var notParsing = true;
var append2 = (self, node, active) => {
  const end = self[END];
  node.parentNode = self;
  knownBoundaries(end[PREV], node, end);
  if (active && node.nodeType === ELEMENT_NODE)
    connectedCallback(node);
  return node;
};
var attribute = (element, end, attribute2, value, active) => {
  attribute2[VALUE] = value;
  attribute2.ownerElement = element;
  knownSiblings(end[PREV], attribute2, end);
  if (attribute2.name === "class")
    element.className = value;
  if (active)
    attributeChangedCallback(element, attribute2.name, null, value);
};
var parseFromString = (document2, isHTML, markupLanguage) => {
  const { active, registry } = document2[CUSTOM_ELEMENTS];
  let node = document2;
  let ownerSVGElement = null;
  let parsingCData = false;
  notParsing = false;
  const content = new Parser2({
    // <!DOCTYPE ...>
    onprocessinginstruction(name, data) {
      if (name.toLowerCase() === "!doctype")
        document2.doctype = data.slice(name.length).trim();
    },
    // <tagName>
    onopentag(name, attributes2) {
      let create3 = true;
      if (isHTML) {
        if (ownerSVGElement) {
          node = append2(node, document2.createElementNS(SVG_NAMESPACE, name), active);
          node.ownerSVGElement = ownerSVGElement;
          create3 = false;
        } else if (name === "svg" || name === "SVG") {
          ownerSVGElement = document2.createElementNS(SVG_NAMESPACE, name);
          node = append2(node, ownerSVGElement, active);
          create3 = false;
        } else if (active) {
          const ce = name.includes("-") ? name : attributes2.is || "";
          if (ce && registry.has(ce)) {
            const { Class } = registry.get(ce);
            node = append2(node, new Class(), active);
            delete attributes2.is;
            create3 = false;
          }
        }
      }
      if (create3)
        node = append2(node, document2.createElement(name), false);
      let end = node[END];
      for (const name2 of keys(attributes2))
        attribute(node, end, document2.createAttribute(name2), attributes2[name2], active);
    },
    // #text, #comment
    oncomment(data) {
      append2(node, document2.createComment(data), active);
    },
    ontext(text3) {
      if (parsingCData) {
        append2(node, document2.createCDATASection(text3), active);
      } else {
        append2(node, document2.createTextNode(text3), active);
      }
    },
    // #cdata
    oncdatastart() {
      parsingCData = true;
    },
    oncdataend() {
      parsingCData = false;
    },
    // </tagName>
    onclosetag() {
      if (isHTML && node === ownerSVGElement)
        ownerSVGElement = null;
      node = node.parentNode;
    }
  }, {
    lowerCaseAttributeNames: false,
    decodeEntities: true,
    xmlMode: !isHTML
  });
  content.write(markupLanguage);
  content.end();
  notParsing = true;
  return document2;
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/register-html-class.js
var htmlClasses = /* @__PURE__ */ new Map();
var registerHTMLClass = (names, Class) => {
  for (const name of [].concat(names)) {
    htmlClasses.set(name, Class);
    htmlClasses.set(name.toUpperCase(), Class);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/jsdon.js
var loopSegment = ({ [NEXT]: next, [END]: end }, json) => {
  while (next !== end) {
    switch (next.nodeType) {
      case ATTRIBUTE_NODE:
        attrAsJSON(next, json);
        break;
      case TEXT_NODE:
      case COMMENT_NODE:
      case CDATA_SECTION_NODE:
        characterDataAsJSON(next, json);
        break;
      case ELEMENT_NODE:
        elementAsJSON(next, json);
        next = getEnd(next);
        break;
      case DOCUMENT_TYPE_NODE:
        documentTypeAsJSON(next, json);
        break;
    }
    next = next[NEXT];
  }
  const last = json.length - 1;
  const value = json[last];
  if (typeof value === "number" && value < 0)
    json[last] += NODE_END;
  else
    json.push(NODE_END);
};
var attrAsJSON = (attr, json) => {
  json.push(ATTRIBUTE_NODE, attr.name);
  const value = attr[VALUE].trim();
  if (value)
    json.push(value);
};
var characterDataAsJSON = (node, json) => {
  const value = node[VALUE];
  if (value.trim())
    json.push(node.nodeType, value);
};
var nonElementAsJSON = (node, json) => {
  json.push(node.nodeType);
  loopSegment(node, json);
};
var documentTypeAsJSON = ({ name, publicId, systemId }, json) => {
  json.push(DOCUMENT_TYPE_NODE, name);
  if (publicId)
    json.push(publicId);
  if (systemId)
    json.push(systemId);
};
var elementAsJSON = (element, json) => {
  json.push(ELEMENT_NODE, element.localName);
  loopSegment(element, json);
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/mutation-observer.js
var createRecord = (type, target, element, addedNodes, removedNodes, attributeName, oldValue) => ({
  type,
  target,
  addedNodes,
  removedNodes,
  attributeName,
  oldValue,
  previousSibling: element?.previousSibling || null,
  nextSibling: element?.nextSibling || null
});
var queueAttribute = (observer, target, attributeName, attributeFilter, attributeOldValue, oldValue) => {
  if (!attributeFilter || attributeFilter.includes(attributeName)) {
    const { callback, records: records2, scheduled } = observer;
    records2.push(createRecord(
      "attributes",
      target,
      null,
      [],
      [],
      attributeName,
      attributeOldValue ? oldValue : void 0
    ));
    if (!scheduled) {
      observer.scheduled = true;
      Promise.resolve().then(() => {
        observer.scheduled = false;
        callback(records2.splice(0), observer);
      });
    }
  }
};
var attributeChangedCallback2 = (element, attributeName, oldValue) => {
  const { ownerDocument } = element;
  const { active, observers } = ownerDocument[MUTATION_OBSERVER];
  if (active) {
    for (const observer of observers) {
      for (const [
        target,
        {
          childList,
          subtree,
          attributes: attributes2,
          attributeFilter,
          attributeOldValue
        }
      ] of observer.nodes) {
        if (childList) {
          if (subtree && (target === ownerDocument || target.contains(element)) || !subtree && target.children.includes(element)) {
            queueAttribute(
              observer,
              element,
              attributeName,
              attributeFilter,
              attributeOldValue,
              oldValue
            );
            break;
          }
        } else if (attributes2 && target === element) {
          queueAttribute(
            observer,
            element,
            attributeName,
            attributeFilter,
            attributeOldValue,
            oldValue
          );
          break;
        }
      }
    }
  }
};
var moCallback = (element, parentNode) => {
  const { ownerDocument } = element;
  const { active, observers } = ownerDocument[MUTATION_OBSERVER];
  if (active) {
    for (const observer of observers) {
      for (const [target, { subtree, childList, characterData }] of observer.nodes) {
        if (childList) {
          if (parentNode && (target === parentNode || /* c8 ignore next */
          subtree && target.contains(parentNode)) || !parentNode && (subtree && (target === ownerDocument || /* c8 ignore next */
          target.contains(element)) || !subtree && target[characterData ? "childNodes" : "children"].includes(element))) {
            const { callback, records: records2, scheduled } = observer;
            records2.push(createRecord(
              "childList",
              target,
              element,
              parentNode ? [] : [element],
              parentNode ? [element] : []
            ));
            if (!scheduled) {
              observer.scheduled = true;
              Promise.resolve().then(() => {
                observer.scheduled = false;
                callback(records2.splice(0), observer);
              });
            }
            break;
          }
        }
      }
    }
  }
};
var MutationObserverClass = class {
  constructor(ownerDocument) {
    const observers = /* @__PURE__ */ new Set();
    this.observers = observers;
    this.active = false;
    this.class = class MutationObserver {
      constructor(callback) {
        this.callback = callback;
        this.nodes = /* @__PURE__ */ new Map();
        this.records = [];
        this.scheduled = false;
      }
      disconnect() {
        this.records.splice(0);
        this.nodes.clear();
        observers.delete(this);
        ownerDocument[MUTATION_OBSERVER].active = !!observers.size;
      }
      /**
       * @param {Element} target
       * @param {MutationObserverInit} options
       */
      observe(target, options = {
        subtree: false,
        childList: false,
        attributes: false,
        attributeFilter: null,
        attributeOldValue: false,
        characterData: false
        // TODO: not implemented yet
        // characterDataOldValue: false
      }) {
        if ("attributeOldValue" in options || "attributeFilter" in options)
          options.attributes = true;
        options.childList = !!options.childList;
        options.subtree = !!options.subtree;
        this.nodes.set(target, options);
        observers.add(this);
        ownerDocument[MUTATION_OBSERVER].active = true;
      }
      /**
       * @returns {MutationRecord[]}
       */
      takeRecords() {
        return this.records.splice(0);
      }
    };
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/attributes.js
var emptyAttributes = /* @__PURE__ */ new Set([
  "allowfullscreen",
  "allowpaymentrequest",
  "async",
  "autofocus",
  "autoplay",
  "checked",
  "class",
  "contenteditable",
  "controls",
  "default",
  "defer",
  "disabled",
  "draggable",
  "formnovalidate",
  "hidden",
  "id",
  "ismap",
  "itemscope",
  "loop",
  "multiple",
  "muted",
  "nomodule",
  "novalidate",
  "open",
  "playsinline",
  "readonly",
  "required",
  "reversed",
  "selected",
  "style",
  "truespeed"
]);
var setAttribute = (element, attribute2) => {
  const { [VALUE]: value, name } = attribute2;
  attribute2.ownerElement = element;
  knownSiblings(element, attribute2, element[NEXT]);
  if (name === "class")
    element.className = value;
  attributeChangedCallback2(element, name, null);
  attributeChangedCallback(element, name, null, value);
};
var removeAttribute = (element, attribute2) => {
  const { [VALUE]: value, name } = attribute2;
  knownAdjacent(attribute2[PREV], attribute2[NEXT]);
  attribute2.ownerElement = attribute2[PREV] = attribute2[NEXT] = null;
  if (name === "class")
    element[CLASS_LIST] = null;
  attributeChangedCallback2(element, name, value);
  attributeChangedCallback(element, name, value, null);
};
var booleanAttribute = {
  get(element, name) {
    return element.hasAttribute(name);
  },
  set(element, name, value) {
    if (value)
      element.setAttribute(name, "");
    else
      element.removeAttribute(name);
  }
};
var numericAttribute = {
  get(element, name) {
    return parseFloat(element.getAttribute(name) || 0);
  },
  set(element, name, value) {
    element.setAttribute(name, value);
  }
};
var stringAttribute = {
  get(element, name) {
    return element.getAttribute(name) || "";
  },
  set(element, name, value) {
    element.setAttribute(name, value);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/event-target.js
var wm = /* @__PURE__ */ new WeakMap();
function dispatch(event, listener) {
  if (typeof listener === "function")
    listener.call(event.target, event);
  else
    listener.handleEvent(event);
  return event._stopImmediatePropagationFlag;
}
function invokeListeners({ currentTarget, target }) {
  const map = wm.get(currentTarget);
  if (map && map.has(this.type)) {
    const listeners = map.get(this.type);
    if (currentTarget === target) {
      this.eventPhase = this.AT_TARGET;
    } else {
      this.eventPhase = this.BUBBLING_PHASE;
    }
    this.currentTarget = currentTarget;
    this.target = target;
    for (const [listener, options] of listeners) {
      if (options && options.once)
        listeners.delete(listener);
      if (dispatch(this, listener))
        break;
    }
    delete this.currentTarget;
    delete this.target;
    return this.cancelBubble;
  }
}
var DOMEventTarget = class {
  constructor() {
    wm.set(this, /* @__PURE__ */ new Map());
  }
  /**
   * @protected
   */
  _getParent() {
    return null;
  }
  addEventListener(type, listener, options) {
    const map = wm.get(this);
    if (!map.has(type))
      map.set(type, /* @__PURE__ */ new Map());
    map.get(type).set(listener, options);
  }
  removeEventListener(type, listener) {
    const map = wm.get(this);
    if (map.has(type)) {
      const listeners = map.get(type);
      if (listeners.delete(listener) && !listeners.size)
        map.delete(type);
    }
  }
  dispatchEvent(event) {
    let node = this;
    event.eventPhase = event.CAPTURING_PHASE;
    while (node) {
      if (node.dispatchEvent)
        event._path.push({ currentTarget: node, target: this });
      node = event.bubbles && node._getParent && node._getParent();
    }
    event._path.some(invokeListeners, event);
    event._path = [];
    event.eventPhase = event.NONE;
    return !event.defaultPrevented;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/node-list.js
var NodeList = class extends Array {
  item(i) {
    return i < this.length ? this[i] : null;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/node.js
var getParentNodeCount = ({ parentNode }) => {
  let count = 0;
  while (parentNode) {
    count++;
    parentNode = parentNode.parentNode;
  }
  return count;
};
var Node2 = class extends DOMEventTarget {
  static get ELEMENT_NODE() {
    return ELEMENT_NODE;
  }
  static get ATTRIBUTE_NODE() {
    return ATTRIBUTE_NODE;
  }
  static get TEXT_NODE() {
    return TEXT_NODE;
  }
  static get CDATA_SECTION_NODE() {
    return CDATA_SECTION_NODE;
  }
  static get COMMENT_NODE() {
    return COMMENT_NODE;
  }
  static get DOCUMENT_NODE() {
    return DOCUMENT_NODE;
  }
  static get DOCUMENT_FRAGMENT_NODE() {
    return DOCUMENT_FRAGMENT_NODE;
  }
  static get DOCUMENT_TYPE_NODE() {
    return DOCUMENT_TYPE_NODE;
  }
  constructor(ownerDocument, localName, nodeType) {
    super();
    this.ownerDocument = ownerDocument;
    this.localName = localName;
    this.nodeType = nodeType;
    this.parentNode = null;
    this[NEXT] = null;
    this[PREV] = null;
  }
  get ELEMENT_NODE() {
    return ELEMENT_NODE;
  }
  get ATTRIBUTE_NODE() {
    return ATTRIBUTE_NODE;
  }
  get TEXT_NODE() {
    return TEXT_NODE;
  }
  get CDATA_SECTION_NODE() {
    return CDATA_SECTION_NODE;
  }
  get COMMENT_NODE() {
    return COMMENT_NODE;
  }
  get DOCUMENT_NODE() {
    return DOCUMENT_NODE;
  }
  get DOCUMENT_FRAGMENT_NODE() {
    return DOCUMENT_FRAGMENT_NODE;
  }
  get DOCUMENT_TYPE_NODE() {
    return DOCUMENT_TYPE_NODE;
  }
  get baseURI() {
    const ownerDocument = this.nodeType === DOCUMENT_NODE ? this : this.ownerDocument;
    if (ownerDocument) {
      const base = ownerDocument.querySelector("base");
      if (base)
        return base.getAttribute("href");
      const { location: location2 } = ownerDocument.defaultView;
      if (location2)
        return location2.href;
    }
    return null;
  }
  /* c8 ignore start */
  // mixin: node
  get isConnected() {
    return false;
  }
  get nodeName() {
    return this.localName;
  }
  get parentElement() {
    return null;
  }
  get previousSibling() {
    return null;
  }
  get previousElementSibling() {
    return null;
  }
  get nextSibling() {
    return null;
  }
  get nextElementSibling() {
    return null;
  }
  get childNodes() {
    return new NodeList();
  }
  get firstChild() {
    return null;
  }
  get lastChild() {
    return null;
  }
  // default values
  get nodeValue() {
    return null;
  }
  set nodeValue(value) {
  }
  get textContent() {
    return null;
  }
  set textContent(value) {
  }
  normalize() {
  }
  cloneNode() {
    return null;
  }
  contains() {
    return false;
  }
  /**
   * Inserts a node before a reference node as a child of this parent node.
   * @param {Node} newNode The node to be inserted.
   * @param {Node} referenceNode The node before which newNode is inserted. If this is null, then newNode is inserted at the end of node's child nodes.
   * @returns The added child
   */
  // eslint-disable-next-line no-unused-vars
  insertBefore(newNode, referenceNode) {
    return newNode;
  }
  /**
   * Adds a node to the end of the list of children of this node.
   * @param {Node} child The node to append to the given parent node.
   * @returns The appended child.
   */
  appendChild(child) {
    return child;
  }
  /**
   * Replaces a child node within this node
   * @param {Node} newChild The new node to replace oldChild.
   * @param {Node} oldChild The child to be replaced.
   * @returns The replaced Node. This is the same node as oldChild.
   */
  replaceChild(newChild, oldChild) {
    return oldChild;
  }
  /**
   * Removes a child node from the DOM.
   * @param {Node} child A Node that is the child node to be removed from the DOM.
   * @returns The removed node.
   */
  removeChild(child) {
    return child;
  }
  toString() {
    return "";
  }
  /* c8 ignore stop */
  hasChildNodes() {
    return !!this.lastChild;
  }
  isSameNode(node) {
    return this === node;
  }
  // TODO: attributes?
  compareDocumentPosition(target) {
    let result = 0;
    if (this !== target) {
      let self = getParentNodeCount(this);
      let other = getParentNodeCount(target);
      if (self < other) {
        result += DOCUMENT_POSITION_FOLLOWING;
        if (this.contains(target))
          result += DOCUMENT_POSITION_CONTAINED_BY;
      } else if (other < self) {
        result += DOCUMENT_POSITION_PRECEDING;
        if (target.contains(this))
          result += DOCUMENT_POSITION_CONTAINS;
      } else if (self && other) {
        const { childNodes } = this.parentNode;
        if (childNodes.indexOf(this) < childNodes.indexOf(target))
          result += DOCUMENT_POSITION_FOLLOWING;
        else
          result += DOCUMENT_POSITION_PRECEDING;
      }
      if (!self || !other) {
        result += DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
        result += DOCUMENT_POSITION_DISCONNECTED;
      }
    }
    return result;
  }
  isEqualNode(node) {
    if (this === node)
      return true;
    if (this.nodeType === node.nodeType) {
      switch (this.nodeType) {
        case DOCUMENT_NODE:
        case DOCUMENT_FRAGMENT_NODE: {
          const aNodes = this.childNodes;
          const bNodes = node.childNodes;
          return aNodes.length === bNodes.length && aNodes.every((node2, i) => node2.isEqualNode(bNodes[i]));
        }
      }
      return this.toString() === node.toString();
    }
    return false;
  }
  /**
   * @protected
   */
  _getParent() {
    return this.parentNode;
  }
  /**
   * Calling it on an element inside a standard web page will return an HTMLDocument object representing the entire page (or <iframe>).
   * Calling it on an element inside a shadow DOM will return the associated ShadowRoot.
   * @return {ShadowRoot | HTMLDocument}
   */
  getRootNode() {
    let root = this;
    while (root.parentNode)
      root = root.parentNode;
    return root;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/text-escaper.js
var { replace } = "";
var ca = /[<>&\xA0]/g;
var esca = {
  "\xA0": "&#160;",
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;"
};
var pe = (m) => esca[m];
var escape2 = (es) => replace.call(es, ca, pe);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/attr.js
var QUOTE = /"/g;
var Attr = class _Attr extends Node2 {
  constructor(ownerDocument, name, value = "") {
    super(ownerDocument, name, ATTRIBUTE_NODE);
    this.ownerElement = null;
    this.name = $String(name);
    this[VALUE] = $String(value);
    this[CHANGED] = false;
  }
  get value() {
    return this[VALUE];
  }
  set value(newValue) {
    const { [VALUE]: oldValue, name, ownerElement } = this;
    this[VALUE] = $String(newValue);
    this[CHANGED] = true;
    if (ownerElement) {
      attributeChangedCallback2(ownerElement, name, oldValue);
      attributeChangedCallback(ownerElement, name, oldValue, this[VALUE]);
    }
  }
  cloneNode() {
    const { ownerDocument, name, [VALUE]: value } = this;
    return new _Attr(ownerDocument, name, value);
  }
  toString() {
    const { name, [VALUE]: value } = this;
    if (emptyAttributes.has(name) && !value) {
      return ignoreCase(this) ? name : `${name}=""`;
    }
    const escapedValue = (ignoreCase(this) ? value : escape2(value)).replace(QUOTE, "&quot;");
    return `${name}="${escapedValue}"`;
  }
  toJSON() {
    const json = [];
    attrAsJSON(this, json);
    return json;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/node.js
var isConnected = ({ ownerDocument, parentNode }) => {
  while (parentNode) {
    if (parentNode === ownerDocument)
      return true;
    parentNode = parentNode.parentNode || parentNode.host;
  }
  return false;
};
var parentElement = ({ parentNode }) => {
  if (parentNode) {
    switch (parentNode.nodeType) {
      case DOCUMENT_NODE:
      case DOCUMENT_FRAGMENT_NODE:
        return null;
    }
  }
  return parentNode;
};
var previousSibling = ({ [PREV]: prev }) => {
  switch (prev ? prev.nodeType : 0) {
    case NODE_END:
      return prev[START];
    case TEXT_NODE:
    case COMMENT_NODE:
    case CDATA_SECTION_NODE:
      return prev;
  }
  return null;
};
var nextSibling = (node) => {
  const next = getEnd(node)[NEXT];
  return next && (next.nodeType === NODE_END ? null : next);
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/mixin/non-document-type-child-node.js
var nextElementSibling2 = (node) => {
  let next = nextSibling(node);
  while (next && next.nodeType !== ELEMENT_NODE)
    next = nextSibling(next);
  return next;
};
var previousElementSibling = (node) => {
  let prev = previousSibling(node);
  while (prev && prev.nodeType !== ELEMENT_NODE)
    prev = previousSibling(prev);
  return prev;
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/mixin/child-node.js
var asFragment = (ownerDocument, nodes) => {
  const fragment = ownerDocument.createDocumentFragment();
  fragment.append(...nodes);
  return fragment;
};
var before = (node, nodes) => {
  const { ownerDocument, parentNode } = node;
  if (parentNode)
    parentNode.insertBefore(
      asFragment(ownerDocument, nodes),
      node
    );
};
var after = (node, nodes) => {
  const { ownerDocument, parentNode } = node;
  if (parentNode)
    parentNode.insertBefore(
      asFragment(ownerDocument, nodes),
      getEnd(node)[NEXT]
    );
};
var replaceWith = (node, nodes) => {
  const { ownerDocument, parentNode } = node;
  if (parentNode) {
    if (nodes.includes(node))
      replaceWith(node, [node = node.cloneNode()]);
    parentNode.insertBefore(
      asFragment(ownerDocument, nodes),
      node
    );
    node.remove();
  }
};
var remove = (prev, current, next) => {
  const { parentNode, nodeType } = current;
  if (prev || next) {
    setAdjacent(prev, next);
    current[PREV] = null;
    getEnd(current)[NEXT] = null;
  }
  if (parentNode) {
    current.parentNode = null;
    moCallback(current, parentNode);
    if (nodeType === ELEMENT_NODE)
      disconnectedCallback(current);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/character-data.js
var CharacterData = class extends Node2 {
  constructor(ownerDocument, localName, nodeType, data) {
    super(ownerDocument, localName, nodeType);
    this[VALUE] = $String(data);
  }
  // <Mixins>
  get isConnected() {
    return isConnected(this);
  }
  get parentElement() {
    return parentElement(this);
  }
  get previousSibling() {
    return previousSibling(this);
  }
  get nextSibling() {
    return nextSibling(this);
  }
  get previousElementSibling() {
    return previousElementSibling(this);
  }
  get nextElementSibling() {
    return nextElementSibling2(this);
  }
  before(...nodes) {
    before(this, nodes);
  }
  after(...nodes) {
    after(this, nodes);
  }
  replaceWith(...nodes) {
    replaceWith(this, nodes);
  }
  remove() {
    remove(this[PREV], this, this[NEXT]);
  }
  // </Mixins>
  // CharacterData only
  /* c8 ignore start */
  get data() {
    return this[VALUE];
  }
  set data(value) {
    this[VALUE] = $String(value);
    moCallback(this, this.parentNode);
  }
  get nodeValue() {
    return this.data;
  }
  set nodeValue(value) {
    this.data = value;
  }
  get textContent() {
    return this.data;
  }
  set textContent(value) {
    this.data = value;
  }
  get length() {
    return this.data.length;
  }
  substringData(offset, count) {
    return this.data.substr(offset, count);
  }
  appendData(data) {
    this.data += data;
  }
  insertData(offset, data) {
    const { data: t } = this;
    this.data = t.slice(0, offset) + data + t.slice(offset);
  }
  deleteData(offset, count) {
    const { data: t } = this;
    this.data = t.slice(0, offset) + t.slice(offset + count);
  }
  replaceData(offset, count, data) {
    const { data: t } = this;
    this.data = t.slice(0, offset) + data + t.slice(offset + count);
  }
  /* c8 ignore stop */
  toJSON() {
    const json = [];
    characterDataAsJSON(this, json);
    return json;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/cdata-section.js
var CDATASection = class _CDATASection extends CharacterData {
  constructor(ownerDocument, data = "") {
    super(ownerDocument, "#cdatasection", CDATA_SECTION_NODE, data);
  }
  cloneNode() {
    const { ownerDocument, [VALUE]: data } = this;
    return new _CDATASection(ownerDocument, data);
  }
  toString() {
    return `<![CDATA[${this[VALUE]}]]>`;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/comment.js
var Comment3 = class _Comment extends CharacterData {
  constructor(ownerDocument, data = "") {
    super(ownerDocument, "#comment", COMMENT_NODE, data);
  }
  cloneNode() {
    const { ownerDocument, [VALUE]: data } = this;
    return new _Comment(ownerDocument, data);
  }
  toString() {
    return `<!--${this[VALUE]}-->`;
  }
};

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/index.js
var import_boolbase6 = __toESM(require_boolbase(), 1);

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/compile.js
var import_css_what4 = __toESM(require_commonjs(), 1);
var import_boolbase5 = __toESM(require_boolbase(), 1);

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/sort.js
var import_css_what = __toESM(require_commonjs(), 1);
var procedure = /* @__PURE__ */ new Map([
  [import_css_what.SelectorType.Universal, 50],
  [import_css_what.SelectorType.Tag, 30],
  [import_css_what.SelectorType.Attribute, 1],
  [import_css_what.SelectorType.Pseudo, 0]
]);
function isTraversal(token) {
  return !procedure.has(token.type);
}
var attributes = /* @__PURE__ */ new Map([
  [import_css_what.AttributeAction.Exists, 10],
  [import_css_what.AttributeAction.Equals, 8],
  [import_css_what.AttributeAction.Not, 7],
  [import_css_what.AttributeAction.Start, 6],
  [import_css_what.AttributeAction.End, 6],
  [import_css_what.AttributeAction.Any, 5]
]);
function sortByProcedure(arr) {
  const procs = arr.map(getProcedure);
  for (let i = 1; i < arr.length; i++) {
    const procNew = procs[i];
    if (procNew < 0)
      continue;
    for (let j = i - 1; j >= 0 && procNew < procs[j]; j--) {
      const token = arr[j + 1];
      arr[j + 1] = arr[j];
      arr[j] = token;
      procs[j + 1] = procs[j];
      procs[j] = procNew;
    }
  }
}
function getProcedure(token) {
  var _a3, _b;
  let proc = (_a3 = procedure.get(token.type)) !== null && _a3 !== void 0 ? _a3 : -1;
  if (token.type === import_css_what.SelectorType.Attribute) {
    proc = (_b = attributes.get(token.action)) !== null && _b !== void 0 ? _b : 4;
    if (token.action === import_css_what.AttributeAction.Equals && token.name === "id") {
      proc = 9;
    }
    if (token.ignoreCase) {
      proc >>= 1;
    }
  } else if (token.type === import_css_what.SelectorType.Pseudo) {
    if (!token.data) {
      proc = 3;
    } else if (token.name === "has" || token.name === "contains") {
      proc = 0;
    } else if (Array.isArray(token.data)) {
      proc = Math.min(...token.data.map((d) => Math.min(...d.map(getProcedure))));
      if (proc < 0) {
        proc = 0;
      }
    } else {
      proc = 2;
    }
  }
  return proc;
}

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/attributes.js
var import_boolbase = __toESM(require_boolbase(), 1);
var reChars = /[-[\]{}()*+?.,\\^$|#\s]/g;
function escapeRegex(value) {
  return value.replace(reChars, "\\$&");
}
var caseInsensitiveAttributes = /* @__PURE__ */ new Set([
  "accept",
  "accept-charset",
  "align",
  "alink",
  "axis",
  "bgcolor",
  "charset",
  "checked",
  "clear",
  "codetype",
  "color",
  "compact",
  "declare",
  "defer",
  "dir",
  "direction",
  "disabled",
  "enctype",
  "face",
  "frame",
  "hreflang",
  "http-equiv",
  "lang",
  "language",
  "link",
  "media",
  "method",
  "multiple",
  "nohref",
  "noresize",
  "noshade",
  "nowrap",
  "readonly",
  "rel",
  "rev",
  "rules",
  "scope",
  "scrolling",
  "selected",
  "shape",
  "target",
  "text",
  "type",
  "valign",
  "valuetype",
  "vlink"
]);
function shouldIgnoreCase(selector, options) {
  return typeof selector.ignoreCase === "boolean" ? selector.ignoreCase : selector.ignoreCase === "quirks" ? !!options.quirksMode : !options.xmlMode && caseInsensitiveAttributes.has(selector.name);
}
var attributeRules = {
  equals(next, data, options) {
    const { adapter: adapter2 } = options;
    const { name } = data;
    let { value } = data;
    if (shouldIgnoreCase(data, options)) {
      value = value.toLowerCase();
      return (elem) => {
        const attr = adapter2.getAttributeValue(elem, name);
        return attr != null && attr.length === value.length && attr.toLowerCase() === value && next(elem);
      };
    }
    return (elem) => adapter2.getAttributeValue(elem, name) === value && next(elem);
  },
  hyphen(next, data, options) {
    const { adapter: adapter2 } = options;
    const { name } = data;
    let { value } = data;
    const len = value.length;
    if (shouldIgnoreCase(data, options)) {
      value = value.toLowerCase();
      return function hyphenIC(elem) {
        const attr = adapter2.getAttributeValue(elem, name);
        return attr != null && (attr.length === len || attr.charAt(len) === "-") && attr.substr(0, len).toLowerCase() === value && next(elem);
      };
    }
    return function hyphen(elem) {
      const attr = adapter2.getAttributeValue(elem, name);
      return attr != null && (attr.length === len || attr.charAt(len) === "-") && attr.substr(0, len) === value && next(elem);
    };
  },
  element(next, data, options) {
    const { adapter: adapter2 } = options;
    const { name, value } = data;
    if (/\s/.test(value)) {
      return import_boolbase.default.falseFunc;
    }
    const regex = new RegExp(`(?:^|\\s)${escapeRegex(value)}(?:$|\\s)`, shouldIgnoreCase(data, options) ? "i" : "");
    return function element(elem) {
      const attr = adapter2.getAttributeValue(elem, name);
      return attr != null && attr.length >= value.length && regex.test(attr) && next(elem);
    };
  },
  exists(next, { name }, { adapter: adapter2 }) {
    return (elem) => adapter2.hasAttrib(elem, name) && next(elem);
  },
  start(next, data, options) {
    const { adapter: adapter2 } = options;
    const { name } = data;
    let { value } = data;
    const len = value.length;
    if (len === 0) {
      return import_boolbase.default.falseFunc;
    }
    if (shouldIgnoreCase(data, options)) {
      value = value.toLowerCase();
      return (elem) => {
        const attr = adapter2.getAttributeValue(elem, name);
        return attr != null && attr.length >= len && attr.substr(0, len).toLowerCase() === value && next(elem);
      };
    }
    return (elem) => {
      var _a3;
      return !!((_a3 = adapter2.getAttributeValue(elem, name)) === null || _a3 === void 0 ? void 0 : _a3.startsWith(value)) && next(elem);
    };
  },
  end(next, data, options) {
    const { adapter: adapter2 } = options;
    const { name } = data;
    let { value } = data;
    const len = -value.length;
    if (len === 0) {
      return import_boolbase.default.falseFunc;
    }
    if (shouldIgnoreCase(data, options)) {
      value = value.toLowerCase();
      return (elem) => {
        var _a3;
        return ((_a3 = adapter2.getAttributeValue(elem, name)) === null || _a3 === void 0 ? void 0 : _a3.substr(len).toLowerCase()) === value && next(elem);
      };
    }
    return (elem) => {
      var _a3;
      return !!((_a3 = adapter2.getAttributeValue(elem, name)) === null || _a3 === void 0 ? void 0 : _a3.endsWith(value)) && next(elem);
    };
  },
  any(next, data, options) {
    const { adapter: adapter2 } = options;
    const { name, value } = data;
    if (value === "") {
      return import_boolbase.default.falseFunc;
    }
    if (shouldIgnoreCase(data, options)) {
      const regex = new RegExp(escapeRegex(value), "i");
      return function anyIC(elem) {
        const attr = adapter2.getAttributeValue(elem, name);
        return attr != null && attr.length >= value.length && regex.test(attr) && next(elem);
      };
    }
    return (elem) => {
      var _a3;
      return !!((_a3 = adapter2.getAttributeValue(elem, name)) === null || _a3 === void 0 ? void 0 : _a3.includes(value)) && next(elem);
    };
  },
  not(next, data, options) {
    const { adapter: adapter2 } = options;
    const { name } = data;
    let { value } = data;
    if (value === "") {
      return (elem) => !!adapter2.getAttributeValue(elem, name) && next(elem);
    } else if (shouldIgnoreCase(data, options)) {
      value = value.toLowerCase();
      return (elem) => {
        const attr = adapter2.getAttributeValue(elem, name);
        return (attr == null || attr.length !== value.length || attr.toLowerCase() !== value) && next(elem);
      };
    }
    return (elem) => adapter2.getAttributeValue(elem, name) !== value && next(elem);
  }
};

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/pseudo-selectors/index.js
var import_css_what2 = __toESM(require_commonjs(), 1);

// node_modules/.pnpm/nth-check@2.1.1/node_modules/nth-check/lib/esm/parse.js
var whitespace = /* @__PURE__ */ new Set([9, 10, 12, 13, 32]);
var ZERO = "0".charCodeAt(0);
var NINE = "9".charCodeAt(0);
function parse(formula) {
  formula = formula.trim().toLowerCase();
  if (formula === "even") {
    return [2, 0];
  } else if (formula === "odd") {
    return [2, 1];
  }
  let idx = 0;
  let a = 0;
  let sign = readSign();
  let number = readNumber();
  if (idx < formula.length && formula.charAt(idx) === "n") {
    idx++;
    a = sign * (number !== null && number !== void 0 ? number : 1);
    skipWhitespace();
    if (idx < formula.length) {
      sign = readSign();
      skipWhitespace();
      number = readNumber();
    } else {
      sign = number = 0;
    }
  }
  if (number === null || idx < formula.length) {
    throw new Error(`n-th rule couldn't be parsed ('${formula}')`);
  }
  return [a, sign * number];
  function readSign() {
    if (formula.charAt(idx) === "-") {
      idx++;
      return -1;
    }
    if (formula.charAt(idx) === "+") {
      idx++;
    }
    return 1;
  }
  function readNumber() {
    const start = idx;
    let value = 0;
    while (idx < formula.length && formula.charCodeAt(idx) >= ZERO && formula.charCodeAt(idx) <= NINE) {
      value = value * 10 + (formula.charCodeAt(idx) - ZERO);
      idx++;
    }
    return idx === start ? null : value;
  }
  function skipWhitespace() {
    while (idx < formula.length && whitespace.has(formula.charCodeAt(idx))) {
      idx++;
    }
  }
}

// node_modules/.pnpm/nth-check@2.1.1/node_modules/nth-check/lib/esm/compile.js
var import_boolbase2 = __toESM(require_boolbase(), 1);
function compile(parsed) {
  const a = parsed[0];
  const b = parsed[1] - 1;
  if (b < 0 && a <= 0)
    return import_boolbase2.default.falseFunc;
  if (a === -1)
    return (index) => index <= b;
  if (a === 0)
    return (index) => index === b;
  if (a === 1)
    return b < 0 ? import_boolbase2.default.trueFunc : (index) => index >= b;
  const absA = Math.abs(a);
  const bMod = (b % absA + absA) % absA;
  return a > 1 ? (index) => index >= b && index % absA === bMod : (index) => index <= b && index % absA === bMod;
}

// node_modules/.pnpm/nth-check@2.1.1/node_modules/nth-check/lib/esm/index.js
function nthCheck(formula) {
  return compile(parse(formula));
}

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/pseudo-selectors/filters.js
var import_boolbase3 = __toESM(require_boolbase(), 1);
function getChildFunc(next, adapter2) {
  return (elem) => {
    const parent = adapter2.getParent(elem);
    return parent != null && adapter2.isTag(parent) && next(elem);
  };
}
var filters2 = {
  contains(next, text3, { adapter: adapter2 }) {
    return function contains(elem) {
      return next(elem) && adapter2.getText(elem).includes(text3);
    };
  },
  icontains(next, text3, { adapter: adapter2 }) {
    const itext = text3.toLowerCase();
    return function icontains(elem) {
      return next(elem) && adapter2.getText(elem).toLowerCase().includes(itext);
    };
  },
  // Location specific methods
  "nth-child"(next, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === import_boolbase3.default.falseFunc)
      return import_boolbase3.default.falseFunc;
    if (func === import_boolbase3.default.trueFunc)
      return getChildFunc(next, adapter2);
    return function nthChild(elem) {
      const siblings = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = 0; i < siblings.length; i++) {
        if (equals(elem, siblings[i]))
          break;
        if (adapter2.isTag(siblings[i])) {
          pos++;
        }
      }
      return func(pos) && next(elem);
    };
  },
  "nth-last-child"(next, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === import_boolbase3.default.falseFunc)
      return import_boolbase3.default.falseFunc;
    if (func === import_boolbase3.default.trueFunc)
      return getChildFunc(next, adapter2);
    return function nthLastChild(elem) {
      const siblings = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = siblings.length - 1; i >= 0; i--) {
        if (equals(elem, siblings[i]))
          break;
        if (adapter2.isTag(siblings[i])) {
          pos++;
        }
      }
      return func(pos) && next(elem);
    };
  },
  "nth-of-type"(next, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === import_boolbase3.default.falseFunc)
      return import_boolbase3.default.falseFunc;
    if (func === import_boolbase3.default.trueFunc)
      return getChildFunc(next, adapter2);
    return function nthOfType(elem) {
      const siblings = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = 0; i < siblings.length; i++) {
        const currentSibling = siblings[i];
        if (equals(elem, currentSibling))
          break;
        if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === adapter2.getName(elem)) {
          pos++;
        }
      }
      return func(pos) && next(elem);
    };
  },
  "nth-last-of-type"(next, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === import_boolbase3.default.falseFunc)
      return import_boolbase3.default.falseFunc;
    if (func === import_boolbase3.default.trueFunc)
      return getChildFunc(next, adapter2);
    return function nthLastOfType(elem) {
      const siblings = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = siblings.length - 1; i >= 0; i--) {
        const currentSibling = siblings[i];
        if (equals(elem, currentSibling))
          break;
        if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === adapter2.getName(elem)) {
          pos++;
        }
      }
      return func(pos) && next(elem);
    };
  },
  // TODO determine the actual root element
  root(next, _rule, { adapter: adapter2 }) {
    return (elem) => {
      const parent = adapter2.getParent(elem);
      return (parent == null || !adapter2.isTag(parent)) && next(elem);
    };
  },
  scope(next, rule, options, context) {
    const { equals } = options;
    if (!context || context.length === 0) {
      return filters2["root"](next, rule, options);
    }
    if (context.length === 1) {
      return (elem) => equals(context[0], elem) && next(elem);
    }
    return (elem) => context.includes(elem) && next(elem);
  },
  hover: dynamicStatePseudo("isHovered"),
  visited: dynamicStatePseudo("isVisited"),
  active: dynamicStatePseudo("isActive")
};
function dynamicStatePseudo(name) {
  return function dynamicPseudo(next, _rule, { adapter: adapter2 }) {
    const func = adapter2[name];
    if (typeof func !== "function") {
      return import_boolbase3.default.falseFunc;
    }
    return function active(elem) {
      return func(elem) && next(elem);
    };
  };
}

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/pseudo-selectors/pseudos.js
var pseudos = {
  empty(elem, { adapter: adapter2 }) {
    return !adapter2.getChildren(elem).some((elem2) => (
      // FIXME: `getText` call is potentially expensive.
      adapter2.isTag(elem2) || adapter2.getText(elem2) !== ""
    ));
  },
  "first-child"(elem, { adapter: adapter2, equals }) {
    if (adapter2.prevElementSibling) {
      return adapter2.prevElementSibling(elem) == null;
    }
    const firstChild = adapter2.getSiblings(elem).find((elem2) => adapter2.isTag(elem2));
    return firstChild != null && equals(elem, firstChild);
  },
  "last-child"(elem, { adapter: adapter2, equals }) {
    const siblings = adapter2.getSiblings(elem);
    for (let i = siblings.length - 1; i >= 0; i--) {
      if (equals(elem, siblings[i]))
        return true;
      if (adapter2.isTag(siblings[i]))
        break;
    }
    return false;
  },
  "first-of-type"(elem, { adapter: adapter2, equals }) {
    const siblings = adapter2.getSiblings(elem);
    const elemName = adapter2.getName(elem);
    for (let i = 0; i < siblings.length; i++) {
      const currentSibling = siblings[i];
      if (equals(elem, currentSibling))
        return true;
      if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === elemName) {
        break;
      }
    }
    return false;
  },
  "last-of-type"(elem, { adapter: adapter2, equals }) {
    const siblings = adapter2.getSiblings(elem);
    const elemName = adapter2.getName(elem);
    for (let i = siblings.length - 1; i >= 0; i--) {
      const currentSibling = siblings[i];
      if (equals(elem, currentSibling))
        return true;
      if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === elemName) {
        break;
      }
    }
    return false;
  },
  "only-of-type"(elem, { adapter: adapter2, equals }) {
    const elemName = adapter2.getName(elem);
    return adapter2.getSiblings(elem).every((sibling) => equals(elem, sibling) || !adapter2.isTag(sibling) || adapter2.getName(sibling) !== elemName);
  },
  "only-child"(elem, { adapter: adapter2, equals }) {
    return adapter2.getSiblings(elem).every((sibling) => equals(elem, sibling) || !adapter2.isTag(sibling));
  }
};
function verifyPseudoArgs(func, name, subselect, argIndex) {
  if (subselect === null) {
    if (func.length > argIndex) {
      throw new Error(`Pseudo-class :${name} requires an argument`);
    }
  } else if (func.length === argIndex) {
    throw new Error(`Pseudo-class :${name} doesn't have any arguments`);
  }
}

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/pseudo-selectors/aliases.js
var aliases = {
  // Links
  "any-link": ":is(a, area, link)[href]",
  link: ":any-link:not(:visited)",
  // Forms
  // https://html.spec.whatwg.org/multipage/scripting.html#disabled-elements
  disabled: `:is(
        :is(button, input, select, textarea, optgroup, option)[disabled],
        optgroup[disabled] > option,
        fieldset[disabled]:not(fieldset[disabled] legend:first-of-type *)
    )`,
  enabled: ":not(:disabled)",
  checked: ":is(:is(input[type=radio], input[type=checkbox])[checked], option:selected)",
  required: ":is(input, select, textarea)[required]",
  optional: ":is(input, select, textarea):not([required])",
  // JQuery extensions
  // https://html.spec.whatwg.org/multipage/form-elements.html#concept-option-selectedness
  selected: "option:is([selected], select:not([multiple]):not(:has(> option[selected])) > :first-of-type)",
  checkbox: "[type=checkbox]",
  file: "[type=file]",
  password: "[type=password]",
  radio: "[type=radio]",
  reset: "[type=reset]",
  image: "[type=image]",
  submit: "[type=submit]",
  parent: ":not(:empty)",
  header: ":is(h1, h2, h3, h4, h5, h6)",
  button: ":is(button, input[type=button])",
  input: ":is(input, textarea, select, button)",
  text: "input:is(:not([type!='']), [type=text])"
};

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/pseudo-selectors/subselects.js
var import_boolbase4 = __toESM(require_boolbase(), 1);
var PLACEHOLDER_ELEMENT = {};
function ensureIsTag(next, adapter2) {
  if (next === import_boolbase4.default.falseFunc)
    return import_boolbase4.default.falseFunc;
  return (elem) => adapter2.isTag(elem) && next(elem);
}
function getNextSiblings(elem, adapter2) {
  const siblings = adapter2.getSiblings(elem);
  if (siblings.length <= 1)
    return [];
  const elemIndex = siblings.indexOf(elem);
  if (elemIndex < 0 || elemIndex === siblings.length - 1)
    return [];
  return siblings.slice(elemIndex + 1).filter(adapter2.isTag);
}
function copyOptions(options) {
  return {
    xmlMode: !!options.xmlMode,
    lowerCaseAttributeNames: !!options.lowerCaseAttributeNames,
    lowerCaseTags: !!options.lowerCaseTags,
    quirksMode: !!options.quirksMode,
    cacheResults: !!options.cacheResults,
    pseudos: options.pseudos,
    adapter: options.adapter,
    equals: options.equals
  };
}
var is = (next, token, options, context, compileToken2) => {
  const func = compileToken2(token, copyOptions(options), context);
  return func === import_boolbase4.default.trueFunc ? next : func === import_boolbase4.default.falseFunc ? import_boolbase4.default.falseFunc : (elem) => func(elem) && next(elem);
};
var subselects = {
  is,
  /**
   * `:matches` and `:where` are aliases for `:is`.
   */
  matches: is,
  where: is,
  not(next, token, options, context, compileToken2) {
    const func = compileToken2(token, copyOptions(options), context);
    return func === import_boolbase4.default.falseFunc ? next : func === import_boolbase4.default.trueFunc ? import_boolbase4.default.falseFunc : (elem) => !func(elem) && next(elem);
  },
  has(next, subselect, options, _context, compileToken2) {
    const { adapter: adapter2 } = options;
    const opts = copyOptions(options);
    opts.relativeSelector = true;
    const context = subselect.some((s) => s.some(isTraversal)) ? (
      // Used as a placeholder. Will be replaced with the actual element.
      [PLACEHOLDER_ELEMENT]
    ) : void 0;
    const compiled = compileToken2(subselect, opts, context);
    if (compiled === import_boolbase4.default.falseFunc)
      return import_boolbase4.default.falseFunc;
    const hasElement = ensureIsTag(compiled, adapter2);
    if (context && compiled !== import_boolbase4.default.trueFunc) {
      const { shouldTestNextSiblings = false } = compiled;
      return (elem) => {
        if (!next(elem))
          return false;
        context[0] = elem;
        const childs = adapter2.getChildren(elem);
        const nextElements = shouldTestNextSiblings ? [...childs, ...getNextSiblings(elem, adapter2)] : childs;
        return adapter2.existsOne(hasElement, nextElements);
      };
    }
    return (elem) => next(elem) && adapter2.existsOne(hasElement, adapter2.getChildren(elem));
  }
};

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/pseudo-selectors/index.js
function compilePseudoSelector(next, selector, options, context, compileToken2) {
  var _a3;
  const { name, data } = selector;
  if (Array.isArray(data)) {
    if (!(name in subselects)) {
      throw new Error(`Unknown pseudo-class :${name}(${data})`);
    }
    return subselects[name](next, data, options, context, compileToken2);
  }
  const userPseudo = (_a3 = options.pseudos) === null || _a3 === void 0 ? void 0 : _a3[name];
  const stringPseudo = typeof userPseudo === "string" ? userPseudo : aliases[name];
  if (typeof stringPseudo === "string") {
    if (data != null) {
      throw new Error(`Pseudo ${name} doesn't have any arguments`);
    }
    const alias = (0, import_css_what2.parse)(stringPseudo);
    return subselects["is"](next, alias, options, context, compileToken2);
  }
  if (typeof userPseudo === "function") {
    verifyPseudoArgs(userPseudo, name, data, 1);
    return (elem) => userPseudo(elem, data) && next(elem);
  }
  if (name in filters2) {
    return filters2[name](next, data, options, context);
  }
  if (name in pseudos) {
    const pseudo = pseudos[name];
    verifyPseudoArgs(pseudo, name, data, 2);
    return (elem) => pseudo(elem, options, data) && next(elem);
  }
  throw new Error(`Unknown pseudo-class :${name}`);
}

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/general.js
var import_css_what3 = __toESM(require_commonjs(), 1);
function getElementParent(node, adapter2) {
  const parent = adapter2.getParent(node);
  if (parent && adapter2.isTag(parent)) {
    return parent;
  }
  return null;
}
function compileGeneralSelector(next, selector, options, context, compileToken2) {
  const { adapter: adapter2, equals } = options;
  switch (selector.type) {
    case import_css_what3.SelectorType.PseudoElement: {
      throw new Error("Pseudo-elements are not supported by css-select");
    }
    case import_css_what3.SelectorType.ColumnCombinator: {
      throw new Error("Column combinators are not yet supported by css-select");
    }
    case import_css_what3.SelectorType.Attribute: {
      if (selector.namespace != null) {
        throw new Error("Namespaced attributes are not yet supported by css-select");
      }
      if (!options.xmlMode || options.lowerCaseAttributeNames) {
        selector.name = selector.name.toLowerCase();
      }
      return attributeRules[selector.action](next, selector, options);
    }
    case import_css_what3.SelectorType.Pseudo: {
      return compilePseudoSelector(next, selector, options, context, compileToken2);
    }
    case import_css_what3.SelectorType.Tag: {
      if (selector.namespace != null) {
        throw new Error("Namespaced tag names are not yet supported by css-select");
      }
      let { name } = selector;
      if (!options.xmlMode || options.lowerCaseTags) {
        name = name.toLowerCase();
      }
      return function tag(elem) {
        return adapter2.getName(elem) === name && next(elem);
      };
    }
    case import_css_what3.SelectorType.Descendant: {
      if (options.cacheResults === false || typeof WeakSet === "undefined") {
        return function descendant(elem) {
          let current = elem;
          while (current = getElementParent(current, adapter2)) {
            if (next(current)) {
              return true;
            }
          }
          return false;
        };
      }
      const isFalseCache = /* @__PURE__ */ new WeakSet();
      return function cachedDescendant(elem) {
        let current = elem;
        while (current = getElementParent(current, adapter2)) {
          if (!isFalseCache.has(current)) {
            if (adapter2.isTag(current) && next(current)) {
              return true;
            }
            isFalseCache.add(current);
          }
        }
        return false;
      };
    }
    case "_flexibleDescendant": {
      return function flexibleDescendant(elem) {
        let current = elem;
        do {
          if (next(current))
            return true;
        } while (current = getElementParent(current, adapter2));
        return false;
      };
    }
    case import_css_what3.SelectorType.Parent: {
      return function parent(elem) {
        return adapter2.getChildren(elem).some((elem2) => adapter2.isTag(elem2) && next(elem2));
      };
    }
    case import_css_what3.SelectorType.Child: {
      return function child(elem) {
        const parent = adapter2.getParent(elem);
        return parent != null && adapter2.isTag(parent) && next(parent);
      };
    }
    case import_css_what3.SelectorType.Sibling: {
      return function sibling(elem) {
        const siblings = adapter2.getSiblings(elem);
        for (let i = 0; i < siblings.length; i++) {
          const currentSibling = siblings[i];
          if (equals(elem, currentSibling))
            break;
          if (adapter2.isTag(currentSibling) && next(currentSibling)) {
            return true;
          }
        }
        return false;
      };
    }
    case import_css_what3.SelectorType.Adjacent: {
      if (adapter2.prevElementSibling) {
        return function adjacent(elem) {
          const previous = adapter2.prevElementSibling(elem);
          return previous != null && next(previous);
        };
      }
      return function adjacent(elem) {
        const siblings = adapter2.getSiblings(elem);
        let lastElement;
        for (let i = 0; i < siblings.length; i++) {
          const currentSibling = siblings[i];
          if (equals(elem, currentSibling))
            break;
          if (adapter2.isTag(currentSibling)) {
            lastElement = currentSibling;
          }
        }
        return !!lastElement && next(lastElement);
      };
    }
    case import_css_what3.SelectorType.Universal: {
      if (selector.namespace != null && selector.namespace !== "*") {
        throw new Error("Namespaced universal selectors are not yet supported by css-select");
      }
      return next;
    }
  }
}

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/compile.js
function compile2(selector, options, context) {
  const next = compileUnsafe(selector, options, context);
  return ensureIsTag(next, options.adapter);
}
function compileUnsafe(selector, options, context) {
  const token = typeof selector === "string" ? (0, import_css_what4.parse)(selector) : selector;
  return compileToken(token, options, context);
}
function includesScopePseudo(t) {
  return t.type === import_css_what4.SelectorType.Pseudo && (t.name === "scope" || Array.isArray(t.data) && t.data.some((data) => data.some(includesScopePseudo)));
}
var DESCENDANT_TOKEN = { type: import_css_what4.SelectorType.Descendant };
var FLEXIBLE_DESCENDANT_TOKEN = {
  type: "_flexibleDescendant"
};
var SCOPE_TOKEN = {
  type: import_css_what4.SelectorType.Pseudo,
  name: "scope",
  data: null
};
function absolutize(token, { adapter: adapter2 }, context) {
  const hasContext = !!(context === null || context === void 0 ? void 0 : context.every((e) => {
    const parent = adapter2.isTag(e) && adapter2.getParent(e);
    return e === PLACEHOLDER_ELEMENT || parent && adapter2.isTag(parent);
  }));
  for (const t of token) {
    if (t.length > 0 && isTraversal(t[0]) && t[0].type !== import_css_what4.SelectorType.Descendant) {
    } else if (hasContext && !t.some(includesScopePseudo)) {
      t.unshift(DESCENDANT_TOKEN);
    } else {
      continue;
    }
    t.unshift(SCOPE_TOKEN);
  }
}
function compileToken(token, options, context) {
  var _a3;
  token.forEach(sortByProcedure);
  context = (_a3 = options.context) !== null && _a3 !== void 0 ? _a3 : context;
  const isArrayContext = Array.isArray(context);
  const finalContext = context && (Array.isArray(context) ? context : [context]);
  if (options.relativeSelector !== false) {
    absolutize(token, options, finalContext);
  } else if (token.some((t) => t.length > 0 && isTraversal(t[0]))) {
    throw new Error("Relative selectors are not allowed when the `relativeSelector` option is disabled");
  }
  let shouldTestNextSiblings = false;
  const query2 = token.map((rules) => {
    if (rules.length >= 2) {
      const [first, second] = rules;
      if (first.type !== import_css_what4.SelectorType.Pseudo || first.name !== "scope") {
      } else if (isArrayContext && second.type === import_css_what4.SelectorType.Descendant) {
        rules[1] = FLEXIBLE_DESCENDANT_TOKEN;
      } else if (second.type === import_css_what4.SelectorType.Adjacent || second.type === import_css_what4.SelectorType.Sibling) {
        shouldTestNextSiblings = true;
      }
    }
    return compileRules(rules, options, finalContext);
  }).reduce(reduceRules, import_boolbase5.default.falseFunc);
  query2.shouldTestNextSiblings = shouldTestNextSiblings;
  return query2;
}
function compileRules(rules, options, context) {
  var _a3;
  return rules.reduce((previous, rule) => previous === import_boolbase5.default.falseFunc ? import_boolbase5.default.falseFunc : compileGeneralSelector(previous, rule, options, context, compileToken), (_a3 = options.rootFunc) !== null && _a3 !== void 0 ? _a3 : import_boolbase5.default.trueFunc);
}
function reduceRules(a, b) {
  if (b === import_boolbase5.default.falseFunc || a === import_boolbase5.default.trueFunc) {
    return a;
  }
  if (a === import_boolbase5.default.falseFunc || b === import_boolbase5.default.trueFunc) {
    return b;
  }
  return function combine(elem) {
    return a(elem) || b(elem);
  };
}

// node_modules/.pnpm/css-select@5.2.2/node_modules/css-select/lib/esm/index.js
var defaultEquals = (a, b) => a === b;
var defaultOptions = {
  adapter: esm_exports2,
  equals: defaultEquals
};
function convertOptionFormats(options) {
  var _a3, _b, _c, _d;
  const opts = options !== null && options !== void 0 ? options : defaultOptions;
  (_a3 = opts.adapter) !== null && _a3 !== void 0 ? _a3 : opts.adapter = esm_exports2;
  (_b = opts.equals) !== null && _b !== void 0 ? _b : opts.equals = (_d = (_c = opts.adapter) === null || _c === void 0 ? void 0 : _c.equals) !== null && _d !== void 0 ? _d : defaultEquals;
  return opts;
}
function wrapCompile(func) {
  return function addAdapter(selector, options, context) {
    const opts = convertOptionFormats(options);
    return func(selector, opts, context);
  };
}
var compile3 = wrapCompile(compile2);
var _compileUnsafe = wrapCompile(compileUnsafe);
var _compileToken = wrapCompile(compileToken);
function getSelectorFunc(searchFunc) {
  return function select(query2, elements, options) {
    const opts = convertOptionFormats(options);
    if (typeof query2 !== "function") {
      query2 = compileUnsafe(query2, opts, elements);
    }
    const filteredElements = prepareContext(elements, opts.adapter, query2.shouldTestNextSiblings);
    return searchFunc(query2, filteredElements, opts);
  };
}
function prepareContext(elems, adapter2, shouldTestNextSiblings = false) {
  if (shouldTestNextSiblings) {
    elems = appendNextSiblings(elems, adapter2);
  }
  return Array.isArray(elems) ? adapter2.removeSubsets(elems) : adapter2.getChildren(elems);
}
function appendNextSiblings(elem, adapter2) {
  const elems = Array.isArray(elem) ? elem.slice(0) : [elem];
  const elemsLength = elems.length;
  for (let i = 0; i < elemsLength; i++) {
    const nextSiblings = getNextSiblings(elems[i], adapter2);
    elems.push(...nextSiblings);
  }
  return elems;
}
var selectAll = getSelectorFunc((query2, elems, options) => query2 === import_boolbase6.default.falseFunc || !elems || elems.length === 0 ? [] : options.adapter.findAll(query2, elems));
var selectOne = getSelectorFunc((query2, elems, options) => query2 === import_boolbase6.default.falseFunc || !elems || elems.length === 0 ? null : options.adapter.findOne(query2, elems));
function is2(elem, query2, options) {
  const opts = convertOptionFormats(options);
  return (typeof query2 === "function" ? query2 : compile2(query2, opts))(elem);
}

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/matches.js
var { isArray } = Array;
var isTag3 = ({ nodeType }) => nodeType === ELEMENT_NODE;
var existsOne2 = (test, elements) => elements.some(
  (element) => isTag3(element) && (test(element) || existsOne2(test, getChildren2(element)))
);
var getAttributeValue2 = (element, name) => name === "class" ? element.classList.value : element.getAttribute(name);
var getChildren2 = ({ childNodes }) => childNodes;
var getName2 = (element) => {
  const { localName } = element;
  return ignoreCase(element) ? localName.toLowerCase() : localName;
};
var getParent2 = ({ parentNode }) => parentNode;
var getSiblings2 = (element) => {
  const { parentNode } = element;
  return parentNode ? getChildren2(parentNode) : element;
};
var getText2 = (node) => {
  if (isArray(node))
    return node.map(getText2).join("");
  if (isTag3(node))
    return getText2(getChildren2(node));
  if (node.nodeType === TEXT_NODE)
    return node.data;
  return "";
};
var hasAttrib2 = (element, name) => element.hasAttribute(name);
var removeSubsets2 = (nodes) => {
  let { length } = nodes;
  while (length--) {
    const node = nodes[length];
    if (length && -1 < nodes.lastIndexOf(node, length - 1)) {
      nodes.splice(length, 1);
      continue;
    }
    for (let { parentNode } = node; parentNode; parentNode = parentNode.parentNode) {
      if (nodes.includes(parentNode)) {
        nodes.splice(length, 1);
        break;
      }
    }
  }
  return nodes;
};
var findAll2 = (test, nodes) => {
  const matches2 = [];
  for (const node of nodes) {
    if (isTag3(node)) {
      if (test(node))
        matches2.push(node);
      matches2.push(...findAll2(test, getChildren2(node)));
    }
  }
  return matches2;
};
var findOne2 = (test, nodes) => {
  for (let node of nodes)
    if (test(node) || (node = findOne2(test, getChildren2(node))))
      return node;
  return null;
};
var adapter = {
  isTag: isTag3,
  existsOne: existsOne2,
  getAttributeValue: getAttributeValue2,
  getChildren: getChildren2,
  getName: getName2,
  getParent: getParent2,
  getSiblings: getSiblings2,
  getText: getText2,
  hasAttrib: hasAttrib2,
  removeSubsets: removeSubsets2,
  findAll: findAll2,
  findOne: findOne2
};
var prepareMatch = (element, selectors) => compile3(
  selectors,
  {
    context: selectors.includes(":scope") ? element : void 0,
    xmlMode: !ignoreCase(element),
    adapter
  }
);
var matches = (element, selectors) => is2(
  element,
  selectors,
  {
    strict: true,
    context: selectors.includes(":scope") ? element : void 0,
    xmlMode: !ignoreCase(element),
    adapter
  }
);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/text.js
var Text3 = class _Text extends CharacterData {
  constructor(ownerDocument, data = "") {
    super(ownerDocument, "#text", TEXT_NODE, data);
  }
  get wholeText() {
    const text3 = [];
    let { previousSibling: previousSibling2, nextSibling: nextSibling2 } = this;
    while (previousSibling2) {
      if (previousSibling2.nodeType === TEXT_NODE)
        text3.unshift(previousSibling2[VALUE]);
      else
        break;
      previousSibling2 = previousSibling2.previousSibling;
    }
    text3.push(this[VALUE]);
    while (nextSibling2) {
      if (nextSibling2.nodeType === TEXT_NODE)
        text3.push(nextSibling2[VALUE]);
      else
        break;
      nextSibling2 = nextSibling2.nextSibling;
    }
    return text3.join("");
  }
  cloneNode() {
    const { ownerDocument, [VALUE]: data } = this;
    return new _Text(ownerDocument, data);
  }
  toString() {
    return escape2(this[VALUE]);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/mixin/parent-node.js
var isNode = (node) => node instanceof Node2;
var insert = (parentNode, child, nodes) => {
  const { ownerDocument } = parentNode;
  for (const node of nodes)
    parentNode.insertBefore(
      isNode(node) ? node : new Text3(ownerDocument, node),
      child
    );
};
var ParentNode = class extends Node2 {
  constructor(ownerDocument, localName, nodeType) {
    super(ownerDocument, localName, nodeType);
    this[PRIVATE] = null;
    this[NEXT] = this[END] = {
      [NEXT]: null,
      [PREV]: this,
      [START]: this,
      nodeType: NODE_END,
      ownerDocument: this.ownerDocument,
      parentNode: null
    };
  }
  get childNodes() {
    const childNodes = new NodeList();
    let { firstChild } = this;
    while (firstChild) {
      childNodes.push(firstChild);
      firstChild = nextSibling(firstChild);
    }
    return childNodes;
  }
  get children() {
    const children = new NodeList();
    let { firstElementChild } = this;
    while (firstElementChild) {
      children.push(firstElementChild);
      firstElementChild = nextElementSibling2(firstElementChild);
    }
    return children;
  }
  /**
   * @returns {NodeStruct | null}
   */
  get firstChild() {
    let { [NEXT]: next, [END]: end } = this;
    while (next.nodeType === ATTRIBUTE_NODE)
      next = next[NEXT];
    return next === end ? null : next;
  }
  /**
   * @returns {NodeStruct | null}
   */
  get firstElementChild() {
    let { firstChild } = this;
    while (firstChild) {
      if (firstChild.nodeType === ELEMENT_NODE)
        return firstChild;
      firstChild = nextSibling(firstChild);
    }
    return null;
  }
  get lastChild() {
    const prev = this[END][PREV];
    switch (prev.nodeType) {
      case NODE_END:
        return prev[START];
      case ATTRIBUTE_NODE:
        return null;
    }
    return prev === this ? null : prev;
  }
  get lastElementChild() {
    let { lastChild } = this;
    while (lastChild) {
      if (lastChild.nodeType === ELEMENT_NODE)
        return lastChild;
      lastChild = previousSibling(lastChild);
    }
    return null;
  }
  get childElementCount() {
    return this.children.length;
  }
  prepend(...nodes) {
    insert(this, this.firstChild, nodes);
  }
  append(...nodes) {
    insert(this, this[END], nodes);
  }
  replaceChildren(...nodes) {
    let { [NEXT]: next, [END]: end } = this;
    while (next !== end && next.nodeType === ATTRIBUTE_NODE)
      next = next[NEXT];
    while (next !== end) {
      const after2 = getEnd(next)[NEXT];
      next.remove();
      next = after2;
    }
    if (nodes.length)
      insert(this, end, nodes);
  }
  getElementsByClassName(className) {
    const elements = new NodeList();
    let { [NEXT]: next, [END]: end } = this;
    while (next !== end) {
      if (next.nodeType === ELEMENT_NODE && next.hasAttribute("class") && next.classList.has(className))
        elements.push(next);
      next = next[NEXT];
    }
    return elements;
  }
  getElementsByTagName(tagName19) {
    const elements = new NodeList();
    let { [NEXT]: next, [END]: end } = this;
    while (next !== end) {
      if (next.nodeType === ELEMENT_NODE && (next.localName === tagName19 || localCase(next) === tagName19))
        elements.push(next);
      next = next[NEXT];
    }
    return elements;
  }
  querySelector(selectors) {
    const matches2 = prepareMatch(this, selectors);
    let { [NEXT]: next, [END]: end } = this;
    while (next !== end) {
      if (next.nodeType === ELEMENT_NODE && matches2(next))
        return next;
      next = next.nodeType === ELEMENT_NODE && next.localName === "template" ? next[END] : next[NEXT];
    }
    return null;
  }
  querySelectorAll(selectors) {
    const matches2 = prepareMatch(this, selectors);
    const elements = new NodeList();
    let { [NEXT]: next, [END]: end } = this;
    while (next !== end) {
      if (next.nodeType === ELEMENT_NODE && matches2(next))
        elements.push(next);
      next = next.nodeType === ELEMENT_NODE && next.localName === "template" ? next[END] : next[NEXT];
    }
    return elements;
  }
  appendChild(node) {
    return this.insertBefore(node, this[END]);
  }
  contains(node) {
    let parentNode = node;
    while (parentNode && parentNode !== this)
      parentNode = parentNode.parentNode;
    return parentNode === this;
  }
  insertBefore(node, before2 = null) {
    if (node === before2)
      return node;
    if (node === this)
      throw new Error("unable to append a node to itself");
    const next = before2 || this[END];
    switch (node.nodeType) {
      case ELEMENT_NODE:
        node.remove();
        node.parentNode = this;
        knownBoundaries(next[PREV], node, next);
        moCallback(node, null);
        connectedCallback(node);
        break;
      case DOCUMENT_FRAGMENT_NODE: {
        let { [PRIVATE]: parentNode, firstChild, lastChild } = node;
        if (firstChild) {
          knownSegment(next[PREV], firstChild, lastChild, next);
          knownAdjacent(node, node[END]);
          if (parentNode)
            parentNode.replaceChildren();
          do {
            firstChild.parentNode = this;
            moCallback(firstChild, null);
            if (firstChild.nodeType === ELEMENT_NODE)
              connectedCallback(firstChild);
          } while (firstChild !== lastChild && (firstChild = nextSibling(firstChild)));
        }
        break;
      }
      case TEXT_NODE:
      case COMMENT_NODE:
      case CDATA_SECTION_NODE:
        node.remove();
      default:
        node.parentNode = this;
        knownSiblings(next[PREV], node, next);
        moCallback(node, null);
        break;
    }
    return node;
  }
  normalize() {
    let { [NEXT]: next, [END]: end } = this;
    while (next !== end) {
      const { [NEXT]: $next, [PREV]: $prev, nodeType } = next;
      if (nodeType === TEXT_NODE) {
        if (!next[VALUE])
          next.remove();
        else if ($prev && $prev.nodeType === TEXT_NODE) {
          $prev.textContent += next.textContent;
          next.remove();
        }
      }
      next = $next;
    }
  }
  removeChild(node) {
    if (node.parentNode !== this)
      throw new Error("node is not a child");
    node.remove();
    return node;
  }
  replaceChild(node, replaced) {
    const next = getEnd(replaced)[NEXT];
    replaced.remove();
    this.insertBefore(node, next);
    return replaced;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/mixin/non-element-parent-node.js
var NonElementParentNode = class extends ParentNode {
  getElementById(id) {
    let { [NEXT]: next, [END]: end } = this;
    while (next !== end) {
      if (next.nodeType === ELEMENT_NODE && next.id === id)
        return next;
      next = next[NEXT];
    }
    return null;
  }
  cloneNode(deep) {
    const { ownerDocument, constructor } = this;
    const nonEPN = new constructor(ownerDocument);
    if (deep) {
      const { [END]: end } = nonEPN;
      for (const node of this.childNodes)
        nonEPN.insertBefore(node.cloneNode(deep), end);
    }
    return nonEPN;
  }
  toString() {
    const { childNodes, localName } = this;
    return `<${localName}>${childNodes.join("")}</${localName}>`;
  }
  toJSON() {
    const json = [];
    nonElementAsJSON(this, json);
    return json;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/document-fragment.js
var DocumentFragment = class extends NonElementParentNode {
  constructor(ownerDocument) {
    super(ownerDocument, "#document-fragment", DOCUMENT_FRAGMENT_NODE);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/document-type.js
var DocumentType = class _DocumentType extends Node2 {
  constructor(ownerDocument, name, publicId = "", systemId = "") {
    super(ownerDocument, "#document-type", DOCUMENT_TYPE_NODE);
    this.name = name;
    this.publicId = publicId;
    this.systemId = systemId;
  }
  cloneNode() {
    const { ownerDocument, name, publicId, systemId } = this;
    return new _DocumentType(ownerDocument, name, publicId, systemId);
  }
  toString() {
    const { name, publicId, systemId } = this;
    const hasPublic = 0 < publicId.length;
    const str2 = [name];
    if (hasPublic)
      str2.push("PUBLIC", `"${publicId}"`);
    if (systemId.length) {
      if (!hasPublic)
        str2.push("SYSTEM");
      str2.push(`"${systemId}"`);
    }
    return `<!DOCTYPE ${str2.join(" ")}>`;
  }
  toJSON() {
    const json = [];
    documentTypeAsJSON(this, json);
    return json;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/mixin/inner-html.js
var getInnerHtml = (node) => node.childNodes.join("");
var setInnerHtml = (node, html) => {
  const { ownerDocument } = node;
  const { constructor } = ownerDocument;
  const document2 = new constructor();
  document2[CUSTOM_ELEMENTS] = ownerDocument[CUSTOM_ELEMENTS];
  const { childNodes } = parseFromString(document2, ignoreCase(node), html);
  node.replaceChildren(...childNodes.map(setOwnerDocument, ownerDocument));
};
function setOwnerDocument(node) {
  node.ownerDocument = this;
  switch (node.nodeType) {
    case ELEMENT_NODE:
    case DOCUMENT_FRAGMENT_NODE:
      node.childNodes.forEach(setOwnerDocument, this);
      break;
  }
  return node;
}

// node_modules/.pnpm/uhyphen@0.2.0/node_modules/uhyphen/esm/index.js
var esm_default2 = (camel) => camel.replace(/(([A-Z0-9])([A-Z0-9][a-z]))|(([a-z0-9]+)([A-Z]))/g, "$2$5-$3$6").toLowerCase();

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/dom/string-map.js
var refs = /* @__PURE__ */ new WeakMap();
var key = (name) => `data-${esm_default2(name)}`;
var prop = (name) => name.slice(5).replace(/-([a-z])/g, (_, $1) => $1.toUpperCase());
var handler = {
  get(dataset, name) {
    if (name in dataset)
      return refs.get(dataset).getAttribute(key(name));
  },
  set(dataset, name, value) {
    dataset[name] = value;
    refs.get(dataset).setAttribute(key(name), value);
    return true;
  },
  deleteProperty(dataset, name) {
    if (name in dataset)
      refs.get(dataset).removeAttribute(key(name));
    return delete dataset[name];
  }
};
var DOMStringMap = class {
  /**
   * @param {Element} ref
   */
  constructor(ref) {
    for (const { name, value } of ref.attributes) {
      if (/^data-/.test(name))
        this[prop(name)] = value;
    }
    refs.set(this, ref);
    return new Proxy(this, handler);
  }
};
setPrototypeOf(DOMStringMap.prototype, null);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/dom/token-list.js
var { add } = Set.prototype;
var addTokens = (self, tokens) => {
  for (const token of tokens) {
    if (token)
      add.call(self, token);
  }
};
var update = ({ [OWNER_ELEMENT]: ownerElement, value }) => {
  const attribute2 = ownerElement.getAttributeNode("class");
  if (attribute2)
    attribute2.value = value;
  else
    setAttribute(
      ownerElement,
      new Attr(ownerElement.ownerDocument, "class", value)
    );
};
var DOMTokenList = class extends Set {
  constructor(ownerElement) {
    super();
    this[OWNER_ELEMENT] = ownerElement;
    const attribute2 = ownerElement.getAttributeNode("class");
    if (attribute2)
      addTokens(this, attribute2.value.split(/\s+/));
  }
  get length() {
    return this.size;
  }
  get value() {
    return [...this].join(" ");
  }
  /**
   * @param  {...string} tokens
   */
  add(...tokens) {
    addTokens(this, tokens);
    update(this);
  }
  /**
   * @param {string} token
   */
  contains(token) {
    return this.has(token);
  }
  /**
   * @param  {...string} tokens
   */
  remove(...tokens) {
    for (const token of tokens)
      this.delete(token);
    update(this);
  }
  /**
   * @param {string} token
   * @param {boolean?} force
   */
  toggle(token, force) {
    if (this.has(token)) {
      if (force)
        return true;
      this.delete(token);
      update(this);
    } else if (force || arguments.length === 1) {
      super.add(token);
      update(this);
      return true;
    }
    return false;
  }
  /**
   * @param {string} token
   * @param {string} newToken
   */
  replace(token, newToken) {
    if (this.has(token)) {
      this.delete(token);
      super.add(newToken);
      update(this);
      return true;
    }
    return false;
  }
  /**
   * @param {string} token
   */
  supports() {
    return true;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/css-style-declaration.js
var refs2 = /* @__PURE__ */ new WeakMap();
var getKeys = (style) => [...style.keys()].filter((key2) => key2 !== PRIVATE);
var updateKeys = (style) => {
  const attr = refs2.get(style).getAttributeNode("style");
  if (!attr || attr[CHANGED] || style.get(PRIVATE) !== attr) {
    style.clear();
    if (attr) {
      style.set(PRIVATE, attr);
      for (const rule of attr[VALUE].split(/\s*;\s*/)) {
        let [key2, ...rest] = rule.split(":");
        if (rest.length > 0) {
          key2 = key2.trim();
          const value = rest.join(":").trim();
          if (key2 && value)
            style.set(key2, value);
        }
      }
    }
  }
  return attr;
};
var handler2 = {
  get(style, name) {
    if (name in prototype)
      return style[name];
    updateKeys(style);
    if (name === "length")
      return getKeys(style).length;
    if (/^\d+$/.test(name))
      return getKeys(style)[name];
    return style.get(esm_default2(name));
  },
  set(style, name, value) {
    if (name === "cssText")
      style[name] = value;
    else {
      let attr = updateKeys(style);
      if (value == null)
        style.delete(esm_default2(name));
      else
        style.set(esm_default2(name), value);
      if (!attr) {
        const element = refs2.get(style);
        attr = element.ownerDocument.createAttribute("style");
        element.setAttributeNode(attr);
        style.set(PRIVATE, attr);
      }
      attr[CHANGED] = false;
      attr[VALUE] = style.toString();
    }
    return true;
  }
};
var CSSStyleDeclaration = class extends Map {
  constructor(element) {
    super();
    refs2.set(this, element);
    return new Proxy(this, handler2);
  }
  get cssText() {
    return this.toString();
  }
  set cssText(value) {
    refs2.get(this).setAttribute("style", value);
  }
  getPropertyValue(name) {
    const self = this[PRIVATE];
    return handler2.get(self, name);
  }
  setProperty(name, value) {
    const self = this[PRIVATE];
    handler2.set(self, name, value);
  }
  removeProperty(name) {
    const self = this[PRIVATE];
    handler2.set(self, name, null);
  }
  [Symbol.iterator]() {
    const self = this[PRIVATE];
    updateKeys(self);
    const keys2 = getKeys(self);
    const { length } = keys2;
    let i = 0;
    return {
      next() {
        const done = i === length;
        return { done, value: done ? null : keys2[i++] };
      }
    };
  }
  get [PRIVATE]() {
    return this;
  }
  toString() {
    const self = this[PRIVATE];
    updateKeys(self);
    const cssText = [];
    self.forEach(push, cssText);
    return cssText.join(";");
  }
};
var { prototype } = CSSStyleDeclaration;
function push(value, key2) {
  if (key2 !== PRIVATE)
    this.push(`${key2}:${value}`);
}

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/event.js
var BUBBLING_PHASE = 3;
var AT_TARGET = 2;
var CAPTURING_PHASE = 1;
var NONE = 0;
function getCurrentTarget(ev) {
  return ev.currentTarget;
}
var GlobalEvent = class {
  static get BUBBLING_PHASE() {
    return BUBBLING_PHASE;
  }
  static get AT_TARGET() {
    return AT_TARGET;
  }
  static get CAPTURING_PHASE() {
    return CAPTURING_PHASE;
  }
  static get NONE() {
    return NONE;
  }
  constructor(type, eventInitDict = {}) {
    this.type = type;
    this.bubbles = !!eventInitDict.bubbles;
    this.cancelBubble = false;
    this._stopImmediatePropagationFlag = false;
    this.cancelable = !!eventInitDict.cancelable;
    this.eventPhase = this.NONE;
    this.timeStamp = Date.now();
    this.defaultPrevented = false;
    this.originalTarget = null;
    this.returnValue = null;
    this.srcElement = null;
    this.target = null;
    this._path = [];
  }
  get BUBBLING_PHASE() {
    return BUBBLING_PHASE;
  }
  get AT_TARGET() {
    return AT_TARGET;
  }
  get CAPTURING_PHASE() {
    return CAPTURING_PHASE;
  }
  get NONE() {
    return NONE;
  }
  preventDefault() {
    this.defaultPrevented = true;
  }
  // simplified implementation, should be https://dom.spec.whatwg.org/#dom-event-composedpath
  composedPath() {
    return this._path.map(getCurrentTarget);
  }
  stopPropagation() {
    this.cancelBubble = true;
  }
  stopImmediatePropagation() {
    this.stopPropagation();
    this._stopImmediatePropagationFlag = true;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/named-node-map.js
var NamedNodeMap = class extends Array {
  constructor(ownerElement) {
    super();
    this.ownerElement = ownerElement;
  }
  getNamedItem(name) {
    return this.ownerElement.getAttributeNode(name);
  }
  setNamedItem(attr) {
    this.ownerElement.setAttributeNode(attr);
    this.unshift(attr);
  }
  removeNamedItem(name) {
    const item = this.getNamedItem(name);
    this.ownerElement.removeAttribute(name);
    this.splice(this.indexOf(item), 1);
  }
  item(index) {
    return index < this.length ? this[index] : null;
  }
  /* c8 ignore start */
  getNamedItemNS(_, name) {
    return this.getNamedItem(name);
  }
  setNamedItemNS(_, attr) {
    return this.setNamedItem(attr);
  }
  removeNamedItemNS(_, name) {
    return this.removeNamedItem(name);
  }
  /* c8 ignore stop */
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/shadow-root.js
var ShadowRoot = class extends NonElementParentNode {
  constructor(host) {
    super(host.ownerDocument, "#shadow-root", DOCUMENT_FRAGMENT_NODE);
    this.host = host;
  }
  get innerHTML() {
    return getInnerHtml(this);
  }
  set innerHTML(html) {
    setInnerHtml(this, html);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/element.js
var attributesHandler = {
  get(target, key2) {
    return key2 in target ? target[key2] : target.find(({ name }) => name === key2);
  }
};
var create2 = (ownerDocument, element, localName) => {
  if ("ownerSVGElement" in element) {
    const svg = ownerDocument.createElementNS(SVG_NAMESPACE, localName);
    svg.ownerSVGElement = element.ownerSVGElement;
    return svg;
  }
  return ownerDocument.createElement(localName);
};
var isVoid = ({ localName, ownerDocument }) => {
  return ownerDocument[MIME].voidElements.test(localName);
};
var Element2 = class extends ParentNode {
  constructor(ownerDocument, localName) {
    super(ownerDocument, localName, ELEMENT_NODE);
    this[CLASS_LIST] = null;
    this[DATASET] = null;
    this[STYLE] = null;
  }
  // <Mixins>
  get isConnected() {
    return isConnected(this);
  }
  get parentElement() {
    return parentElement(this);
  }
  get previousSibling() {
    return previousSibling(this);
  }
  get nextSibling() {
    return nextSibling(this);
  }
  get namespaceURI() {
    return "http://www.w3.org/1999/xhtml";
  }
  get previousElementSibling() {
    return previousElementSibling(this);
  }
  get nextElementSibling() {
    return nextElementSibling2(this);
  }
  before(...nodes) {
    before(this, nodes);
  }
  after(...nodes) {
    after(this, nodes);
  }
  replaceWith(...nodes) {
    replaceWith(this, nodes);
  }
  remove() {
    remove(this[PREV], this, this[END][NEXT]);
  }
  // </Mixins>
  // <specialGetters>
  get id() {
    return stringAttribute.get(this, "id");
  }
  set id(value) {
    stringAttribute.set(this, "id", value);
  }
  get className() {
    return this.classList.value;
  }
  set className(value) {
    const { classList } = this;
    classList.clear();
    classList.add(...$String(value).split(/\s+/));
  }
  get nodeName() {
    return localCase(this);
  }
  get tagName() {
    return localCase(this);
  }
  get classList() {
    return this[CLASS_LIST] || (this[CLASS_LIST] = new DOMTokenList(this));
  }
  get dataset() {
    return this[DATASET] || (this[DATASET] = new DOMStringMap(this));
  }
  getBoundingClientRect() {
    return {
      x: 0,
      y: 0,
      bottom: 0,
      height: 0,
      left: 0,
      right: 0,
      top: 0,
      width: 0
    };
  }
  get nonce() {
    return stringAttribute.get(this, "nonce");
  }
  set nonce(value) {
    stringAttribute.set(this, "nonce", value);
  }
  get style() {
    return this[STYLE] || (this[STYLE] = new CSSStyleDeclaration(this));
  }
  get tabIndex() {
    return numericAttribute.get(this, "tabindex") || -1;
  }
  set tabIndex(value) {
    numericAttribute.set(this, "tabindex", value);
  }
  get slot() {
    return stringAttribute.get(this, "slot");
  }
  set slot(value) {
    stringAttribute.set(this, "slot", value);
  }
  // </specialGetters>
  // <contentRelated>
  get innerText() {
    const text3 = [];
    let { [NEXT]: next, [END]: end } = this;
    while (next !== end) {
      if (next.nodeType === TEXT_NODE) {
        text3.push(next.textContent.replace(/\s+/g, " "));
      } else if (text3.length && next[NEXT] != end && BLOCK_ELEMENTS.has(next.tagName)) {
        text3.push("\n");
      }
      next = next[NEXT];
    }
    return text3.join("");
  }
  /**
   * @returns {String}
   */
  get textContent() {
    const text3 = [];
    let { [NEXT]: next, [END]: end } = this;
    while (next !== end) {
      const nodeType = next.nodeType;
      if (nodeType === TEXT_NODE || nodeType === CDATA_SECTION_NODE)
        text3.push(next.textContent);
      next = next[NEXT];
    }
    return text3.join("");
  }
  set textContent(text3) {
    this.replaceChildren();
    if (text3 != null && text3 !== "")
      this.appendChild(new Text3(this.ownerDocument, text3));
  }
  get innerHTML() {
    return getInnerHtml(this);
  }
  set innerHTML(html) {
    setInnerHtml(this, html);
  }
  get outerHTML() {
    return this.toString();
  }
  set outerHTML(html) {
    const template = this.ownerDocument.createElement("");
    template.innerHTML = html;
    this.replaceWith(...template.childNodes);
  }
  // </contentRelated>
  // <attributes>
  get attributes() {
    const attributes2 = new NamedNodeMap(this);
    let next = this[NEXT];
    while (next.nodeType === ATTRIBUTE_NODE) {
      attributes2.push(next);
      next = next[NEXT];
    }
    return new Proxy(attributes2, attributesHandler);
  }
  focus() {
    this.dispatchEvent(new GlobalEvent("focus"));
  }
  getAttribute(name) {
    if (name === "class")
      return this.className;
    const attribute2 = this.getAttributeNode(name);
    return attribute2 && (ignoreCase(this) ? attribute2.value : escape2(attribute2.value));
  }
  getAttributeNode(name) {
    let next = this[NEXT];
    while (next.nodeType === ATTRIBUTE_NODE) {
      if (next.name === name)
        return next;
      next = next[NEXT];
    }
    return null;
  }
  getAttributeNames() {
    const attributes2 = new NodeList();
    let next = this[NEXT];
    while (next.nodeType === ATTRIBUTE_NODE) {
      attributes2.push(next.name);
      next = next[NEXT];
    }
    return attributes2;
  }
  hasAttribute(name) {
    return !!this.getAttributeNode(name);
  }
  hasAttributes() {
    return this[NEXT].nodeType === ATTRIBUTE_NODE;
  }
  removeAttribute(name) {
    if (name === "class" && this[CLASS_LIST])
      this[CLASS_LIST].clear();
    let next = this[NEXT];
    while (next.nodeType === ATTRIBUTE_NODE) {
      if (next.name === name) {
        removeAttribute(this, next);
        return;
      }
      next = next[NEXT];
    }
  }
  removeAttributeNode(attribute2) {
    let next = this[NEXT];
    while (next.nodeType === ATTRIBUTE_NODE) {
      if (next === attribute2) {
        removeAttribute(this, next);
        return;
      }
      next = next[NEXT];
    }
  }
  setAttribute(name, value) {
    if (name === "class")
      this.className = value;
    else {
      const attribute2 = this.getAttributeNode(name);
      if (attribute2)
        attribute2.value = value;
      else
        setAttribute(this, new Attr(this.ownerDocument, name, value));
    }
  }
  setAttributeNode(attribute2) {
    const { name } = attribute2;
    const previously = this.getAttributeNode(name);
    if (previously !== attribute2) {
      if (previously)
        this.removeAttributeNode(previously);
      const { ownerElement } = attribute2;
      if (ownerElement)
        ownerElement.removeAttributeNode(attribute2);
      setAttribute(this, attribute2);
    }
    return previously;
  }
  toggleAttribute(name, force) {
    if (this.hasAttribute(name)) {
      if (!force) {
        this.removeAttribute(name);
        return false;
      }
      return true;
    } else if (force || arguments.length === 1) {
      this.setAttribute(name, "");
      return true;
    }
    return false;
  }
  // </attributes>
  // <ShadowDOM>
  get shadowRoot() {
    if (shadowRoots.has(this)) {
      const { mode, shadowRoot } = shadowRoots.get(this);
      if (mode === "open")
        return shadowRoot;
    }
    return null;
  }
  attachShadow(init) {
    if (shadowRoots.has(this))
      throw new Error("operation not supported");
    const shadowRoot = new ShadowRoot(this);
    shadowRoots.set(this, {
      mode: init.mode,
      shadowRoot
    });
    return shadowRoot;
  }
  // </ShadowDOM>
  // <selectors>
  matches(selectors) {
    return matches(this, selectors);
  }
  closest(selectors) {
    let parentElement2 = this;
    const matches2 = prepareMatch(parentElement2, selectors);
    while (parentElement2 && !matches2(parentElement2))
      parentElement2 = parentElement2.parentElement;
    return parentElement2;
  }
  // </selectors>
  // <insertAdjacent>
  insertAdjacentElement(position, element) {
    const { parentElement: parentElement2 } = this;
    switch (position) {
      case "beforebegin":
        if (parentElement2) {
          parentElement2.insertBefore(element, this);
          break;
        }
        return null;
      case "afterbegin":
        this.insertBefore(element, this.firstChild);
        break;
      case "beforeend":
        this.insertBefore(element, null);
        break;
      case "afterend":
        if (parentElement2) {
          parentElement2.insertBefore(element, this.nextSibling);
          break;
        }
        return null;
    }
    return element;
  }
  insertAdjacentHTML(position, html) {
    this.insertAdjacentElement(position, htmlToFragment(this.ownerDocument, html));
  }
  insertAdjacentText(position, text3) {
    const node = this.ownerDocument.createTextNode(text3);
    this.insertAdjacentElement(position, node);
  }
  // </insertAdjacent>
  cloneNode(deep = false) {
    const { ownerDocument, localName } = this;
    const addNext = (next2) => {
      next2.parentNode = parentNode;
      knownAdjacent($next, next2);
      $next = next2;
    };
    const clone = create2(ownerDocument, this, localName);
    let parentNode = clone, $next = clone;
    let { [NEXT]: next, [END]: prev } = this;
    while (next !== prev && (deep || next.nodeType === ATTRIBUTE_NODE)) {
      switch (next.nodeType) {
        case NODE_END:
          knownAdjacent($next, parentNode[END]);
          $next = parentNode[END];
          parentNode = parentNode.parentNode;
          break;
        case ELEMENT_NODE: {
          const node = create2(ownerDocument, next, next.localName);
          addNext(node);
          parentNode = node;
          break;
        }
        case ATTRIBUTE_NODE: {
          const attr = next.cloneNode(deep);
          attr.ownerElement = parentNode;
          addNext(attr);
          break;
        }
        case TEXT_NODE:
        case COMMENT_NODE:
        case CDATA_SECTION_NODE:
          addNext(next.cloneNode(deep));
          break;
      }
      next = next[NEXT];
    }
    knownAdjacent($next, clone[END]);
    return clone;
  }
  // <custom>
  toString() {
    const out = [];
    const { [END]: end } = this;
    let next = { [NEXT]: this };
    let isOpened = false;
    do {
      next = next[NEXT];
      switch (next.nodeType) {
        case ATTRIBUTE_NODE: {
          const attr = " " + next;
          switch (attr) {
            case " id":
            case " class":
            case " style":
              break;
            default:
              out.push(attr);
          }
          break;
        }
        case NODE_END: {
          const start = next[START];
          if (isOpened) {
            if ("ownerSVGElement" in start)
              out.push(" />");
            else if (isVoid(start))
              out.push(ignoreCase(start) ? ">" : " />");
            else
              out.push(`></${start.localName}>`);
            isOpened = false;
          } else
            out.push(`</${start.localName}>`);
          break;
        }
        case ELEMENT_NODE:
          if (isOpened)
            out.push(">");
          if (next.toString !== this.toString) {
            out.push(next.toString());
            next = next[END];
            isOpened = false;
          } else {
            out.push(`<${next.localName}`);
            isOpened = true;
          }
          break;
        case TEXT_NODE:
        case COMMENT_NODE:
        case CDATA_SECTION_NODE:
          out.push((isOpened ? ">" : "") + next);
          isOpened = false;
          break;
      }
    } while (next !== end);
    return out.join("");
  }
  toJSON() {
    const json = [];
    elementAsJSON(this, json);
    return json;
  }
  // </custom>
  /* c8 ignore start */
  getAttributeNS(_, name) {
    return this.getAttribute(name);
  }
  getElementsByTagNameNS(_, name) {
    return this.getElementsByTagName(name);
  }
  hasAttributeNS(_, name) {
    return this.hasAttribute(name);
  }
  removeAttributeNS(_, name) {
    this.removeAttribute(name);
  }
  setAttributeNS(_, name, value) {
    this.setAttribute(name, value);
  }
  setAttributeNodeNS(attr) {
    return this.setAttributeNode(attr);
  }
  /* c8 ignore stop */
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/svg/element.js
var classNames = /* @__PURE__ */ new WeakMap();
var handler3 = {
  get(target, name) {
    return target[name];
  },
  set(target, name, value) {
    target[name] = value;
    return true;
  }
};
var SVGElement = class extends Element2 {
  constructor(ownerDocument, localName, ownerSVGElement = null) {
    super(ownerDocument, localName);
    this.ownerSVGElement = ownerSVGElement;
  }
  get className() {
    if (!classNames.has(this))
      classNames.set(this, new Proxy({ baseVal: "", animVal: "" }, handler3));
    return classNames.get(this);
  }
  /* c8 ignore start */
  set className(value) {
    const { classList } = this;
    classList.clear();
    classList.add(...$String(value).split(/\s+/));
  }
  /* c8 ignore stop */
  get namespaceURI() {
    return "http://www.w3.org/2000/svg";
  }
  getAttribute(name) {
    return name === "class" ? [...this.classList].join(" ") : super.getAttribute(name);
  }
  setAttribute(name, value) {
    if (name === "class")
      this.className = value;
    else if (name === "style") {
      const { className } = this;
      className.baseVal = className.animVal = value;
    }
    super.setAttribute(name, value);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/facades.js
var illegalConstructor = () => {
  throw new TypeError("Illegal constructor");
};
function Attr2() {
  illegalConstructor();
}
setPrototypeOf(Attr2, Attr);
Attr2.prototype = Attr.prototype;
function CDATASection2() {
  illegalConstructor();
}
setPrototypeOf(CDATASection2, CDATASection);
CDATASection2.prototype = CDATASection.prototype;
function CharacterData2() {
  illegalConstructor();
}
setPrototypeOf(CharacterData2, CharacterData);
CharacterData2.prototype = CharacterData.prototype;
function Comment4() {
  illegalConstructor();
}
setPrototypeOf(Comment4, Comment3);
Comment4.prototype = Comment3.prototype;
function DocumentFragment2() {
  illegalConstructor();
}
setPrototypeOf(DocumentFragment2, DocumentFragment);
DocumentFragment2.prototype = DocumentFragment.prototype;
function DocumentType2() {
  illegalConstructor();
}
setPrototypeOf(DocumentType2, DocumentType);
DocumentType2.prototype = DocumentType.prototype;
function Element3() {
  illegalConstructor();
}
setPrototypeOf(Element3, Element2);
Element3.prototype = Element2.prototype;
function Node3() {
  illegalConstructor();
}
setPrototypeOf(Node3, Node2);
Node3.prototype = Node2.prototype;
function ShadowRoot2() {
  illegalConstructor();
}
setPrototypeOf(ShadowRoot2, ShadowRoot);
ShadowRoot2.prototype = ShadowRoot.prototype;
function Text4() {
  illegalConstructor();
}
setPrototypeOf(Text4, Text3);
Text4.prototype = Text3.prototype;
function SVGElement2() {
  illegalConstructor();
}
setPrototypeOf(SVGElement2, SVGElement);
SVGElement2.prototype = SVGElement.prototype;
var Facades = {
  Attr: Attr2,
  CDATASection: CDATASection2,
  CharacterData: CharacterData2,
  Comment: Comment4,
  DocumentFragment: DocumentFragment2,
  DocumentType: DocumentType2,
  Element: Element3,
  Node: Node3,
  ShadowRoot: ShadowRoot2,
  Text: Text4,
  SVGElement: SVGElement2
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/element.js
var Level0 = /* @__PURE__ */ new WeakMap();
var level0 = {
  get(element, name) {
    return Level0.has(element) && Level0.get(element)[name] || null;
  },
  set(element, name, value) {
    if (!Level0.has(element))
      Level0.set(element, {});
    const handlers = Level0.get(element);
    const type = name.slice(2);
    if (handlers[name])
      element.removeEventListener(type, handlers[name], false);
    if (handlers[name] = value)
      element.addEventListener(type, value, false);
  }
};
var HTMLElement = class extends Element2 {
  static get observedAttributes() {
    return [];
  }
  constructor(ownerDocument = null, localName = "") {
    super(ownerDocument, localName);
    const ownerLess = !ownerDocument;
    let options;
    if (ownerLess) {
      const { constructor: Class } = this;
      if (!Classes.has(Class))
        throw new Error("unable to initialize this Custom Element");
      ({ ownerDocument, localName, options } = Classes.get(Class));
    }
    if (ownerDocument[UPGRADE]) {
      const { element, values } = ownerDocument[UPGRADE];
      ownerDocument[UPGRADE] = null;
      for (const [key2, value] of values)
        element[key2] = value;
      return element;
    }
    if (ownerLess) {
      this.ownerDocument = this[END].ownerDocument = ownerDocument;
      this.localName = localName;
      customElements.set(this, { connected: false });
      if (options.is)
        this.setAttribute("is", options.is);
    }
  }
  /* c8 ignore start */
  /* TODO: what about these?
  offsetHeight
  offsetLeft
  offsetParent
  offsetTop
  offsetWidth
  */
  blur() {
    this.dispatchEvent(new GlobalEvent("blur"));
  }
  click() {
    const clickEvent = new GlobalEvent("click", { bubbles: true, cancelable: true });
    clickEvent.button = 0;
    this.dispatchEvent(clickEvent);
  }
  // Boolean getters
  get accessKeyLabel() {
    const { accessKey } = this;
    return accessKey && `Alt+Shift+${accessKey}`;
  }
  get isContentEditable() {
    return this.hasAttribute("contenteditable");
  }
  // Boolean Accessors
  get contentEditable() {
    return booleanAttribute.get(this, "contenteditable");
  }
  set contentEditable(value) {
    booleanAttribute.set(this, "contenteditable", value);
  }
  get draggable() {
    return booleanAttribute.get(this, "draggable");
  }
  set draggable(value) {
    booleanAttribute.set(this, "draggable", value);
  }
  get hidden() {
    return booleanAttribute.get(this, "hidden");
  }
  set hidden(value) {
    booleanAttribute.set(this, "hidden", value);
  }
  get spellcheck() {
    return booleanAttribute.get(this, "spellcheck");
  }
  set spellcheck(value) {
    booleanAttribute.set(this, "spellcheck", value);
  }
  // String Accessors
  get accessKey() {
    return stringAttribute.get(this, "accesskey");
  }
  set accessKey(value) {
    stringAttribute.set(this, "accesskey", value);
  }
  get dir() {
    return stringAttribute.get(this, "dir");
  }
  set dir(value) {
    stringAttribute.set(this, "dir", value);
  }
  get lang() {
    return stringAttribute.get(this, "lang");
  }
  set lang(value) {
    stringAttribute.set(this, "lang", value);
  }
  get title() {
    return stringAttribute.get(this, "title");
  }
  set title(value) {
    stringAttribute.set(this, "title", value);
  }
  // DOM Level 0
  get onabort() {
    return level0.get(this, "onabort");
  }
  set onabort(value) {
    level0.set(this, "onabort", value);
  }
  get onblur() {
    return level0.get(this, "onblur");
  }
  set onblur(value) {
    level0.set(this, "onblur", value);
  }
  get oncancel() {
    return level0.get(this, "oncancel");
  }
  set oncancel(value) {
    level0.set(this, "oncancel", value);
  }
  get oncanplay() {
    return level0.get(this, "oncanplay");
  }
  set oncanplay(value) {
    level0.set(this, "oncanplay", value);
  }
  get oncanplaythrough() {
    return level0.get(this, "oncanplaythrough");
  }
  set oncanplaythrough(value) {
    level0.set(this, "oncanplaythrough", value);
  }
  get onchange() {
    return level0.get(this, "onchange");
  }
  set onchange(value) {
    level0.set(this, "onchange", value);
  }
  get onclick() {
    return level0.get(this, "onclick");
  }
  set onclick(value) {
    level0.set(this, "onclick", value);
  }
  get onclose() {
    return level0.get(this, "onclose");
  }
  set onclose(value) {
    level0.set(this, "onclose", value);
  }
  get oncontextmenu() {
    return level0.get(this, "oncontextmenu");
  }
  set oncontextmenu(value) {
    level0.set(this, "oncontextmenu", value);
  }
  get oncuechange() {
    return level0.get(this, "oncuechange");
  }
  set oncuechange(value) {
    level0.set(this, "oncuechange", value);
  }
  get ondblclick() {
    return level0.get(this, "ondblclick");
  }
  set ondblclick(value) {
    level0.set(this, "ondblclick", value);
  }
  get ondrag() {
    return level0.get(this, "ondrag");
  }
  set ondrag(value) {
    level0.set(this, "ondrag", value);
  }
  get ondragend() {
    return level0.get(this, "ondragend");
  }
  set ondragend(value) {
    level0.set(this, "ondragend", value);
  }
  get ondragenter() {
    return level0.get(this, "ondragenter");
  }
  set ondragenter(value) {
    level0.set(this, "ondragenter", value);
  }
  get ondragleave() {
    return level0.get(this, "ondragleave");
  }
  set ondragleave(value) {
    level0.set(this, "ondragleave", value);
  }
  get ondragover() {
    return level0.get(this, "ondragover");
  }
  set ondragover(value) {
    level0.set(this, "ondragover", value);
  }
  get ondragstart() {
    return level0.get(this, "ondragstart");
  }
  set ondragstart(value) {
    level0.set(this, "ondragstart", value);
  }
  get ondrop() {
    return level0.get(this, "ondrop");
  }
  set ondrop(value) {
    level0.set(this, "ondrop", value);
  }
  get ondurationchange() {
    return level0.get(this, "ondurationchange");
  }
  set ondurationchange(value) {
    level0.set(this, "ondurationchange", value);
  }
  get onemptied() {
    return level0.get(this, "onemptied");
  }
  set onemptied(value) {
    level0.set(this, "onemptied", value);
  }
  get onended() {
    return level0.get(this, "onended");
  }
  set onended(value) {
    level0.set(this, "onended", value);
  }
  get onerror() {
    return level0.get(this, "onerror");
  }
  set onerror(value) {
    level0.set(this, "onerror", value);
  }
  get onfocus() {
    return level0.get(this, "onfocus");
  }
  set onfocus(value) {
    level0.set(this, "onfocus", value);
  }
  get oninput() {
    return level0.get(this, "oninput");
  }
  set oninput(value) {
    level0.set(this, "oninput", value);
  }
  get oninvalid() {
    return level0.get(this, "oninvalid");
  }
  set oninvalid(value) {
    level0.set(this, "oninvalid", value);
  }
  get onkeydown() {
    return level0.get(this, "onkeydown");
  }
  set onkeydown(value) {
    level0.set(this, "onkeydown", value);
  }
  get onkeypress() {
    return level0.get(this, "onkeypress");
  }
  set onkeypress(value) {
    level0.set(this, "onkeypress", value);
  }
  get onkeyup() {
    return level0.get(this, "onkeyup");
  }
  set onkeyup(value) {
    level0.set(this, "onkeyup", value);
  }
  get onload() {
    return level0.get(this, "onload");
  }
  set onload(value) {
    level0.set(this, "onload", value);
  }
  get onloadeddata() {
    return level0.get(this, "onloadeddata");
  }
  set onloadeddata(value) {
    level0.set(this, "onloadeddata", value);
  }
  get onloadedmetadata() {
    return level0.get(this, "onloadedmetadata");
  }
  set onloadedmetadata(value) {
    level0.set(this, "onloadedmetadata", value);
  }
  get onloadstart() {
    return level0.get(this, "onloadstart");
  }
  set onloadstart(value) {
    level0.set(this, "onloadstart", value);
  }
  get onmousedown() {
    return level0.get(this, "onmousedown");
  }
  set onmousedown(value) {
    level0.set(this, "onmousedown", value);
  }
  get onmouseenter() {
    return level0.get(this, "onmouseenter");
  }
  set onmouseenter(value) {
    level0.set(this, "onmouseenter", value);
  }
  get onmouseleave() {
    return level0.get(this, "onmouseleave");
  }
  set onmouseleave(value) {
    level0.set(this, "onmouseleave", value);
  }
  get onmousemove() {
    return level0.get(this, "onmousemove");
  }
  set onmousemove(value) {
    level0.set(this, "onmousemove", value);
  }
  get onmouseout() {
    return level0.get(this, "onmouseout");
  }
  set onmouseout(value) {
    level0.set(this, "onmouseout", value);
  }
  get onmouseover() {
    return level0.get(this, "onmouseover");
  }
  set onmouseover(value) {
    level0.set(this, "onmouseover", value);
  }
  get onmouseup() {
    return level0.get(this, "onmouseup");
  }
  set onmouseup(value) {
    level0.set(this, "onmouseup", value);
  }
  get onmousewheel() {
    return level0.get(this, "onmousewheel");
  }
  set onmousewheel(value) {
    level0.set(this, "onmousewheel", value);
  }
  get onpause() {
    return level0.get(this, "onpause");
  }
  set onpause(value) {
    level0.set(this, "onpause", value);
  }
  get onplay() {
    return level0.get(this, "onplay");
  }
  set onplay(value) {
    level0.set(this, "onplay", value);
  }
  get onplaying() {
    return level0.get(this, "onplaying");
  }
  set onplaying(value) {
    level0.set(this, "onplaying", value);
  }
  get onprogress() {
    return level0.get(this, "onprogress");
  }
  set onprogress(value) {
    level0.set(this, "onprogress", value);
  }
  get onratechange() {
    return level0.get(this, "onratechange");
  }
  set onratechange(value) {
    level0.set(this, "onratechange", value);
  }
  get onreset() {
    return level0.get(this, "onreset");
  }
  set onreset(value) {
    level0.set(this, "onreset", value);
  }
  get onresize() {
    return level0.get(this, "onresize");
  }
  set onresize(value) {
    level0.set(this, "onresize", value);
  }
  get onscroll() {
    return level0.get(this, "onscroll");
  }
  set onscroll(value) {
    level0.set(this, "onscroll", value);
  }
  get onseeked() {
    return level0.get(this, "onseeked");
  }
  set onseeked(value) {
    level0.set(this, "onseeked", value);
  }
  get onseeking() {
    return level0.get(this, "onseeking");
  }
  set onseeking(value) {
    level0.set(this, "onseeking", value);
  }
  get onselect() {
    return level0.get(this, "onselect");
  }
  set onselect(value) {
    level0.set(this, "onselect", value);
  }
  get onshow() {
    return level0.get(this, "onshow");
  }
  set onshow(value) {
    level0.set(this, "onshow", value);
  }
  get onstalled() {
    return level0.get(this, "onstalled");
  }
  set onstalled(value) {
    level0.set(this, "onstalled", value);
  }
  get onsubmit() {
    return level0.get(this, "onsubmit");
  }
  set onsubmit(value) {
    level0.set(this, "onsubmit", value);
  }
  get onsuspend() {
    return level0.get(this, "onsuspend");
  }
  set onsuspend(value) {
    level0.set(this, "onsuspend", value);
  }
  get ontimeupdate() {
    return level0.get(this, "ontimeupdate");
  }
  set ontimeupdate(value) {
    level0.set(this, "ontimeupdate", value);
  }
  get ontoggle() {
    return level0.get(this, "ontoggle");
  }
  set ontoggle(value) {
    level0.set(this, "ontoggle", value);
  }
  get onvolumechange() {
    return level0.get(this, "onvolumechange");
  }
  set onvolumechange(value) {
    level0.set(this, "onvolumechange", value);
  }
  get onwaiting() {
    return level0.get(this, "onwaiting");
  }
  set onwaiting(value) {
    level0.set(this, "onwaiting", value);
  }
  get onauxclick() {
    return level0.get(this, "onauxclick");
  }
  set onauxclick(value) {
    level0.set(this, "onauxclick", value);
  }
  get ongotpointercapture() {
    return level0.get(this, "ongotpointercapture");
  }
  set ongotpointercapture(value) {
    level0.set(this, "ongotpointercapture", value);
  }
  get onlostpointercapture() {
    return level0.get(this, "onlostpointercapture");
  }
  set onlostpointercapture(value) {
    level0.set(this, "onlostpointercapture", value);
  }
  get onpointercancel() {
    return level0.get(this, "onpointercancel");
  }
  set onpointercancel(value) {
    level0.set(this, "onpointercancel", value);
  }
  get onpointerdown() {
    return level0.get(this, "onpointerdown");
  }
  set onpointerdown(value) {
    level0.set(this, "onpointerdown", value);
  }
  get onpointerenter() {
    return level0.get(this, "onpointerenter");
  }
  set onpointerenter(value) {
    level0.set(this, "onpointerenter", value);
  }
  get onpointerleave() {
    return level0.get(this, "onpointerleave");
  }
  set onpointerleave(value) {
    level0.set(this, "onpointerleave", value);
  }
  get onpointermove() {
    return level0.get(this, "onpointermove");
  }
  set onpointermove(value) {
    level0.set(this, "onpointermove", value);
  }
  get onpointerout() {
    return level0.get(this, "onpointerout");
  }
  set onpointerout(value) {
    level0.set(this, "onpointerout", value);
  }
  get onpointerover() {
    return level0.get(this, "onpointerover");
  }
  set onpointerover(value) {
    level0.set(this, "onpointerover", value);
  }
  get onpointerup() {
    return level0.get(this, "onpointerup");
  }
  set onpointerup(value) {
    level0.set(this, "onpointerup", value);
  }
  /* c8 ignore stop */
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/template-element.js
var tagName = "template";
var HTMLTemplateElement = class extends HTMLElement {
  constructor(ownerDocument) {
    super(ownerDocument, tagName);
    const content = this.ownerDocument.createDocumentFragment();
    (this[CONTENT] = content)[PRIVATE] = this;
  }
  get content() {
    if (this.hasChildNodes() && !this[CONTENT].hasChildNodes()) {
      for (const node of this.childNodes)
        this[CONTENT].appendChild(node.cloneNode(true));
    }
    return this[CONTENT];
  }
};
registerHTMLClass(tagName, HTMLTemplateElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/html-element.js
var HTMLHtmlElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "html") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/text-element.js
var { toString } = HTMLElement.prototype;
var TextElement = class extends HTMLElement {
  get innerHTML() {
    return this.textContent;
  }
  set innerHTML(html) {
    this.textContent = html;
  }
  toString() {
    const outerHTML = toString.call(this.cloneNode());
    return outerHTML.replace("><", () => `>${this.textContent}<`);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/script-element.js
var tagName2 = "script";
var HTMLScriptElement = class extends TextElement {
  constructor(ownerDocument, localName = tagName2) {
    super(ownerDocument, localName);
  }
  get type() {
    return stringAttribute.get(this, "type");
  }
  set type(value) {
    stringAttribute.set(this, "type", value);
  }
  get src() {
    return stringAttribute.get(this, "src");
  }
  set src(value) {
    stringAttribute.set(this, "src", value);
  }
  get defer() {
    return booleanAttribute.get(this, "defer");
  }
  set defer(value) {
    booleanAttribute.set(this, "defer", value);
  }
  get crossOrigin() {
    return stringAttribute.get(this, "crossorigin");
  }
  set crossOrigin(value) {
    stringAttribute.set(this, "crossorigin", value);
  }
  get nomodule() {
    return booleanAttribute.get(this, "nomodule");
  }
  set nomodule(value) {
    booleanAttribute.set(this, "nomodule", value);
  }
  get referrerPolicy() {
    return stringAttribute.get(this, "referrerpolicy");
  }
  set referrerPolicy(value) {
    stringAttribute.set(this, "referrerpolicy", value);
  }
  get nonce() {
    return stringAttribute.get(this, "nonce");
  }
  set nonce(value) {
    stringAttribute.set(this, "nonce", value);
  }
  get async() {
    return booleanAttribute.get(this, "async");
  }
  set async(value) {
    booleanAttribute.set(this, "async", value);
  }
  get text() {
    return this.textContent;
  }
  set text(content) {
    this.textContent = content;
  }
};
registerHTMLClass(tagName2, HTMLScriptElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/frame-element.js
var HTMLFrameElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "frame") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/i-frame-element.js
var tagName3 = "iframe";
var HTMLIFrameElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName3) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  get src() {
    return stringAttribute.get(this, "src");
  }
  set src(value) {
    stringAttribute.set(this, "src", value);
  }
  get srcdoc() {
    return stringAttribute.get(this, "srcdoc");
  }
  set srcdoc(value) {
    stringAttribute.set(this, "srcdoc", value);
  }
  get name() {
    return stringAttribute.get(this, "name");
  }
  set name(value) {
    stringAttribute.set(this, "name", value);
  }
  get allow() {
    return stringAttribute.get(this, "allow");
  }
  set allow(value) {
    stringAttribute.set(this, "allow", value);
  }
  get allowFullscreen() {
    return booleanAttribute.get(this, "allowfullscreen");
  }
  set allowFullscreen(value) {
    booleanAttribute.set(this, "allowfullscreen", value);
  }
  get referrerPolicy() {
    return stringAttribute.get(this, "referrerpolicy");
  }
  set referrerPolicy(value) {
    stringAttribute.set(this, "referrerpolicy", value);
  }
  get loading() {
    return stringAttribute.get(this, "loading");
  }
  set loading(value) {
    stringAttribute.set(this, "loading", value);
  }
  /* c8 ignore stop */
};
registerHTMLClass(tagName3, HTMLIFrameElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/object-element.js
var HTMLObjectElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "object") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/head-element.js
var HTMLHeadElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "head") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/body-element.js
var HTMLBodyElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "body") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/style-element.js
var import_cssom = __toESM(require_lib(), 1);
var tagName4 = "style";
var HTMLStyleElement = class extends TextElement {
  constructor(ownerDocument, localName = tagName4) {
    super(ownerDocument, localName);
    this[SHEET] = null;
  }
  get sheet() {
    const sheet = this[SHEET];
    if (sheet !== null) {
      return sheet;
    }
    return this[SHEET] = (0, import_cssom.parse)(this.textContent);
  }
  get innerHTML() {
    return super.innerHTML || "";
  }
  set innerHTML(value) {
    super.textContent = value;
    this[SHEET] = null;
  }
  get innerText() {
    return super.innerText || "";
  }
  set innerText(value) {
    super.textContent = value;
    this[SHEET] = null;
  }
  get textContent() {
    return super.textContent || "";
  }
  set textContent(value) {
    super.textContent = value;
    this[SHEET] = null;
  }
};
registerHTMLClass(tagName4, HTMLStyleElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/time-element.js
var HTMLTimeElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "time") {
    super(ownerDocument, localName);
  }
  /**
   * @type {string}
   */
  get dateTime() {
    return stringAttribute.get(this, "datetime");
  }
  set dateTime(value) {
    stringAttribute.set(this, "datetime", value);
  }
};
registerHTMLClass("time", HTMLTimeElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/field-set-element.js
var HTMLFieldSetElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "fieldset") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/embed-element.js
var HTMLEmbedElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "embed") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/hr-element.js
var HTMLHRElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "hr") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/progress-element.js
var HTMLProgressElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "progress") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/paragraph-element.js
var HTMLParagraphElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "p") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/table-element.js
var HTMLTableElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "table") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/frame-set-element.js
var HTMLFrameSetElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "frameset") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/li-element.js
var HTMLLIElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "li") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/base-element.js
var HTMLBaseElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "base") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/data-list-element.js
var HTMLDataListElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "datalist") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/input-element.js
var tagName5 = "input";
var HTMLInputElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName5) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  get autofocus() {
    return booleanAttribute.get(this, "autofocus") || -1;
  }
  set autofocus(value) {
    booleanAttribute.set(this, "autofocus", value);
  }
  get disabled() {
    return booleanAttribute.get(this, "disabled");
  }
  set disabled(value) {
    booleanAttribute.set(this, "disabled", value);
  }
  get name() {
    return this.getAttribute("name");
  }
  set name(value) {
    this.setAttribute("name", value);
  }
  get placeholder() {
    return this.getAttribute("placeholder");
  }
  set placeholder(value) {
    this.setAttribute("placeholder", value);
  }
  get type() {
    return this.getAttribute("type");
  }
  set type(value) {
    this.setAttribute("type", value);
  }
  get value() {
    return stringAttribute.get(this, "value");
  }
  set value(value) {
    stringAttribute.set(this, "value", value);
  }
  /* c8 ignore stop */
};
registerHTMLClass(tagName5, HTMLInputElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/param-element.js
var HTMLParamElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "param") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/media-element.js
var HTMLMediaElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "media") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/audio-element.js
var HTMLAudioElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "audio") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/heading-element.js
var tagName6 = "h1";
var HTMLHeadingElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName6) {
    super(ownerDocument, localName);
  }
};
registerHTMLClass([tagName6, "h2", "h3", "h4", "h5", "h6"], HTMLHeadingElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/directory-element.js
var HTMLDirectoryElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "dir") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/quote-element.js
var HTMLQuoteElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "quote") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/canvas-element.js
var import_canvas = __toESM(require_canvas(), 1);
var { createCanvas } = import_canvas.default;
var tagName7 = "canvas";
var HTMLCanvasElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName7) {
    super(ownerDocument, localName);
    this[IMAGE] = createCanvas(300, 150);
  }
  get width() {
    return this[IMAGE].width;
  }
  set width(value) {
    numericAttribute.set(this, "width", value);
    this[IMAGE].width = value;
  }
  get height() {
    return this[IMAGE].height;
  }
  set height(value) {
    numericAttribute.set(this, "height", value);
    this[IMAGE].height = value;
  }
  getContext(type) {
    return this[IMAGE].getContext(type);
  }
  toDataURL(...args) {
    return this[IMAGE].toDataURL(...args);
  }
};
registerHTMLClass(tagName7, HTMLCanvasElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/legend-element.js
var HTMLLegendElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "legend") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/option-element.js
var tagName8 = "option";
var HTMLOptionElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName8) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  get value() {
    return stringAttribute.get(this, "value");
  }
  set value(value) {
    stringAttribute.set(this, "value", value);
  }
  /* c8 ignore stop */
  get selected() {
    return booleanAttribute.get(this, "selected");
  }
  set selected(value) {
    const option = this.parentElement?.querySelector("option[selected]");
    if (option && option !== this)
      option.selected = false;
    booleanAttribute.set(this, "selected", value);
  }
};
registerHTMLClass(tagName8, HTMLOptionElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/span-element.js
var HTMLSpanElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "span") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/meter-element.js
var HTMLMeterElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "meter") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/video-element.js
var HTMLVideoElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "video") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/table-cell-element.js
var HTMLTableCellElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "td") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/title-element.js
var tagName9 = "title";
var HTMLTitleElement = class extends TextElement {
  constructor(ownerDocument, localName = tagName9) {
    super(ownerDocument, localName);
  }
};
registerHTMLClass(tagName9, HTMLTitleElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/output-element.js
var HTMLOutputElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "output") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/table-row-element.js
var HTMLTableRowElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "tr") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/data-element.js
var HTMLDataElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "data") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/menu-element.js
var HTMLMenuElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "menu") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/select-element.js
var tagName10 = "select";
var HTMLSelectElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName10) {
    super(ownerDocument, localName);
  }
  get options() {
    let children = new NodeList();
    let { firstElementChild } = this;
    while (firstElementChild) {
      if (firstElementChild.tagName === "OPTGROUP")
        children.push(...firstElementChild.children);
      else
        children.push(firstElementChild);
      firstElementChild = firstElementChild.nextElementSibling;
    }
    return children;
  }
  /* c8 ignore start */
  get disabled() {
    return booleanAttribute.get(this, "disabled");
  }
  set disabled(value) {
    booleanAttribute.set(this, "disabled", value);
  }
  get name() {
    return this.getAttribute("name");
  }
  set name(value) {
    this.setAttribute("name", value);
  }
  /* c8 ignore stop */
  get value() {
    return this.querySelector("option[selected]")?.value;
  }
};
registerHTMLClass(tagName10, HTMLSelectElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/br-element.js
var HTMLBRElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "br") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/button-element.js
var tagName11 = "button";
var HTMLButtonElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName11) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  get disabled() {
    return booleanAttribute.get(this, "disabled");
  }
  set disabled(value) {
    booleanAttribute.set(this, "disabled", value);
  }
  get name() {
    return this.getAttribute("name");
  }
  set name(value) {
    this.setAttribute("name", value);
  }
  get type() {
    return this.getAttribute("type");
  }
  set type(value) {
    this.setAttribute("type", value);
  }
  /* c8 ignore stop */
};
registerHTMLClass(tagName11, HTMLButtonElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/map-element.js
var HTMLMapElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "map") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/opt-group-element.js
var HTMLOptGroupElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "optgroup") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/d-list-element.js
var HTMLDListElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "dl") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/text-area-element.js
var tagName12 = "textarea";
var HTMLTextAreaElement = class extends TextElement {
  constructor(ownerDocument, localName = tagName12) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  get disabled() {
    return booleanAttribute.get(this, "disabled");
  }
  set disabled(value) {
    booleanAttribute.set(this, "disabled", value);
  }
  get name() {
    return this.getAttribute("name");
  }
  set name(value) {
    this.setAttribute("name", value);
  }
  get placeholder() {
    return this.getAttribute("placeholder");
  }
  set placeholder(value) {
    this.setAttribute("placeholder", value);
  }
  get type() {
    return this.getAttribute("type");
  }
  set type(value) {
    this.setAttribute("type", value);
  }
  get value() {
    return this.textContent;
  }
  set value(content) {
    this.textContent = content;
  }
  /* c8 ignore stop */
};
registerHTMLClass(tagName12, HTMLTextAreaElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/font-element.js
var HTMLFontElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "font") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/div-element.js
var HTMLDivElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "div") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/link-element.js
var tagName13 = "link";
var HTMLLinkElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName13) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  // copy paste from img.src, already covered
  get disabled() {
    return booleanAttribute.get(this, "disabled");
  }
  set disabled(value) {
    booleanAttribute.set(this, "disabled", value);
  }
  get href() {
    return stringAttribute.get(this, "href").trim();
  }
  set href(value) {
    stringAttribute.set(this, "href", value);
  }
  get hreflang() {
    return stringAttribute.get(this, "hreflang");
  }
  set hreflang(value) {
    stringAttribute.set(this, "hreflang", value);
  }
  get media() {
    return stringAttribute.get(this, "media");
  }
  set media(value) {
    stringAttribute.set(this, "media", value);
  }
  get rel() {
    return stringAttribute.get(this, "rel");
  }
  set rel(value) {
    stringAttribute.set(this, "rel", value);
  }
  get type() {
    return stringAttribute.get(this, "type");
  }
  set type(value) {
    stringAttribute.set(this, "type", value);
  }
  /* c8 ignore stop */
};
registerHTMLClass(tagName13, HTMLLinkElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/slot-element.js
var tagName14 = "slot";
var HTMLSlotElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName14) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  get name() {
    return this.getAttribute("name");
  }
  set name(value) {
    this.setAttribute("name", value);
  }
  assign() {
  }
  assignedNodes(options) {
    const isNamedSlot = !!this.name;
    const hostChildNodes = this.getRootNode().host?.childNodes ?? [];
    let slottables;
    if (isNamedSlot) {
      slottables = [...hostChildNodes].filter((node) => node.slot === this.name);
    } else {
      slottables = [...hostChildNodes].filter((node) => !node.slot);
    }
    if (options?.flatten) {
      const result = [];
      for (let slottable of slottables) {
        if (slottable.localName === "slot") {
          result.push(...slottable.assignedNodes({ flatten: true }));
        } else {
          result.push(slottable);
        }
      }
      slottables = result;
    }
    return slottables.length ? slottables : [...this.childNodes];
  }
  assignedElements(options) {
    const slottables = this.assignedNodes(options).filter((n) => n.nodeType === 1);
    return slottables.length ? slottables : [...this.children];
  }
  /* c8 ignore stop */
};
registerHTMLClass(tagName14, HTMLSlotElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/form-element.js
var HTMLFormElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "form") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/image-element.js
var tagName15 = "img";
var HTMLImageElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName15) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  get alt() {
    return stringAttribute.get(this, "alt");
  }
  set alt(value) {
    stringAttribute.set(this, "alt", value);
  }
  get sizes() {
    return stringAttribute.get(this, "sizes");
  }
  set sizes(value) {
    stringAttribute.set(this, "sizes", value);
  }
  get src() {
    return stringAttribute.get(this, "src");
  }
  set src(value) {
    stringAttribute.set(this, "src", value);
  }
  get srcset() {
    return stringAttribute.get(this, "srcset");
  }
  set srcset(value) {
    stringAttribute.set(this, "srcset", value);
  }
  get title() {
    return stringAttribute.get(this, "title");
  }
  set title(value) {
    stringAttribute.set(this, "title", value);
  }
  get width() {
    return numericAttribute.get(this, "width");
  }
  set width(value) {
    numericAttribute.set(this, "width", value);
  }
  get height() {
    return numericAttribute.get(this, "height");
  }
  set height(value) {
    numericAttribute.set(this, "height", value);
  }
  /* c8 ignore stop */
};
registerHTMLClass(tagName15, HTMLImageElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/pre-element.js
var HTMLPreElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "pre") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/u-list-element.js
var HTMLUListElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "ul") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/meta-element.js
var tagName16 = "meta";
var HTMLMetaElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName16) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  get name() {
    return stringAttribute.get(this, "name");
  }
  set name(value) {
    stringAttribute.set(this, "name", value);
  }
  get httpEquiv() {
    return stringAttribute.get(this, "http-equiv");
  }
  set httpEquiv(value) {
    stringAttribute.set(this, "http-equiv", value);
  }
  get content() {
    return stringAttribute.get(this, "content");
  }
  set content(value) {
    stringAttribute.set(this, "content", value);
  }
  get charset() {
    return stringAttribute.get(this, "charset");
  }
  set charset(value) {
    stringAttribute.set(this, "charset", value);
  }
  get media() {
    return stringAttribute.get(this, "media");
  }
  set media(value) {
    stringAttribute.set(this, "media", value);
  }
  /* c8 ignore stop */
};
registerHTMLClass(tagName16, HTMLMetaElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/picture-element.js
var HTMLPictureElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "picture") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/area-element.js
var HTMLAreaElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "area") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/o-list-element.js
var HTMLOListElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "ol") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/table-caption-element.js
var HTMLTableCaptionElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "caption") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/anchor-element.js
var tagName17 = "a";
var HTMLAnchorElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName17) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  // copy paste from img.src, already covered
  get href() {
    return encodeURI(decodeURI(stringAttribute.get(this, "href"))).trim();
  }
  set href(value) {
    stringAttribute.set(this, "href", decodeURI(value));
  }
  get download() {
    return encodeURI(decodeURI(stringAttribute.get(this, "download")));
  }
  set download(value) {
    stringAttribute.set(this, "download", decodeURI(value));
  }
  get target() {
    return stringAttribute.get(this, "target");
  }
  set target(value) {
    stringAttribute.set(this, "target", value);
  }
  get type() {
    return stringAttribute.get(this, "type");
  }
  set type(value) {
    stringAttribute.set(this, "type", value);
  }
  get rel() {
    return stringAttribute.get(this, "rel");
  }
  set rel(value) {
    stringAttribute.set(this, "rel", value);
  }
  /* c8 ignore stop */
};
registerHTMLClass(tagName17, HTMLAnchorElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/label-element.js
var HTMLLabelElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "label") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/unknown-element.js
var HTMLUnknownElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "unknown") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/mod-element.js
var HTMLModElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "mod") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/details-element.js
var HTMLDetailsElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "details") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/source-element.js
var tagName18 = "source";
var HTMLSourceElement = class extends HTMLElement {
  constructor(ownerDocument, localName = tagName18) {
    super(ownerDocument, localName);
  }
  /* c8 ignore start */
  get src() {
    return stringAttribute.get(this, "src");
  }
  set src(value) {
    stringAttribute.set(this, "src", value);
  }
  get srcset() {
    return stringAttribute.get(this, "srcset");
  }
  set srcset(value) {
    stringAttribute.set(this, "srcset", value);
  }
  get sizes() {
    return stringAttribute.get(this, "sizes");
  }
  set sizes(value) {
    stringAttribute.set(this, "sizes", value);
  }
  get type() {
    return stringAttribute.get(this, "type");
  }
  set type(value) {
    stringAttribute.set(this, "type", value);
  }
  /* c8 ignore stop */
};
registerHTMLClass(tagName18, HTMLSourceElement);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/track-element.js
var HTMLTrackElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "track") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/marquee-element.js
var HTMLMarqueeElement = class extends HTMLElement {
  constructor(ownerDocument, localName = "marquee") {
    super(ownerDocument, localName);
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/html-classes.js
var HTMLClasses = {
  HTMLElement,
  HTMLTemplateElement,
  HTMLHtmlElement,
  HTMLScriptElement,
  HTMLFrameElement,
  HTMLIFrameElement,
  HTMLObjectElement,
  HTMLHeadElement,
  HTMLBodyElement,
  HTMLStyleElement,
  HTMLTimeElement,
  HTMLFieldSetElement,
  HTMLEmbedElement,
  HTMLHRElement,
  HTMLProgressElement,
  HTMLParagraphElement,
  HTMLTableElement,
  HTMLFrameSetElement,
  HTMLLIElement,
  HTMLBaseElement,
  HTMLDataListElement,
  HTMLInputElement,
  HTMLParamElement,
  HTMLMediaElement,
  HTMLAudioElement,
  HTMLHeadingElement,
  HTMLDirectoryElement,
  HTMLQuoteElement,
  HTMLCanvasElement,
  HTMLLegendElement,
  HTMLOptionElement,
  HTMLSpanElement,
  HTMLMeterElement,
  HTMLVideoElement,
  HTMLTableCellElement,
  HTMLTitleElement,
  HTMLOutputElement,
  HTMLTableRowElement,
  HTMLDataElement,
  HTMLMenuElement,
  HTMLSelectElement,
  HTMLBRElement,
  HTMLButtonElement,
  HTMLMapElement,
  HTMLOptGroupElement,
  HTMLDListElement,
  HTMLTextAreaElement,
  HTMLFontElement,
  HTMLDivElement,
  HTMLLinkElement,
  HTMLSlotElement,
  HTMLFormElement,
  HTMLImageElement,
  HTMLPreElement,
  HTMLUListElement,
  HTMLMetaElement,
  HTMLPictureElement,
  HTMLAreaElement,
  HTMLOListElement,
  HTMLTableCaptionElement,
  HTMLAnchorElement,
  HTMLLabelElement,
  HTMLUnknownElement,
  HTMLModElement,
  HTMLDetailsElement,
  HTMLSourceElement,
  HTMLTrackElement,
  HTMLMarqueeElement
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/mime.js
var voidElements2 = { test: () => true };
var Mime = {
  "text/html": {
    docType: "<!DOCTYPE html>",
    ignoreCase: true,
    voidElements: /^(?:area|base|br|col|embed|hr|img|input|keygen|link|menuitem|meta|param|source|track|wbr)$/i
  },
  "image/svg+xml": {
    docType: '<?xml version="1.0" encoding="utf-8"?>',
    ignoreCase: false,
    voidElements: voidElements2
  },
  "text/xml": {
    docType: '<?xml version="1.0" encoding="utf-8"?>',
    ignoreCase: false,
    voidElements: voidElements2
  },
  "application/xml": {
    docType: '<?xml version="1.0" encoding="utf-8"?>',
    ignoreCase: false,
    voidElements: voidElements2
  },
  "application/xhtml+xml": {
    docType: '<?xml version="1.0" encoding="utf-8"?>',
    ignoreCase: false,
    voidElements: voidElements2
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/custom-event.js
var CustomEvent = class extends GlobalEvent {
  constructor(type, eventInitDict = {}) {
    super(type, eventInitDict);
    this.detail = eventInitDict.detail;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/input-event.js
var InputEvent = class extends GlobalEvent {
  constructor(type, inputEventInit = {}) {
    super(type, inputEventInit);
    this.inputType = inputEventInit.inputType;
    this.data = inputEventInit.data;
    this.dataTransfer = inputEventInit.dataTransfer;
    this.isComposing = inputEventInit.isComposing || false;
    this.ranges = inputEventInit.ranges;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/image.js
var ImageClass = (ownerDocument) => (
  /**
   * @implements globalThis.Image
   */
  class Image extends HTMLImageElement {
    constructor(width, height) {
      super(ownerDocument);
      switch (arguments.length) {
        case 1:
          this.height = width;
          this.width = width;
          break;
        case 2:
          this.height = height;
          this.width = width;
          break;
      }
    }
  }
);

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/range.js
var deleteContents = ({ [START]: start, [END]: end }, fragment = null) => {
  setAdjacent(start[PREV], end[NEXT]);
  do {
    const after2 = getEnd(start);
    const next = after2 === end ? after2 : after2[NEXT];
    if (fragment)
      fragment.insertBefore(start, fragment[END]);
    else
      start.remove();
    start = next;
  } while (start !== end);
};
var Range = class _Range {
  constructor() {
    this[START] = null;
    this[END] = null;
    this.commonAncestorContainer = null;
  }
  /* TODO: this is more complicated than it looks
    setStart(node, offset) {
      this[START] = node.childNodes[offset];
    }
  
    setEnd(node, offset) {
      this[END] = getEnd(node.childNodes[offset]);
    }
    //*/
  insertNode(newNode) {
    this[END].parentNode.insertBefore(newNode, this[START]);
  }
  selectNode(node) {
    this[START] = node;
    this[END] = getEnd(node);
  }
  // TODO: SVG elements should then create contextual fragments
  //       that return SVG nodes
  selectNodeContents(node) {
    this.selectNode(node);
    this.commonAncestorContainer = node;
  }
  surroundContents(parentNode) {
    parentNode.replaceChildren(this.extractContents());
  }
  setStartBefore(node) {
    this[START] = node;
  }
  setStartAfter(node) {
    this[START] = node.nextSibling;
  }
  setEndBefore(node) {
    this[END] = getEnd(node.previousSibling);
  }
  setEndAfter(node) {
    this[END] = getEnd(node);
  }
  cloneContents() {
    let { [START]: start, [END]: end } = this;
    const fragment = start.ownerDocument.createDocumentFragment();
    while (start !== end) {
      fragment.insertBefore(start.cloneNode(true), fragment[END]);
      start = getEnd(start);
      if (start !== end)
        start = start[NEXT];
    }
    return fragment;
  }
  deleteContents() {
    deleteContents(this);
  }
  extractContents() {
    const fragment = this[START].ownerDocument.createDocumentFragment();
    deleteContents(this, fragment);
    return fragment;
  }
  createContextualFragment(html) {
    const { commonAncestorContainer: doc } = this;
    const isSVG = "ownerSVGElement" in doc;
    const document2 = isSVG ? doc.ownerDocument : doc;
    let content = htmlToFragment(document2, html);
    if (isSVG) {
      const childNodes = [...content.childNodes];
      content = document2.createDocumentFragment();
      Object.setPrototypeOf(content, SVGElement.prototype);
      content.ownerSVGElement = document2;
      for (const child of childNodes) {
        Object.setPrototypeOf(child, SVGElement.prototype);
        child.ownerSVGElement = document2;
        content.appendChild(child);
      }
    } else
      this.selectNode(content);
    return content;
  }
  cloneRange() {
    const range = new _Range();
    range[START] = this[START];
    range[END] = this[END];
    return range;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/tree-walker.js
var isOK = ({ nodeType }, mask) => {
  switch (nodeType) {
    case ELEMENT_NODE:
      return mask & SHOW_ELEMENT;
    case TEXT_NODE:
      return mask & SHOW_TEXT;
    case COMMENT_NODE:
      return mask & SHOW_COMMENT;
    case CDATA_SECTION_NODE:
      return mask & SHOW_CDATA_SECTION;
  }
  return 0;
};
var TreeWalker = class {
  constructor(root, whatToShow = SHOW_ALL) {
    this.root = root;
    this.currentNode = root;
    this.whatToShow = whatToShow;
    let { [NEXT]: next, [END]: end } = root;
    if (root.nodeType === DOCUMENT_NODE) {
      const { documentElement } = root;
      next = documentElement;
      end = documentElement[END];
    }
    const nodes = [];
    while (next && next !== end) {
      if (isOK(next, whatToShow))
        nodes.push(next);
      next = next[NEXT];
    }
    this[PRIVATE] = { i: 0, nodes };
  }
  nextNode() {
    const $ = this[PRIVATE];
    this.currentNode = $.i < $.nodes.length ? $.nodes[$.i++] : null;
    return this.currentNode;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/interface/document.js
var query = (method, ownerDocument, selectors) => {
  let { [NEXT]: next, [END]: end } = ownerDocument;
  return method.call({ ownerDocument, [NEXT]: next, [END]: end }, selectors);
};
var globalExports = assign(
  {},
  Facades,
  HTMLClasses,
  {
    CustomEvent,
    Event: GlobalEvent,
    EventTarget: DOMEventTarget,
    InputEvent,
    NamedNodeMap,
    NodeList
  }
);
var window = /* @__PURE__ */ new WeakMap();
var Document2 = class extends NonElementParentNode {
  constructor(type) {
    super(null, "#document", DOCUMENT_NODE);
    this[CUSTOM_ELEMENTS] = { active: false, registry: null };
    this[MUTATION_OBSERVER] = { active: false, class: null };
    this[MIME] = Mime[type];
    this[DOCTYPE] = null;
    this[DOM_PARSER] = null;
    this[GLOBALS] = null;
    this[IMAGE] = null;
    this[UPGRADE] = null;
  }
  /**
   * @type {globalThis.Document['defaultView']}
   */
  get defaultView() {
    if (!window.has(this))
      window.set(this, new Proxy(globalThis, {
        set: (target, name, value) => {
          switch (name) {
            case "addEventListener":
            case "removeEventListener":
            case "dispatchEvent":
              this[EVENT_TARGET][name] = value;
              break;
            default:
              target[name] = value;
              break;
          }
          return true;
        },
        get: (globalThis2, name) => {
          switch (name) {
            case "addEventListener":
            case "removeEventListener":
            case "dispatchEvent":
              if (!this[EVENT_TARGET]) {
                const et = this[EVENT_TARGET] = new DOMEventTarget();
                et.dispatchEvent = et.dispatchEvent.bind(et);
                et.addEventListener = et.addEventListener.bind(et);
                et.removeEventListener = et.removeEventListener.bind(et);
              }
              return this[EVENT_TARGET][name];
            case "document":
              return this;
            case "navigator":
              return {
                userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/88.0.4324.150 Safari/537.36"
              };
            case "window":
              return window.get(this);
            case "customElements":
              if (!this[CUSTOM_ELEMENTS].registry)
                this[CUSTOM_ELEMENTS] = new CustomElementRegistry(this);
              return this[CUSTOM_ELEMENTS];
            case "performance":
              return globalThis2.performance;
            case "DOMParser":
              return this[DOM_PARSER];
            case "Image":
              if (!this[IMAGE])
                this[IMAGE] = ImageClass(this);
              return this[IMAGE];
            case "MutationObserver":
              if (!this[MUTATION_OBSERVER].class)
                this[MUTATION_OBSERVER] = new MutationObserverClass(this);
              return this[MUTATION_OBSERVER].class;
          }
          return this[GLOBALS] && this[GLOBALS][name] || globalExports[name] || globalThis2[name];
        }
      }));
    return window.get(this);
  }
  get doctype() {
    const docType = this[DOCTYPE];
    if (docType)
      return docType;
    const { firstChild } = this;
    if (firstChild && firstChild.nodeType === DOCUMENT_TYPE_NODE)
      return this[DOCTYPE] = firstChild;
    return null;
  }
  set doctype(value) {
    if (/^([a-z:]+)(\s+system|\s+public(\s+"([^"]+)")?)?(\s+"([^"]+)")?/i.test(value)) {
      const { $1: name, $4: publicId, $6: systemId } = RegExp;
      this[DOCTYPE] = new DocumentType(this, name, publicId, systemId);
      knownSiblings(this, this[DOCTYPE], this[NEXT]);
    }
  }
  get documentElement() {
    return this.firstElementChild;
  }
  get isConnected() {
    return true;
  }
  /**
   * @protected
   */
  _getParent() {
    return this[EVENT_TARGET];
  }
  createAttribute(name) {
    return new Attr(this, name);
  }
  createCDATASection(data) {
    return new CDATASection(this, data);
  }
  createComment(textContent2) {
    return new Comment3(this, textContent2);
  }
  createDocumentFragment() {
    return new DocumentFragment(this);
  }
  createDocumentType(name, publicId, systemId) {
    return new DocumentType(this, name, publicId, systemId);
  }
  createElement(localName) {
    return new Element2(this, localName);
  }
  createRange() {
    const range = new Range();
    range.commonAncestorContainer = this;
    return range;
  }
  createTextNode(textContent2) {
    return new Text3(this, textContent2);
  }
  createTreeWalker(root, whatToShow = -1) {
    return new TreeWalker(root, whatToShow);
  }
  createNodeIterator(root, whatToShow = -1) {
    return this.createTreeWalker(root, whatToShow);
  }
  createEvent(name) {
    const event = create(name === "Event" ? new GlobalEvent("") : new CustomEvent(""));
    event.initEvent = event.initCustomEvent = (type, canBubble = false, cancelable = false, detail) => {
      event.bubbles = !!canBubble;
      defineProperties(event, {
        type: { value: type },
        canBubble: { value: canBubble },
        cancelable: { value: cancelable },
        detail: { value: detail }
      });
    };
    return event;
  }
  cloneNode(deep = false) {
    const {
      constructor,
      [CUSTOM_ELEMENTS]: customElements2,
      [DOCTYPE]: doctype
    } = this;
    const document2 = new constructor();
    document2[CUSTOM_ELEMENTS] = customElements2;
    if (deep) {
      const end = document2[END];
      const { childNodes } = this;
      for (let { length } = childNodes, i = 0; i < length; i++)
        document2.insertBefore(childNodes[i].cloneNode(true), end);
      if (doctype)
        document2[DOCTYPE] = childNodes[0];
    }
    return document2;
  }
  importNode(externalNode) {
    const deep = 1 < arguments.length && !!arguments[1];
    const node = externalNode.cloneNode(deep);
    const { [CUSTOM_ELEMENTS]: customElements2 } = this;
    const { active } = customElements2;
    const upgrade = (element) => {
      const { ownerDocument, nodeType } = element;
      element.ownerDocument = this;
      if (active && ownerDocument !== this && nodeType === ELEMENT_NODE)
        customElements2.upgrade(element);
    };
    upgrade(node);
    if (deep) {
      switch (node.nodeType) {
        case ELEMENT_NODE:
        case DOCUMENT_FRAGMENT_NODE: {
          let { [NEXT]: next, [END]: end } = node;
          while (next !== end) {
            if (next.nodeType === ELEMENT_NODE)
              upgrade(next);
            next = next[NEXT];
          }
          break;
        }
      }
    }
    return node;
  }
  toString() {
    return this.childNodes.join("");
  }
  querySelector(selectors) {
    return query(super.querySelector, this, selectors);
  }
  querySelectorAll(selectors) {
    return query(super.querySelectorAll, this, selectors);
  }
  /* c8 ignore start */
  getElementsByTagNameNS(_, name) {
    return this.getElementsByTagName(name);
  }
  createAttributeNS(_, name) {
    return this.createAttribute(name);
  }
  createElementNS(nsp, localName, options) {
    return nsp === SVG_NAMESPACE ? new SVGElement(this, localName, null) : this.createElement(localName, options);
  }
  /* c8 ignore stop */
};
setPrototypeOf(
  globalExports.Document = function Document3() {
    illegalConstructor();
  },
  Document2
).prototype = Document2.prototype;

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/html/document.js
var createHTMLElement = (ownerDocument, builtin, localName, options) => {
  if (!builtin && htmlClasses.has(localName)) {
    const Class = htmlClasses.get(localName);
    return new Class(ownerDocument, localName);
  }
  const { [CUSTOM_ELEMENTS]: { active, registry } } = ownerDocument;
  if (active) {
    const ce = builtin ? options.is : localName;
    if (registry.has(ce)) {
      const { Class } = registry.get(ce);
      const element = new Class(ownerDocument, localName);
      customElements.set(element, { connected: false });
      return element;
    }
  }
  return new HTMLElement(ownerDocument, localName);
};
var HTMLDocument = class extends Document2 {
  constructor() {
    super("text/html");
  }
  get all() {
    const nodeList = new NodeList();
    let { [NEXT]: next, [END]: end } = this;
    while (next !== end) {
      switch (next.nodeType) {
        case ELEMENT_NODE:
          nodeList.push(next);
          break;
      }
      next = next[NEXT];
    }
    return nodeList;
  }
  /**
   * @type HTMLHeadElement
   */
  get head() {
    const { documentElement } = this;
    let { firstElementChild } = documentElement;
    if (!firstElementChild || firstElementChild.tagName !== "HEAD") {
      firstElementChild = this.createElement("head");
      documentElement.prepend(firstElementChild);
    }
    return firstElementChild;
  }
  /**
   * @type HTMLBodyElement
   */
  get body() {
    const { head } = this;
    let { nextElementSibling: nextElementSibling3 } = head;
    if (!nextElementSibling3 || nextElementSibling3.tagName !== "BODY") {
      nextElementSibling3 = this.createElement("body");
      head.after(nextElementSibling3);
    }
    return nextElementSibling3;
  }
  /**
   * @type HTMLTitleElement
   */
  get title() {
    const { head } = this;
    return head.getElementsByTagName("title").at(0)?.textContent || "";
  }
  set title(textContent2) {
    const { head } = this;
    let title = head.getElementsByTagName("title").at(0);
    if (title)
      title.textContent = textContent2;
    else {
      head.insertBefore(
        this.createElement("title"),
        head.firstChild
      ).textContent = textContent2;
    }
  }
  createElement(localName, options) {
    const builtin = !!(options && options.is);
    const element = createHTMLElement(this, builtin, localName, options);
    if (builtin)
      element.setAttribute("is", options.is);
    return element;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/svg/document.js
var SVGDocument = class extends Document2 {
  constructor() {
    super("image/svg+xml");
  }
  toString() {
    return this[MIME].docType + super.toString();
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/xml/document.js
var XMLDocument = class extends Document2 {
  constructor() {
    super("text/xml");
  }
  toString() {
    return this[MIME].docType + super.toString();
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/dom/parser.js
var DOMParser = class _DOMParser {
  /** @typedef {{ "text/html": HTMLDocument, "image/svg+xml": SVGDocument, "text/xml": XMLDocument }} MimeToDoc */
  /**
   * @template {keyof MimeToDoc} MIME
   * @param {string} markupLanguage
   * @param {MIME} mimeType
   * @returns {MimeToDoc[MIME]}
   */
  parseFromString(markupLanguage, mimeType, globals = null) {
    let isHTML = false, document2;
    if (mimeType === "text/html") {
      isHTML = true;
      document2 = new HTMLDocument();
    } else if (mimeType === "image/svg+xml")
      document2 = new SVGDocument();
    else
      document2 = new XMLDocument();
    document2[DOM_PARSER] = _DOMParser;
    if (globals)
      document2[GLOBALS] = globals;
    if (isHTML && markupLanguage === "...")
      markupLanguage = "<!doctype html><html><head></head><body></body></html>";
    return markupLanguage ? parseFromString(document2, isHTML, markupLanguage) : document2;
  }
};

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/shared/parse-json.js
var { parse: parse5 } = JSON;

// node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/esm/index.js
function Document4() {
  illegalConstructor();
}
setPrototypeOf(Document4, Document2).prototype = Document2.prototype;

// packages/jd/jd/shop/products.ts
var import_plugins11 = require("@dabi/plugins");

// packages/jd/jd/shared/collection-presets/numbered-page-range.ts
var DEFAULT_LOGICAL_PAGE_COUNT = 4;
var DEFAULT_MAX_LOGICAL_PAGE_COUNT = 100;
function positiveInteger3(value, name) {
  if (!Number.isInteger(value) || value <= 0) throw new Error(`${name} must be a positive integer`);
  return value;
}
function nonNegativeInteger(value, name) {
  if (!Number.isInteger(value) || value < 0) throw new Error(`${name} must be a non-negative integer`);
  return value;
}
function normalizeState(state) {
  const currentLogicalPage = positiveInteger3(state.currentLogicalPage, "state.currentLogicalPage");
  const visitedMaxLogicalPage = positiveInteger3(
    state.visitedMaxLogicalPage,
    "state.visitedMaxLogicalPage"
  );
  const normalizedVisitedMax = Math.max(currentLogicalPage, visitedMaxLogicalPage);
  const totalLogicalPages = state.totalLogicalPages === void 0 ? void 0 : nonNegativeInteger(state.totalLogicalPages, "state.totalLogicalPages");
  if (currentLogicalPage === state.currentLogicalPage && normalizedVisitedMax === state.visitedMaxLogicalPage && totalLogicalPages === state.totalLogicalPages) return state;
  return {
    currentLogicalPage,
    visitedMaxLogicalPage: normalizedVisitedMax,
    ...totalLogicalPages === void 0 ? {} : { totalLogicalPages }
  };
}
function createNumberedLogicalPageRange(options = {}) {
  const defaultLogicalPageCount = positiveInteger3(
    options.defaultLogicalPageCount ?? DEFAULT_LOGICAL_PAGE_COUNT,
    "defaultLogicalPageCount"
  );
  const maxLogicalPageCount = positiveInteger3(
    options.maxLogicalPageCount ?? DEFAULT_MAX_LOGICAL_PAGE_COUNT,
    "maxLogicalPageCount"
  );
  if (defaultLogicalPageCount > maxLogicalPageCount) {
    throw new Error("defaultLogicalPageCount must not exceed maxLogicalPageCount");
  }
  const policy = {
    defaultLogicalPageCount,
    maxLogicalPageCount,
    initialState(observation = {}) {
      return policy.observe({
        currentLogicalPage: 1,
        visitedMaxLogicalPage: 1
      }, observation);
    },
    observe(state, observation) {
      const normalized = normalizeState(state);
      const currentLogicalPage = observation.currentLogicalPage === void 0 ? normalized.currentLogicalPage : positiveInteger3(observation.currentLogicalPage, "observation.currentLogicalPage");
      const visitedMaxLogicalPage = Math.max(
        normalized.visitedMaxLogicalPage,
        currentLogicalPage
      );
      const totalLogicalPages = observation.totalLogicalPages === void 0 ? normalized.totalLogicalPages : observation.totalLogicalPages === null ? void 0 : nonNegativeInteger(observation.totalLogicalPages, "observation.totalLogicalPages");
      if (currentLogicalPage === normalized.currentLogicalPage && visitedMaxLogicalPage === normalized.visitedMaxLogicalPage && totalLogicalPages === normalized.totalLogicalPages) return normalized;
      return {
        currentLogicalPage,
        visitedMaxLogicalPage,
        ...totalLogicalPages === void 0 ? {} : { totalLogicalPages }
      };
    },
    resolveTarget(state, targetOptions = {}) {
      const normalized = normalizeState(state);
      const minimumLogicalPageCount = targetOptions.minimumLogicalPageCount === void 0 ? 0 : positiveInteger3(
        targetOptions.minimumLogicalPageCount,
        "minimumLogicalPageCount"
      );
      const desiredLogicalPageCount = Math.max(
        defaultLogicalPageCount,
        normalized.visitedMaxLogicalPage,
        minimumLogicalPageCount
      );
      const logicalPageCount = Math.min(
        desiredLogicalPageCount,
        maxLogicalPageCount,
        normalized.totalLogicalPages ?? maxLogicalPageCount
      );
      return {
        logicalPageCount,
        maxLogicalPage: logicalPageCount
      };
    },
    targetKey(target) {
      const logicalPageCount = nonNegativeInteger(
        target.logicalPageCount,
        "target.logicalPageCount"
      );
      const maxLogicalPage = nonNegativeInteger(target.maxLogicalPage, "target.maxLogicalPage");
      if (logicalPageCount !== maxLogicalPage) {
        throw new Error("target.logicalPageCount must equal target.maxLogicalPage");
      }
      return logicalPageCount ? `logical-pages:1-${logicalPageCount}` : "logical-pages:none";
    },
    logicalPages(target) {
      const logicalPageCount = nonNegativeInteger(
        target.logicalPageCount,
        "target.logicalPageCount"
      );
      const maxLogicalPage = nonNegativeInteger(target.maxLogicalPage, "target.maxLogicalPage");
      if (logicalPageCount !== maxLogicalPage) {
        throw new Error("target.logicalPageCount must equal target.maxLogicalPage");
      }
      return Array.from({ length: logicalPageCount }, (_, index) => index + 1);
    }
  };
  return policy;
}

// packages/jd/jd/shop/products.ts
var JD_SHOP_PAGE_TIMEOUT_MS = 45e3;
var JD_SHOP_PRICE_TIMEOUT_MS = 45e3;
var JD_SHOP_PRICE_BATCH_SIZE = 10;
var JD_SHOP_SCROLL_RESPONSE_TIMEOUT_MS = 18e3;
var JD_SHOP_SCROLL_ACTION_TIMEOUT_MS = 12e3;
var JD_SHOP_SCROLL_LIST_SETTLE_TIMEOUT_MS = 12e3;
var JD_SHOP_SCROLL_MAX_STALLS = 2;
var JD_SHOP_SCROLL_MAX_STEPS = 20;
var JD_SHOP_PAGE_DELAY_MIN_MS = 3e3;
var JD_SHOP_PAGE_DELAY_MAX_MS = 5e3;
var JD_SHOP_SCROLL_DEFAULT_ITEM_LIMIT = 300;
var jdShopLongPageRange = createNumberedLogicalPageRange({
  maxLogicalPageCount: 100
});
var jdShopShortPageRange = createNumberedLogicalPageRange({
  defaultLogicalPageCount: 8,
  maxLogicalPageCount: 100
});
var jdShopScrollPageRange = createNumberedLogicalPageRange({
  defaultLogicalPageCount: Math.ceil(JD_SHOP_SCROLL_DEFAULT_ITEM_LIMIT / 30),
  maxLogicalPageCount: 100
});
function jdShopPageRange(data) {
  if (data.collectionMode === "whx-scroll-page") return jdShopScrollPageRange;
  const route = parseJdShopListRoute(new URL(data.shopUrl).pathname);
  return route?.short || route?.advance ? jdShopShortPageRange : jdShopLongPageRange;
}
function record11(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function clean(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function numberOrNull3(value) {
  if (value == null || value === "") return null;
  const normalized = String(value).replace(/[^\d.-]/gu, "");
  if (!normalized || !/\d/u.test(normalized)) return null;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}
function jsonBody(value) {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
function absoluteUrl2(value, baseUrl) {
  const raw = clean(value, 16384);
  if (!raw || raw.startsWith("data:") || raw.startsWith("javascript:")) return void 0;
  try {
    const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw, baseUrl);
    return /^https?:$/u.test(url.protocol) ? url.href : void 0;
  } catch {
    return void 0;
  }
}
function skuIdFromUrl(value) {
  return (clean(value, 16384).match(/(?:item\.jd\.com\/)?(\d{5,})\.html/u) ?? [])[1] ?? "";
}
function moduleText(value) {
  const root = record11(jsonBody(value));
  const data = record11(root?.data);
  return clean(data?.moduleText ?? root?.moduleText, 2e6);
}
function totalFromText(value) {
  const matched = clean(value, 1024).match(/共\s*([\d,]+)\s*(?:件商品|条记录)/u);
  if (!matched?.[1]) return null;
  const number = Number(matched[1].replace(/,/gu, ""));
  return Number.isFinite(number) && number >= 0 ? Math.floor(number) : null;
}
function normalizeJdShopModulePage(value, input) {
  const html = moduleText(value);
  if (!html) throw new Error(`\u4EAC\u4E1C\u5E97\u94FA\u7B2C ${input.page} \u9875\u63A5\u53E3\u6CA1\u6709\u8FD4\u56DE\u5546\u54C1 HTML`);
  const document2 = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  for (const node of document2.querySelectorAll("li.jSubObject")) {
    const link = node.querySelector('.jPic a[href*="item.jd.com"], .jDesc a[href*="item.jd.com"]');
    const skuId = skuIdFromUrl(link?.getAttribute("href")) || clean(node.querySelector("[data-id]")?.getAttribute("data-id"), 64);
    if (!skuId || seen.has(skuId)) continue;
    const title = clean(node.querySelector(".jDesc a")?.textContent || link?.getAttribute("title"), 1024);
    if (!title) continue;
    seen.add(skuId);
    const image = node.querySelector(".jPic img");
    const mainImage = [
      image?.getAttribute("original"),
      image?.getAttribute("data-original"),
      image?.getAttribute("data-lazy-img"),
      image?.getAttribute("src")
    ].map((value2) => absoluteUrl2(value2, input.pageUrl)).find(Boolean);
    const priceToken = clean(
      node.querySelector('span[jshop="price"], span.jdNum[jdprice]')?.getAttribute("data-sku-encrypt"),
      256
    );
    items.push({
      skuId,
      ...priceToken ? { priceToken } : {},
      title,
      ...mainImage ? { mainImage } : {},
      price: null,
      jdPrice: null,
      originalPrice: null,
      itemUrl: `https://item.jd.com/${encodeURIComponent(skuId)}.html`,
      sourcePage: input.page
    });
  }
  if (items.length === 0) throw new Error(`\u4EAC\u4E1C\u5E97\u94FA\u7B2C ${input.page} \u9875\u6CA1\u6709\u89E3\u6790\u5230\u5546\u54C1`);
  const totalProducts = totalFromText(document2.querySelector(".jTotal, .jPage")?.textContent) ?? input.data.totalProducts ?? items.length;
  const pageCount = Math.max(
    input.page,
    parseJdShopListRoute(new URL(input.pageUrl).pathname)?.advance ? 1 : input.data.pageCount,
    Math.ceil(totalProducts / Math.max(1, input.data.pageSize))
  );
  return {
    pageIndex: input.page,
    pageCount,
    totalProducts,
    pricesLoaded: false,
    items
  };
}
function booleanOrUndefined(value) {
  if (value === true || value === "true" || value === 1 || value === "1") return true;
  if (value === false || value === "false" || value === 0 || value === "0") return false;
  return void 0;
}
function scrollTotalOrNull(value, loadedCount, hasNext) {
  if (value == null || value === "") return null;
  const total = Math.floor(Number(value));
  if (!Number.isFinite(total) || total < 0) return null;
  return hasNext === true && loadedCount >= total ? null : total;
}
function whxResult(value) {
  const root = record11(jsonBody(value));
  if (!root) return null;
  const resultRoot = record11(jsonBody(root.result));
  const dataRoot = record11(jsonBody(root.data));
  const candidates = [
    resultRoot,
    dataRoot,
    record11(jsonBody(resultRoot?.data)),
    record11(jsonBody(resultRoot?.result)),
    record11(jsonBody(dataRoot?.result)),
    record11(jsonBody(dataRoot?.data)),
    root
  ];
  for (const candidate of candidates) {
    const item = record11(candidate);
    if (!item) continue;
    if (Array.isArray(item.wareInfo) || Array.isArray(item.topWare) || item.pageIdx != null || item.totalPage != null || item.hasNext != null) return item;
  }
  return null;
}
function whxWareProduct(value, page, pageUrl) {
  const item = record11(value);
  if (!item) return null;
  const skuId = clean(item.wareId ?? item.skuId, 128);
  const title = clean(item.wname ?? item.title ?? item.name ?? item.productName, 1024);
  if (!/^\d{5,}$/u.test(skuId) || !title) return null;
  const versionInfo = record11(item.skVersionInfo);
  const priceInfo = record11(versionInfo?.priceInfo) ?? record11(item.priceInfo);
  const jdPrice = numberOrNull3(priceInfo?.jdPrice ?? item.jdPrice);
  const finalPrice = numberOrNull3(priceInfo?.finalPrice ?? priceInfo?.price ?? item.price);
  const mainImage = absoluteUrl2(
    item.squareImageUrl ?? item.imageurl ?? item.imageUrl,
    pageUrl
  );
  return {
    skuId,
    title,
    ...mainImage ? { mainImage } : {},
    price: finalPrice ?? jdPrice,
    jdPrice,
    originalPrice: numberOrNull3(
      priceInfo?.originalPrice ?? priceInfo?.originPrice ?? priceInfo?.marketPrice ?? item.originalPrice
    ),
    itemUrl: absoluteUrl2(item.storeWareDetailUrl, pageUrl) ?? `https://item.jd.com/${encodeURIComponent(skuId)}.html`,
    sourcePage: page
  };
}
function normalizeJdShopWhxPage(value, input) {
  const result = whxResult(value);
  if (!result) throw new Error("\u4EAC\u4E1C\u5E97\u94FA\u6EDA\u52A8\u5546\u54C1\u6570\u636E\u4E0D\u53EF\u8BFB\u53D6");
  const responsePage = Math.floor(Number(result.pageIdx));
  const page = Number.isFinite(responsePage) && responsePage > 0 ? responsePage : Math.max(1, Math.floor(input.page ?? 1));
  const wareInfo = Array.isArray(result.wareInfo) ? result.wareInfo : [];
  const topWare = page === 1 ? Array.isArray(result.topWare) ? result.topWare : result.topWare ? [result.topWare] : [] : [];
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  for (const entry of [...topWare, ...wareInfo]) {
    const product = whxWareProduct(entry, page, input.pageUrl);
    if (!product || seen.has(product.skuId)) continue;
    seen.add(product.skuId);
    items.push(product);
  }
  const explicitHasNext = booleanOrUndefined(result.hasNext);
  const observedItemCount = Math.max(
    items.length,
    (page - 1) * Math.max(1, input.data.pageSize) + items.length
  );
  const totalProducts = scrollTotalOrNull(
    result.totalCount,
    observedItemCount,
    explicitHasNext
  );
  const responsePageCount = Math.floor(Number(result.totalPage));
  const pageCount = Number.isFinite(responsePageCount) && responsePageCount > 0 ? responsePageCount : totalProducts != null ? Math.max(page, Math.ceil(totalProducts / Math.max(1, input.data.pageSize))) : Math.max(page, input.data.pageCount);
  return {
    pageIndex: page,
    pageCount,
    ...totalProducts != null ? { totalProducts } : {},
    hasNext: explicitHasNext ?? page < pageCount,
    pricesLoaded: true,
    items
  };
}
function normalizeLoadedProduct(value, data, index) {
  const item = record11(value);
  if (!item) return null;
  const skuId = clean(item.skuId ?? item.wareId, 128);
  const title = clean(item.title ?? item.wname ?? item.name, 1024);
  if (!/^\d{5,}$/u.test(skuId) || !title) return null;
  const sourcePageValue = Math.floor(Number(item.sourcePage ?? item.pageIdx));
  const sourcePage = Number.isFinite(sourcePageValue) && sourcePageValue > 0 ? sourcePageValue : Math.floor(index / Math.max(1, data.pageSize)) + 1;
  const mainImage = absoluteUrl2(
    item.mainImage ?? item.squareImageUrl ?? item.imageurl ?? item.imageUrl,
    data.shopUrl
  );
  return {
    skuId,
    title,
    ...mainImage ? { mainImage } : {},
    price: numberOrNull3(item.price),
    jdPrice: numberOrNull3(item.jdPrice),
    originalPrice: numberOrNull3(item.originalPrice),
    itemUrl: absoluteUrl2(
      item.itemUrl ?? item.storeWareDetailUrl ?? `https://item.jd.com/${skuId}.html`,
      data.shopUrl
    ) ?? `https://item.jd.com/${skuId}.html`,
    sourcePage
  };
}
function jdShopScrollPagesFromLoadedProducts(data) {
  const byPage = /* @__PURE__ */ new Map();
  const seen = /* @__PURE__ */ new Set();
  for (const [index, value] of data.loadedProducts.entries()) {
    const item = normalizeLoadedProduct(value, data, index);
    if (!item || seen.has(item.skuId)) continue;
    seen.add(item.skuId);
    const items = byPage.get(item.sourcePage) ?? [];
    items.push(item);
    byPage.set(item.sourcePage, items);
  }
  const pages = /* @__PURE__ */ new Map();
  for (const [page, items] of byPage) {
    pages.set(page, {
      pageIndex: page,
      pageCount: Math.max(data.pageCount, page),
      ...data.totalProducts != null ? { totalProducts: data.totalProducts } : {},
      ...page === data.currentPage && data.hasNext != null ? { hasNext: data.hasNext } : {},
      pricesLoaded: true,
      items
    });
  }
  return pages;
}
function normalizeJdShopScrollSnapshot(value, data) {
  const raw = record11(value);
  if (!raw) return null;
  const source = Array.isArray(raw.loadedProducts) ? raw.loadedProducts : [];
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  for (const [index, entry] of source.entries()) {
    const item = normalizeLoadedProduct(entry, data, index);
    if (!item || seen.has(item.skuId)) continue;
    seen.add(item.skuId);
    items.push(item);
  }
  const pageSizeValue = Math.floor(Number(raw.pageSize));
  const pageSize = Number.isFinite(pageSizeValue) && pageSizeValue > 0 ? pageSizeValue : Math.max(1, data.pageSize);
  const sourcePage = items.reduce((maximum, item) => Math.max(maximum, item.sourcePage), 1);
  const currentPageValue = Math.floor(Number(raw.currentPage));
  const currentPage = Math.max(
    1,
    sourcePage,
    Number.isFinite(currentPageValue) && currentPageValue > 0 ? currentPageValue : 1
  );
  const explicitHasNext = booleanOrUndefined(raw.hasNext);
  const knownHasNext = raw.explicitEnd === true ? false : explicitHasNext ?? data.hasNext;
  const totalProducts = scrollTotalOrNull(
    raw.totalProducts ?? data.totalProducts,
    items.length,
    knownHasNext
  );
  const pageCountValue = Math.floor(Number(raw.pageCount));
  const pageCount = Math.max(
    currentPage,
    Number.isFinite(pageCountValue) && pageCountValue > 0 ? pageCountValue : 1,
    totalProducts != null ? Math.ceil(totalProducts / pageSize) : 1
  );
  const hasNext = knownHasNext ?? (totalProducts != null && items.length >= totalProducts ? false : void 0);
  const viewportValue = Number(raw.viewportHeight);
  const viewportHeight = Number.isFinite(viewportValue) && viewportValue > 0 ? viewportValue : 800;
  const remainingValue = Number(raw.remainingScroll);
  const remainingScroll = Number.isFinite(remainingValue) && remainingValue >= 0 ? remainingValue : viewportHeight;
  const scrollDelta = Math.max(
    600,
    Math.ceil(
      remainingScroll > 80 ? remainingScroll + Math.min(320, viewportHeight * 0.25) : viewportHeight * 0.86
    )
  );
  return {
    detected: raw.detected === true,
    items,
    currentPage,
    pageSize,
    pageCount,
    totalProducts,
    ...hasNext === void 0 ? {} : { hasNext },
    scrollDelta
  };
}
function normalizeJdShopPrices(value) {
  const body = jsonBody(value);
  const list2 = Array.isArray(body) ? body : Array.isArray(record11(body)?.data) ? record11(body)?.data : [];
  const result = [];
  const seen = /* @__PURE__ */ new Set();
  for (const entry of list2) {
    const item = record11(entry);
    const skuId = clean(item?.id, 128).replace(/^J_/u, "");
    if (!skuId || seen.has(skuId)) continue;
    seen.add(skuId);
    const jdPrice = numberOrNull3(item?.p);
    const finalPrice = numberOrNull3(item?.f);
    result.push({
      skuId,
      price: finalPrice ?? jdPrice,
      jdPrice,
      originalPrice: numberOrNull3(item?.op ?? item?.m)
    });
  }
  return result;
}
function jdShopPageUrl(value, page) {
  const url = new URL(value);
  const route = parseJdShopListRoute(url.pathname);
  if (!route) {
    throw new Error("\u5F53\u524D\u4EAC\u4E1C\u5E97\u94FA\u5217\u8868 URL \u4E0D\u652F\u6301\u53EF\u9760\u5206\u9875\uFF0C\u8BF7\u4ECE\u201C\u5168\u90E8\u5546\u54C1\u201D\u8FDB\u5165\u540E\u91CD\u8BD5");
  }
  route.parts[route.pageIndex] = String(page);
  url.pathname = `/${route.prefix}-${route.parts.join("-")}.html`;
  return url.href;
}
function throwIfAborted2(signal) {
  if (signal.aborted) {
    throw signal.reason instanceof Error ? signal.reason : new Error("\u5546\u54C1\u91C7\u96C6\u5DF2\u53D6\u6D88");
  }
}
function jdShopPageDelayMs(random = Math.random) {
  return JD_SHOP_PAGE_DELAY_MIN_MS + Math.floor(
    random() * (JD_SHOP_PAGE_DELAY_MAX_MS - JD_SHOP_PAGE_DELAY_MIN_MS + 1)
  );
}
function waitForDelay(milliseconds, signal) {
  throwIfAborted2(signal);
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timeout);
      reject(signal.reason instanceof Error ? signal.reason : new Error("\u5546\u54C1\u91C7\u96C6\u5DF2\u53D6\u6D88"));
    };
    const timeout = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, Math.max(0, milliseconds));
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
function waitForNextPage(signal) {
  return waitForDelay(jdShopPageDelayMs(), signal);
}
function withAbort(task, signal) {
  throwIfAborted2(signal);
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      reject(signal.reason instanceof Error ? signal.reason : new Error("\u5546\u54C1\u91C7\u96C6\u5DF2\u53D6\u6D88"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
    task.then(
      (value) => {
        signal.removeEventListener("abort", onAbort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener("abort", onAbort);
        reject(error);
      }
    );
  });
}
var jdShopBrowserPageDriver = {
  async loadPage(input) {
    throwIfAborted2(input.signal);
    if (input.page > 1) await waitForNextPage(input.signal);
    const moduleBody = await import_plugins11.browser.eval(`(async () => {
      const parseListRoute = (${parseJdShopListRoute.toString()});
      const pageUrl = new URL(location.href);
      const route = parseListRoute(pageUrl.pathname);
      // \u5E97\u5185\u641C\u7D22\u7531\u6574\u9875 HTML \u63D0\u4F9B\u5546\u54C1\uFF0C\u4EF7\u683C\u4ECD\u8D70\u539F\u6709\u4EF7\u683C\u52A0\u8F7D\u5668\u3002
      if (route?.advance) {
        // \u5B98\u65B9\u5E97\u5185\u641C\u7D22\u5206\u9875\u4FDD\u7559\u7A7A other \u53C2\u6570\uFF1B\u7F3A\u7701\u4E0E other= \u4F1A\u8FD4\u56DE\u4E0D\u540C\u5546\u54C1\u8303\u56F4\u3002
        if (!pageUrl.searchParams.has('other')) pageUrl.searchParams.set('other', '');
        route.parts[route.pageIndex] = ${JSON.stringify(String(input.page))};
        pageUrl.pathname = '/' + route.prefix + '-' + route.parts.join('-') + '.html';
        const response = await fetch(pageUrl.href, { credentials: 'include' });
        if (!response.ok) throw new Error('\u4EAC\u4E1C\u5E97\u5185\u641C\u7D22\u9875\u8BFB\u53D6\u5931\u8D25');
        if (new URL(response.url).pathname !== pageUrl.pathname) throw new Error('\u4EAC\u4E1C\u5E97\u5185\u641C\u7D22\u9875\u53D1\u751F\u8DF3\u8F6C');
        const pageDocument = new DOMParser().parseFromString(await response.text(), 'text/html');
        const list = pageDocument.querySelector('.jSearchList');
        if (!list) throw new Error('\u4EAC\u4E1C\u5E97\u5185\u641C\u7D22\u5546\u54C1\u5217\u8868\u5C1A\u672A\u5C31\u7EEA');
        const total = pageDocument.querySelector('.jTotal');
        const pagination = pageDocument.querySelector('.jPage');
        return JSON.stringify({ moduleText: list.outerHTML + (total?.outerHTML || '') + (pagination?.outerHTML || '') });
      }
      if (typeof window.getColorSign !== 'function' || typeof window.jQuery?.ajax !== 'function') {
        throw new Error('\u4EAC\u4E1C\u5E97\u94FA\u63A5\u53E3\u52A0\u8F7D\u5668\u5C1A\u672A\u5C31\u7EEA')
      }
      const requestUrl = performance.getEntriesByType('resource')
        .map(entry => entry.name)
        .reverse()
        .find(url => /[?&]functionId=moduleHtmlColor(?:&|$)/.test(url))
      if (!requestUrl) throw new Error('\u6CA1\u6709\u627E\u5230\u5F53\u524D\u4EAC\u4E1C\u5E97\u94FA\u5546\u54C1\u63A5\u53E3\u53C2\u6570\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5')
      const bodyText = new URL(requestUrl, location.href).searchParams.get('body')
      if (!bodyText) throw new Error('\u5F53\u524D\u4EAC\u4E1C\u5E97\u94FA\u5546\u54C1\u63A5\u53E3\u7F3A\u5C11\u8BF7\u6C42\u53C2\u6570')
      const params = JSON.parse(bodyText)
      params.pageNo = ${JSON.stringify(String(input.page))}
      const colorParams = await window.getColorSign('moduleHtmlColor', params)
      return await new Promise((resolve, reject) => window.jQuery.ajax({
        url: '//api.m.jd.com',
        data: colorParams,
        xhrFields: { withCredentials: true },
        success: data => resolve(JSON.stringify(data)),
        error: xhr => reject(new Error('\u4EAC\u4E1C\u5E97\u94FA\u5546\u54C1\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25\uFF1A' + (xhr?.status || '\u7F51\u7EDC\u9519\u8BEF')))
      }))
    })()`, { timeoutMs: JD_SHOP_PAGE_TIMEOUT_MS });
    return { moduleBody };
  },
  async readScrollSnapshot(input) {
    throwIfAborted2(input.signal);
    return withAbort(
      import_plugins11.browser.eval(JD_SHOP_SCROLL_SNAPSHOT_JS, { timeoutMs: JD_SHOP_SCROLL_ACTION_TIMEOUT_MS }),
      input.signal
    );
  },
  async loadNextScrollPage(input) {
    throwIfAborted2(input.signal);
    if (input.expectedPage > 2) await waitForNextPage(input.signal);
    const receiptTask = import_plugins11.browser.interceptNext("*functionId=whx_searchWare*", {
      timeoutMs: JD_SHOP_SCROLL_RESPONSE_TIMEOUT_MS
    }).then((receipt) => receipt.body).catch(() => null);
    await waitForDelay(120, input.signal);
    await withAbort(import_plugins11.browser.scroll({
      deltaY: input.scrollDelta,
      humanize: true
    }, { timeoutMs: JD_SHOP_SCROLL_ACTION_TIMEOUT_MS }), input.signal);
    return withAbort(receiptTask, input.signal);
  },
  async loadPrices(input) {
    const products = input.products.filter(
      (product) => Boolean(product.priceToken)
    );
    const batches = [];
    for (let index = 0; index < products.length; index += JD_SHOP_PRICE_BATCH_SIZE) {
      batches.push(
        products.slice(index, index + JD_SHOP_PRICE_BATCH_SIZE).map((product) => ({ skuId: product.skuId, token: product.priceToken }))
      );
    }
    throwIfAborted2(input.signal);
    const bodies = await import_plugins11.browser.eval(`(async () => {
      if (typeof window.getColorSign !== 'function' || typeof window.jQuery?.ajax !== 'function') {
        throw new Error('\u4EAC\u4E1C\u4EF7\u683C\u63A5\u53E3\u52A0\u8F7D\u5668\u5C1A\u672A\u5C31\u7EEA')
      }
      const area = (document.cookie.match(/(?:^|;\\s*)ipLoc-djd=([^;]*)/)?.[1] || '').replace(/-/g, '_')
      const results = []
      for (const batch of ${JSON.stringify(batches)}) {
        const params = {
          encryptType: '1',
          source: 'jshop',
          type: 'mgets',
          area,
          finalPrice: 1,
          fSource: 2,
          skuids: batch.map(item => 'J_' + item.token).join(',') + ','
        }
        const colorParams = await window.getColorSign('mGetsByColor', params)
        colorParams.loginType = 3
        results.push(await new Promise((resolve, reject) => window.jQuery.ajax({
          url: '//api.m.jd.com',
          data: colorParams,
          xhrFields: { withCredentials: true },
          success: data => resolve(JSON.stringify(data)),
          error: xhr => reject(new Error('\u4EAC\u4E1C\u4EF7\u683C\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25\uFF1A' + (xhr?.status || '\u7F51\u7EDC\u9519\u8BEF')))
        })))
      }
      return results
    })()`, { timeoutMs: JD_SHOP_PRICE_TIMEOUT_MS });
    return Array.isArray(bodies) ? bodies : [];
  }
};
function jdShopPageSnapshotKey(page) {
  return `page:${page}`;
}
function jdShopKnownTotalPages(data) {
  if (data.collectionMode !== "whx-scroll-page") return data.pageCount;
  const totalProducts = scrollTotalOrNull(
    data.totalProducts,
    data.loadedProducts.length,
    data.hasNext
  );
  if (totalProducts != null) {
    return Math.max(1, Math.ceil(totalProducts / Math.max(1, data.pageSize)));
  }
  if (data.pageCount > data.currentPage) return data.pageCount;
  if (data.hasNext === false) return Math.max(1, data.currentPage, data.pageCount);
  return void 0;
}
function mergeJdShopProduct(current, incoming) {
  return {
    ...current,
    ...incoming,
    title: incoming.title || current.title,
    ...incoming.priceToken || current.priceToken ? { priceToken: incoming.priceToken || current.priceToken } : {},
    ...incoming.mainImage || current.mainImage ? { mainImage: incoming.mainImage || current.mainImage } : {},
    price: incoming.price ?? current.price,
    jdPrice: incoming.jdPrice ?? current.jdPrice,
    originalPrice: incoming.originalPrice ?? current.originalPrice,
    itemUrl: incoming.itemUrl || current.itemUrl,
    sourcePage: incoming.sourcePage || current.sourcePage
  };
}
function mergeJdShopProductPage(current, incoming) {
  if (!current) return incoming;
  const items = current.items.map((item) => ({ ...item }));
  const itemIndexes = new Map(items.map((item, index) => [item.skuId, index]));
  for (const item of incoming.items) {
    const index = itemIndexes.get(item.skuId);
    if (index == null) {
      itemIndexes.set(item.skuId, items.length);
      items.push(item);
    } else {
      items[index] = mergeJdShopProduct(items[index], item);
    }
  }
  const merged = {
    pageIndex: incoming.pageIndex ?? current.pageIndex,
    pageCount: Math.max(current.pageCount, incoming.pageCount),
    ...incoming.totalProducts != null || current.totalProducts != null ? { totalProducts: incoming.totalProducts ?? current.totalProducts } : {},
    ...incoming.hasNext !== void 0 || current.hasNext !== void 0 ? { hasNext: incoming.hasNext ?? current.hasNext } : {},
    pricesLoaded: current.pricesLoaded || incoming.pricesLoaded,
    items
  };
  const unchanged = merged.pageIndex === current.pageIndex && merged.pageCount === current.pageCount && merged.totalProducts === current.totalProducts && merged.hasNext === current.hasNext && merged.pricesLoaded === current.pricesLoaded && merged.items.length === current.items.length && merged.items.every((item, index) => {
    const previous = current.items[index];
    return previous != null && item.skuId === previous.skuId && item.priceToken === previous.priceToken && item.title === previous.title && item.mainImage === previous.mainImage && item.price === previous.price && item.jdPrice === previous.jdPrice && item.originalPrice === previous.originalPrice && item.itemUrl === previous.itemUrl && item.sourcePage === previous.sourcePage;
  });
  return unchanged ? current : merged;
}
function addJdShopProducts(products, items) {
  let added = 0;
  for (const item of items) {
    const current = products.get(item.skuId);
    if (!current) {
      products.set(item.skuId, item);
      added += 1;
    } else {
      products.set(item.skuId, mergeJdShopProduct(current, item));
    }
  }
  return added;
}
function scrollSnapshotPage(key2, snapshot) {
  const keyPage = Math.floor(Number(key2.match(/^page:(\d+)$/u)?.[1]));
  const snapshotPage = Math.floor(Number(snapshot.pageIndex));
  return Number.isFinite(snapshotPage) && snapshotPage > 0 ? snapshotPage : Number.isFinite(keyPage) && keyPage > 0 ? keyPage : 1;
}
async function readJdShopScrollSnapshot(context, signal) {
  if (!context.driver.readScrollSnapshot) {
    throw new Error("\u5F53\u524D\u4EAC\u4E1C\u5E97\u94FA\u6EDA\u52A8\u5546\u54C1\u8BFB\u53D6\u5668\u4E0D\u53EF\u7528");
  }
  const snapshot = normalizeJdShopScrollSnapshot(
    await context.driver.readScrollSnapshot({ signal }),
    context.data
  );
  if (!snapshot?.detected) throw new Error("\u5F53\u524D\u9875\u9762\u5DF2\u4E0D\u518D\u662F\u53EF\u6EDA\u52A8\u52A0\u8F7D\u7684\u4EAC\u4E1C\u5E97\u94FA\u5546\u54C1\u9875");
  return snapshot;
}
async function waitForJdShopScrollSnapshot(input) {
  const startedAt = Date.now();
  let last = await readJdShopScrollSnapshot(input.context, input.signal);
  while (last.items.length < input.minimumItemCount && last.hasNext !== false && Date.now() - startedAt < JD_SHOP_SCROLL_LIST_SETTLE_TIMEOUT_MS) {
    await waitForDelay(400, input.signal);
    last = await readJdShopScrollSnapshot(input.context, input.signal);
  }
  return last;
}
async function collectJdShopScrollProducts(input) {
  if (!input.context.driver.loadNextScrollPage) {
    throw new Error("\u5F53\u524D\u4EAC\u4E1C\u5E97\u94FA\u6EDA\u52A8\u5546\u54C1\u52A0\u8F7D\u5668\u4E0D\u53EF\u7528");
  }
  const checkpointLiveSnapshot = (snapshot) => {
    const pages = jdShopScrollPagesFromLoadedProducts({
      ...input.context.data,
      currentPage: snapshot.currentPage,
      pageSize: snapshot.pageSize,
      pageCount: snapshot.pageCount,
      totalProducts: snapshot.totalProducts,
      ...snapshot.hasNext === void 0 ? {} : { hasNext: snapshot.hasNext },
      loadedProducts: snapshot.items
    });
    for (const [page, value] of pages) {
      input.checkpointSnapshot(jdShopPageSnapshotKey(page), value);
    }
  };
  let live = await readJdShopScrollSnapshot(input.context, input.signal);
  if (live.items.length === 0 && live.hasNext !== false) {
    live = await waitForJdShopScrollSnapshot({
      context: input.context,
      signal: input.signal,
      minimumItemCount: 1
    });
  }
  checkpointLiveSnapshot(live);
  const products = /* @__PURE__ */ new Map();
  const sortedSnapshots = () => Array.from(input.snapshots.entries()).sort((left, right) => scrollSnapshotPage(left[0], left[1]) - scrollSnapshotPage(right[0], right[1]));
  for (const [, snapshot] of sortedSnapshots()) addJdShopProducts(products, snapshot.items);
  addJdShopProducts(products, live.items);
  let currentPage = Math.max(
    live.currentPage,
    ...Array.from(products.values(), (item) => item.sourcePage)
  );
  let pageCount = Math.max(live.pageCount, currentPage, input.context.data.pageCount);
  let hasNext = live.hasNext ?? input.context.data.hasNext;
  let totalProducts = scrollTotalOrNull(
    live.totalProducts ?? input.context.data.totalProducts,
    products.size,
    hasNext
  );
  const initialLoadedCount = products.size;
  const desiredItemCount = totalProducts == null ? Math.max(JD_SHOP_SCROLL_DEFAULT_ITEM_LIMIT, initialLoadedCount) : Math.min(totalProducts, Math.max(JD_SHOP_SCROLL_DEFAULT_ITEM_LIMIT, initialLoadedCount));
  const progressPageCount = Math.max(
    currentPage,
    Math.ceil(Math.max(1, desiredItemCount) / Math.max(1, live.pageSize))
  );
  let stalls = 0;
  let steps = 0;
  while (products.size < desiredItemCount && hasNext !== false && steps < JD_SHOP_SCROLL_MAX_STEPS) {
    throwIfAborted2(input.signal);
    const beforeCount = products.size;
    const expectedPage = currentPage + 1;
    let responsePage = null;
    let loadError;
    try {
      const response = await input.context.driver.loadNextScrollPage({
        expectedPage,
        scrollDelta: live.scrollDelta,
        signal: input.signal
      });
      if (response != null) {
        responsePage = normalizeJdShopWhxPage(response, {
          data: input.context.data,
          page: expectedPage,
          pageUrl: input.context.data.shopUrl
        });
        const responsePageIndex = responsePage.pageIndex ?? expectedPage;
        if (responsePageIndex <= currentPage) {
          throw new Error(`\u4EAC\u4E1C\u5E97\u94FA\u6EDA\u52A8\u540E\u6CA1\u6709\u8FDB\u5165\u65B0\u7684\u5546\u54C1\u9875\uFF08\u5F53\u524D ${currentPage}\uFF0C\u5B9E\u9645 ${responsePageIndex}\uFF09`);
        }
        input.checkpointSnapshot(jdShopPageSnapshotKey(responsePageIndex), responsePage);
        addJdShopProducts(products, responsePage.items);
        currentPage = responsePageIndex;
        pageCount = Math.max(pageCount, responsePage.pageCount, currentPage);
        totalProducts = responsePage.totalProducts ?? totalProducts;
      }
    } catch (error) {
      throwIfAborted2(input.signal);
      loadError = error;
    }
    live = await waitForJdShopScrollSnapshot({
      context: input.context,
      signal: input.signal,
      minimumItemCount: responsePage?.hasNext === false ? 0 : Math.max(beforeCount + 1, products.size)
    });
    checkpointLiveSnapshot(live);
    addJdShopProducts(products, live.items);
    currentPage = Math.max(
      currentPage,
      live.currentPage,
      ...Array.from(products.values(), (item) => item.sourcePage)
    );
    pageCount = Math.max(pageCount, live.pageCount, currentPage);
    hasNext = responsePage?.hasNext === false || live.hasNext === false ? false : responsePage?.hasNext ?? live.hasNext ?? hasNext;
    totalProducts = scrollTotalOrNull(
      responsePage?.totalProducts ?? live.totalProducts ?? totalProducts,
      products.size,
      hasNext
    );
    steps += 1;
    const added = products.size - beforeCount;
    stalls = added > 0 ? 0 : stalls + 1;
    const currentProgressPage = Math.min(progressPageCount, Math.max(1, currentPage));
    input.context.onProgress?.({
      page: currentProgressPage,
      pageCount: progressPageCount,
      itemCount: products.size
    });
    input.emit({
      type: "progress",
      value: {
        current: Math.min(products.size, desiredItemCount),
        total: Math.max(1, desiredItemCount),
        message: `\u5DF2\u83B7\u53D6\u5230 ${products.size} \u4E2A\u5546\u54C1`
      }
    });
    if (added === 0 && loadError && stalls >= JD_SHOP_SCROLL_MAX_STALLS) {
      throw loadError;
    }
    if (stalls >= JD_SHOP_SCROLL_MAX_STALLS && hasNext !== false) {
      throw new Error("\u4EAC\u4E1C\u5E97\u94FA\u8FDE\u7EED\u6EDA\u52A8\u540E\u6CA1\u6709\u52A0\u8F7D\u51FA\u65B0\u5546\u54C1");
    }
  }
  if (products.size < desiredItemCount && hasNext !== false && steps >= JD_SHOP_SCROLL_MAX_STEPS) {
    throw new Error("\u4EAC\u4E1C\u5E97\u94FA\u81EA\u52A8\u52A0\u8F7D\u5DF2\u8FBE\u5230\u5B89\u5168\u6B65\u6570\u4E0A\u9650");
  }
  const completedState = jdShopPageRange(input.context.data).observe(input.state, {
    currentLogicalPage: Math.max(1, currentPage),
    totalLogicalPages: totalProducts != null ? Math.max(1, Math.ceil(totalProducts / Math.max(1, live.pageSize))) : hasNext === false ? Math.max(1, currentPage) : void 0
  });
  if (completedState !== input.state) input.emit({ type: "state", value: completedState });
  const items = Array.from(products.values());
  const collectedPages = new Set(items.map((item) => item.sourcePage)).size;
  return {
    collectedPages,
    pricedProducts: items.filter((item) => item.price != null).length,
    items,
    currentPage,
    pageCount,
    totalProducts,
    ...hasNext === void 0 ? {} : { hasNext }
  };
}
var jdShopProductCollection = createCollectionFeature({
  namespace: "jd-shop-products",
  version: 3,
  identify: (context) => ({
    identityKey: `jd:shop:${context.data.shopId}`,
    scopeKey: context.data.productScopeKey
  }),
  initialState: (context) => jdShopPageRange(context.data).initialState({
    currentLogicalPage: context.data.currentPage,
    totalLogicalPages: jdShopKnownTotalPages(context.data)
  }),
  targetKey: (target, context) => jdShopPageRange(context.data).targetKey(target),
  store: {
    maxScopes: 40,
    maxSnapshotsPerScope: 100,
    ttlMs: 30 * 60 * 1e3,
    mergeSnapshot: mergeJdShopProductPage
  },
  async collect({
    context,
    target,
    state,
    snapshots,
    signal,
    checkpointSnapshot,
    resolveSnapshot,
    emit
  }) {
    if (context.data.collectionMode === "whx-scroll-page") {
      return collectJdShopScrollProducts({
        context,
        state,
        snapshots,
        signal,
        checkpointSnapshot,
        emit
      });
    }
    const loadPage = context.driver.loadPage;
    if (!loadPage) throw new Error("\u5F53\u524D\u4EAC\u4E1C\u5E97\u94FA\u5546\u54C1\u5206\u9875\u8BFB\u53D6\u5668\u4E0D\u53EF\u7528");
    const pageRange = jdShopPageRange(context.data);
    const advance = parseJdShopListRoute(new URL(context.data.shopUrl).pathname)?.advance === true;
    let pageCount = target.logicalPageCount;
    let sourcePageCount = context.data.pageCount;
    let sourceTotalProducts = context.data.totalProducts;
    let collectedPages = 0;
    const items = [];
    const seen = /* @__PURE__ */ new Set();
    let itemCount = 0;
    for (let page = 1; page <= pageCount; page += 1) {
      if (signal.aborted) throw signal.reason instanceof Error ? signal.reason : new Error("\u5546\u54C1\u91C7\u96C6\u5DF2\u53D6\u6D88");
      const pageUrl = jdShopPageUrl(context.data.shopUrl, page);
      const snapshotKey = jdShopPageSnapshotKey(page);
      const snapshot = await resolveSnapshot(snapshotKey, async (current, checkpoint) => {
        let next = current;
        if (!next) {
          let loaded;
          try {
            loaded = await loadPage({ page, signal });
          } catch (error) {
            throw new Error(`\u4EAC\u4E1C\u5E97\u94FA\u7B2C ${page} \u9875\u5546\u54C1\u63A5\u53E3\u8BFB\u53D6\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
          }
          next = checkpoint(normalizeJdShopModulePage(loaded.moduleBody, {
            data: context.data,
            page,
            pageUrl
          }));
        }
        if (!advance && page === 1 && next.pageCount !== context.data.pageCount) {
          throw new Error(`\u5546\u54C1\u603B\u9875\u6570\u5DF2\u4ECE ${context.data.pageCount} \u53D8\u4E3A ${next.pageCount}\uFF0C\u8BF7\u5237\u65B0\u4FA7\u680F\u540E\u91CD\u8BD5`);
        }
        if (!next.pricesLoaded) {
          const prices = /* @__PURE__ */ new Map();
          let priceBodies;
          try {
            priceBodies = await context.driver.loadPrices?.({ products: next.items, signal }) ?? [];
          } catch (error) {
            throw new Error(`\u4EAC\u4E1C\u5E97\u94FA\u7B2C ${page} \u9875\u4EF7\u683C\u63A5\u53E3\u8BFB\u53D6\u5931\u8D25\uFF1A${error instanceof Error ? error.message : String(error)}`);
          }
          for (const body of priceBodies) {
            for (const price2 of normalizeJdShopPrices(body)) prices.set(price2.skuId, price2);
          }
          next = {
            ...next,
            pricesLoaded: true,
            items: next.items.map((item) => ({ ...item, ...prices.get(item.skuId) ?? {} }))
          };
        }
        return next;
      });
      if (advance && page === 1) {
        sourcePageCount = snapshot.pageCount;
        sourceTotalProducts = snapshot.totalProducts ?? null;
        pageCount = pageRange.resolveTarget(pageRange.observe(state, { totalLogicalPages: sourcePageCount })).logicalPageCount;
      }
      collectedPages += 1;
      for (const item of snapshot.items) {
        if (!seen.has(item.skuId)) {
          seen.add(item.skuId);
          items.push(item);
        }
      }
      itemCount += snapshot.items.length;
      context.onProgress?.({ page, pageCount, itemCount });
      emit({
        type: "progress",
        value: { current: page, total: pageCount, message: `\u5DF2\u8BFB\u53D6\u7B2C ${page}/${pageCount} \u9875` }
      });
    }
    const completedState = pageRange.observe(state, {
      currentLogicalPage: collectedPages,
      ...advance ? { totalLogicalPages: sourcePageCount } : {}
    });
    if (completedState !== state) emit({ type: "state", value: completedState });
    return {
      collectedPages,
      pricedProducts: items.filter((item) => item.price != null).length,
      items,
      currentPage: collectedPages,
      pageCount: sourcePageCount,
      totalProducts: sourceTotalProducts
    };
  }
});
function restoreJdShopPageRange(context) {
  let restored = jdShopProductCollection.restore(context);
  let observedCurrentPage = context.data.currentPage;
  if (context.data.collectionMode === "whx-scroll-page") {
    for (const [page, snapshot] of jdShopScrollPagesFromLoadedProducts(context.data)) {
      observedCurrentPage = Math.max(observedCurrentPage, page);
      restored = jdShopProductCollection.dispatch(context, {
        type: "snapshot",
        key: jdShopPageSnapshotKey(page),
        value: snapshot
      });
    }
  }
  const nextState = jdShopPageRange(context.data).observe(restored.state, {
    currentLogicalPage: observedCurrentPage,
    totalLogicalPages: jdShopKnownTotalPages(context.data)
  });
  if (nextState !== restored.state) {
    restored = jdShopProductCollection.dispatch(context, { type: "state", value: nextState });
  }
  return restored;
}
function observeJdShopProductCollection(data, snapshot) {
  const context = {
    data,
    driver: jdShopBrowserPageDriver
  };
  let restored = restoreJdShopPageRange(context);
  if (snapshot) {
    restored = jdShopProductCollection.dispatch(context, {
      type: "snapshot",
      key: jdShopPageSnapshotKey(snapshot.pageIndex ?? data.currentPage),
      value: snapshot
    });
  }
  const currentPage = Math.max(data.currentPage, restored.state.visitedMaxLogicalPage);
  if (data.collectionMode === "whx-scroll-page") {
    const products = /* @__PURE__ */ new Map();
    let pageCount = Math.max(data.pageCount, currentPage);
    let totalProducts = data.totalProducts;
    let hasNext = data.hasNext;
    const snapshots = Array.from(restored.snapshots.entries()).sort((left, right) => scrollSnapshotPage(left[0], left[1]) - scrollSnapshotPage(right[0], right[1]));
    for (const [key2, value] of snapshots) {
      addJdShopProducts(products, value.items);
      pageCount = Math.max(pageCount, value.pageCount, scrollSnapshotPage(key2, value));
      totalProducts = value.totalProducts ?? totalProducts;
      hasNext = value.hasNext ?? hasNext;
    }
    totalProducts = scrollTotalOrNull(totalProducts, products.size, hasNext);
    return {
      ...data,
      currentPage,
      pageCount,
      totalProducts,
      ...hasNext === void 0 ? {} : { hasNext },
      loadedProducts: Array.from(products.values())
    };
  }
  return currentPage === data.currentPage ? data : { ...data, currentPage };
}
function jdShopProductRunInput(input) {
  const context = {
    data: input.data,
    driver: input.driver ?? jdShopBrowserPageDriver,
    onProgress: input.onProgress
  };
  const restored = restoreJdShopPageRange(context);
  return { context, target: jdShopPageRange(context.data).resolveTarget(restored.state) };
}
function jdShopProductTarget(data) {
  const pageRange = jdShopPageRange(data);
  return pageRange.resolveTarget(
    pageRange.initialState({
      currentLogicalPage: data.currentPage,
      totalLogicalPages: jdShopKnownTotalPages(data)
    })
  );
}

// packages/jd/jd/shop/viewmodel.ts
var JD_SHOP_SCROLL_OUTPUT_CACHE_VERSION = "whx-scroll-300-v2";
function actionMetadata(input) {
  return {
    cacheResourceKind: input.kind,
    cacheSourceIdentity: input.identity,
    cacheLabel: input.label,
    readyTooltip: input.readyTooltip,
    runningLabel: "\u5BFC\u51FA\u4E2D",
    runningMessage: input.runningMessage,
    doneLabel: "\u9884\u89C8",
    doneTooltip: "\u9884\u89C8\u5BFC\u51FA\u6570\u636E",
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: "\u91CD\u65B0\u5BFC\u51FA\u6570\u636E",
    initialProgress: 12,
    ...input.blockInteraction ? {
      blockInteraction: true,
      cancelCapability: JD_SHOP_CANCEL_PRODUCTS_CAPABILITY,
      cancelActionId: "cancel-products",
      silentCancelErrorCodes: "ACTION_CANCELLED",
      silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
    } : {}
  };
}
function jdShopNeedsVirtualScroll(data) {
  if (data.collectionMode !== "whx-scroll-page") return false;
  const loadedCount = data.loadedProducts?.length ?? 0;
  const currentResultComplete = data.hasNext === false || data.hasNext !== true && data.totalProducts != null && loadedCount >= data.totalProducts;
  return !currentResultComplete && loadedCount < JD_SHOP_SCROLL_DEFAULT_ITEM_LIMIT;
}
function jdShopProductsCacheIdentity(data) {
  const identity = data.pageType === "products" ? `${data.shopId}:${data.productScopeKey}:products` : `${data.shopId}:home:products`;
  if (parseJdShopListRoute(new URL(data.shopUrl).pathname)?.advance) return `${identity}:advance-html-v1`;
  return data.collectionMode === "whx-scroll-page" ? `${identity}:${JD_SHOP_SCROLL_OUTPUT_CACHE_VERSION}` : identity;
}
function resource3(input) {
  return {
    id: input.id,
    title: input.title,
    type: input.type,
    ...input.token ? { referenceToken: input.token } : {},
    previewable: true,
    actions: [input.action],
    metadata: { cardActionId: input.action.id, doneAction: "preview" }
  };
}
function buildJdShopResult(input) {
  const data = input.data;
  const entityKey = `jd:shop:${data.shopId}`;
  const scrollLoadedCount = data.loadedProducts?.length ?? 0;
  const needsVirtualScroll = jdShopNeedsVirtualScroll(data);
  const productPageCount = jdShopProductTarget(data).logicalPageCount;
  const estimatedProductCount = Math.min(
    data.totalProducts ?? productPageCount * data.pageSize,
    productPageCount * data.pageSize
  );
  const productPageScope = data.currentPage === 1 ? "\u7B2C 1 \u9875" : `\u524D ${data.currentPage} \u9875`;
  const commonPayload = { ...data };
  const profile = resource3({
    id: "jd-shop:profile",
    title: "\u5E97\u94FA\u4FE1\u606F",
    type: "document",
    token: "@\u5E97\u94FA\u4FE1\u606F",
    action: {
      id: "export-profile",
      type: "export",
      label: "\u5BFC\u51FA\u6570\u636E",
      capability: JD_SHOP_EXPORT_PROFILE_CAPABILITY,
      tooltip: "\u5BFC\u51FA\u5F53\u524D\u4EAC\u4E1C\u5E97\u94FA\u516C\u5F00\u4FE1\u606F",
      payload: commonPayload,
      defaultState: "ready",
      metadata: actionMetadata({
        kind: "jd-shop.profile.txt",
        identity: data.shopId,
        label: "\u5E97\u94FA\u4FE1\u606F",
        runningMessage: "\u6B63\u5728\u751F\u6210\u5E97\u94FA\u4FE1\u606F",
        readyTooltip: "\u70B9\u51FB\u5BFC\u51FA\u5E97\u94FA\u4FE1\u606F"
      })
    }
  });
  const products = resource3({
    id: "jd-shop:products",
    title: data.collectionMode === "whx-scroll-page" ? "\u5546\u54C1\u4FE1\u606F" : data.pageType === "products" ? `${data.sortLabel} x ${productPageScope}` : "\u5546\u54C1\u4FE1\u606F",
    type: "data-table",
    token: "@\u5546\u54C1\u4FE1\u606F",
    action: {
      id: "export-products",
      type: "export",
      label: "\u5BFC\u51FA\u6570\u636E",
      capability: JD_SHOP_EXPORT_PRODUCTS_CAPABILITY,
      tooltip: data.collectionMode === "whx-scroll-page" ? needsVirtualScroll ? `\u9ED8\u8BA4\u81EA\u52A8\u52A0\u8F7D\u81F3 ${JD_SHOP_SCROLL_DEFAULT_ITEM_LIMIT} \u4E2A\u5546\u54C1\u5E76\u5BFC\u51FA\uFF1B\u5982\u9700\u66F4\u591A\uFF0C\u53EF\u5148\u5728\u9875\u9762\u7EE7\u7EED\u5411\u4E0B\u6EDA\u52A8` : `\u5BFC\u51FA\u5F53\u524D\u5DF2\u52A0\u8F7D\u7684 ${scrollLoadedCount} \u4E2A\u5546\u54C1` : data.pageType === "products" ? `\u9ED8\u8BA4\u8BFB\u53D6\u524D ${productPageCount} \u9875\u5E76\u5BFC\u51FA\u7EA6 ${estimatedProductCount} \u4E2A\u5546\u54C1` : "\u70B9\u51FB\u67E5\u770B\u5546\u54C1\u4FE1\u606F",
      payload: commonPayload,
      defaultState: "ready",
      metadata: actionMetadata({
        kind: "jd-shop.products.xlsx",
        identity: jdShopProductsCacheIdentity(data),
        label: "\u5546\u54C1\u4FE1\u606F",
        runningMessage: data.pageType === "products" ? needsVirtualScroll ? "\u6B63\u5728\u52A0\u8F7D\u5E76\u5BFC\u51FA\u5546\u54C1\u4FE1\u606F" : "\u6B63\u5728\u5BFC\u51FA\u5546\u54C1\u4FE1\u606F" : "\u6B63\u5728\u68C0\u67E5\u5546\u54C1\u5217\u8868",
        readyTooltip: data.pageType === "products" ? data.collectionMode === "whx-scroll-page" ? needsVirtualScroll ? `\u9ED8\u8BA4\u81EA\u52A8\u52A0\u8F7D\u81F3 ${JD_SHOP_SCROLL_DEFAULT_ITEM_LIMIT} \u4E2A\u5546\u54C1\u5E76\u5BFC\u51FA` : `\u5BFC\u51FA\u5F53\u524D\u5DF2\u52A0\u8F7D\u7684 ${scrollLoadedCount} \u4E2A\u5546\u54C1` : "\u70B9\u51FB\u5BFC\u51FA\u5546\u54C1\u4FE1\u606F" : "\u70B9\u51FB\u67E5\u770B\u5546\u54C1\u4FE1\u606F",
        blockInteraction: needsVirtualScroll
      })
    }
  });
  const hasProductList = data.pageType === "products";
  const resources = hasProductList ? [profile, products] : [profile];
  const filterSummary = data.filters.map((filter2) => `${filter2.label}\uFF1A${filter2.value}`).join("\u3001");
  const message = [
    `\u6B63\u5728\u67E5\u770B\u4EAC\u4E1C\u5E97\u94FA\u300C**${data.shopName}**\u300D\u3002`,
    data.categoryName ? `\u5F53\u524D\u5206\u7C7B\uFF1A**${data.categoryName}**` : "",
    filterSummary ? `\u7B5B\u9009\u6761\u4EF6\uFF1A**${filterSummary}**` : ""
  ].filter(Boolean).join("\n");
  const viewModel = {
    schemaVersion: 1,
    site: "jd",
    platform: "jd",
    module: "jd.shop",
    pageType: "shop",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: data.shopId,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "shop",
      entityId: data.shopId
    },
    scope: {
      entityKey,
      // 分类、排序和筛选变化只替换商品资源，店铺会话本身保持不动。
      // 若把店铺实体键同时当成 datasetKey，宿主只能把这些变化识别为
      // contentChange，进而刷新整块问问达比内容。
      datasetKey: data.pageType === "products" ? `${entityKey}:${data.productScopeKey}` : `${entityKey}:home`,
      pageKey: data.pageType === "products" ? `page=${data.currentPage}` : "home",
      cacheKey: entityKey
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "append-resources",
      urlChange: "append",
      contentChange: "refresh"
    },
    interaction: { composerEnabled: true },
    resources,
    card: {
      title: "\u5E97\u94FA\u4FE1\u606F",
      info: {
        shop: {
          name: data.shopName,
          meta: [
            { id: "platform", label: "\u5E73\u53F0", value: "\u4EAC\u4E1C" },
            { id: "shop-id", label: "\u5E97\u94FAID", value: data.shopId, copyable: true }
          ]
        }
      },
      sections: [
        {
          kind: "resources",
          id: "jd-shop-resources",
          title: "\u8D44\u6E90/\u6570\u636E",
          resourceIds: resources.map((resource4) => resource4.id)
        }
      ]
    },
    suggestions: hasProductList ? [
      {
        id: "jd-shop-products",
        label: "\u5206\u6790\u5546\u54C1\u7ED3\u6784",
        prompt: "\u5206\u6790\u8FD9\u4E2A\u5E97\u94FA\u7684\u5546\u54C1\u7ED3\u6784 @\u5546\u54C1\u4FE1\u606F",
        requiredResources: [{ resourceId: "jd-shop:products" }]
      },
      {
        id: "jd-shop-price-sales",
        label: "\u62C6\u4EF7\u683C\u5E26\u548C\u9500\u91CF",
        prompt: "\u62C6\u89E3\u5F53\u524D\u5E97\u94FA\u4EF7\u683C\u5E26\u548C\u9500\u91CF\u5206\u5E03 @\u5546\u54C1\u4FE1\u606F",
        requiredResources: [{ resourceId: "jd-shop:products" }]
      }
    ] : [{
      id: "jd-shop-profile",
      label: "\u4E86\u89E3\u5E97\u94FA\u4FE1\u606F",
      prompt: "\u6839\u636E\u5E97\u94FA\u516C\u5F00\u4FE1\u606F\uFF0C\u4ECB\u7ECD\u8FD9\u4E2A\u5E97\u94FA @\u5E97\u94FA\u4FE1\u606F",
      requiredResources: [{ resourceId: "jd-shop:profile" }]
    }],
    references: [
      { token: "@\u5E97\u94FA\u4FE1\u606F", label: "\u5E97\u94FA\u4FE1\u606F", resourceId: "jd-shop:profile" },
      ...hasProductList ? [{ token: "@\u5546\u54C1\u4FE1\u606F", label: "\u5546\u54C1\u4FE1\u606F", resourceId: "jd-shop:products" }] : []
    ],
    message
  };
  return { data, viewModel };
}

// packages/jd/jd/shop/passive-observation.ts
var JD_SHOP_PRODUCTS_OBSERVATION = {
  id: "jd-shop-products",
  mode: "network-response",
  lifecycle: "page",
  request: { urlIncludes: ["functionId=moduleHtmlColor"] },
  captureBody: true
};
var JD_SHOP_SCROLL_PRODUCTS_OBSERVATION = {
  id: "jd-shop-scroll-products",
  mode: "network-response",
  lifecycle: "page",
  request: { urlIncludes: ["functionId=whx_searchWare"] },
  captureBody: true
};
var JD_SHOP_ACTION_STATE_OBSERVATION = {
  id: "jd-shop-action-state",
  mode: "poll",
  lifecycle: "sidepanel",
  intervalMs: 1e3,
  runImmediately: true
};
var jdShopObservations = [
  JD_SHOP_PRODUCTS_OBSERVATION,
  JD_SHOP_SCROLL_PRODUCTS_OBSERVATION,
  JD_SHOP_ACTION_STATE_OBSERVATION
];
var pendingActionDataByIdentity = /* @__PURE__ */ new Map();
var MAX_OBSERVED_SCOPES = 80;
function record12(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function clean2(value, max = 2048) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function parsedJsonRecord(value) {
  if (typeof value !== "string") return record12(value);
  try {
    return record12(JSON.parse(value));
  } catch {
    return null;
  }
}
function requestData(input) {
  try {
    const url = new URL(input.requestUrl);
    const postParams = new URLSearchParams(input.postData ?? "");
    const postJson = parsedJsonRecord(input.postData);
    const functionId = clean2(
      url.searchParams.get("functionId") ?? postParams.get("functionId") ?? postJson?.functionId,
      128
    );
    if (functionId !== "moduleHtmlColor" && functionId !== "whx_searchWare") return null;
    const rawBody = url.searchParams.get("body") ?? postParams.get("body") ?? postJson?.body ?? postJson;
    return { functionId, body: parsedJsonRecord(rawBody) ?? {} };
  } catch {
    return null;
  }
}
function requestBodyRecords(body) {
  const result = [];
  const queue = [{ value: body, depth: 0 }];
  const seen = /* @__PURE__ */ new Set();
  while (queue.length && result.length < 64) {
    const current = queue.shift();
    if (seen.has(current.value)) continue;
    seen.add(current.value);
    result.push(current.value);
    if (current.depth >= 2) continue;
    for (const child of Object.values(current.value)) {
      const nested2 = record12(child);
      if (nested2) queue.push({ value: nested2, depth: current.depth + 1 });
    }
  }
  return result;
}
function requestBodyText(body, keys2, options = {}) {
  const values = requestBodyRecords(body).flatMap((candidate) => keys2.map((key2) => clean2(candidate[key2], 256)).filter(Boolean));
  return options.preferNonZero ? values.find((value) => value !== "0") ?? values[0] ?? "" : values[0] ?? "";
}
function whxProductScope(input) {
  const requestedCategoryId = requestBodyText(
    input.body,
    ["categoryId", "cid", "cateId", "shopCategoryId", "classifyId"],
    { preferNonZero: true }
  );
  const categoryId = requestedCategoryId || input.base.categoryId || "0";
  const categoryName = requestBodyText(
    input.body,
    ["categoryName", "cateName", "shopCategoryName", "categoryTitle"]
  ) || (categoryId === input.base.categoryId ? input.base.categoryName ?? "" : "");
  const orderBy = requestBodyText(input.body, ["orderBy"]) || input.base.orderBy || "0";
  const requestDirection = requestBodyText(input.body, ["direction"]);
  const direction = requestDirection === "0" ? "0" : requestDirection === "1" ? "1" : input.base.direction;
  const sortLabel = jdShopSortLabel(orderBy, direction, input.base.sortLabel);
  const productScopeKey = JSON.stringify({
    shopId: input.base.shopId,
    categoryId,
    pageSize: 30,
    collectionMode: "whx-scroll-page",
    orderBy,
    direction,
    filters: input.base.filters.map((filter2) => [filter2.key, filter2.value])
  });
  return { categoryId, categoryName, orderBy, direction, sortLabel, productScopeKey };
}
function mergeLoadedProducts(current, incoming) {
  const result = current.map((item) => ({ ...item }));
  const indexes = new Map(result.map((item, index) => [item.skuId, index]));
  for (const item of incoming) {
    const index = indexes.get(item.skuId);
    if (index == null) {
      indexes.set(item.skuId, result.length);
      result.push(item);
      continue;
    }
    const previous = result[index];
    result[index] = {
      ...previous,
      ...item,
      ...item.mainImage || previous.mainImage ? { mainImage: item.mainImage || previous.mainImage } : {},
      price: item.price ?? previous.price,
      jdPrice: item.jdPrice ?? previous.jdPrice,
      originalPrice: item.originalPrice ?? previous.originalPrice
    };
  }
  return result;
}
function identityKey(tabId, shopId) {
  return `${tabId ?? "unknown"}:${shopId}`;
}
function pendingActionEntriesForTab(tabId) {
  const prefix = `${tabId ?? "unknown"}:`;
  return Array.from(pendingActionDataByIdentity.entries()).filter(([key2]) => key2.startsWith(prefix));
}
function responseJson2(bodyText, base64Encoded) {
  const text3 = base64Encoded ? import_node_buffer3.Buffer.from(bodyText ?? "", "base64").toString("utf8") : bodyText ?? "";
  try {
    return JSON.parse(text3);
  } catch {
    return null;
  }
}
function seedJdShopObservationData(context, data) {
  if (data.pageType !== "products") return data;
  return observeJdShopProductCollection(data);
}
function recordJdShopActionCollection(input) {
  const collectedPages = Math.max(1, Math.floor(input.collectedPages));
  const currentPage = input.collection?.currentPage ?? input.collection?.items.reduce((maximum, item) => Math.max(maximum, item.sourcePage), 1) ?? collectedPages;
  const data = observeJdShopProductCollection({
    ...input.data,
    currentPage: Math.max(input.data.currentPage, currentPage),
    ...input.collection?.pageCount != null ? { pageCount: Math.max(input.data.pageCount, input.collection.pageCount) } : {},
    ...input.collection?.totalProducts !== void 0 ? { totalProducts: input.collection.totalProducts } : {},
    ...input.collection?.hasNext === void 0 ? {} : { hasNext: input.collection.hasNext },
    ...input.data.collectionMode === "whx-scroll-page" && input.collection ? { loadedProducts: input.collection.items } : {}
  });
  const key2 = identityKey(input.context.tabId, data.shopId);
  pendingActionDataByIdentity.delete(key2);
  pendingActionDataByIdentity.set(key2, data);
  while (pendingActionDataByIdentity.size > MAX_OBSERVED_SCOPES) {
    const oldest = pendingActionDataByIdentity.keys().next().value;
    if (oldest == null) break;
    pendingActionDataByIdentity.delete(oldest);
  }
}
async function observeJdShop(context) {
  if (context.event.mode === "poll") {
    if (context.observation.id !== JD_SHOP_ACTION_STATE_OBSERVATION.id) return null;
    const shopId = jdShopIdFromUrl(context.url);
    let entry;
    if (shopId) {
      const key3 = identityKey(context.tabId, shopId);
      const data2 = pendingActionDataByIdentity.get(key3);
      if (data2) entry = [key3, data2];
    } else {
      const entries2 = pendingActionEntriesForTab(context.tabId);
      if (entries2.length !== 1) return null;
      entry = entries2[0];
    }
    if (!entry) return null;
    const [key2, data] = entry;
    const raw2 = record12(await context.eval(JD_SHOP_PROBE_JS).catch(() => null));
    if (!raw2) return null;
    const current = normalizeJdShopData(raw2, { url: context.url, title: context.title });
    if (!current) return null;
    if (current.shopId !== data.shopId || current.productScopeKey !== data.productScopeKey) {
      pendingActionDataByIdentity.delete(key2);
      return null;
    }
    pendingActionDataByIdentity.delete(key2);
    return buildJdShopResult({
      data,
      url: context.url,
      title: context.title
    });
  }
  if (context.event.mode !== "network-response") return null;
  const request = requestData({
    requestUrl: context.event.request.url,
    postData: context.event.request.postData
  });
  if (!request) return null;
  const raw = record12(await context.eval(JD_SHOP_PROBE_JS).catch(() => null));
  if (!raw) return null;
  const base = normalizeJdShopData(raw, { url: context.url, title: context.title });
  if (!base) return null;
  const response = responseJson2(context.event.bodyText, context.event.base64Encoded);
  if (request.functionId === "whx_searchWare") {
    if (!response || !/^\/index-\d+\.html$/u.test(new URL(context.url).pathname)) return null;
    const scope = whxProductScope({ base, body: request.body });
    const promoted = {
      ...base,
      pageType: "products",
      collectionMode: "whx-scroll-page",
      pageSize: 30,
      categoryId: scope.categoryId,
      ...scope.categoryName ? { categoryName: scope.categoryName } : {},
      orderBy: scope.orderBy,
      direction: scope.direction,
      sortLabel: scope.sortLabel,
      productScopeKey: scope.productScopeKey
    };
    if (!scope.categoryName) delete promoted.categoryName;
    let snapshot2;
    try {
      snapshot2 = normalizeJdShopWhxPage(response, {
        data: promoted,
        pageUrl: context.url
      });
    } catch {
      return null;
    }
    const page2 = snapshot2.pageIndex ?? promoted.currentPage;
    const scopeChanged = promoted.productScopeKey !== base.productScopeKey || base.collectionMode !== "whx-scroll-page" || base.pageType !== "products";
    const replaceLoadedProducts = scopeChanged || page2 <= 1;
    const hasNext = snapshot2.hasNext ?? (scopeChanged ? void 0 : base.hasNext);
    const observed2 = {
      ...promoted,
      currentPage: scopeChanged ? page2 : Math.max(promoted.currentPage, page2),
      pageCount: scopeChanged ? Math.max(snapshot2.pageCount, page2) : Math.max(promoted.pageCount, snapshot2.pageCount, page2),
      totalProducts: snapshot2.totalProducts ?? (scopeChanged ? null : promoted.totalProducts),
      ...hasNext === void 0 ? {} : { hasNext },
      loadedProducts: replaceLoadedProducts ? snapshot2.items : mergeLoadedProducts(promoted.loadedProducts, snapshot2.items)
    };
    if (hasNext === void 0) delete observed2.hasNext;
    const collectionData2 = observeJdShopProductCollection(observed2, snapshot2);
    return buildJdShopResult({
      data: collectionData2,
      url: context.url,
      title: context.title
    });
  }
  const body = request.body;
  const page = Math.floor(Number(body.pageNo));
  if (!Number.isFinite(page) || page <= 0) return null;
  if (base.pageType !== "products" || base.collectionMode !== "module-html-page") return null;
  const requestShopId = clean2(body.shopId ?? body.venderId, 128);
  if (requestShopId && requestShopId !== base.shopId && requestShopId !== base.venderId) return null;
  const orderBy = clean2(body.orderBy, 32) || base.orderBy;
  const requestDirection = clean2(body.direction, 8);
  const direction = requestDirection === "0" ? "0" : requestDirection === "1" ? "1" : base.direction;
  const requestCategoryId = clean2(body.categoryId, 128);
  const categoryId = requestCategoryId && requestCategoryId !== "0" ? requestCategoryId : base.categoryId || requestCategoryId || "0";
  const filters3 = base.filters;
  const productScopeKey = JSON.stringify({
    shopId: base.shopId,
    categoryId,
    pageSize: base.pageSize,
    orderBy,
    direction,
    filters: filters3.map((filter2) => [filter2.key, filter2.value])
  });
  const observed = {
    ...base,
    currentPage: page,
    categoryId,
    orderBy,
    direction,
    sortLabel: jdShopSortLabel(orderBy, direction, base.sortLabel),
    productScopeKey
  };
  let snapshot;
  if (response) {
    try {
      snapshot = normalizeJdShopModulePage(response, {
        data: observed,
        page,
        pageUrl: context.url
      });
    } catch {
      snapshot = void 0;
    }
  }
  const collectionData = observeJdShopProductCollection(observed, snapshot);
  return buildJdShopResult({
    data: collectionData,
    url: context.url,
    title: context.title
  });
}

// packages/jd/jd/shop/profile.ts
function buildJdShopProfileText(data) {
  return `${[
    `\u5E97\u94FA\u540D\u79F0\uFF1A${data.shopName}`,
    "\u5E73\u53F0\uFF1A\u4EAC\u4E1C",
    `\u5E97\u94FAID\uFF1A${data.shopId}`,
    `\u5546\u5BB6ID\uFF1A${data.venderId ?? ""}`,
    `\u5E97\u94FA\u7C7B\u578B\uFF1A${data.selfSupport ? "\u4EAC\u4E1C\u81EA\u8425" : "\u7B2C\u4E09\u65B9\u5E97\u94FA"}`,
    `\u5E97\u94FA\u9875\u9762\uFF1A${data.shopUrl}`
  ].join("\n")}
`;
}

// packages/jd/jd/shop/action-handler.ts
var activeJdShopProductExports = /* @__PURE__ */ new Map();
function record13(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function safeSegment(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/gu, "").replace(/[\s.]+$/gu, "").replace(/^[\s.]+/gu, "").slice(0, 120);
  return cleaned || fallback;
}
function dateStamp(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function outputPath(data) {
  return ["\u4EAC\u4E1C", "\u5E97\u94FA", safeSegment(data.shopName, data.shopId), dateStamp()].join("/");
}
function jdShopProductsFileName(data) {
  return [
    `${safeSegment(data.shopName, "\u4EAC\u4E1C\u5E97\u94FA")}_\u5546\u54C1\u4FE1\u606F`,
    ...data.categoryName ? [safeSegment(data.categoryName, "\u5E97\u94FA\u5206\u7C7B")] : [],
    safeSegment(data.sortLabel, "\u7EFC\u5408\u6392\u5E8F")
  ].join("_") + ".xlsx";
}
function payloadData(context) {
  const payload = record13(context.payload);
  return normalizeJdShopData(payload, {
    url: context.url,
    title: typeof payload?.shopName === "string" ? payload.shopName : context.title
  });
}
async function refreshStaleHomeProductsData(context, data) {
  if (data.pageType === "products") return data;
  let raw;
  try {
    raw = await import_plugins12.browser.eval(JD_SHOP_PROBE_JS, { timeoutMs: 12e3 });
  } catch {
    raw = null;
  }
  const live = normalizeJdShopData(
    raw,
    { url: context.url, title: data.shopName || context.title }
  );
  return live?.shopId === data.shopId && live.pageType === "products" ? live : data;
}
var productsXlsx = createCollectionExport({
  source: jdShopProductCollection,
  resourceId: "jd-shop:products",
  artifactKey: (context) => jdShopProductsCacheIdentity(context.data),
  format: "xlsx",
  build: ({ context: { data }, dataset: collection }) => {
    const rows = collection.items.map((item) => ({
      image: "",
      title: item.title,
      skuId: item.skuId,
      price: item.price,
      jdPrice: item.jdPrice,
      originalPrice: item.originalPrice,
      shopName: data.shopName,
      shopType: data.selfSupport ? "\u4EAC\u4E1C\u81EA\u8425" : "\u4EAC\u4E1C\u5E97\u94FA",
      sourcePage: item.sourcePage,
      itemUrl: item.itemUrl
    }));
    return {
      path: outputPath(data),
      workbooks: [{
        fileName: jdShopProductsFileName(data),
        sheets: [{
          name: "\u5546\u54C1\u4FE1\u606F",
          freezeHeader: true,
          showGridLines: true,
          headerBold: false,
          columns: [
            { key: "image", header: "\u4E3B\u56FE", width: 15 },
            { key: "title", header: "\u5546\u54C1\u6807\u9898", width: 50 },
            { key: "skuId", header: "\u5546\u54C1ID", format: "text", width: 22 },
            { key: "price", header: "\u5230\u624B\u4EF7", format: "currency", decimals: 2, width: 12 },
            { key: "jdPrice", header: "\u4EAC\u4E1C\u4EF7", format: "currency", decimals: 2, width: 12 },
            { key: "originalPrice", header: "\u539F\u4EF7", format: "currency", decimals: 2, width: 12 },
            { key: "shopName", header: "\u6240\u5C5E\u5E97\u94FA", width: 28 },
            { key: "shopType", header: "\u5E97\u94FA\u7C7B\u578B", width: 12 },
            { key: "sourcePage", header: "\u9875\u7801", format: "integer", width: 9 },
            { key: "itemUrl", header: "\u5546\u54C1\u94FE\u63A5", width: 45 }
          ],
          rows,
          rowHeights: Object.fromEntries(rows.map((_, index) => [index + 2, 76])),
          images: collection.items.flatMap((item, index) => item.mainImage ? [{
            url: item.mainImage,
            referer: "https://mall.jd.com/",
            col: 0,
            row: index + 1,
            width: 96,
            height: 96
          }] : [])
        }]
      }]
    };
  }
});
function savedResult(input) {
  return {
    status: "done",
    runId: input.runId,
    count: input.count,
    collectedCount: input.count,
    message: input.message,
    outputFiles: input.saved.map((file) => file.path),
    fileIds: input.saved.map((file) => file.fileId).filter((id) => Boolean(id)),
    dataDir: input.dataDir
  };
}
var runJdShopAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === JD_SHOP_CANCEL_PRODUCTS_CAPABILITY) {
    if (context.tabId == null) {
      return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u5BFC\u51FA\u7684\u4EAC\u4E1C\u5E97\u94FA\u9875" };
    }
    const active = activeJdShopProductExports.get(context.tabId);
    if (!active) {
      return { status: "error", runId, errorCode: "ACTION_NOT_RUNNING", message: "\u5F53\u524D\u5BFC\u51FA\u4EFB\u52A1\u5DF2\u7ECF\u7ED3\u675F" };
    }
    jdShopProductCollection.cancelScope(active.collectionContext, "\u5546\u54C1\u5BFC\u51FA\u5DF2\u53D6\u6D88");
    await active.finished;
    return { status: "done", runId };
  }
  const data = payloadData(context);
  if (!data) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u4EAC\u4E1C\u5E97\u94FA\u4FE1\u606F" };
  if (context.capability === JD_SHOP_EXPORT_PRODUCTS_CAPABILITY) {
    const productData = await refreshStaleHomeProductsData(context, data);
    if (productData.pageType !== "products") {
      return {
        status: "error",
        runId,
        errorCode: "JD_SHOP_PRODUCTS_EMPTY",
        message: "\u5546\u54C1\u5217\u8868\u4E3A\u7A7A"
      };
    }
    const tabId = context.tabId;
    if (tabId != null && activeJdShopProductExports.has(tabId)) {
      return {
        status: "error",
        runId,
        errorCode: "ACTION_ALREADY_RUNNING",
        message: "\u5F53\u524D\u4EAC\u4E1C\u5E97\u94FA\u5DF2\u6709\u5546\u54C1\u5BFC\u51FA\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C"
      };
    }
    const runInput = jdShopProductRunInput({
      data: productData,
      driver: jdShopBrowserPageDriver,
      onProgress: ({ page, pageCount, itemCount }) => (0, import_plugins12.updateActionStatus)({
        phase: "running",
        progress: productData.collectionMode === "whx-scroll-page" ? Math.min(84, 8 + Math.floor(
          Math.min(itemCount, JD_SHOP_SCROLL_DEFAULT_ITEM_LIMIT) / JD_SHOP_SCROLL_DEFAULT_ITEM_LIMIT * 76
        )) : Math.min(84, 8 + Math.floor(page / Math.max(1, pageCount) * 76)),
        message: productData.collectionMode === "whx-scroll-page" ? `\u5DF2\u83B7\u53D6\u5230 ${itemCount} \u4E2A\u5546\u54C1` : `\u5DF2\u8BFB\u53D6\u7B2C ${page}/${pageCount} \u9875\uFF0C\u5171 ${itemCount} \u4E2A\u5546\u54C1`
      })
    });
    let finishExport;
    const finished = new Promise((resolve) => {
      finishExport = resolve;
    });
    if (tabId != null) {
      activeJdShopProductExports.set(tabId, {
        collectionContext: runInput.context,
        finished
      });
    }
    try {
      (0, import_plugins12.updateActionStatus)({
        phase: "running",
        progress: 8,
        message: jdShopNeedsVirtualScroll(productData) ? "\u6B63\u5728\u52A0\u8F7D\u5546\u54C1\u4FE1\u606F" : "\u6B63\u5728\u5BFC\u51FA\u5546\u54C1\u4FE1\u606F"
      });
      const exported = await productsXlsx.run({
        ...runInput,
        ...productData.collectionMode === "whx-scroll-page" ? { forceCollection: true } : {}
      });
      const collection = exported.dataset;
      if (collection.items.length === 0) {
        return { status: "error", runId, errorCode: "JD_SHOP_PRODUCTS_EMPTY", message: "\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5546\u54C1" };
      }
      if (!exported.ok || !exported.saved.length) {
        return { status: "error", runId, errorCode: "SAVE_FAILED", message: exported.message || "\u5546\u54C1\u4FE1\u606F\u4FDD\u5B58\u5931\u8D25" };
      }
      recordJdShopActionCollection({
        context,
        data: productData,
        collectedPages: collection.collectedPages,
        collection
      });
      const priceNote = collection.pricedProducts < collection.items.length ? `\uFF1B\u5176\u4E2D ${collection.pricedProducts} \u4E2A\u5546\u54C1\u53D6\u5F97\u5B9E\u65F6\u4EF7\u683C` : "";
      return savedResult({
        runId,
        count: collection.items.length,
        message: productData.collectionMode === "whx-scroll-page" ? `\u5DF2\u5BFC\u51FA ${collection.items.length} \u4E2A\u5546\u54C1${priceNote}` : `\u5DF2\u8BFB\u53D6 ${collection.collectedPages} \u9875\u5E76\u5BFC\u51FA ${collection.items.length} \u4E2A\u5546\u54C1${priceNote}`,
        ...exported
      });
    } catch (error) {
      if (error instanceof CollectionCancelledError) {
        return { status: "error", runId, errorCode: "ACTION_CANCELLED", message: "\u52A8\u4F5C\u5DF2\u53D6\u6D88" };
      }
      import_plugins12.logger.warn("jd-shop products export failed", {
        errorName: error instanceof Error ? error.name : typeof error,
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : void 0,
        shopId: productData.shopId,
        pageType: productData.pageType,
        currentPage: productData.currentPage,
        pageCount: productData.pageCount
      });
      return {
        status: "error",
        runId,
        errorCode: "JD_SHOP_PRODUCTS_EXPORT_FAILED",
        message: "\u5BFC\u51FA\u5931\u8D25\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u91CD\u8BD5"
      };
    } finally {
      if (tabId != null) {
        const active = activeJdShopProductExports.get(tabId);
        if (active?.collectionContext === runInput.context) activeJdShopProductExports.delete(tabId);
      }
      finishExport();
    }
  }
  if (context.capability === JD_SHOP_EXPORT_PROFILE_CAPABILITY) {
    (0, import_plugins12.updateActionStatus)({ phase: "running", progress: 72, message: "\u6B63\u5728\u751F\u6210\u5E97\u94FA\u4FE1\u606F" });
    const saved = await (0, import_plugins12.saveText)({
      path: outputPath(data),
      fileName: `${safeSegment(data.shopName, "\u4EAC\u4E1C\u5E97\u94FA")}_\u5E97\u94FA\u4FE1\u606F.txt`,
      text: buildJdShopProfileText(data),
      resourceCacheMetadata: {
        kind: "jd-shop.profile.txt",
        shopId: data.shopId,
        shopName: data.shopName
      }
    });
    if (!saved.ok || !saved.saved.length) {
      return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u5E97\u94FA\u4FE1\u606F\u4FDD\u5B58\u5931\u8D25" };
    }
    return savedResult({ runId, count: 1, message: "\u5DF2\u5BFC\u51FA\u5E97\u94FA\u4FE1\u606F", ...saved });
  }
  return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u4EAC\u4E1C\u5E97\u94FA\u52A8\u4F5C" };
};

// packages/jd/jd/shop/index.ts
var jdShopPage = {
  id: "builtin:jd-shop",
  match: matchJdShop,
  actions: {
    [JD_SHOP_EXPORT_PROFILE_CAPABILITY]: runJdShopAction,
    [JD_SHOP_EXPORT_PRODUCTS_CAPABILITY]: runJdShopAction,
    [JD_SHOP_CANCEL_PRODUCTS_CAPABILITY]: runJdShopAction
  },
  observations: () => jdShopObservations,
  observe: observeJdShop,
  async extract(context) {
    let data = normalizeJdShopData(await context.eval(JD_SHOP_PROBE_JS).catch(() => null), {
      url: context.url,
      title: context.title
    });
    if (!data || data.pageType === "products" && data.collectionMode !== "whx-scroll-page" && data.totalProducts == null) {
      await context.sleep(500);
      const stillCurrent = await context.eval("location.href").catch(() => "");
      if (stillCurrent !== context.url) return null;
      const retried = normalizeJdShopData(await context.eval(JD_SHOP_PROBE_JS).catch(() => null), {
        url: context.url,
        title: context.title
      });
      if (retried) data = retried;
    }
    if (data) data = seedJdShopObservationData(context, data);
    return data ? buildJdShopResult({ data, url: context.url, title: context.title }) : null;
  }
};

// packages/jd/jd/index.ts
var jdPlatformPackage = {
  manifest: jdPlatformManifest,
  // 保持已发布搜索和详情模块的顺序稳定；三个模块 URL 互斥。
  pages: [jdSearchPage, jdDetailPage, jdShopPage],
  canOpenSidePanel({ url }) {
    const context = { url, tabId: null };
    return { openable: this.pages.some((page) => page.match(context)) };
  },
  resolveSidePanelNavigation({ previousUrl, url }) {
    return resolveJdSidePanelNavigation(previousUrl, url);
  }
};
var jd_default = jdPlatformPackage;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  jdDetailPage,
  jdPlatformPackage,
  jdSearchPage,
  jdShopPage
});

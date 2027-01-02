"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// shang-ang/purchase-workbench/src/index.ts
var index_exports = {};
__export(index_exports, {
  default: () => index_default
});
module.exports = __toCommonJS(index_exports);

// shang-ang/purchase-workbench/src/manifest.ts
var manifest = {
  schemaVersion: 1,
  packageId: "shang-ang-purchase-workbench",
  displayName: "\u4E0A\u6602\u91C7\u8D2D\u5408\u540C\u5DE5\u4F5C\u53F0",
  version: "0.2.1",
  platform: "shang-ang",
  sites: [],
  pages: []
};

// shang-ang/purchase-workbench/src/index.ts
var index_default = {
  manifest,
  pages: [],
  canOpenSidePanel: () => ({ openable: false })
};

"use strict";
// Firebase Cloud Functions - Main Entry Point
// The Fits - AI Fashion Assistant
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWeather = exports.dailyOutfit = exports.inStoreAssistant = exports.generateOutfits = exports.embedItem = exports.classifyItem = void 0;
const classifyItem_1 = require("./ai/classifyItem");
Object.defineProperty(exports, "classifyItem", { enumerable: true, get: function () { return classifyItem_1.classifyItem; } });
const embedItem_1 = require("./ai/embedItem");
Object.defineProperty(exports, "embedItem", { enumerable: true, get: function () { return embedItem_1.embedItem; } });
const generateOutfits_1 = require("./ai/generateOutfits");
Object.defineProperty(exports, "generateOutfits", { enumerable: true, get: function () { return generateOutfits_1.generateOutfits; } });
const inStoreAssistant_1 = require("./ai/inStoreAssistant");
Object.defineProperty(exports, "inStoreAssistant", { enumerable: true, get: function () { return inStoreAssistant_1.inStoreAssistant; } });
const dailyOutfit_1 = require("./ai/dailyOutfit");
Object.defineProperty(exports, "dailyOutfit", { enumerable: true, get: function () { return dailyOutfit_1.dailyOutfit; } });
const getWeather_1 = require("./weather/getWeather");
Object.defineProperty(exports, "getWeather", { enumerable: true, get: function () { return getWeather_1.getWeather; } });
//# sourceMappingURL=index.js.map
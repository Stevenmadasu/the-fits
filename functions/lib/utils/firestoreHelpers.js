"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.storage = exports.db = void 0;
exports.getUserClosetItems = getUserClosetItems;
exports.getClosetItem = getClosetItem;
exports.saveClosetItem = saveClosetItem;
exports.saveOutfit = saveOutfit;
exports.buildItemDescription = buildItemDescription;
// Firestore Helper Functions
const admin = __importStar(require("firebase-admin"));
// Initialize Firebase Admin (only once)
if (!admin.apps.length) {
    admin.initializeApp();
}
exports.db = admin.firestore();
exports.storage = admin.storage();
// Get all closet items for a user
async function getUserClosetItems(userId) {
    const snapshot = await exports.db
        .collection('closet_items')
        .where('user_id', '==', userId)
        .orderBy('created_at', 'desc')
        .get();
    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
}
// Get a single closet item
async function getClosetItem(itemId) {
    const doc = await exports.db.collection('closet_items').doc(itemId).get();
    if (!doc.exists)
        return null;
    return { id: doc.id, ...doc.data() };
}
// Save a closet item
async function saveClosetItem(item) {
    const docRef = await exports.db.collection('closet_items').add({
        ...item,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
    });
    return docRef.id;
}
// Save an outfit
async function saveOutfit(outfit) {
    const docRef = await exports.db.collection('outfits').add({
        ...outfit,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
    });
    return docRef.id;
}
// Build item description for embeddings
function buildItemDescription(item) {
    const parts = [];
    if (item.colors?.length)
        parts.push(item.colors.join(' '));
    if (item.fit)
        parts.push(item.fit);
    if (item.material)
        parts.push(item.material);
    if (item.category)
        parts.push(item.category);
    if (item.pattern)
        parts.push(item.pattern);
    if (item.style_tags?.length)
        parts.push(item.style_tags.join(', '));
    if (item.season?.length)
        parts.push(item.season.join('/'));
    if (item.occasion_tags?.length)
        parts.push(`for ${item.occasion_tags.join(', ')}`);
    return parts.join(' ');
}
//# sourceMappingURL=firestoreHelpers.js.map